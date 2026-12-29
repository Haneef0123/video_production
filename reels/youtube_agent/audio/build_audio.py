"""Audio for the YouTube Agent reel: Deep Urban bed + the wood-and-felt earshot palette, cut to this script's words."""
import json, os, sys, subprocess
import numpy as np, soundfile as sf
from scipy import signal

HERE = '/Users/haneefshaikh/Documents/Video_production/reels/youtube_agent'
AUD = os.path.join(HERE, 'audio')
SR = 48000
FPS = 30
META = json.load(open(os.path.join(HERE, 'build', 'meta.json')))
WORDS = json.load(open(os.path.join(HERE, 'words.json')))
N = int(META['frames']); DUR = N / FPS

def at(w, n=1):
    c = 0
    for x in WORDS:
        if x['w'].lower().strip('.,!?"') == w:
            c += 1
            if c == n: return float(x['start'])
    raise KeyError(w)

T_DROP = at('one', 2) - 0.12
T_BREAK = at('but') - 0.25
T_VIRAL = at('craziest')
T_CTA = at('comment') - 0.45

SRC = os.path.join(AUD, 'music', 'deep_urban_src.wav')
OUT = os.path.join(AUD, 'music', 'bed.wav')
VOICE = os.path.join(HERE, 'voice', 'voice_final.wav')

def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    assert sr == SR, (p, sr)
    return x

def lp(x, fc, order=4):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'lowpass', output='sos'), x, axis=0).astype('float32')

def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'highpass', output='sos'), x, axis=0).astype('float32')

def seg(x, a, b): return np.array(x[int(round(a * SR)):int(round(b * SR))], dtype='float32')

def xfade(a, b, n):
    n = min(n, len(a), len(b)); w = np.linspace(0, np.pi / 2, n)[:, None]
    a = a.copy(); b = b.copy(); a[-n:] *= np.cos(w); b[:n] *= np.sin(w)
    return a, b

def env(t, pts): return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

src = load(SRC)
n = int(round(DUR * SR)); t = np.arange(n) / SR
BAR = 1.9512
DROP_SRC, LIFT_SRC = 15.482, 62.31

intro = seg(src, DROP_SRC - T_DROP, DROP_SRC)                   # 9.1 s before the drop, filtered
groove = seg(src, DROP_SRC, DROP_SRC + (T_VIRAL - T_DROP))       # 9.1 -> 21.4
lift = seg(src, LIFT_SRC, LIFT_SRC + (DUR - T_VIRAL))
groove = np.pad(groove, ((0, max(0, int(round((T_VIRAL - T_DROP) * SR)) - len(groove))), (0, 0)))
g, l = xfade(groove, lift, int(0.06 * SR))
bed = np.concatenate([intro, g, l])[:n]
bed = np.pad(bed, ((0, max(0, n - len(bed))), (0, 0)))

dry = bed
lp1100, lp700, lp900 = lp(bed, 1100), lp(bed, 700), lp(bed, 900)
w_intro = env(t, [(-1, 1.0), (T_DROP - 0.03, 1.0), (T_DROP + 0.02, 0.0)])
w_break = env(t, [(T_BREAK - 0.18, 0.0), (T_BREAK, 1.0), (T_VIRAL - 0.02, 1.0), (T_VIRAL + 0.03, 0.0)])
w_cta = env(t, [(T_CTA - 0.25, 0.0), (T_CTA, 1.0), (DUR - 1.2, 1.0), (DUR - 0.6, 0.4)])
mix = dry + (lp1100 - dry) * w_intro[:, None] + (lp700 - dry) * w_break[:, None] + (lp900 - dry) * w_cta[:, None]

gain = -3.0 * w_break - 5.0 * w_cta - 1.5 * w_intro

v, vsr = sf.read(VOICE, dtype='float32')
if v.ndim > 1: v = v.mean(1)
if vsr != SR: v = signal.resample_poly(v, SR, vsr).astype('float32')
v = np.pad(v, (0, max(0, n - len(v))))[:n]
hop = int(0.01 * SR)
e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))
hot = (e > e.max() * 0.02).astype(np.float32)
w8 = 10 ** (-8 / 20); duck = np.empty(n, dtype=np.float32); gg = 1.0
dn = (1 - w8) / int(0.18 * SR); up = (1 - w8) / int(0.45 * SR)
for i in range(n):
    tgt = w8 if hot[i] else 1.0
    gg = max(tgt, gg - dn) if tgt < gg else min(tgt, gg + up)
    duck[i] = gg
gain += 20 * np.log10(duck)

fade = np.ones(n); a, b = int((DUR - 1.4) * SR), int(DUR * SR)
fade[a:b] = np.linspace(1, 0, b - a) ** 2; fade[b:] = 0
gain += 20 * np.log10(np.maximum(fade, 1e-6))
fi = int(0.35 * SR); gain[:fi] += 20 * np.log10(np.maximum(np.linspace(0, 1, fi) ** 0.5, 1e-6))

mix = mix * (10 ** (gain / 20))[:, None]
mix = hp(mix, 32)
mid = mix.mean(1, keepdims=True); mix = mid + (mix - mid) * 1.5
mix *= 10 ** (-3.0 / 20) / max(float(np.abs(mix).max()), 1e-9)
sf.write(OUT, mix, SR, subtype='FLOAT')
print(f'bed {len(mix)/SR:.2f}s  drop {T_DROP:.2f}  break {T_BREAK:.2f}  viral {T_VIRAL:.2f}  cta {T_CTA:.2f}')

# ---------------------------------------------------------------- cues
PAL = '../script_v12/audio_v14/var_b/sfx'
cues = []
def cue(kind, w, n=1, off=0.0):
    cues.append({'f': round((at(w, n) + off) * FPS, 2), 'kind': kind, 'id': f'{kind}:{w}{n}'})

for w in ['claude', 'youtube', 'free']: cue('hook', w)
cue('card', 'called'); cue('chip', '11'); cue('chip', 'skill', 1, 0.12)
cue('card', 'writes'); cue('ding', 'formulas')
cue('click', 'titles'); cue('chip', 'thumbnails')
cue('tick', 'edits'); cue('tick', 'videos')
cue('pop', 'comments'); cue('pop', 'strategy')
cue('riser', 'craziest', 1, -0.9); cue('slam', 'craziest')
cue('whoosh', 'virality', 1, -0.02)
cue('pop', 'finds'); cue('tick', 'breaks'); cue('chime', 'rebuilds')
cue('tick', 'seconds'); cue('click', 'paste'); cue('ding', 'link'); cue('ding2', 'done')
cue('hit', 'comment'); cue('key', 'agent', 2); cue('slam2', 'agent', 2, 0.28); cue('send', 'guide')
json.dump({'fps': FPS, 'total': N, 'events': sorted(cues, key=lambda c: c['f'])},
          open(os.path.join(AUD, 'cues.json'), 'w'), indent=0)
print('cues', len(cues))

# ---------------------------------------------------------------- design (wood-and-felt palette from variant 2)
S = {}
def s(name, f, **kw):
    d = {'file': f'{PAL}/{f}.wav', 'mono': True, 'norm_peak_db': -6.0, 'fade_in': 0.001}
    d.update(kw); S[name] = d

for i in range(4): s(f'pop.{i}', f'pop_{i}', fade_out=0.012)
s('tock', 'tock', fade_out=0.015); s('tick', 'tick', fade_out=0.01); s('click', 'click', fade_out=0.008)
for i in range(4): s(f'key.{i}', f'key_{i}', fade_out=0.02)
for i in range(6): s(f'bell.{i}', f'bell_{i}', fade_out=0.05)
s('kick', 'kick', fade_out=0.06); s('punch', 'punch', fade_out=0.06); s('sub', 'sub', fade_out=0.08)
s('snap', 'snap', fade_out=0.02); s('rev', 'revswell', mono=False, fade_out=0.05)
s('riser', 'riser', mono=False, fade_out=0.05); s('swish', 'swish', mono=False, fade_out=0.05)
s('zip', 'zip', fade_out=0.03); s('notify', 'notify', fade_out=0.05); s('final', 'final', end=2.05, fade_out=0.6)
s('paper', 'paper', mono=False, fade_out=0.05)

pools = {'pop': ['pop.0', 'pop.1', 'pop.2', 'pop.3'], 'key': ['key.0', 'key.1', 'key.2', 'key.3'],
         'bell': ['bell.0', 'bell.1', 'bell.2', 'bell.3'], 'rev': ['rev'], 'tick': ['tick'],
         'click': ['click'], 'notify': ['notify'], 'kick': ['kick'], 'punch': ['punch'], 'sub': ['sub'],
         'riser': ['riser'], 'swish': ['swish'], 'zip': ['zip'], 'final': ['final'], 'paper': ['paper'],
         'snap': ['snap'], 'tock': ['tock']}

for _k in ['bell.0', 'bell.4', 'bell.5']:
    pools[_k] = [_k]

def rule(name, kind, pool, **kw):
    d = {'name': name, 'match': {'kind': kind}, 'pool': pool}; d.update(kw); return d

rules = [
    rule('hook', 'hook', 'pop', mode='cycle', gain_db=-18.0, pitch_ramp=[0, 1.5]),
    rule('card', 'card', 'pop', mode='cycle', gain_db=-18.0),
    rule('chip', 'chip', 'tick', gain_db=-20.0, pitch_ramp=[0, 2]),
    rule('ding', 'ding', 'bell.0', gain_db=-17.0),
    rule('ding2', 'ding2', 'bell.4', gain_db=-17.0),
    rule('click', 'click', 'click', gain_db=-14.0),
    rule('tick', 'tick', 'tick', gain_db=-19.0, pitch_ramp=[0, 2]),
    rule('pop', 'pop', 'pop', mode='cycle', gain_db=-19.0, jitter_db=1),
    rule('riser', 'riser', 'riser', align='end', offset=-0.03, gain_db=-18.0),
    rule('slam', 'slam', 'punch', gain_db=-11.0),
    rule('slam2', 'slam2', 'sub', gain_db=-13.0),
    rule('whoosh', 'whoosh', 'rev', align='end', offset=-0.02, gain_db=-17.0),
    rule('chime', 'chime', 'bell.5', gain_db=-17.0),
    rule('hit', 'hit', 'punch', gain_db=-11.0),
    rule('key', 'key', 'key', mode='cycle', gain_db=-18.0, jitter_db=1.5, pitch=[-0.5, 0.5]),
    rule('send', 'send', 'notify', gain_db=-14.0),
]
design = {
    'duration': round(DUR, 4), 'cues': 'audio/cues.json',
    'samples': S, 'pools': pools, 'rules': rules,
    'music': {'file': 'audio/music/bed.wav', 'src_bpm': 123, 'target_bpm': 123, 'stretch': 'none', 'gain_db': 0.0,
              'segments': [{'src_from': 0, 'src_to': round(DUR, 3), 'at': 0, 'fade_in': 0.005, 'fade_out': 0.02,
                            'qa_ok': 'transients inside the licensed track'}]},
    'buses': {'music': {'gain_db': 0.0}, 'sfx': {'gain_db': 16.0}},
    'master': {'lufs': -14.0, 'ceiling': 0.72},
}
json.dump(design, open(os.path.join(AUD, 'design.json'), 'w'), indent=1)
print('design written')
