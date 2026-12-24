#!/usr/bin/env python3
"""Batch 5 sound library: original synthesised glass pings, swipes, taps, notifications, stingers, and four new loop beds
(tension, bell, lo-fi, glow). Reuses the batch 4 synthesis helpers so every file follows the same rules.

Run:  /opt/py/bin/python3 -I audio/generate5.py   (writes WAVs into audio/files and audio/params-batch5.json)
Output: 48 kHz mono 16-bit WAV. One-shots are peak-normalised to -3 dBFS. Beds are RMS-scaled to about -22 dBFS
and loop seamlessly: every tone and pattern is a whole number of cycles over the bed length.
"""
import json, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import generate4 as g4  # batch 4 helpers (same sample rate, same synthesis rules)
from generate4 import SR, tax, lp, hp, sweep, decay, norm, rms_norm, loop_len, arp_notes

OUT = os.path.join(HERE, 'files')
PARAMS = os.path.join(HERE, 'params-batch5.json')
rng = np.random.default_rng(20261225)
LOG = []


def write(name, x, family, params):
    path = os.path.join(OUT, name)
    x = np.clip(x, -1, 1)
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    LOG.append({'file': name, 'family': family, 'params': params})


# ---------- one-shot families (batch 5) ----------
def glass(f, d, dec, ratios):
    t = tax(d); x = np.zeros(len(t))
    for i, (r, a) in enumerate(ratios):
        x += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dec / (1 + 0.6 * i)))
    click = hp(rng.standard_normal(len(t)), 4000) * decay(len(t), 0.002) * 0.2
    return norm(x + click)


def ping(f, d, dec):
    t = tax(d)
    body = np.sin(2 * np.pi * f * t) * decay(len(t), dec, a=0.001)
    shimmer = 0.25 * np.sin(2 * np.pi * f * 2.0 * t) * decay(len(t), dec * 0.5, a=0.001)
    return norm(body + shimmer)


def swipe(d, f0, f1, q, amp_pow, direction):
    n = rng.standard_normal(int(d * SR))
    cut = np.linspace(f0, f1, len(n)) if direction > 0 else np.linspace(f1, f0, len(n))
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    y = np.empty_like(n); prev = 0.0
    for i in range(len(n)):
        prev += a[i] * (n[i] - prev); y[i] = prev
    y = hp(y, q)
    t = np.linspace(0, 1, len(y))
    return norm(y * np.sin(np.pi * t) ** amp_pow)


def tap(f, d, dec, click_amt):
    t = tax(d)
    body = np.sin(2 * np.pi * f * t) * decay(len(t), dec, a=0.0004)
    click = hp(rng.standard_normal(len(t)), 3000) * decay(len(t), 0.003) * click_amt
    return norm(body + click)


def notify(notes, step, dec):
    total = np.zeros(int(step * len(notes) * SR) + int(0.5 * SR))
    for i, f in enumerate(notes):
        t = tax(0.5); s = int(i * step * SR)
        total[s:s + len(t)] += np.sin(2 * np.pi * f * t) * decay(len(t), dec) * (1 + 0.2 * np.sin(2 * np.pi * 2 * f * t))
    return norm(total)


def bubble(f0, f1, d, dec):
    t = tax(d)
    f = f0 * (f1 / f0) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * decay(len(t), dec, a=0.01)
    return norm(lp(x, 2400))


def stinger(notes, step, dec, bass):
    x = arp_notes(notes, step, dec)
    t = tax(0.9)
    sub = bass * np.sin(2 * np.pi * (notes[0] / 4) * t) * decay(len(t), 0.5, a=0.005)
    x[:len(sub)] += sub
    return norm(x)


# ---------- loop beds (batch 5 families) ----------
def bed_tension(root, bpm, bars, grit):
    L = loop_len(bpm, bars); n = int(L * SR); t = np.arange(n) / SR
    f1 = round(root * L) / L; f2 = round(root * 1.0595 * L) / L
    base = np.sin(2 * np.pi * f1 * t) + 0.8 * np.sin(2 * np.pi * f2 * t)
    cut = 900 + 700 * (0.5 + 0.5 * np.sin(2 * np.pi * t / L))
    n_ = rng.standard_normal(n)
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    filt = np.empty_like(n_); prev = 0.0
    for i in range(n):
        prev += a[i] * (n_[i] - prev); filt[i] = prev
    x = base * 0.7 + grit * filt
    return rms_norm(x)


def bed_bell(root, bpm, bars, steps):
    L = loop_len(bpm, bars); n = int(L * SR); x = np.zeros(n)
    step = L / steps
    picks = [1, 1.5, 2, 2.5, 3, 1.25, 1.75, 2.25]
    for i in range(steps):
        if i % 3 == 2:
            continue
        f = root * picks[(i * 3) % len(picks)]
        s = int(i * step * SR); m = min(n - s, int(3.0 * SR))
        t = np.arange(m) / SR
        x[s:s + m] += (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t)) * np.exp(-t / 0.9)
    return rms_norm(x)


def bed_lofi(bpm, bars, root, crackle):
    L = loop_len(bpm, bars); n = int(L * SR); t = np.arange(n) / SR
    beat = 60.0 / bpm; k = int(bars * 4)
    x = np.zeros(n)
    for i in range(k):
        s = int(i * beat * SR); m = min(n - s, int(0.3 * SR))
        if i % 4 == 2:
            continue
        if m > 0:
            tt = np.arange(m) / SR
            x[s:s + m] += np.sin(2 * np.pi * (58 + 40 * np.exp(-tt * 30)) * tt) * np.exp(-tt / 0.1)
    f1 = round(root * L) / L
    pad = np.sin(2 * np.pi * f1 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * t / L)) + 0.4 * np.sin(2 * np.pi * round(root * 1.25 * L) / L * t)
    dust = np.zeros(n)
    idx = rng.integers(0, n, size=int(n / SR * 40))
    dust[idx] = rng.uniform(0.3, 1.0, size=len(idx))
    dust = dust * np.exp(-np.arange(n) % int(0.01 * SR) / (0.002 * SR))
    return rms_norm(x * 1.0 + 0.5 * pad + crackle * dust)


def bed_glow(root, bpm, bars, trem):
    L = loop_len(bpm, bars); n = int(L * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for r_, a_ in [(1, 1.0), (1.2599, 0.6), (1.5, 0.5), (2, 0.25)]:
        f = round(root * r_ * L) / L
        x += a_ * np.sin(2 * np.pi * f * t + a_)
    mod = (1 - trem) + trem * (0.5 + 0.5 * np.sin(2 * np.pi * 4 * bars * t / L))
    return rms_norm(x * mod)


def main():
    os.makedirs(OUT, exist_ok=True)
    # Glass pings: 8 (inharmonic partials, short and bright)
    gl = [(1320, 0.5, 0.35, [(1, 1), (2.32, 0.5), (4.25, 0.2)]), (990, 0.6, 0.45, [(1, 1), (2.76, 0.45), (5.4, 0.18)]),
          (1568, 0.45, 0.22, [(1, 1), (2.0, 0.6), (3.0, 0.25)]), (1175, 0.7, 0.5, [(1, 1), (1.5, 0.4), (4.0, 0.2)]),
          (784, 0.9, 0.6, [(1, 1), (2.4, 0.5), (4.8, 0.25)]), (1046, 0.5, 0.3, [(1, 1), (3.1, 0.35), (6.2, 0.1)]),
          (1397, 0.4, 0.18, [(1, 1), (2.5, 0.4), (5.0, 0.15)]), (880, 0.8, 0.55, [(1, 1), (2.0, 0.35), (2.76, 0.25)]),
          (1480, 0.6, 0.4, [(1, 1), (1.6, 0.3), (3.9, 0.2)]), (932, 0.55, 0.33, [(1, 1), (2.2, 0.5), (4.6, 0.2)]),
          (1245, 0.35, 0.16, [(1, 1), (2.9, 0.3), (5.7, 0.12)]), (660, 1.0, 0.7, [(1, 1), (2.0, 0.25), (3.0, 0.15)]),
          (1108, 0.5, 0.26, [(1, 1), (2.76, 0.4), (5.4, 0.15)]), (1760, 0.3, 0.12, [(1, 1), (2.0, 0.5), (4.0, 0.25)])]
    for i, (f, d, dec, r) in enumerate(gl):
        write(f'sfx5-glass-{i + 1:02d}.wav', glass(f, d, dec, r), 'glass', dict(f=f, d=d, dec=dec, ratios=r))
    # Pings: 6
    pg = [(1400, 0.5, 0.25), (1000, 0.6, 0.35), (1700, 0.35, 0.12), (700, 0.9, 0.5), (1200, 0.45, 0.2), (880, 0.7, 0.4)]
    for i, (f, d, dec) in enumerate(pg):
        write(f'sfx5-ping-{i + 1:02d}.wav', ping(f, d, dec), 'ping', dict(f=f, d=d, dec=dec))
    # Swipes: 12 (noise swipes, rising and falling bands)
    sw = [(0.35, 400, 4200, 220, 1.6, 1), (0.45, 3200, 300, 180, 1.4, -1), (0.3, 600, 5000, 300, 2.0, 1),
          (0.5, 2800, 400, 260, 1.8, -1), (0.25, 900, 6200, 420, 1.2, 1), (0.4, 1800, 250, 150, 1.5, -1),
          (0.33, 500, 3800, 240, 2.2, 1), (0.42, 2400, 500, 200, 1.7, -1), (0.28, 1100, 5600, 380, 1.3, 1),
          (0.38, 3600, 700, 280, 1.9, -1), (0.31, 700, 4800, 330, 1.5, 1), (0.47, 2000, 350, 170, 1.6, -1),
          (0.36, 1300, 4400, 260, 1.7, 1), (0.44, 3000, 600, 210, 1.5, -1), (0.27, 450, 5400, 360, 2.1, 1),
          (0.41, 2200, 320, 190, 1.9, -1), (0.34, 800, 3000, 300, 1.4, 1), (0.39, 2600, 450, 230, 1.6, -1)]
    for i, (d, f0, f1, q, p, dr) in enumerate(sw):
        write(f'sfx5-swipe-{i + 1:02d}.wav', swipe(d, f0, f1, q, p, dr), 'swipe', dict(d=d, f0=f0, f1=f1, hp=q, pow=p, dir=dr))
    # Taps: 8 (soft tap with a click)
    tp = [(240, 0.05, 0.02, 0.3), (320, 0.04, 0.018, 0.25), (180, 0.07, 0.03, 0.35), (420, 0.03, 0.012, 0.2),
          (280, 0.06, 0.025, 0.3), (200, 0.05, 0.022, 0.4), (360, 0.04, 0.015, 0.22), (260, 0.06, 0.02, 0.28),
          (300, 0.05, 0.02, 0.32), (220, 0.06, 0.028, 0.26), (390, 0.035, 0.014, 0.18), (170, 0.08, 0.035, 0.36),
          (340, 0.045, 0.016, 0.24), (240, 0.07, 0.03, 0.3)]
    for i, (f, d, dec, c) in enumerate(tp):
        write(f'sfx5-tap-{i + 1:02d}.wav', tap(f, d, dec, c), 'tap', dict(f=f, d=d, dec=dec, click=c))
    # Notifications: 8 (two- and three-note soft alerts)
    nt = [([784, 988], 0.11, 0.25), ([659, 880, 1046], 0.09, 0.22), ([880, 698], 0.12, 0.3), ([523, 659], 0.13, 0.28),
          ([1046, 880], 0.1, 0.24), ([587, 740, 880], 0.08, 0.26), ([698, 932], 0.12, 0.27), ([440, 554, 659], 0.1, 0.23),
          ([698, 880, 1046], 0.1, 0.25), ([392, 587], 0.14, 0.3), ([932, 740], 0.11, 0.26), ([523, 698, 880], 0.09, 0.24)]
    for i, (notes, step, dec) in enumerate(nt):
        write(f'sfx5-notify-{i + 1:02d}.wav', notify(notes, step, dec), 'notify', dict(notes=notes, step=step, dec=dec))
    # Bubbles: 6 (rising soft pops)
    bb = [(300, 900, 0.22, 0.09), (400, 1100, 0.18, 0.08), (250, 700, 0.26, 0.1), (500, 1300, 0.15, 0.07),
          (350, 1000, 0.2, 0.09), (280, 800, 0.24, 0.1),
          (600, 1400, 0.14, 0.07), (320, 640, 0.3, 0.11), (450, 900, 0.19, 0.08), (220, 1000, 0.21, 0.09)]
    for i, (f0, f1, d, dec) in enumerate(bb):
        write(f'sfx5-bubble-{i + 1:02d}.wav', bubble(f0, f1, d, dec), 'bubble', dict(f0=f0, f1=f1, d=d, dec=dec))
    # Stingers: 8 (short musical logos, two to four notes)
    st = [([523, 659, 784, 1046], 0.11, 0.5, 0.25), ([392, 494, 587, 784], 0.13, 0.55, 0.2), ([440, 554, 659, 880], 0.1, 0.45, 0.3),
          ([587, 740, 880, 1175], 0.09, 0.4, 0.22), ([330, 415, 494, 659], 0.14, 0.6, 0.25), ([523, 784, 1046], 0.16, 0.6, 0.2),
          ([659, 523, 784], 0.12, 0.5, 0.28), ([494, 622, 740, 988], 0.11, 0.5, 0.24),
          ([349, 440, 523, 698], 0.12, 0.55, 0.22), ([622, 784, 932, 1245], 0.1, 0.45, 0.26), ([466, 587, 698], 0.15, 0.6, 0.2), ([415, 523, 622, 831], 0.11, 0.5, 0.25)]
    for i, (notes, step, dec, bass) in enumerate(st):
        write(f'sfx5-sting-{i + 1:02d}.wav', stinger(notes, step, dec, bass), 'sting', dict(notes=notes, step=step, dec=dec, bass=bass))
    # Loop beds: 16 (four families, four variants each)
    beds = [('tension', dict(root=73.4, bpm=84, bars=4, grit=0.08)), ('tension', dict(root=61.7, bpm=92, bars=4, grit=0.12)),
            ('tension', dict(root=87.3, bpm=76, bars=8, grit=0.05)), ('tension', dict(root=55, bpm=100, bars=4, grit=0.15)),
            ('tension', dict(root=65.4, bpm=68, bars=8, grit=0.1)), ('tension', dict(root=92.5, bpm=108, bars=4, grit=0.18)),
            ('bell', dict(root=329.6, bpm=100, bars=4, steps=8)), ('bell', dict(root=392, bpm=84, bars=4, steps=12)),
            ('bell', dict(root=293.7, bpm=112, bars=4, steps=6)), ('bell', dict(root=466.2, bpm=92, bars=8, steps=16)),
            ('bell', dict(root=349.2, bpm=96, bars=8, steps=12)), ('bell', dict(root=261.6, bpm=120, bars=4, steps=8)),
            ('lofi', dict(bpm=84, bars=4, root=174.6, crackle=0.05)), ('lofi', dict(bpm=92, bars=4, root=146.8, crackle=0.08)),
            ('lofi', dict(bpm=76, bars=8, root=196, crackle=0.04)), ('lofi', dict(bpm=100, bars=4, root=220, crackle=0.1)),
            ('lofi', dict(bpm=88, bars=8, root=164.8, crackle=0.06)), ('lofi', dict(bpm=96, bars=4, root=130.8, crackle=0.09)),
            ('glow', dict(root=130.8, bpm=96, bars=4, trem=0.3)), ('glow', dict(root=164.8, bpm=88, bars=4, trem=0.5)),
            ('glow', dict(root=110, bpm=104, bars=4, trem=0.2)), ('glow', dict(root=207.7, bpm=80, bars=8, trem=0.4)),
            ('glow', dict(root=174.6, bpm=96, bars=8, trem=0.35)), ('glow', dict(root=246.9, bpm=84, bars=4, trem=0.25))]
    fn = {'tension': bed_tension, 'bell': bed_bell, 'lofi': bed_lofi, 'glow': bed_glow}
    for i, (kind, p) in enumerate(beds):
        write(f'bed5-{kind}-{i + 1:02d}.wav', fn[kind](**p), 'bed-' + kind, dict(p))
    with open(PARAMS, 'w') as f:
        json.dump({'sample_rate': SR, 'files': LOG}, f, indent=1)
    print('wrote', len(LOG), 'files')


if __name__ == '__main__':
    main()
