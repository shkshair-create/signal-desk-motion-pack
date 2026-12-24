#!/usr/bin/env python3
"""Batch 4 sound library: original synthesised whooshes, risers, hits, ticks, UI sounds, chimes and loop beds.

Run:  python3 audio/generate4.py   (writes WAVs into audio/files and audio/params-batch4.json)
Output: 48 kHz mono 16-bit WAV. One-shots are peak-normalised to -3 dBFS. Beds are RMS-scaled to about -22 dBFS
and loop seamlessly: every tone and every pattern is a whole number of cycles over the bed length.
Each variant is a parameter set, so every file is a distinct, reproducible design.
"""
import json, os, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'files')
PARAMS = os.path.join(HERE, 'params-batch4.json')
rng = np.random.default_rng(20261224)
LOG = []


def tax(d):
    return np.arange(int(round(d * SR))) / SR


def lp(x, f0, f1=None):
    f1 = f1 or f0
    a_arr = 1 - np.exp(-2 * np.pi * np.linspace(f0, f1, len(x)) / SR)
    y = np.empty_like(x); prev = 0.0
    for i in range(len(x)):
        prev += a_arr[i] * (x[i] - prev); y[i] = prev
    return y


def hp(x, fc):
    return x - lp(x, fc)


def sweep(f0, f1, d, curve='exp'):
    t = tax(d)
    if curve == 'exp':
        ratio = f1 / f0
        ph = 2 * np.pi * f0 * d / np.log(ratio) * (np.power(ratio, t / d) - 1)
    else:
        ph = 2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d))
    return np.sin(ph)


def decay(n, dec, a=0.003):
    t = np.arange(n) / SR
    e = np.exp(-t / dec)
    na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na)
    return e


def norm(x, dbfs=-3.0):
    m = np.max(np.abs(x)) or 1.0
    return x / m * 10 ** (dbfs / 20)


def write(name, x, family, params):
    path = os.path.join(OUT, name)
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    LOG.append({'file': name, 'family': family, 'params': params})


# ---------- one-shot families ----------
def whoosh(d, f0, f1, q_hp, up, amp_pow):
    n = rng.standard_normal(int(d * SR))
    x = lp(n, f0 if up else f1, f1 if up else f0)
    x = hp(x, q_hp)
    t = np.linspace(0, 1, len(x))
    env = np.sin(np.pi * t) ** amp_pow
    return norm(x * env)


def riser(d, f0, f1, noise_mix, harm):
    t = tax(d)
    s = sweep(f0, f1, d)
    tone = s + harm * np.sin(2 * np.pi * (f0 * 2 * t + (f1 - f0) * t * t / d))
    n = hp(rng.standard_normal(len(t)), 900) * noise_mix
    env = np.linspace(0, 1, len(t)) ** 2.2
    return norm((tone * 0.6 + n) * env)


def hit(f0, f1, d, dec, click_amt, sub):
    t = tax(d)
    f = f0 * (f1 / f0) ** np.clip(t / (d * 0.35), 0, 1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * decay(len(t), dec) + sub * np.sin(2 * np.pi * 42 * t) * decay(len(t), dec * 1.6)
    click = hp(rng.standard_normal(len(t)), 2500) * decay(len(t), 0.006) * click_amt
    return norm(body + click)


def tick(f, d, dec, tap_amt):
    t = tax(d)
    body = np.sin(2 * np.pi * f * t) * decay(len(t), dec, a=0.0005)
    tap = hp(rng.standard_normal(len(t)), 1800) * decay(len(t), 0.004) * tap_amt
    return norm(body + tap)


def ui_pop(f0, f1, d, dec):
    return norm(sweep(f0, f1, d) * decay(int(d * SR), dec, a=0.001))


def ui_toggle(f_a, f_b, gap, dec):
    na, nb = int(0.12 * SR), int(0.16 * SR)
    a = np.sin(2 * np.pi * f_a * np.arange(na) / SR) * decay(na, dec)
    b = np.sin(2 * np.pi * f_b * np.arange(nb) / SR) * decay(nb, dec)
    s = int(round((0.12 + gap) * SR))
    out = np.zeros(s + nb)
    out[:na] += a; out[s:s + nb] += b
    return norm(out)


def chime(f, partials, dec, d=None):
    d = d or dec * 4
    t = tax(d); x = np.zeros(len(t))
    for i, (mult, amp) in enumerate(partials):
        x += amp * np.sin(2 * np.pi * f * mult * t) * np.exp(-t / (dec / (1 + i * 0.5)))
    return norm(x)


def error_buzz(f, d, dec):
    t = tax(d); x = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5, 7))
    return norm(x * decay(len(t), dec, a=0.004))


def arp_notes(notes, step, dec, f_mult=1.0):
    total = np.zeros(int(step * len(notes) * SR) + int(0.6 * SR))
    for i, f in enumerate(notes):
        t = tax(0.6)
        s = int(i * step * SR)
        total[s:s + len(t)] += np.sin(2 * np.pi * f * f_mult * t) * decay(len(t), dec)
    return total


# ---------- loop beds (seamless, whole cycles over the length) ----------
def loop_len(bpm, bars):
    return bars * 4 * 60.0 / bpm


def bed_pad(root, bpm, bars, chord_ratios, shimmer):
    L = loop_len(bpm, bars); n = int(L * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for r_ in chord_ratios:
        f = round(root * r_ * L) / L
        x += np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + shimmer * np.sin(2 * np.pi * 3 * f * t + 0.5)
    swell = 0.8 + 0.2 * np.sin(2 * np.pi * t / L)
    return rms_norm(x * swell * (1.0 / len(chord_ratios)))


def bed_pulse(bpm, bars, f_kick, hat_amt):
    L = loop_len(bpm, bars); n = int(L * SR); x = np.zeros(n)
    beat = 60.0 / bpm; k = int(bars * 4)
    for i in range(k):
        s = int(i * beat * SR); m = min(n - s, int(0.35 * SR))
        if m <= 0:
            continue
        t = np.arange(m) / SR
        f = f_kick * (1 + 2.5 * np.exp(-t * 40))
        x[s:s + m] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)
    hats = hp(rng.standard_normal(n), 6000) * hat_amt
    for i in range(k * 2):
        s = int((i + 0.5) * beat / 2 * SR)
        m = min(n - s, int(0.05 * SR))
        if m > 0:
            x[s:s + m] += hats[s:s + m] * np.exp(-np.arange(m) / SR / 0.012)
    return rms_norm(x)


def bed_drone(root, bpm, bars, fifth):
    L = loop_len(bpm, bars); n = int(L * SR); t = np.arange(n) / SR
    f1 = round(root * L) / L; f2 = round(root * fifth * L) / L
    x = np.sin(2 * np.pi * f1 * t) + 0.5 * np.sin(2 * np.pi * f2 * t) + 0.2 * np.sin(2 * np.pi * 2 * f1 * t)
    x = x * (0.85 + 0.15 * np.sin(2 * np.pi * 2 * t / L))
    return rms_norm(x)


def bed_arp(root, bpm, bars, steps):
    L = loop_len(bpm, bars); n = int(L * SR)
    step = L / steps
    x = np.zeros(n)
    ratios = [1, 1.2, 1.5, 2, 1.5, 1.2, 1, 0.75]
    for i in range(steps):
        f = root * ratios[i % len(ratios)]
        s = int(i * step * SR); m = min(n - s, int(step * SR))
        t = np.arange(m) / SR
        x[s:s + m] += np.sin(2 * np.pi * f * t) * np.exp(-t / (step * 0.6))
    return rms_norm(x)


def rms_norm(x, dbfs=-22.0):
    r = np.sqrt(np.mean(x * x)) or 1.0
    y = x / r * 10 ** (dbfs / 20)
    return np.clip(y, -0.98, 0.98)


def main():
    os.makedirs(OUT, exist_ok=True)
    # Whooshes: 14 variants (direction, band, length, airiness)
    wh = [(0.7, 300, 3200, 180, True, 1.5), (0.9, 200, 2600, 120, True, 2.0), (1.1, 500, 4200, 260, True, 1.2),
          (1.4, 150, 1800, 90, False, 2.2), (0.8, 900, 5200, 400, False, 1.6), (1.6, 250, 2400, 160, True, 2.5),
          (0.6, 1200, 6000, 600, True, 1.4), (1.2, 400, 3000, 220, False, 1.8), (2.0, 120, 1500, 70, True, 2.6),
          (0.5, 1000, 4800, 500, False, 1.3), (1.0, 350, 3600, 200, True, 1.9), (1.8, 180, 2200, 110, False, 2.4),
          (0.75, 700, 4500, 340, True, 1.5), (1.3, 260, 2800, 150, False, 2.0),
          (0.9, 600, 3900, 300, False, 1.7), (1.5, 140, 1900, 80, True, 2.3), (0.65, 1100, 5600, 520, True, 1.2),
          (1.7, 320, 2600, 200, False, 2.1), (1.05, 480, 3300, 240, True, 1.6), (0.55, 800, 4700, 420, False, 1.4)]
    for i, (d, f0, f1, q, up, p) in enumerate(wh):
        write(f'sfx4-whoosh-{i + 1:02d}.wav', whoosh(d, f0, f1, q, up, p), 'whoosh', dict(d=d, f0=f0, f1=f1, hp=q, up=up, pow=p))
    # Risers: 10 variants
    rs = [(2.0, 180, 1400, 0.12, 0.2), (2.5, 120, 1100, 0.08, 0.3), (3.0, 220, 2200, 0.18, 0.15), (1.5, 300, 1800, 0.10, 0.4),
          (2.2, 90, 900, 0.22, 0.25), (3.0, 160, 1600, 0.06, 0.35), (1.8, 260, 2600, 0.15, 0.1), (2.7, 110, 1300, 0.28, 0.2),
          (1.2, 400, 1200, 0.05, 0.45), (3.5, 140, 1000, 0.14, 0.3)]
    for i, (d, f0, f1, nm, hm) in enumerate(rs):
        write(f'sfx4-riser-{i + 1:02d}.wav', riser(d, f0, f1, nm, hm), 'riser', dict(d=d, f0=f0, f1=f1, noise=nm, harm=hm))
    # Hits: 10 variants
    ht = [(110, 55, 0.55, 0.35, 0.10, 0.8), (150, 60, 0.45, 0.22, 0.25, 0.6), (95, 40, 0.8, 0.5, 0.05, 1.0),
          (180, 80, 0.35, 0.16, 0.35, 0.4), (130, 50, 0.6, 0.28, 0.18, 0.7), (200, 70, 0.3, 0.12, 0.45, 0.3),
          (85, 36, 1.0, 0.6, 0.08, 1.1), (160, 90, 0.5, 0.2, 0.3, 0.5), (120, 45, 0.7, 0.4, 0.12, 0.9), (220, 110, 0.25, 0.1, 0.5, 0.2)]
    for i, (f0, f1, d, dec, ca, sb) in enumerate(ht):
        write(f'sfx4-hit-{i + 1:02d}.wav', hit(f0, f1, d, dec, ca, sb), 'hit', dict(f0=f0, f1=f1, d=d, dec=dec, click=ca, sub=sb))
    # Ticks: 10 variants
    tk = [(1800, 0.03, 0.02, 0.2), (2400, 0.025, 0.015, 0.3), (1200, 0.05, 0.03, 0.15), (3200, 0.02, 0.012, 0.35),
          (1500, 0.04, 0.025, 0.25), (2800, 0.03, 0.008, 0.1), (900, 0.06, 0.04, 0.2), (2000, 0.028, 0.02, 0.4),
          (3600, 0.018, 0.01, 0.3), (1100, 0.045, 0.03, 0.12), (2600, 0.022, 0.012, 0.22), (1600, 0.035, 0.02, 0.28)]
    for i, (f, d, dec, ta) in enumerate(tk):
        write(f'sfx4-tick-{i + 1:02d}.wav', tick(f, d, dec, ta), 'tick', dict(f=f, d=d, dec=dec, tap=ta))
    # UI: pops (6), toggles (4), chimes (8), error buzzes (2), success runs (2)
    pops = [(500, 1200, 0.09, 0.03), (700, 1600, 0.07, 0.025), (380, 900, 0.12, 0.04), (900, 1800, 0.06, 0.02),
            (600, 1000, 0.10, 0.035), (800, 2000, 0.05, 0.02)]
    for i, (f0, f1, d, dec) in enumerate(pops):
        write(f'sfx4-ui-pop-{i + 1:02d}.wav', ui_pop(f0, f1, d, dec), 'ui-pop', dict(f0=f0, f1=f1, d=d, dec=dec))
    tog = [(660, 880, 0.04, 0.09), (520, 780, 0.05, 0.12), (740, 990, 0.03, 0.08), (440, 660, 0.06, 0.1)]
    for i, (a, b, g, dec) in enumerate(tog):
        write(f'sfx4-ui-toggle-{i + 1:02d}.wav', ui_toggle(a, b, g, dec), 'ui-toggle', dict(a=a, b=b, gap=g, dec=dec))
    chimes = [(880, [(1, 1.0), (2.76, 0.4), (5.4, 0.15)], 0.5), (660, [(1, 1.0), (2.0, 0.3), (3.0, 0.2)], 0.7),
              (1046, [(1, 1.0), (2.4, 0.35), (4.1, 0.12)], 0.35), (523, [(1, 1.0), (2.0, 0.5), (4.0, 0.2)], 0.9),
              (784, [(1, 1.0), (1.5, 0.25), (2.0, 0.4)], 0.6), (988, [(1, 1.0), (2.76, 0.3), (5.4, 0.1)], 0.45),
              (698, [(1, 1.0), (3.0, 0.3), (4.5, 0.15)], 0.55), (415, [(1, 1.0), (2.0, 0.4), (3.0, 0.25)], 0.8),
              (1174, [(1, 1.0), (2.0, 0.3), (3.5, 0.15)], 0.3), (587, [(1, 1.0), (2.76, 0.35), (5.4, 0.12)], 0.65)]
    for i, (f, pa, dec) in enumerate(chimes):
        write(f'sfx4-chime-{i + 1:02d}.wav', chime(f, pa, dec), 'chime', dict(f=f, partials=pa, dec=dec))
    for i, (f, d, dec) in enumerate([(220, 0.42, 0.18), (196, 0.5, 0.22)]):
        write(f'sfx4-ui-error-{i + 1:02d}.wav', error_buzz(f, d, dec), 'ui-error', dict(f=f, d=d, dec=dec))
    for i, (notes, step) in enumerate([([523, 659, 784, 1046], 0.09), ([440, 554, 659, 880], 0.11)]):
        x = arp_notes(notes, step, 0.22)
        write(f'sfx4-ui-success-{i + 1:02d}.wav', norm(x), 'ui-success', dict(notes=notes, step=step))
    # Beds: 12 seamless loops (pads, pulses, drones, arps)
    beds = [('pad', dict(root=110, bpm=96, bars=4, chord_ratios=[1, 1.25, 1.5], shimmer=0.1)),
            ('pad', dict(root=146.8, bpm=104, bars=4, chord_ratios=[1, 1.19, 1.5], shimmer=0.2)),
            ('pad', dict(root=98, bpm=88, bars=8, chord_ratios=[1, 1.5, 2], shimmer=0.05)),
            ('pulse', dict(bpm=120, bars=4, f_kick=70, hat_amt=0.06)),
            ('pulse', dict(bpm=100, bars=4, f_kick=58, hat_amt=0.04)),
            ('pulse', dict(bpm=128, bars=4, f_kick=80, hat_amt=0.08)),
            ('drone', dict(root=55, bpm=80, bars=4, fifth=1.5)),
            ('drone', dict(root=82.4, bpm=90, bars=4, fifth=1.335)),
            ('arp', dict(root=261.6, bpm=110, bars=4, steps=16)),
            ('arp', dict(root=220, bpm=96, bars=4, steps=8)),
            ('arp', dict(root=329.6, bpm=120, bars=2, steps=16)),
            ('pad', dict(root=174.6, bpm=84, bars=8, chord_ratios=[1, 1.26, 1.5, 2], shimmer=0.15))]
    for i, (kind, p) in enumerate(beds):
        if kind == 'pad': x = bed_pad(**p)
        elif kind == 'pulse': x = bed_pulse(**p)
        elif kind == 'drone': x = bed_drone(**p)
        else: x = bed_arp(**p)
        write(f'bed4-{kind}-{i + 1:02d}.wav', x, 'bed-' + kind, dict(p))
    with open(PARAMS, 'w') as f:
        json.dump({'sample_rate': SR, 'files': LOG}, f, indent=1)
    print('wrote', len(LOG), 'files')


if __name__ == '__main__':
    main()
