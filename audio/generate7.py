#!/usr/bin/env python3
"""Batch 8 sound set: 112 original synthesised files for explainer and motion-graphics edits.
Families: whooshes, rises, impacts, clock ticks, UI clicks, chimes, glass dings, notifications,
stingers, pops, toggles, swipes, and six seamless loop beds. Reuses the batch 4 and batch 5 helpers,
so every file follows the same synthesis rules as the earlier batches.

Run:  /opt/py/bin/python3 -I audio/generate7.py   (writes WAVs into audio/files and audio/params-batch8.json)
Output: 48 kHz mono 16-bit WAV. One-shots are peak-normalised to -3 dBFS (never clipped). Beds are RMS-scaled
to about -22 dBFS and loop seamlessly (every tone and pattern is a whole number of cycles over the bed length).
"""
import json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import generate4 as g4
import generate5 as g5
from generate4 import SR, whoosh, riser, hit, tick, ui_pop, ui_toggle, chime, error_buzz, loop_len, rms_norm
from generate4 import bed_pad, bed_pulse, bed_drone, bed_arp, norm
from generate5 import glass, swipe, tap, notify, stinger, bed_tension, bed_bell, bed_lofi, bed_glow

OUT = os.path.join(HERE, 'files')
PARAMS = os.path.join(HERE, 'params-batch8.json')
LOG = []
PEAK_LIMIT = 0.98


def write(name, x, family, params):
    path = os.path.join(OUT, name)
    x = np.asarray(x, dtype=float)
    peak = float(np.max(np.abs(x))) if x.size else 0.0
    if peak > PEAK_LIMIT:
        x = x / peak * 10 ** (-3.0 / 20)  # pull any overshoot back under -3 dBFS
        peak = float(np.max(np.abs(x)))
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())
    LOG.append({'file': name, 'family': family, 'peak_dbfs': round(20 * np.log10(peak + 1e-12), 2), 'params': params})


def main():
    os.makedirs(OUT, exist_ok=True)

    # Whooshes: 16 (band-limited air sweeps for scene cuts and card moves)
    wh = [(0.42, 600, 3000, 200, True, 1.8), (0.6, 2600, 320, 170, False, 1.7), (0.7, 240, 2400, 150, True, 2.0),
          (0.38, 3200, 500, 210, False, 1.9), (0.5, 900, 4800, 260, True, 1.6), (0.46, 2000, 420, 190, False, 1.8),
          (0.65, 400, 3600, 230, True, 2.1), (0.33, 3800, 700, 180, False, 1.5), (0.55, 700, 2800, 140, True, 1.9),
          (0.48, 2200, 260, 160, False, 1.7), (0.4, 1100, 5400, 280, True, 1.8), (0.62, 3000, 900, 200, False, 2.0),
          (0.36, 500, 2200, 170, True, 1.6), (0.52, 2700, 600, 220, False, 1.8), (0.44, 800, 3900, 190, True, 1.7),
          (0.58, 3400, 380, 150, False, 2.0)]
    for i, (d, f0, f1, q, up, p) in enumerate(wh):
        write(f'sfx8-whoosh-{i + 1:02d}.wav', whoosh(d, f0, f1, q, up, p), 'whoosh', dict(d=d, f0=f0, f1=f1, hp=q, up=up, pow=p))

    # Rises: 8 (builds that lead into a number, a headline or a reveal)
    rs = [(1.1, 200, 1500, 0.22, 0.45), (1.8, 260, 2200, 0.28, 0.38), (2.2, 150, 1200, 0.18, 0.5), (1.5, 310, 2480, 0.3, 0.33),
          (2.8, 196, 1568, 0.25, 0.42), (1.3, 240, 1920, 0.2, 0.46), (2.0, 170, 1360, 0.32, 0.36), (1.7, 280, 1680, 0.24, 0.4)]
    for i, (d, f0, f1, nm, hm) in enumerate(rs):
        write(f'sfx8-rise-{i + 1:02d}.wav', riser(d, f0, f1, nm, hm), 'rise', dict(d=d, f0=f0, f1=f1, noise=nm, harm=hm))

    # Impacts: 8 (short landings for a stat, a title or a stamp)
    im = [(190, 58, 0.3, 0.1, 0.22, 0.55), (150, 46, 0.45, 0.16, 0.14, 0.75), (240, 72, 0.25, 0.09, 0.28, 0.45),
          (210, 64, 0.34, 0.12, 0.18, 0.6), (170, 50, 0.4, 0.13, 0.2, 0.7), (260, 80, 0.22, 0.08, 0.3, 0.4),
          (200, 55, 0.36, 0.11, 0.16, 0.65), (230, 68, 0.28, 0.1, 0.24, 0.5)]
    for i, (f0, f1, d, dec, ca, sb) in enumerate(im):
        write(f'sfx8-impact-{i + 1:02d}.wav', hit(f0, f1, d, dec, ca, sb), 'impact', dict(f0=f0, f1=f1, d=d, dec=dec, click=ca, sub=sb))

    # Clock ticks: 12 (counters, list steps and countdown beats)
    tk = [(1040, 0.045, 0.017, 0.2), (1260, 0.05, 0.019, 0.21), (880, 0.06, 0.024, 0.19), (1380, 0.04, 0.015, 0.23),
          (1180, 0.05, 0.02, 0.22), (1560, 0.038, 0.013, 0.18), (960, 0.055, 0.022, 0.2), (1320, 0.048, 0.018, 0.21),
          (1460, 0.042, 0.015, 0.24), (1100, 0.052, 0.02, 0.19), (1700, 0.036, 0.012, 0.17), (840, 0.065, 0.026, 0.22)]
    for i, (f, d, dec, ta) in enumerate(tk):
        write(f'sfx8-tick-{i + 1:02d}.wav', tick(f, d, dec, ta), 'tick', dict(f=f, d=d, dec=dec, tap=ta))

    # UI clicks: 12 (soft taps for buttons, chips and keyboard-style input)
    tp = [(1800, 0.03, 0.009, 0.28), (1500, 0.035, 0.01, 0.3), (2100, 0.028, 0.008, 0.26), (1650, 0.032, 0.011, 0.27),
          (1950, 0.03, 0.009, 0.25), (1350, 0.04, 0.012, 0.31), (2250, 0.026, 0.007, 0.24), (1720, 0.034, 0.01, 0.29),
          (1420, 0.038, 0.011, 0.28), (2000, 0.03, 0.008, 0.27), (1600, 0.033, 0.01, 0.26), (1880, 0.029, 0.009, 0.3)]
    for i, (f, d, dec, c) in enumerate(tp):
        write(f'sfx8-click-{i + 1:02d}.wav', tap(f, d, dec, c), 'click', dict(f=f, d=d, dec=dec, click=c))

    # Reveal chimes: 10 (bell chords for a finding, a verdict or a summary card)
    ch = [(698, [(1, 1), (2.0, 0.38), (3.0, 0.18)], 0.95), (784, [(1, 1), (2.5, 0.3), (4.0, 0.15)], 0.8),
          (587, [(1, 1), (2.0, 0.42), (2.76, 0.22)], 1.05), (932, [(1, 1), (1.5, 0.3), (3.0, 0.2)], 0.7),
          (494, [(1, 1), (2.0, 0.35), (4.0, 0.12)], 1.15), (1046, [(1, 1), (2.0, 0.28), (3.0, 0.22)], 0.6),
          (740, [(1, 1), (1.25, 0.32), (2.5, 0.2)], 0.9), (622, [(1, 1), (2.0, 0.4), (3.0, 0.25)], 1.0),
          (831, [(1, 1), (2.0, 0.3), (5.0, 0.1)], 0.75), (554, [(1, 1), (1.5, 0.36), (2.0, 0.24)], 1.1)]
    for i, (f, pa, dec) in enumerate(ch):
        write(f'sfx8-chime-{i + 1:02d}.wav', chime(f, pa, dec), 'chime', dict(f=f, partials=pa, dec=dec))

    # Glass dings: 8 (crystal taps for a checkmark or a saved state)
    gl = [(1568, 0.7, 0.42, [(1, 1), (2.4, 0.45), (4.9, 0.2)]), (1244, 0.6, 0.3, [(1, 1), (3.0, 0.3), (5.6, 0.1)]),
          (1975, 0.5, 0.22, [(1, 1), (2.1, 0.35), (4.2, 0.18)]), (1396, 0.65, 0.35, [(1, 1), (2.7, 0.4), (5.1, 0.14)]),
          (1661, 0.55, 0.26, [(1, 1), (1.9, 0.38), (3.8, 0.2)]), (1108, 0.8, 0.5, [(1, 1), (2.5, 0.32), (4.6, 0.16)]),
          (1865, 0.45, 0.2, [(1, 1), (2.2, 0.42), (4.4, 0.22)]), (1318, 0.7, 0.38, [(1, 1), (2.8, 0.28), (5.3, 0.12)])]
    for i, (f, d, dec, r) in enumerate(gl):
        write(f'sfx8-glass-{i + 1:02d}.wav', glass(f, d, dec, r), 'glass', dict(f=f, d=d, dec=dec, ratios=r))

    # Notifications: 6 (two- or three-note pings for alerts and reminders)
    nt = [([880, 1174], 0.1, 0.28), ([784, 987, 1318], 0.085, 0.24), ([1046, 784], 0.11, 0.26),
          ([698, 880, 1174], 0.09, 0.25), ([932, 1244], 0.1, 0.27), ([587, 784, 988], 0.095, 0.23)]
    for i, (notes, step, dec) in enumerate(nt):
        write(f'sfx8-notify-{i + 1:02d}.wav', notify(notes, step, dec), 'notify', dict(notes=notes, step=step, dec=dec))

    # Stingers: 6 (short musical logos for an intro, a verdict or an outro)
    st = [([392, 523, 659, 784], 0.12, 0.52, 0.22), ([330, 440, 554, 740], 0.11, 0.5, 0.26),
          ([523, 698, 880, 1046], 0.1, 0.46, 0.23), ([440, 587, 740, 880], 0.13, 0.55, 0.2),
          ([494, 659, 784, 988], 0.11, 0.48, 0.25), ([349, 523, 659, 880], 0.12, 0.58, 0.21)]
    for i, (notes, step, dec, bass) in enumerate(st):
        write(f'sfx8-sting-{i + 1:02d}.wav', stinger(notes, step, dec, bass), 'sting', dict(notes=notes, step=step, dec=dec, bass=bass))

    # Pops: 8 (short upward blips for a badge, label or chip landing)
    pp = [(450, 1010, 0.11, 0.045), (390, 910, 0.13, 0.05), (520, 1150, 0.095, 0.04), (480, 1060, 0.12, 0.048),
          (410, 960, 0.125, 0.052), (560, 1200, 0.09, 0.038), (440, 1000, 0.115, 0.046), (500, 1120, 0.1, 0.042)]
    for i, (f0, f1, d, dec) in enumerate(pp):
        write(f'sfx8-pop-{i + 1:02d}.wav', ui_pop(f0, f1, d, dec), 'pop', dict(f0=f0, f1=f1, d=d, dec=dec))

    # Toggles: 6 (two-note on and off switches)
    tg = [(880, 1320, 0.04, 0.035), (740, 1110, 0.05, 0.03), (1046, 1568, 0.03, 0.04),
          (660, 990, 0.06, 0.028), (988, 1480, 0.045, 0.032), (784, 1176, 0.05, 0.034)]
    for i, (fa, fb, gap, dec) in enumerate(tg):
        write(f'sfx8-toggle-{i + 1:02d}.wav', ui_toggle(fa, fb, gap, dec), 'toggle', dict(f_a=fa, f_b=fb, gap=gap, dec=dec))

    # Swipes: 6 (short band-limited drags for carousel and slide moves)
    sw = [(0.22, 1800, 300, 180, 1.8, -1), (0.24, 300, 1800, 170, 1.7, 1), (0.2, 2000, 500, 200, 1.9, -1),
          (0.26, 400, 2100, 160, 1.6, 1), (0.21, 2400, 600, 190, 1.8, -1), (0.23, 500, 2000, 210, 1.7, 1)]
    for i, (d, f0, f1, q, p, dr) in enumerate(sw):
        write(f'sfx8-swipe-{i + 1:02d}.wav', swipe(d, f0, f1, q, p, dr), 'swipe', dict(d=d, f0=f0, f1=f1, hp=q, pow=p, dir=dr))

    # Error and soft-alert buzzes: 2 (low, short, not harsh)
    for i, (f, d, dec) in enumerate([(220, 0.28, 0.12), (196, 0.34, 0.14)]):
        write(f'sfx8-error-{i + 1:02d}.wav', error_buzz(f, d, dec), 'error', dict(f=f, d=d, dec=dec))

    # Loop beds: 6 (seamless background tones for explainer and listicle scenes)
    beds = [('pad', dict(root=174.6, bpm=84, bars=4, chord_ratios=[1.0, 1.2, 1.5], shimmer=0.1), 'bed8-pad-soft.wav'),
            ('pulse', dict(bpm=104, bars=4, f_kick=52.0, hat_amt=0.1), 'bed8-pulse-light.wav'),
            ('drone', dict(root=98.0, bpm=76, bars=4, fifth=1.5), 'bed8-drone-deep.wav'),
            ('arp', dict(root=293.7, bpm=112, bars=4, steps=8), 'bed8-arp-clean.wav'),
            ('tension', dict(root=65.4, bpm=88, bars=4, grit=0.1), 'bed8-tension-low.wav'),
            ('glow', dict(root=233.1, bpm=92, bars=4, trem=0.18), 'bed8-glow-warm.wav')]
    fns = {'pad': bed_pad, 'pulse': bed_pulse, 'drone': bed_drone, 'arp': bed_arp, 'tension': bed_tension, 'glow': bed_glow}
    for kind, p, name in beds:
        x = rms_norm(fns[kind](**p))
        write(name, x, 'bed', dict(kind=kind, loop_seconds=round(loop_len(p.get('bpm', 88), p['bars']), 3), **p))

    with open(PARAMS, 'w') as f:
        json.dump(LOG, f, indent=1)
    print('wrote', len(LOG), 'files')


if __name__ == '__main__':
    main()
