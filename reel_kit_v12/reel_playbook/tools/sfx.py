"""v12 sound design: voice + declared sound cues + counter ticks + music bed -> build/audio/mix_final.wav.

Usage (project root, after `cd reels/<name>/build && node render.js --cues`):
  .venv/bin/python reel_playbook/tools/sfx.py reels/<name>
  .venv/bin/python reel_playbook/tools/sfx.py reels/<name> --demo   # also writes build/audio/palette_demo.wav (every sound once)

Inputs: voice/voice_final.wav (house voiceover, untouched), build/sfx_cues.json (from the page's sfx()/typeSfx()/
stepSfx() calls), counters.json, build/meta.json, words.json, reel.json "bed".
Everything is synthesised in code (no sample files). Levels are dB relative to the voice peak with the voice at
-17.2 LUFS; the finished mix gets ONE plain gain toward -14 LUFS, stopped at -1 dBFS true peak (no limiter, no EQ on the
voice). With the house voice this lands near -20 LUFS (its peaks are sharp).

The palette (what each name sounds like, where v12 uses it):
  ding    pure E6 tone (1317 Hz), soft 0.1 s attack, ~0.35 s, dry      a new card / panel lands
  ding2   two notes B6 -> E6                                              "done" moments (done in seconds, DM sent)
  whoosh  bright noise, 10 ms attack, ~0.2 s                               a pill / card SLAMS in (not on cuts)
  thump   ~50 Hz sine, 24 ms attack, ~0.25 s                               a meter/counter maxing out
  swell   ~45 Hz sine rising for 0.21 s, ~0.5 s                            a big reveal (brand / logo moment)
  key     mechanical keyboard click                                       each typed character (typeSfx)
  step    short pure tone stepping up E6 F#6 G#6 B6 C#7 E7 (k = note)     one-by-one reveals (stepSfx)
  chime   small high bell (E7 + inharmonic partial)                       a pill or chip lands
  strike  pencil strike                                                   crossing something out
  click   mouse click (two parts)                                         copy / paste / button press / send
  latch   lock latch (three small clicks)                                 lock opens
  riser   soft tick cloud getting denser (needs dur)                      a progress bar filling
  chart   faint rising tone (needs dur)                                   a chart line drawing
  nope    soft two-note fall                                              something rejected / fading out
  send    quick rising chirp                                              message sent
Not used in v12 (owner rejected): pops on cuts or rows, whooshes on scene cuts, deep sub booms on keywords, an end
sting after the last word.
"""
import sys, os, re, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy import signal

reel = sys.argv[1]
cfg = json.load(open(os.path.join(reel, 'reel.json')))
NF = json.load(open(os.path.join(reel, 'build', 'meta.json')))['frames']
W = json.load(open(os.path.join(reel, 'words.json')))
v, SR = sf.read(os.path.join(reel, 'voice', 'voice_final.wav'))
if v.ndim > 1: v = v.mean(1)
N = int(round(NF / 30 * SR)); v = np.pad(v, (0, max(0, N - len(v))))[:N]
rng = np.random.default_rng(12)
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())

LEVELS = dict(ding=-16, ding2=-16, whoosh=-16, thump=-12, swell=-12, key=-27, step=-22, chime=-20, strike=-20,
              click=-19, latch=-16, riser=-26, chart=-28, nope=-20, send=-20)


# ---------------------------------------------------------------- synthesis helpers
def T(d): return np.arange(int(d * SR)) / SR
def E(t, a, tau): return np.minimum(1, t / max(a, 1e-6)) * np.exp(-np.maximum(t - a, 0) / tau)
def filt(x, kind, f):
    f = np.clip(np.atleast_1d(f) / (SR / 2), 1e-4, .95)
    return signal.sosfilt(signal.butter(2, f if len(f) > 1 else f[0], kind, output='sos'), x)
def tone(f, d, a, tau): t = T(d); return np.sin(2 * np.pi * f * t) * E(t, a, tau)
def at_sum(parts, d):
    out = np.zeros(int(d * SR))
    for x, s in parts: i = int(s * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out


# ---------------------------------------------------------------- the v12 palette
def ding(f=1317.0, d=0.45):
    t = T(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.1) * np.exp(-np.maximum(t - 0.1, 0) / 0.09)
def ding2(**_): return at_sum([(ding(1976, .4), 0), (ding(1317, .45), .18)], .75)
def whoosh(**_):
    t = T(0.22); return filt(filt(rng.standard_normal(len(t)), 'lowpass', 12000), 'highpass', 1000) * np.minimum(1, t / 0.01) * np.exp(-t / 0.06)
def thump(**_): t = T(.3); return np.sin(2 * np.pi * 50 * t) * E(t, .024, .08)
def swell(**_): t = T(.6); return np.sin(2 * np.pi * 45 * t) * E(t, .21, .12)
def key(**_):
    t = T(.035); return filt(rng.standard_normal(len(t)), 'highpass', 2500) * E(t, .0002, .003) + .5 * np.sin(2 * np.pi * rng.uniform(180, 230) * t) * E(t, .001, .012)
SCALE = [1318.5, 1480.0, 1661.2, 1975.5, 2217.5, 2637.0]
def step(k=0, **_):
    t = T(.12); f = SCALE[min(int(k), len(SCALE) - 1)]
    return (np.sin(2 * np.pi * f * t) + .15 * np.sin(4 * np.pi * f * t)) * E(t, .002, .03)
def chime(**_): t = T(.35); return (np.sin(2 * np.pi * 2637 * t) + .35 * np.sin(2 * np.pi * 2637 * 2.76 * t)) * E(t, .001, .08)
def strike(**_):
    t = T(.28); g = (np.sin(2 * np.pi * 22 * t) > 0) * 1.0
    return filt(rng.standard_normal(len(t)), 'bandpass', [2500, 8000]) * filt(g, 'lowpass', 60) * np.sin(np.pi * t / .28)
def click(**_):
    n = int(.006 * SR); c = lambda g: g * filt(rng.standard_normal(n), 'highpass', 2500) * E(T(.006), .0002, .001)
    return at_sum([(c(1), 0), (c(.6), .04)], .06)
def latch(**_): return at_sum([(tone(900, .05, .0003, .008), 0), (tone(160, .05, .0003, .02), .02), (tone(2600, .05, .0003, .006), .06)], .12)
def riser(dur=1.0, **_):
    out = np.zeros(int(max(dur, .2) * SR))
    for s in np.sort(rng.uniform(0, 1, int(28 * dur)) ** .6 * dur):
        x = tone(rng.uniform(1500, 5000), .04, .001, .012) * (s / dur); i = int(s * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out
def chart(dur=1.0, **_):
    t = T(max(dur, .2)); f = np.geomspace(600, 1250, len(t)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 2
def nope(**_):
    tri = lambda f: (2 / np.pi) * np.arcsin(np.sin(2 * np.pi * f * T(.35))) * E(T(.35), .004, .1)
    return at_sum([(tri(784), 0), (tri(587), .18)], .6)
def send(**_):
    t = T(.1); return np.sin(2 * np.pi * np.cumsum(np.geomspace(700, 2400, len(t))) / SR) * E(t, .002, .03)
PALETTE = dict(ding=lambda **_: ding(), ding2=ding2, whoosh=whoosh, thump=thump, swell=swell, key=key, step=step,
               chime=chime, strike=strike, click=click, latch=latch, riser=riser, chart=chart, nope=nope, send=send)


# ---------------------------------------------------------------- music bed (lo-fi, F# minor, drops on a cut)
def sweep(f0, f1, d, tau):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t / (d / 4)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * E(t, .002, tau)
def music_bed(n, t_drop, t_end, bpm=112):
    beat = 60 / bpm; out = np.zeros(n); Tn = n / SR
    CH = [[54, 57, 61, 64], [50, 54, 57, 62], [57, 61, 64, 69], [52, 56, 59, 64]]   # F#m D A E
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def add(x, t0, g=1.0):
        i = int(t0 * SR); x = x[:max(0, n - i)]; out[i:i + len(x)] += g * x
    def pluck(f): t = T(.45); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * E(t, .004, .16)
    k, tt = 0, 0.0
    while tt < Tn:
        ch = CH[int(tt / (4 * beat)) % 4]
        add(pluck(hz(ch[k % 4] + 12)), tt, .18)                                       # 8th-note arpeggio
        if tt >= t_drop:
            if k % 2 == 0: add(np.sin(2 * np.pi * hz(ch[0] - 24) * T(beat)) * E(T(beat), .01, .35), tt, .5)   # sub bass
            if k % 4 == 0: add(sweep(110, 45, .25, .07), tt, .55)                        # kick on 1 and 3
            hn = rng.standard_normal(int(.03 * SR))
            add(filt(hn, 'highpass', 6000) * E(T(.03), .0005, .008), tt + beat / 2 if k % 2 == 0 else tt, .12)   # hats
        tt += beat / 2; k += 1
    t = np.arange(n) / SR
    return out * np.clip((t_end - t) / 1.2, 0, 1) * np.clip(t / .3, 0, 1)


def word_time(k):
    if isinstance(k, (int, float)): return float(k)
    w, _, n = k.partition('#'); idx = [j for j, x in enumerate(W) if norm(x['w']) == norm(w)][int(n or 1) - 1]
    if idx == 0: return 0.0
    pe = W[idx - 1]['end']; return min(W[idx]['start'] - 0.15, pe + (W[idx]['start'] - pe) / 2)   # same as cut()


# ---------------------------------------------------------------- mix
m = pyln.Meter(SR)
vn = v * 10 ** ((-17.2 - m.integrated_loudness(v)) / 20)
vpeak = np.abs(vn).max()
fx = np.zeros(N)
def place(x, t0, rel):
    if not len(x) or np.abs(x).max() == 0: return
    x = x / np.abs(x).max() * vpeak * 10 ** (rel / 20); i = int(round(t0 * SR)); x = x[:max(0, N - i)]; fx[i:i + len(x)] += x

cues = json.load(open(os.path.join(reel, 'build', 'sfx_cues.json')))
unknown = sorted({c['name'] for c in cues} - set(PALETTE))
if unknown: raise SystemExit(f'unknown sound names in sfx_cues.json: {unknown}. Palette: {sorted(PALETTE)}')
for c in cues:
    place(PALETTE[c['name']](k=c.get('k', 0), dur=c.get('dur') or 1.0), c['t'], LEVELS[c['name']] + c.get('db', 0))

trng = np.random.default_rng(7)
counters = json.load(open(os.path.join(reel, 'counters.json'))) if os.path.exists(os.path.join(reel, 'counters.json')) else {}
ticks = np.zeros(N); nt = 0
for cn in counters.values():
    for k, s in enumerate(cn['steps']):
        last = k == len(cn['steps']) - 1; f = 2400 if last else 1800 + 110 * k; n = int(.04 * SR); t = np.arange(n) / SR
        x = (np.sin(2 * np.pi * f * t) * .5 + trng.standard_normal(n) * .35) * np.minimum(1, t / .0005) * np.exp(-t / .008) * (.4 if last else .3)
        i = int(round(s['t'] * SR)); ticks[i:i + n] += x[:N - i]; nt += 1

bc = {'on': True, 'drop': 0, 'level_db': -21, 'bpm': 112, 'fade': 1.5, **cfg.get('bed', {})}
bed = np.zeros(N)
if bc['on']:
    t_drop = word_time(bc['drop']); t_end = W[-1]['end'] + bc['fade']
    bed = music_bed(N, t_drop, t_end, bc['bpm'])
    speech = vn[np.abs(vn) > vpeak * .02]; srms = np.sqrt(np.mean(speech ** 2))
    a, b = int(max(t_drop, 0) * SR), int(W[-1]['end'] * SR)
    bed *= srms * 10 ** (bc['level_db'] / 20) / (np.sqrt(np.mean(bed[a:b] ** 2)) + 1e-12)

mix = vn + fx + ticks * .5 * 10 ** (-3.2 / 20) + bed
mix *= 10 ** ((-14.0 - m.integrated_loudness(mix)) / 20)
ad = os.path.join(reel, 'build', 'audio'); os.makedirs(ad, exist_ok=True)
tmp = os.path.join(ad, '_t.wav'); sf.write(tmp, mix, SR, subtype='FLOAT')
tp = subprocess.run(['ffmpeg', '-nostats', '-i', tmp, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
peak = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', tp)[-1]); os.remove(tmp)
held = 0.0
if peak > -1.0: held = peak + 1.0; mix *= 10 ** (-held / 20)
sf.write(os.path.join(ad, 'mix_final.wav'), mix, SR, subtype='PCM_24')
from collections import Counter
print('cues', dict(Counter(c['name'] for c in cues)), '| counter ticks', nt, '| bed', 'on (drop %.2f s)' % word_time(bc['drop']) if bc['on'] else 'off')
print('mix_final.wav  LUFS %.2f  (gain held back %.1f dB for the -1 dBFS true-peak cap)' % (m.integrated_loudness(mix), held))

if '--demo' in sys.argv:
    parts, s = [], 0.3
    for name in PALETTE:
        x = PALETTE[name](k=3, dur=1.2); x = x / np.abs(x).max() * .5; parts.append((x, s)); s += len(x) / SR + .5
    sf.write(os.path.join(ad, 'palette_demo.wav'), at_sum(parts, s + .3), SR, subtype='PCM_16')
    print('palette_demo.wav: ' + ', '.join(PALETTE))
