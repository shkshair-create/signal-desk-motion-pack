#!/usr/bin/env python3
"""Original sound effects and loop beds, synthesized from scratch (no samples).

Run:  python3 audio/generate.py  (writes WAV files and audio/params.json next to this script)
Each entry in SPECS lists its generating parameters; the same numbers are written to params.json.
Output: 48 kHz mono, 16-bit WAV. SFX are peak-normalised to -3 dBFS (headroom for true peak). Beds are scaled to a
target loudness and loop seamlessly (all tones are whole-cycle over the bed length).
"""
import json, os, wave, sys
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'files')
rng = np.random.default_rng(20261223)


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, dec=None, curve=3.0):
    """Attack then exponential decay envelope over n samples."""
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    if dec:
        k = np.arange(n) / SR
        e = e * np.exp(-k / dec)
    return e


def onepole_lp(x, fc_start, fc_end=None):
    """One-pole low-pass with optional cutoff sweep (Hz)."""
    fc_end = fc_end or fc_start
    y = np.zeros_like(x)
    prev = 0.0
    n = len(x)
    fcs = np.linspace(fc_start, fc_end, n)
    a = 1 - np.exp(-2 * np.pi * fcs / SR)
    for i in range(n):
        prev = prev + a[i] * (x[i] - prev)
        y[i] = prev
    return y


def onepole_hp(x, fc):
    return x - onepole_lp(x, fc)


def sweep_sine(f0, f1, d, curve='exp'):
    t = t_axis(d)
    if curve == 'exp':
        f = f0 * (f1 / f0) ** (t / d)
    else:
        f = f0 + (f1 - f0) * t / d
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph)


def normalise_peak(x, dbfs=-1.0):
    peak = np.max(np.abs(x)) or 1.0
    return x * (10 ** (dbfs / 20) / peak)


def tone(f, d, harm=(1.0,), a=0.005, dec=0.6):
    t = t_axis(d)
    s = sum(h * np.sin(2 * np.pi * f * (i + 1) * t) for i, h in enumerate(harm))
    return s * env(len(t), a, dec)


# ---------- sound effects ----------
def whoosh(p):
    d = p['dur']; n = int(d * SR)
    x = rng.standard_normal(n)
    x = onepole_lp(x, p['f0'], p['f1'])
    x = onepole_hp(x, p['hp'])
    e = np.sin(np.linspace(0, np.pi, n)) ** p.get('shape', 1.5)
    return x * e

def riser(p):
    d = p['dur']; n = int(d * SR)
    x = rng.standard_normal(n)
    x = onepole_hp(onepole_lp(x, 800, 9000), 300)
    s = sweep_sine(p['f0'], p['f1'], d)
    e = np.linspace(0.05, 1, n) ** 2
    return (0.6 * x + 0.5 * s) * e

def impact(p):
    d = p['dur']; t = t_axis(d)
    f = p['f0'] * np.exp(-t * p['drop'])
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / p['decay'])
    n = rng.standard_normal(len(t)) * np.exp(-t / 0.05) * p.get('noise', 0.25)
    return body + onepole_lp(n, 2500)

def thud(p):
    d = p['dur']; t = t_axis(d)
    f = p['f0'] * np.exp(-t * 14)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / p['decay'])

def click(p):
    d = p['dur']; t = t_axis(d)
    n = rng.standard_normal(len(t)) * np.exp(-t / p['decay'])
    return onepole_hp(n, p['hp'])

def chime(p):
    out = np.zeros(int(p['dur'] * SR))
    for i, f in enumerate(p['freqs']):
        s = tone(f, p['dur'] - i * 0.09, harm=(1, 0.25, 0.08), a=0.003, dec=p['decay'])
        out[i * int(0.09 * SR): i * int(0.09 * SR) + len(s)] += s[:len(out) - i * int(0.09 * SR)]
    return out

def blip(p):
    parts = []
    for i, f in enumerate(p['freqs']):
        t = t_axis(p['step'])
        s = np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t) * 0.3
        parts.append(s * env(len(t), 0.002, None))
    return np.concatenate(parts)

def glitch(p):
    d = p['dur']; n = int(d * SR)
    x = rng.standard_normal(n)
    hold = int(SR / p['rate'])
    crushed = np.repeat(x[::hold], hold)[:n]
    crushed = np.round(crushed * p['steps']) / p['steps']
    return crushed * np.exp(-np.linspace(0, 4, n))

def ping(p):
    d = p['dur']
    return tone(p['f'], d, harm=(1, 0.5, 0.2, 0.08), a=0.002, dec=p['decay'])

def cinematic_bass(p):
    d = p['dur']; t = t_axis(d)
    f = p['f0'] * (p['f1'] / p['f0']) ** (np.clip(t / d, 0, 1))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2) / SR)
    tail = onepole_lp(rng.standard_normal(len(t)), 1200) * np.exp(-t / 0.9) * 0.5
    return s * np.exp(-t / p['decay']) + tail

def logo_sting(p):
    d = p['dur']; t = t_axis(d)
    out = np.zeros(len(t))
    for i, f in enumerate(p['freqs']):
        st = int(i * 0.18 * SR)
        s = tone(f, d - i * 0.18, harm=(1, 0.3, 0.1), a=0.02, dec=1.1)
        out[st:st + len(s)] += s[:len(out) - st] * 0.8
    sweep = sweep_sine(200, 2400, 1.2) * np.linspace(0, 1, int(1.2 * SR)) ** 3
    out[:len(sweep)] += sweep * 0.25
    return out

def tap(p):
    d = p['dur']; t = t_axis(d)
    body = np.sin(2 * np.pi * p['f'] * t) * np.exp(-t / 0.02)
    return body * 0.6 + click({'dur': d, 'decay': 0.01, 'hp': 2000})


# ---------- loop beds (length L seconds, whole-cycle periodic) ----------
def bed_pulse(p):
    L = p['len']; t = t_axis(L); bpm = p['bpm']; beat = 60 / bpm
    n = len(t)
    out = np.zeros(n)
    for k in range(int(round(L / beat))):
        st = int(k * beat * SR)
        seg = tone(p['kick_f'], min(0.35, beat), harm=(1,), a=0.001, dec=0.09)
        out[st:st + len(seg)] += seg[:max(0, n - st)] * 0.7
    pad_f = p['pad']
    for f in pad_f:
        out += 0.12 * np.sin(2 * np.pi * f * t) * (0.7 + 0.3 * np.sin(2 * np.pi * (1 / L) * t))
    hats = onepole_hp(rng.standard_normal(n), 6000) * 0.05
    for k in range(int(round(L / (beat / 2)))):
        st = int(k * beat / 2 * SR)
        seg = hats[st:st + int(0.04 * SR)] * np.exp(-np.arange(min(len(hats) - st, int(0.04 * SR))) / (0.01 * SR))
        out[st:st + len(seg)] += seg
    return out

def bed_pad(p):
    L = p['len']; t = t_axis(L); out = np.zeros(len(t))
    for ch in p['chords']:
        for f in ch:
            out += 0.08 * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * t / L))
    return out * (0.6 + 0.4 * np.sin(2 * np.pi * t / L * 2)) ** 1

def bed_drone(p):
    L = p['len']; t = t_axis(L); out = np.zeros(len(t))
    for f in p['freqs']:
        out += 0.22 * np.sin(2 * np.pi * f * t)
    pulse = (np.sin(2 * np.pi * (p['pulse_hz'] * L) * t / L) > 0.92) * 1.0
    thump = onepole_lp(rng.standard_normal(len(t)), 300) * pulse * 0.35
    return out + thump

def bed_arp(p):
    L = p['len']; t = t_axis(L); out = np.zeros(len(t))
    step = p['step']; notes = p['notes']; k = 0
    st = 0.0
    while st < L:
        f = notes[k % len(notes)]
        seg = tone(f, min(step * 0.9, L - st), harm=(1, 0.3), a=0.003, dec=0.22)
        i0 = int(st * SR); out[i0:i0 + len(seg)] += seg[:len(out) - i0] * 0.35
        st += step; k += 1
    return out


SPECS = [
    ('sfx-whoosh-soft', 'whoosh', dict(dur=1.2, f0=400, f1=5000, hp=120, shape=1.6)),
    ('sfx-whoosh-fast', 'whoosh', dict(dur=0.55, f0=900, f1=7000, hp=300, shape=2.0)),
    ('sfx-whoosh-down', 'whoosh', dict(dur=1.0, f0=4000, f1=250, hp=60, shape=1.4)),
    ('sfx-riser-2s5', 'riser', dict(dur=2.5, f0=110, f1=880)),
    ('sfx-impact-deep', 'impact', dict(dur=1.6, f0=120, drop=2.2, decay=0.45)),
    ('sfx-stamp-thud', 'thud', dict(dur=0.45, f0=180, decay=0.09)),
    ('sfx-click-slam', 'click', dict(dur=0.25, decay=0.012, hp=900)),
    ('sfx-tick-counter', 'tap', dict(dur=0.06, f=1800)),
    ('sfx-chime-ok', 'chime', dict(dur=1.6, freqs=[880, 1108, 1318], decay=0.5)),
    ('sfx-alert-blip', 'blip', dict(freqs=[1046, 1318], step=0.09)),
    ('sfx-glitch-burst', 'glitch', dict(dur=0.6, rate=5200, steps=5)),
    ('sfx-swoosh-up-bright', 'whoosh', dict(dur=0.7, f0=2000, f1=9000, hp=500, shape=1.2)),
    ('sfx-page-flip', 'whoosh', dict(dur=0.45, f0=1500, f1=3500, hp=900, shape=2.4)),
    ('sfx-shutter-pair', 'click', dict(dur=0.35, decay=0.02, hp=1500)),
    ('sfx-notify-ping', 'ping', dict(dur=1.2, f=1320, decay=0.35)),
    ('sfx-tap-keyboard', 'tap', dict(dur=0.05, f=2600)),
    ('sfx-pop-bubble', 'riser', dict(dur=0.22, f0=300, f1=900)),
    ('sfx-bass-hit-cinematic', 'cinematic_bass', dict(dur=2.2, f0=110, f1=38, decay=0.8)),
    ('sfx-logo-sting', 'logo_sting', dict(dur=2.6, freqs=[392, 523, 659, 784])),
    ('sfx-countdown-beep', 'ping', dict(dur=0.5, f=880, decay=0.2)),
    ('bed-news-pulse-120', 'bed_pulse', dict(len=16, bpm=120, kick_f=70, pad=[110, 165, 220])),
    ('bed-calm-pad-16s', 'bed_pad', dict(len=16, chords=[[220, 277, 330], [196, 247, 294], [175, 220, 262]])),
    ('bed-tense-drone-16s', 'bed_drone', dict(len=16, freqs=[55, 82.5, 110], pulse_hz=4)),
    ('bed-bright-arp-16s', 'bed_arp', dict(len=16, step=0.25, notes=[523, 659, 784, 659, 587, 740, 880, 740])),
    # Batch 2: same generators, new parameter sets
    ('sfx-whoosh-cinema-long', 'whoosh', dict(dur=2.2, f0=200, f1=3000, hp=80, shape=1.8)),
    ('sfx-whoosh-micro', 'whoosh', dict(dur=0.25, f0=3000, f1=8000, hp=900, shape=2.6)),
    ('sfx-whoosh-down-deep', 'whoosh', dict(dur=1.4, f0=2500, f1=90, hp=40, shape=1.2)),
    ('sfx-whoosh-left', 'whoosh', dict(dur=0.5, f0=1200, f1=4200, hp=400, shape=2.2)),
    ('sfx-riser-4s', 'riser', dict(dur=4.0, f0=60, f1=1200)),
    ('sfx-riser-short-1s', 'riser', dict(dur=1.0, f0=400, f1=1600)),
    ('sfx-riser-down-1s5', 'riser', dict(dur=1.5, f0=1400, f1=200)),
    ('sfx-impact-light', 'impact', dict(dur=0.9, f0=160, drop=1.6, decay=0.25)),
    ('sfx-impact-news-hit', 'impact', dict(dur=1.2, f0=95, drop=2.6, decay=0.35)),
    ('sfx-thud-soft', 'thud', dict(dur=0.6, f0=120, decay=0.14)),
    ('sfx-thud-stamp-heavy', 'thud', dict(dur=0.35, f0=220, decay=0.06)),
    ('sfx-click-soft', 'click', dict(dur=0.18, decay=0.02, hp=600)),
    ('sfx-click-mechanical', 'click', dict(dur=0.12, decay=0.006, hp=1800)),
    ('sfx-tap-lower', 'tap', dict(dur=0.07, f=900)),
    ('sfx-tap-tick-fast', 'tap', dict(dur=0.035, f=3400)),
    ('sfx-chime-bright', 'chime', dict(dur=2.0, freqs=[1046, 1318, 1568], decay=0.6)),
    ('sfx-chime-warm', 'chime', dict(dur=1.4, freqs=[523, 659, 784], decay=0.45)),
    ('sfx-chime-two-note', 'chime', dict(dur=0.9, freqs=[660, 990], decay=0.35)),
    ('sfx-blip-triple', 'blip', dict(freqs=[1318, 1318, 1760], step=0.07)),
    ('sfx-blip-rising', 'blip', dict(freqs=[784, 988, 1174, 1568], step=0.06)),
    ('sfx-glitch-short', 'glitch', dict(dur=0.3, rate=7400, steps=4)),
    ('sfx-glitch-long', 'glitch', dict(dur=1.2, rate=3600, steps=8)),
    ('sfx-ping-soft', 'ping', dict(dur=0.9, f=660, decay=0.3)),
    ('sfx-ping-high', 'ping', dict(dur=0.7, f=1760, decay=0.22)),
    ('sfx-bass-hit-short', 'cinematic_bass', dict(dur=1.1, f0=140, f1=50, decay=0.6)),
    ('sfx-bass-drop-long', 'cinematic_bass', dict(dur=3.2, f0=160, f1=30, decay=1.0)),
    ('sfx-logo-sting-short', 'logo_sting', dict(dur=1.4, freqs=[523, 659, 784])),
    ('sfx-logo-sting-deep', 'logo_sting', dict(dur=3.2, freqs=[196, 294, 392, 587])),
    ('sfx-tap-double', 'tap', dict(dur=0.12, f=1500)),
    ('sfx-pop-soft', 'riser', dict(dur=0.15, f0=500, f1=1100)),
    ('bed-news-pulse-90', 'bed_pulse', dict(len=16, bpm=90, kick_f=60, pad=[98, 147, 196])),
    ('bed-news-pulse-140', 'bed_pulse', dict(len=16, bpm=140, kick_f=80, pad=[123, 185, 247])),
    ('bed-calm-pad-minor-16s', 'bed_pad', dict(len=16, chords=[[220, 262, 330], [175, 220, 262], [165, 196, 247]])),
    ('bed-tense-drone-low-16s', 'bed_drone', dict(len=16, freqs=[41.2, 61.7, 82.4], pulse_hz=2)),
    ('bed-bright-arp-fast-16s', 'bed_arp', dict(len=16, step=0.125, notes=[659, 784, 988, 784, 740, 880, 1046, 880])),
    ('bed-bright-arp-slow-16s', 'bed_arp', dict(len=16, step=0.5, notes=[392, 494, 587, 494])),
    # Batch 3: same generators, new parameter sets (appended so earlier files are unchanged)
    ('sfx-whoosh-mid-soft', 'whoosh', dict(dur=0.9, f0=600, f1=3800, hp=200, shape=1.8)),
    ('sfx-whoosh-up-long', 'whoosh', dict(dur=2.0, f0=300, f1=6000, hp=150, shape=1.7)),
    ('sfx-whoosh-right', 'whoosh', dict(dur=0.5, f0=4200, f1=1200, hp=350, shape=2.2)),
    ('sfx-whoosh-down-short', 'whoosh', dict(dur=0.4, f0=3000, f1=300, hp=120, shape=1.9)),
    ('sfx-whoosh-airy', 'whoosh', dict(dur=1.6, f0=1500, f1=7500, hp=700, shape=2.8)),
    ('sfx-whoosh-heavy', 'whoosh', dict(dur=1.8, f0=250, f1=1400, hp=50, shape=1.2)),
    ('sfx-riser-2s', 'riser', dict(dur=2.0, f0=200, f1=1400)),
    ('sfx-riser-8s', 'riser', dict(dur=8.0, f0=40, f1=900)),
    ('sfx-riser-tension-3s', 'riser', dict(dur=3.0, f0=80, f1=600)),
    ('sfx-impact-tiny', 'impact', dict(dur=0.5, f0=220, drop=2.0, decay=0.15)),
    ('sfx-impact-boom', 'impact', dict(dur=2.0, f0=70, drop=1.8, decay=0.6, noise=0.4)),
    ('sfx-impact-metal', 'impact', dict(dur=1.0, f0=900, drop=3.0, decay=0.2)),
    ('sfx-thud-wood', 'thud', dict(dur=0.4, f0=260, decay=0.07)),
    ('sfx-thud-deep', 'thud', dict(dur=0.9, f0=80, decay=0.25)),
    ('sfx-click-tiny', 'click', dict(dur=0.08, decay=0.004, hp=2400)),
    ('sfx-click-wood', 'click', dict(dur=0.15, decay=0.015, hp=500)),
    ('sfx-tick-clock', 'tap', dict(dur=0.04, f=2200)),
    ('sfx-tick-slow', 'tap', dict(dur=0.09, f=700)),
    ('sfx-tap-soft-low', 'tap', dict(dur=0.1, f=500)),
    ('sfx-chime-soft', 'chime', dict(dur=1.2, freqs=[698, 880, 1046], decay=0.4)),
    ('sfx-chime-fanfare', 'chime', dict(dur=2.4, freqs=[523, 659, 784, 1046], decay=0.6)),
    ('sfx-chime-error', 'chime', dict(dur=0.9, freqs=[330, 277], decay=0.35)),
    ('sfx-blip-down', 'blip', dict(freqs=[1174, 880, 659], step=0.08)),
    ('sfx-blip-ui-tap', 'blip', dict(freqs=[1500], step=0.05)),
    ('sfx-blip-ui-confirm', 'blip', dict(freqs=[988, 1318], step=0.06)),
    ('sfx-glitch-tape', 'glitch', dict(dur=0.8, rate=2400, steps=6)),
    ('sfx-glitch-digital', 'glitch', dict(dur=0.45, rate=9000, steps=3)),
    ('sfx-ping-tick', 'ping', dict(dur=0.3, f=1900, decay=0.08)),
    ('sfx-ping-bell', 'ping', dict(dur=1.6, f=988, decay=0.9)),
    ('sfx-ping-low', 'ping', dict(dur=0.8, f=440, decay=0.4)),
    ('sfx-bass-stinger', 'cinematic_bass', dict(dur=1.5, f0=120, f1=44, decay=0.5)),
    ('sfx-logo-sting-bright', 'logo_sting', dict(dur=2.0, freqs=[659, 831, 988, 1319])),
    ('sfx-countdown-tick', 'tap', dict(dur=0.12, f=1200)),
    ('bed-soft-pulse-100', 'bed_pulse', dict(len=16, bpm=100, kick_f=65, pad=[110, 165, 247])),
    ('bed-pulse-hype-150', 'bed_pulse', dict(len=16, bpm=150, kick_f=90, pad=[146, 220, 293])),
    ('bed-tense-drone-mid-16s', 'bed_drone', dict(len=16, freqs=[65.4, 98, 130.8], pulse_hz=3)),
    ('bed-calm-pad-major-16s', 'bed_pad', dict(len=16, chords=[[262, 330, 392], [220, 277, 330], [196, 247, 294]])),
    ('bed-bright-arp-80-16s', 'bed_arp', dict(len=16, step=0.75, notes=[523, 659, 784, 988])),
    ('bed-arp-minor-slow-16s', 'bed_arp', dict(len=16, step=0.5, notes=[440, 523, 659, 523])),
]

FN = {
    'whoosh': whoosh, 'riser': riser, 'impact': impact, 'thud': thud, 'click': click, 'tap': tap,
    'chime': chime, 'blip': blip, 'glitch': glitch, 'ping': ping, 'cinematic_bass': cinematic_bass,
    'logo_sting': logo_sting, 'bed_pulse': bed_pulse, 'bed_pad': bed_pad, 'bed_drone': bed_drone, 'bed_arp': bed_arp,
}


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


def main():
    os.makedirs(OUT, exist_ok=True)
    params = []
    for name, fn, p in SPECS:
        x = FN[fn](p)
        x = x - np.mean(x)
        if name.startswith('bed-'):
            x = x * (0.085 / (np.sqrt(np.mean(x ** 2)) + 1e-9))
            x = np.clip(x, -0.89, 0.89)  # guard only; QA reports any clipped samples
        else:
            x = normalise_peak(x, -3.0)
        path = os.path.join(OUT, name + '.wav')
        write_wav(path, x)
        params.append({'file': 'files/' + name + '.wav', 'generator': fn, 'params': p, 'seconds': round(len(x) / SR, 3), 'kind': 'bed' if name.startswith('bed-') else 'sfx', 'sample_rate': SR, 'channels': 1})
    with open(os.path.join(HERE, 'params.json'), 'w') as f:
        json.dump(params, f, indent=2)
    print('wrote', len(params), 'files')


if __name__ == '__main__':
    sys.exit(main())
