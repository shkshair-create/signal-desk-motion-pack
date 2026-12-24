#!/usr/bin/env python3
"""Bokeh-orb background generator (batch 5). Original code, MIT.

Soft out-of-focus orbs on a deep dark base. Each orb has a depth: far orbs are larger and
blurrier and dimmer, near orbs are smaller and sharper and brighter. Motion is a closed
loop (integer cycles over the loop length), so the video joins seamlessly.

Renders at half resolution in linear light, tone-maps, and pipes raw frames to ffmpeg,
which scales up with lanczos (bokeh is soft, so this costs no visible detail).

Usage:
  python3 tools/bokeh_glow.py --out DIR --palette sunset --variant 3 [--size 1080x1920] [--duration 12]
  python3 tools/bokeh_glow.py --out DIR --all [--jobs 3]
"""
import argparse, math, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np

FPS = 30
LOOP = 12.0

# Palettes: three to four colours each (sRGB 0-255). Dark base is derived from the first colour.
PALETTES = {
    'ember-mint':      [(255, 120, 70), (255, 200, 140), (60, 230, 190), (255, 90, 110)],
    'teal-blue':       [(40, 220, 210), (40, 110, 255), (120, 240, 220), (30, 170, 200)],
    'gold-amber':      [(255, 190, 60), (255, 120, 40), (255, 230, 160), (220, 150, 60)],
    'violet-magenta':  [(170, 90, 255), (255, 70, 190), (120, 140, 255), (210, 80, 230)],
    'emerald-lime':    [(60, 230, 130), (170, 255, 90), (40, 180, 120), (120, 255, 170)],
    'sunset':          [(255, 90, 90), (255, 160, 70), (255, 70, 140), (255, 200, 120)],
    'ice-blue':        [(170, 220, 255), (90, 160, 255), (220, 240, 255), (120, 200, 255)],
    'rose-gold':       [(255, 150, 160), (230, 180, 120), (255, 200, 190), (240, 130, 150)],
    'ocean-cyan':      [(30, 200, 255), (20, 120, 220), (120, 255, 240), (60, 230, 230)],
    'forest-jade':     [(40, 160, 110), (90, 220, 160), (20, 90, 70), (150, 230, 190)],
    'ruby-violet':     [(255, 50, 80), (150, 60, 255), (255, 120, 160), (200, 60, 200)],
    'signal-teal-mix': [(45, 226, 208), (255, 59, 78), (242, 193, 78), (45, 160, 230)],
}
LANDSCAPE_PALETTES = ['sunset', 'teal-blue', 'gold-amber', 'violet-magenta', 'ember-mint', 'ocean-cyan']

# Variants change layout, count, depth range and motion.
#   count, size range (fraction of short side), depth spread, drift amplitude, layout
VARIANTS = {
    1: dict(count=18, rmin=0.035, rmax=0.13, amp=0.22, layout='scatter', blur=0.6),
    2: dict(count=14, rmin=0.04, rmax=0.16, amp=0.30, layout='arc', blur=0.9),
    3: dict(count=24, rmin=0.02, rmax=0.09, amp=0.18, layout='column', blur=0.5),
    4: dict(count=34, rmin=0.012, rmax=0.07, amp=0.14, layout='dense', blur=0.4),
    5: dict(count=5, rmin=0.14, rmax=0.26, amp=0.12, layout='giant', blur=1.3),
}


def srgb_to_lin(c):
    c = np.asarray(c, dtype=np.float32) / 255.0
    return np.power(c, 2.2)


def make_orbs(palette, variant, W, H, seed):
    """Return a list of orb dicts in half-resolution pixel units."""
    rs = np.random.default_rng(seed)
    v = VARIANTS[variant]
    short = min(W, H)
    cols = PALETTES[palette]
    orbs = []
    for i in range(v['count']):
        depth = rs.uniform(0, 1)  # 0 = near, 1 = far
        r = short * rs.uniform(v['rmin'], v['rmax']) * (1.0 + 0.5 * depth)
        r *= 1.0 - 0.35 * depth * (v['layout'] == 'column')
        if v['layout'] == 'giant':
            r = short * rs.uniform(v['rmin'], v['rmax'])
        sigma = (0.02 + 0.05 * depth) * short * v['blur']
        amp_b = (1.0 - 0.55 * depth) * rs.uniform(0.75, 1.0)
        col = srgb_to_lin(cols[rs.integers(len(cols))])
        kx, ky = int(rs.integers(1, 3)), int(rs.integers(1, 3))
        px, py = rs.uniform(0, 2 * math.pi, 2)
        if v['layout'] == 'scatter' or v['layout'] == 'dense' or v['layout'] == 'giant':
            cx0, cy0 = rs.uniform(0.1, 0.9) * W, rs.uniform(0.1, 0.9) * H
            ax, ay = v['amp'] * W * rs.uniform(0.5, 1.0), v['amp'] * H * rs.uniform(0.5, 1.0)
            orb = dict(kind='lis', cx=cx0, cy=cy0, ax=ax, ay=ay, kx=kx, ky=ky, px=px, py=py)
        elif v['layout'] == 'arc':
            ang0 = rs.uniform(0, 2 * math.pi)
            rad = W * rs.uniform(0.25, 0.42)
            orb = dict(kind='arc', cx=W * 0.5, cy=H * 0.55, rad=rad, ang0=ang0, spin=rs.choice([-1, 1]), wob=v['amp'] * short * 0.3, kx=kx, px=px)
        else:  # column: vertical drift with sideways sway
            orb = dict(kind='col', x=rs.uniform(0.08, 0.92) * W, y0=rs.uniform(0, 1) * H, rise=H * rs.uniform(0.25, 0.55) * (1 if rs.uniform() < 0.5 else -1), sway=v['amp'] * W * 0.4, ky=ky, px=px, kx=kx)
        orb.update(r=r, sigma=sigma, amp=amp_b, col=col)
        orbs.append(orb)
    return orbs


def orb_center(o, t, W, H):
    w = 2 * math.pi * t / LOOP
    if o['kind'] == 'lis':
        return (o['cx'] + o['ax'] * math.sin(o['kx'] * w + o['px']),
                o['cy'] + o['ay'] * math.sin(o['ky'] * w + o['py']))
    if o['kind'] == 'arc':
        a = o['ang0'] + o['spin'] * w
        rad = o['rad'] + o['wob'] * math.sin(o['kx'] * w + o['px'])
        return (o['cx'] + rad * math.cos(a) * 0.9, o['cy'] + rad * math.sin(a) * 0.55)
    # column: rise in closed loop with sway
    frac = (o['y0'] / H + o['ky'] * t / LOOP) % 1.0
    if o['rise'] < 0:
        frac = 1 - frac
    y = frac * (H * 1.2) - H * 0.1
    x = o['x'] + o['sway'] * math.sin(o['kx'] * w + o['px'])
    return (x, y)


def splat(acc, cx, cy, o, sc):
    """Add one orb to the accumulation buffer (half-resolution, linear light)."""
    r = o['r'] * sc
    sigma = max(o['sigma'] * sc, 0.8)
    R = int(r * 3.4 + 3 * sigma + 3)
    H2, W2 = acc.shape[0], acc.shape[1]
    x0, x1 = max(0, int(cx) - R), min(W2, int(cx) + R)
    y0, y1 = max(0, int(cy) - R), min(H2, int(cy) + R)
    if x1 <= x0 or y1 <= y0:
        return
    xx = np.arange(x0, x1, dtype=np.float32)[None, :] - cx
    yy = np.arange(y0, y1, dtype=np.float32)[:, None] - cy
    d = np.sqrt(xx * xx + yy * yy)
    soft = 0.06 * r + sigma
    disc = 1.0 / (1.0 + np.exp((d - r) / soft * 1.8))          # soft-edged aperture disc
    core = 0.30 * np.exp(-np.square(d / (0.5 * r + 1e-3)))     # brighter centre
    rim = 0.20 * np.exp(-np.square((d - r) / (0.10 * r + sigma * 0.6 + 1e-3)))  # lens rim
    halo = 0.07 * np.exp(-np.square(d / (r * 1.75 + 1e-3)))     # haze
    win = np.clip(1.0 - np.square(d / R), 0.0, 1.0) ** 2  # fades the haze to zero at the box edge
    I = (disc * (0.6 + core) + rim * disc + halo * win) * o['amp']
    acc[y0:y1, x0:x1] += I[..., None] * o['col'][None, None, :]


def base_field(palette, W2, H2, rs_seed):
    """Dark base: a deep gradient in the palette hue plus a faint vignette, linear light."""
    c0 = srgb_to_lin(PALETTES[palette][0])
    yy = np.linspace(0, 1, H2, dtype=np.float32)[:, None]
    xx = np.linspace(0, 1, W2, dtype=np.float32)[None, :]
    g = 0.012 + 0.010 * (1 - yy) * (0.6 + 0.4 * (1 - np.abs(xx - 0.5) * 2))
    vign = 1 - 0.55 * np.square(np.hypot((xx - 0.5) * 1.1, (yy - 0.45) * 0.9))
    base = np.zeros((H2, W2, 3), dtype=np.float32)
    base[..., 0] = 0.003
    base[..., 1] = 0.0025
    base[..., 2] = 0.0045
    base += g[..., None] * c0[None, None, :] * 0.35
    base *= np.clip(vign, 0.35, 1)[..., None]
    return base


def render(out_path, palette, variant, W, H, duration, seed=None):
    import zlib
    seed = seed if seed is not None else (zlib.crc32(f"{palette}-{variant}-{W}x{H}".encode()) % 100000 + 7)
    W2, H2 = W // 2, H // 2
    sc = 0.5
    short = min(W, H)
    orbs = make_orbs(palette, variant, W, H, seed)
    base = base_field(palette, W2, H2, seed)
    n = int(round(duration * FPS))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W2}x{H2}', '-r', str(FPS), '-i', '-',
           '-vf', f'scale={W}:{H}:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-threads', '2',
           '-profile:v', 'high', '-movflags', '+faststart', '-r', str(FPS), out_path]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    rs = np.random.default_rng(seed + 1)
    try:
        for f in range(n):
            t = f / FPS
            acc = np.zeros((H2, W2, 3), dtype=np.float32)
            for o in orbs:
                cx, cy = orb_center(o, t, W, H)
                splat(acc, cx * sc, cy * sc, o, sc)
            lin = base + acc
            tm = 1.0 - np.exp(-lin * 1.15)
            srgb = np.power(np.clip(tm, 0, 1), 1 / 2.2)
            srgb = srgb + rs.normal(0, 0.9 / 255.0, srgb.shape).astype(np.float32)  # faint grain
            img = (np.clip(srgb, 0, 1) * 255.0 + 0.5).astype(np.uint8)
            proc.stdin.write(img.tobytes())
    finally:
        proc.stdin.close()
        rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f'ffmpeg exited {rc} for {out_path}')
    return out_path


# Batch 7: six new palettes, 8 s loops as well as 12 s, plus square and landscape sizes.
B7_PALETTES = {
    'mint-coral':    [(120, 255, 200), (255, 130, 120), (90, 220, 255), (255, 210, 170)],
    'indigo-ice':    [(90, 80, 255), (160, 220, 255), (60, 160, 255), (200, 230, 255)],
    'copper-teal':   [(220, 120, 60), (40, 180, 170), (255, 190, 120), (30, 120, 130)],
    'plum-peach':    [(160, 50, 140), (255, 160, 130), (255, 110, 170), (255, 215, 180)],
    'lagoon-lime':   [(20, 200, 180), (190, 255, 90), (40, 120, 200), (150, 255, 220)],
    'graphite-cyan': [(70, 90, 110), (90, 230, 255), (180, 200, 220), (40, 160, 200)],
}


def b7_jobs(base):
    jobs = []
    for pal in B7_PALETTES:
        for var in (1, 2, 3, 4, 5):
            jobs.append((os.path.join(base, 'portrait', f'bg-bokeh-orb-b7--{pal}-v{var}-12s.mp4'), pal, var, 1080, 1920, 12.0))
        for var in (2, 4):
            jobs.append((os.path.join(base, 'portrait', f'bg-bokeh-orb-b7--{pal}-v{var}-8s.mp4'), pal, var, 1080, 1920, 8.0))
        for var in (1, 3):
            jobs.append((os.path.join(base, 'square', f'bg-bokeh-orb-b7--{pal}-v{var}-12s.mp4'), pal, var, 1080, 1080, 12.0))
        for var in (2, 5):
            jobs.append((os.path.join(base, 'landscape', f'bg-bokeh-orb-b7--{pal}-v{var}-12s.mp4'), pal, var, 1920, 1080, 12.0))
    return jobs


def _job7(args):
    global LOOP
    out, pal, var, W, H, dur = args
    LOOP = dur  # the motion cycle matches the clip length, so every loop closes
    PALETTES.update(B7_PALETTES)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    render(out, pal, var, W, H, dur)
    return out


def _job(args):
    out, pal, var, W, H, dur = args
    render(out, pal, var, W, H, dur)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--palette')
    ap.add_argument('--variant', type=int, default=1)
    ap.add_argument('--size', default='1080x1920')
    ap.add_argument('--duration', type=float, default=LOOP)
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--landscape', action='store_true')
    ap.add_argument('--jobs', type=int, default=3)
    ap.add_argument('--batch7', action='store_true')
    a = ap.parse_args()
    if a.batch7:
        todo = [j for j in b7_jobs(os.path.join(a.out, 'backgrounds', 'bokeh-orb-b7')) if not os.path.exists(j[0])]
        print('todo', len(todo), flush=True)
        with ProcessPoolExecutor(max_workers=a.jobs) as ex:
            for done in ex.map(_job7, todo):
                print('done', done, flush=True)
        return 0
    W, H = (int(x) for x in a.size.split('x'))
    if a.all or a.landscape:
        os.makedirs(a.out, exist_ok=True)
        jobs = []
        if a.all:
            for pal in PALETTES:
                for var in VARIANTS:
                    name = f'bg-bokeh-orb--{pal}-v{var}.mp4'
                    jobs.append((os.path.join(a.out, pal, name), pal, var, 1080, 1920, a.duration))
        for pal in LANDSCAPE_PALETTES:
            name = f'bg-bokeh-orb--{pal}-landscape.mp4'
            jobs.append((os.path.join(a.out, 'landscape', name), pal, 1, 1920, 1080, a.duration))
        for j in jobs:
            os.makedirs(os.path.dirname(j[0]), exist_ok=True)
        todo = [j for j in jobs if not os.path.exists(j[0])]
        with ProcessPoolExecutor(max_workers=a.jobs) as ex:
            for done in ex.map(_job, todo):
                print('done', done, flush=True)
        return 0
    if not a.palette:
        ap.error('--palette or --all is required')
    os.makedirs(a.out, exist_ok=True)
    render(os.path.join(a.out, f'bg-bokeh-orb--{a.palette}-v{a.variant}.mp4'), a.palette, a.variant, W, H, a.duration)
    return 0


if __name__ == '__main__':
    sys.exit(main())
