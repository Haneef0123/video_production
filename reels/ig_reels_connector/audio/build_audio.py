"""Cues + sound design for ig_reels_connector, built from the picture timeline (words.json + shots).

Writes audio/cues.json and audio/design.json for earshot's real-sound mix.py.

Palette: Motionix UI clicks/pops for the cards and slots, one deep whoosh family for cuts, house impacts for the
two type slams. Every cue is a visible action: a cut, a row landing, a chip appearing, the wire drawing, a check.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
FPS = 30
W = json.load(open(os.path.join(REEL, 'words.json')))
META = json.load(open(os.path.join(REEL, 'build', 'meta.json')))
DUR = META['frames'] / FPS

norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def ref(k):
    w, _, n = k.partition('#')
    c = 0
    for i, x in enumerate(W):
        if norm(x['w']) == norm(w):
            c += 1
            if c == (int(n) if n else 1):
                return i, x
    raise KeyError(k)


def at(k):
    return ref(k)[1]['start']


def cut(k):
    i, x = ref(k)
    pe = W[i - 1]['end'] if i else 0.0
    return min(x['start'] - 0.15, pe + (x['start'] - pe) / 2)


ev = []


def add(t, kind, cid):
    ev.append({'f': round(t * FPS, 3), 'kind': kind, 'id': cid})


# ---- cuts (7): one swish per shot, never on frame 0
CUTS = [cut('and#1'), cut('claude#2'), cut('just'), cut('then'),
        cut('you#2'), cut('instead'), cut('want')]
for i, t in enumerate(CUTS):
    add(t, 'cut', f'cut{i + 2}')

# ---- shot 1: hook card
add(at('connector'), 'wire', 'wire:hook')
add(at('hooks'), 'chip', 'chip:hook-caption')

# ---- shot 2: connection
add(at('why'), 'notify', 'connect:why')
add(at('why') + 0.12, 'bell', 'bell:connect')

# ---- shot 3: can it read
add(at('read'), 'impact', 'stamp:x')
add(at('but'), 'wire', 'light:with')
add(at('connector#2'), 'wire', 'wire:second')
add(at('you'), 'tick', 'check:transcript')
add(at('you') + 0.12, 'tick', 'check:caption')
add(at('machine.'), 'chip', 'pill:machine')

# ---- shot 4: paste links
for k, cid in [('paste', 'link:01'), ('favorite', 'link:02'), ('competitors,', 'link:03')]:
    add(at(k), 'link', cid)
add(at('instantly'), 'data', 'pulling')
add(at('transcripts'), 'row', 'row:transcripts')
add(at('captions.'), 'row', 'row:captions')

# ---- shot 5: analysis
add(at('hooks,'), 'wire', 'band:hook')
add(at('storytelling,'), 'wire', 'band:story')
add(at('structure'), 'wire', 'band:structure')
add(at('patterns'), 'data', 'pattern:found')
add(at('patterns') + 0.12, 'chip', 'pattern:01')
add(at('behind'), 'chip', 'pattern:02')
add(at('successful'), 'chip', 'pattern:03')

# ---- shot 6: multi-reel
add(at('multiple'), 'wire', 'tiles:three')
add(at('find'), 'data', 'common:panel')
add(at('what'), 'chip', 'common:01')
add(at('have'), 'chip', 'common:02')
add(at('common,'), 'chip', 'common:03')
add(at('generate'), 'chip', 'ideas:label')
add(at('fresh'), 'row', 'idea:01')
add(at('viral#3'), 'row', 'idea:02')
add(at('ideas'), 'row', 'idea:03')
add(at('niche.'), 'notify', 'ideas:ready')

# ---- shot 7: the shift
add(at('guessing'), 'impact', 'strike:guessing')
add(at('reverse-engineering') - 0.65, 'swell', 'swell:reverse')
add(at('reverse-engineering'), 'slam', 'slam:reverse')
add(at("what's"), 'chip', 'line:viral')

# ---- shot 8: CTA — SCRIPT types over 0.30 s, then the slam
tk = at('SCRIPT')
for i in range(4):
    add(tk + i * 0.07, 'type', f'type:{i}')
add(tk + 0.30, 'key', 'slam:keyword')
add(tk + 0.62, 'notify', 'post:comment')
add(tk + 0.94, 'bell', 'link:sent')

ev.sort(key=lambda e: e['f'])
json.dump({'fps': FPS, 'total': META['frames'], 'events': ev},
          open(os.path.join(HERE, 'cues.json'), 'w'), indent=1)

S = lambda f: {'file': f'audio/sfx/{f}.wav', 'mono': True, 'norm_peak_db': -6.0,
               'fade_in': 0.001, 'fade_out': 0.012}
design = {
    '_doc': 'ig_reels_connector: Mixkit "Cat Walk" bed + Motionix UI bank + house impacts. Cues from words.json.',
    'duration': round(DUR, 3),
    'cues': 'audio/cues.json',
    'samples': {
        'click.a': {**S('click_a'), 'fade_out': 0.02},
        'click.b': {**S('click_b'), 'fade_out': 0.02},
        'click.c': {**S('click_c'), 'fade_out': 0.03},
        'click.beat': S('click_beat'),
        'pop.a': {**S('pop_a'), 'fade_out': 0.05},
        'pop.c': {**S('pop_c'), 'start': 0.0, 'end': 0.35, 'fade_out': 0.06},
        'tock': S('h_tock'),
        'tick.hi': {**S('h_tick_hi'), 'fade_out': 0.008},
        'tick.lo': {**S('h_tick'), 'fade_out': 0.008},
        'swish': {**S('h_swish'), 'fade_out': 0.03},
        'whoosh': {**S('h_whoosh'), 'fade_out': 0.05},
        'wire': {**S('ui_stretch'), 'fade_out': 0.05},
        'data': {**S('data_collect'), 'fade_out': 0.04},
        'notify': S('h_notify'),
        'bell': {**S('h_bell_e5'), 'fade_out': 0.06},
        'punch': S('h_punch'),
        'kick': S('h_kick'),
        'sub': {**S('h_sub'), 'fade_out': 0.05},
        'swell': {**S('h_revswell'), 'fade_out': 0.06},
    },
    'pools': {
        'cut': ['swish'],
        'link': ['click.a', 'click.b', 'click.c'],
        'row': ['pop.a', 'click.beat', 'tock'],
        'tick': ['tick.hi', 'click.b', 'tick.lo'],
        'chip': ['pop.a', 'tock', 'click.beat'],
        'wire': ['wire', 'swish'],
        'data': ['data'],
        'impact': ['punch'],
        'slam.kick': ['kick'],
        'slam.sub': ['sub'],
        'slam.punch': ['punch'],
        'key.kick': ['kick'],
        'key.sub': ['sub'],
        'key.punch': ['punch'],
        'notify': ['notify'],
        'bell': ['bell'],
        'type': ['click.b', 'click.a'],
        'swell': ['swell'],
    },
    'rules': [
        {'name': 'cut', 'match': {'kind': 'cut'}, 'pool': 'cut', 'mode': 'cycle',
         'gain_db': -20.0, 'pitch': [-0.6, 0.6], 'align': 'attack'},
        {'name': 'link', 'match': {'kind': 'link'}, 'pool': 'link', 'mode': 'cycle',
         'gain_db': -8.0, 'align': 'attack'},
        {'name': 'row', 'match': {'kind': 'row'}, 'pool': 'row', 'mode': 'cycle',
         'gain_db': -11.0, 'align': 'attack'},
        {'name': 'tick', 'match': {'kind': 'tick'}, 'pool': 'tick', 'mode': 'cycle',
         'gain_db': -13.0, 'align': 'attack'},
        {'name': 'chip', 'match': {'kind': 'chip'}, 'pool': 'chip', 'mode': 'cycle',
         'gain_db': -12.0, 'align': 'attack'},
        {'name': 'wire', 'match': {'kind': 'wire'}, 'pool': 'wire', 'mode': 'cycle',
         'gain_db': -16.0, 'align': 'attack'},
        {'name': 'data', 'match': {'kind': 'data'}, 'pool': 'data', 'mode': 'fixed',
         'gain_db': -15.0, 'align': 'attack'},
        {'name': 'impact', 'match': {'kind': 'impact'}, 'pool': 'impact', 'mode': 'fixed',
         'gain_db': -10.0, 'align': 'attack'},
        {'name': 'slam.kick', 'match': {'kind': 'slam'}, 'pool': 'slam.kick', 'mode': 'fixed',
         'gain_db': -13.0, 'align': 'attack'},
        {'name': 'slam.sub', 'match': {'kind': 'slam'}, 'pool': 'slam.sub', 'mode': 'fixed',
         'gain_db': -15.0, 'align': 'attack'},
        {'name': 'slam.punch', 'match': {'kind': 'slam'}, 'pool': 'slam.punch', 'mode': 'fixed',
         'gain_db': -18.0, 'align': 'attack'},
        {'name': 'key.kick', 'match': {'kind': 'key'}, 'pool': 'key.kick', 'mode': 'fixed',
         'gain_db': -16.0, 'align': 'attack'},
        {'name': 'key.sub', 'match': {'kind': 'key'}, 'pool': 'key.sub', 'mode': 'fixed',
         'gain_db': -18.0, 'align': 'attack'},
        {'name': 'key.punch', 'match': {'kind': 'key'}, 'pool': 'key.punch', 'mode': 'fixed',
         'gain_db': -22.0, 'align': 'attack'},
        {'name': 'notify', 'match': {'kind': 'notify'}, 'pool': 'notify', 'mode': 'fixed',
         'gain_db': -15.0, 'align': 'attack'},
        {'name': 'bell', 'match': {'kind': 'bell'}, 'pool': 'bell', 'mode': 'fixed',
         'gain_db': -14.0, 'align': 'attack'},
        {'name': 'type', 'match': {'kind': 'type'}, 'pool': 'type', 'mode': 'cycle',
         'gain_db': -10.0, 'align': 'attack'},
        {'name': 'swell', 'match': {'kind': 'swell'}, 'pool': 'swell', 'mode': 'fixed',
         'gain_db': -18.0, 'align': 'attack'},
    ],
    'music': {
        'file': 'audio/music/bed.wav', 'src_bpm': 129.49, 'target_bpm': 129.49, 'stretch': 'none',
        'segments': [{'src_from': 0.0, 'src_to': round(DUR, 3), 'at': 0.0, 'fade_in': 0.01, 'fade_out': 0.02}],
    },
    'buses': {'music': {'gain_db': -1.5, 'eq': {'peq': [[2000, 0.9, -2.0]]}}, 'sfx': {'gain_db': 16.0}},
    'master': {'lufs': -14.0, 'ceiling': 0.77},
}
json.dump(design, open(os.path.join(HERE, 'design.json'), 'w'), indent=1)
print(f'{len(ev)} cues -> audio/cues.json, design -> audio/design.json, duration {DUR:.2f}s')
from collections import Counter
print(' ', dict(Counter(e['kind'] for e in ev)))
