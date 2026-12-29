"""Cues + sound design for claude_plugins_30, built from the picture timeline (words.json + counters.json).

Writes audio/cues.json and audio/design.json for earshot's real-sound mix.py.
Palette: one material family (plastic/wood UI pops), felt ticks for numbers, one low hit for the stamp and the slam.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
FPS = 30
W = json.load(open(os.path.join(REEL, 'words.json')))
META = json.load(open(os.path.join(REEL, 'build', 'meta.json')))
C = json.load(open(os.path.join(REEL, 'counters.json')))
DUR = META['frames'] / FPS

norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def at(k):
    w, _, n = k.partition('#')
    c = 0
    for i, x in enumerate(W):
        if norm(x['w']) == norm(w):
            c += 1
            if c == (int(n) if n else 1):
                return x['start']
    raise KeyError(k)


def cut(k):
    w, _, n = k.partition('#')
    c = 0
    for i, x in enumerate(W):
        if norm(x['w']) == norm(w):
            c += 1
            if c == (int(n) if n else 1):
                pe = W[i - 1]['end'] if i else 0.0
                return min(x['start'] - 0.15, pe + (x['start'] - pe) / 2)
    raise KeyError(k)


ROWS = ['superpowers,', 'matt', 'ecc,', 'karpathy', 'ponytail', 'agent',
        'graphify,', 'agent#2', 'understand#2', 'last', 'career', 'rea.',
        'ui/ux', 'taste,', 'archify,', 'impeccable,', 'ppt', 'diagram',
        'skills#4', 'openmontage,', 'hyperframes,', 'humanizer,', 'i', 'marketing']
CUTS = [cut("i've"), cut('if'), cut('it'), cut('if#2'), cut('for'), cut('and#5'),
        cut('now#2'), cut('so#3'), cut('and#8'), cut('comment')]

ev = []


def add(t, kind, cid):
    ev.append({'f': round(t * FPS, 3), 'kind': kind, 'id': cid})


for i, t in enumerate(CUTS):
    add(t, 'cut', f'cut{i + 1}')
for i, k in enumerate(ROWS):
    add(at(k), 'row', f'row{i + 1:02d}:{k}')
for s in C.get('stars', {}).get('steps', []):
    add(s['t'], 'tick', 'counter')
add(at('noise.'), 'stamp', 'stamp:noise')
add(at('plugins#2') + 0.30, 'slam', 'slam:keyword')
add(at('links.'), 'chip', 'chip:link-sent')
add(at('one#2'), 'lift', 'pick:lift')

ev.sort(key=lambda e: e['f'])
json.dump({'fps': FPS, 'total': META['frames'], 'events': ev}, open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)

S = lambda f: {'file': f'audio/sfx/{f}.wav', 'mono': True, 'norm_peak_db': -6.0, 'fade_in': 0.001, 'fade_out': 0.012}
design = {
    '_doc': 'claude_plugins_30: Mixkit "Cat Walk" bed + earshot bank SFX. Cues come from words.json/counters.json.',
    'duration': round(DUR, 3),
    'cues': 'audio/cues.json',
    'samples': {
        'pop.round': S('pop_round'), 'pop.knock': S('pop_knock'), 'pop.airy': S('pop_airy'),
        'pop.deep': S('pop_deep'), 'pop.tock': {**S('tock'), 'fade_out': 0.02},
        'tick.hi': {**S('tick_hi'), 'fade_out': 0.008}, 'tick.lo': {**S('tick'), 'fade_out': 0.008},
        'ui.swish': {**S('swish'), 'fade_out': 0.03}, 'ui.whoosh': {**S('whoosh'), 'fade_out': 0.04},
        'hit.kick': S('kick'), 'hit.sub': {**S('sub'), 'fade_out': 0.05}, 'hit.punch': S('punch'),
        'notify.mid': S('notify'), 'lift.riser': {**S('riser'), 'fade_out': 0.04},
        'lift.swell': {**S('revswell'), 'fade_out': 0.05},
    },
    'pools': {
        'cut': ['ui.swish', 'ui.whoosh'],
        'row': ['pop.round', 'pop.knock', 'pop.tock', 'pop.airy'],
        'tick': ['tick.hi', 'tick.lo'],
        'stamp': ['hit.punch'],
        'slam': ['hit.kick', 'hit.sub'],
        'chip': ['notify.mid'],
        'lift': ['lift.riser', 'lift.swell'],
    },
    'rules': [
        {'name': 'cut', 'match': {'kind': 'cut'}, 'pool': 'cut', 'mode': 'cycle', 'gain_db': -24.0,
         'pitch': [-1.0, 1.0], 'align': 'peak'},
        {'name': 'row', 'match': {'kind': 'row'}, 'pool': 'row', 'mode': 'cycle', 'gain_db': -21.0,
         'pitch': [-1.0, 1.0], 'align': 'attack'},
        {'name': 'tick', 'match': {'kind': 'tick'}, 'pool': 'tick', 'mode': 'cycle', 'gain_db': -22.0,
         'align': 'attack'},
        {'name': 'stamp', 'match': {'kind': 'stamp'}, 'pool': 'stamp', 'mode': 'fixed', 'gain_db': -15.0,
         'align': 'peak'},
        {'name': 'slam', 'match': {'kind': 'slam'}, 'pool': 'slam', 'mode': 'cycle', 'gain_db': -15.0,
         'align': 'peak'},
        {'name': 'chip', 'match': {'kind': 'chip'}, 'pool': 'chip', 'mode': 'fixed', 'gain_db': -22.0,
         'align': 'attack'},
        {'name': 'lift', 'match': {'kind': 'lift'}, 'pool': 'lift', 'mode': 'fixed', 'gain_db': -24.0,
         'align': 'attack'},
    ],
    'music': {
        'file': 'audio/music/bed.wav', 'src_bpm': 129.49, 'target_bpm': 129.49, 'stretch': 'none',
        'segments': [{'src_from': 0.0, 'src_to': round(DUR, 3), 'at': 0.0, 'fade_in': 0.005, 'fade_out': 0.02}],
    },
    'buses': {'music': {'gain_db': 0.0}, 'sfx': {'gain_db': 16.0}},
    'master': {'lufs': -14.0, 'ceiling': 0.77},
}
json.dump(design, open(os.path.join(HERE, 'design.json'), 'w'), indent=1)
print(f'{len(ev)} cues -> audio/cues.json, design -> audio/design.json, duration {DUR:.2f}s')
for k in ['cut', 'row', 'tick']:
    print(' ', k, sum(1 for e in ev if e['kind'] == k))
