#!/usr/bin/env python3
"""Batch 6 explainer sound set: original synthesised transitions (wipes), rises, thuds, step ticks,
reveal chimes, pops, and four seamless loop beds for explainer scenes. Reuses the batch 4 helpers so
every file follows the same rules.

Run:  /opt/py/bin/python3 -I audio/generate6.py   (writes WAVs into audio/files and audio/params-batch6.json)
Output: 48 kHz mono 16-bit WAV. One-shots are peak-normalised to -3 dBFS. Beds are RMS-scaled to about -22 dBFS
and loop seamlessly: every tone and pattern is a whole number of cycles over the bed length.
"""
import json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import generate4 as g4  # batch 4 helpers (same sample rate, same synthesis rules)
from generate4 import SR, whoosh, riser, hit, tick, ui_pop, chime, bed_pad, bed_pulse, bed_drone, loop_len, rms_norm

OUT = os.path.join(HERE, 'files')
PARAMS = os.path.join(HERE, 'params-batch6.json')
rng = np.random.default_rng(20261226)
LOG = []


def write(name, x, family, params):
    path = os.path.join(OUT, name)
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    LOG.append({'file': name, 'family': family, 'params': params})


def main():
    os.makedirs(OUT, exist_ok=True)
    # Transition wipes: 6 (band-limited noise swells that carry a scene cut)
    wp = [(0.55, 300, 3600, 180, True, 1.8), (0.5, 3400, 260, 160, False, 1.7), (0.6, 500, 4200, 240, True, 2.0),
          (0.48, 2900, 380, 200, False, 1.6), (0.52, 800, 5200, 320, True, 1.9), (0.45, 2500, 420, 190, False, 1.8)]
    for i, (d, f0, f1, q, up, p) in enumerate(wp):
        write(f'sfx6-wipe-{i + 1:02d}.wav', whoosh(d, f0, f1, q, up, p), 'wipe', dict(d=d, f0=f0, f1=f1, hp=q, up=up, pow=p))
    # Rises: 4 (pitch and noise risers that build into a reveal)
    rs = [(1.6, 220, 1760, 0.25, 0.4), (2.0, 330, 2640, 0.3, 0.35), (1.2, 180, 1320, 0.2, 0.5), (2.4, 262, 2093, 0.35, 0.3)]
    for i, (d, f0, f1, nm, hm) in enumerate(rs):
        write(f'sfx6-rise-{i + 1:02d}.wav', riser(d, f0, f1, nm, hm), 'rise', dict(d=d, f0=f0, f1=f1, noise=nm, harm=hm))
    # Thuds: 4 (short low landings for a key number or heading)
    th = [(180, 60, 0.35, 0.12, 0.2, 0.6), (220, 70, 0.3, 0.1, 0.18, 0.5), (160, 52, 0.42, 0.14, 0.25, 0.7), (200, 64, 0.32, 0.11, 0.2, 0.55)]
    for i, (f0, f1, d, dec, ca, sb) in enumerate(th):
        write(f'sfx6-thud-{i + 1:02d}.wav', hit(f0, f1, d, dec, ca, sb), 'thud', dict(f0=f0, f1=f1, d=d, dec=dec, click=ca, sub=sb))
    # Step ticks: 8 (soft clock ticks for list steps and counters)
    tk = [(1200, 0.05, 0.02, 0.2), (1500, 0.05, 0.018, 0.22), (980, 0.06, 0.025, 0.18), (1320, 0.045, 0.016, 0.2),
          (1100, 0.05, 0.02, 0.24), (1650, 0.04, 0.014, 0.18), (900, 0.07, 0.028, 0.2), (1400, 0.05, 0.018, 0.22)]
    for i, (f, d, dec, ta) in enumerate(tk):
        write(f'sfx6-step-{i + 1:02d}.wav', tick(f, d, dec, ta), 'step', dict(f=f, d=d, dec=dec, tap=ta))
    # Reveal chimes: 6 (two- and three-partial bell chords for a finding or a summary)
    ch = [(784, [(1, 1), (2.0, 0.4), (3.0, 0.2)], 0.9), (659, [(1, 1), (1.5, 0.35), (2.0, 0.25)], 1.0),
          (988, [(1, 1), (2.0, 0.3), (4.0, 0.15)], 0.8), (523, [(1, 1), (1.25, 0.4), (2.0, 0.3)], 1.1),
          (880, [(1, 1), (2.5, 0.3), (3.0, 0.2)], 0.85), (698, [(1, 1), (2.0, 0.35), (2.5, 0.2)], 0.95)]
    for i, (f, pa, dec) in enumerate(ch):
        write(f'sfx6-reveal-{i + 1:02d}.wav', chime(f, pa, dec), 'reveal', dict(f=f, partials=pa, dec=dec))
    # Pops: 4 (short upward blips for a label or badge landing)
    pp = [(420, 980, 0.12, 0.05), (360, 880, 0.14, 0.06), (500, 1100, 0.1, 0.045), (460, 1040, 0.13, 0.05)]
    for i, (f0, f1, d, dec) in enumerate(pp):
        write(f'sfx6-pop-{i + 1:02d}.wav', ui_pop(f0, f1, d, dec), 'pop', dict(f0=f0, f1=f1, d=d, dec=dec))
    # Loop beds: 4 (seamless, explainer background tones)
    beds = [('pad', dict(root=196.0, bpm=88, bars=4, chord_ratios=[1.0, 1.25, 1.5], shimmer=0.12), 'bed6-pad-calm.wav'),
            ('pulse', dict(bpm=96, bars=4, f_kick=58.0, hat_amt=0.12), 'bed6-pulse-steady.wav'),
            ('drone', dict(root=110.0, bpm=80, bars=4, fifth=1.5), 'bed6-drone-news.wav'),
            ('pad', dict(root=262.0, bpm=100, bars=4, chord_ratios=[1.0, 1.2599, 1.5], shimmer=0.08), 'bed6-pad-bright.wav')]
    fns = {'pad': bed_pad, 'pulse': bed_pulse, 'drone': bed_drone}
    for kind, p, name in beds:
        x = fns[kind](**p)
        write(name, x, 'bed', dict(kind=kind, loop_seconds=round(loop_len(p.get('bpm', 88), p['bars']), 3), **p))
    with open(PARAMS, 'w') as f:
        json.dump(LOG, f, indent=1)
    print('wrote', len(LOG), 'files')


if __name__ == '__main__':
    main()
