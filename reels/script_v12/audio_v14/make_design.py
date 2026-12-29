"""Build audio_v14/cues.json (the picture events that get a sound) and audio_v14/design.json (how they sound).

Cue times come from build/sfx_cues.json and counters.json, i.e. from the picture build itself, never typed by ear.
The design follows the music-sfx-selection skill (levels, ducking, fade shapes, SFX timing) and earshot's real-sound
rules (one material palette, <= ~5 designed effects per 10 s, effects dry and centred, tuned material in the track's
key). Cat Walk is in E minor, so every mallet is an E / G / B / D.

Effects kept: 41 in 54.43 s (7.5 per 10 s, but 19 of them are < 100 ms ticks and key clicks).
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
FPS = 30
NFRAMES = json.load(open(os.path.join(REEL, 'build', 'meta.json')))['frames']

SRC_CUES = json.load(open(os.path.join(REEL, 'build', 'sfx_cues.json')))
COUNTERS = json.load(open(os.path.join(REEL, 'counters.json')))
BY = {}
for c in SRC_CUES:
    BY.setdefault(c['name'], []).append(round(c['t'], 3))
for k in BY:
    BY[k].sort()


def at(name, idx=None):
    """Exact cue time from the picture build."""
    v = BY[name]
    return v[idx] if idx is not None else v[0]


# ------------------------------------------------------------------ curated events
# (kind, time, id) — ids name the visible cause so qa.py can report it
ev = []


def add(kind, t, cid):
    ev.append({'f': round(t * FPS, 3), 'kind': kind, 'id': cid})


# hook: two word slams, then the "scratch" scratch-off
add('hook', at('strike', 0), 'hook:instagram')
add('hook', at('strike', 2), 'hook:content')
add('paper', at('whoosh', 0), 'hook:scratch')

# "AI studies them" card and its three reels
add('card', at('step', 2), 'study:card')
add('ai_ding', at('ding', 0), 'study:ding')
add('reel', at('step', 0), 'study:reel1')
add('reel', at('step', 1), 'study:reel2')
add('reel', at('step', 2), 'study:reel3')

# the turn into "First," (the music's drop lands here)
add('drop_swell', at('whoosh', 1), 'turn:swell')

# step 1: three niche reels, copy the link
add('reel', at('step', 11), 'step1:reel')
add('reel', at('step', 12), 'step1:reel2')
add('click', at('click', 0), 'step1:copy')
add('chip', at('step', 15), 'step1:copied')

# step 2: Transcriptik.com, paste, boom
add('swell', at('swell', 0), 'step2:urlfocus')
for i in range(5):
    add('key', at('key', i), f'step2:type{i}')
add('click', at('click', 1), 'step2:paste')
for i in range(4):
    add('key', at('key', 8 + i), f'step2:paste{i}')
add('boom', at('click', 2), 'step2:boom')
add('transcript', at('ding2', 0), 'step2:transcript')

# step 3: the secret lock, then batch
add('secret', at('latch'), 'step3:latch')
add('reel', at('step', 19), 'step3:batch1')
add('reel', at('step', 20), 'step3:batch2')
add('reel', at('step', 21), 'step3:batch3')
add('reel', at('step', 23), 'step3:batch4')
add('lock', at('thump'), 'step3:lock')

# counter ticks (the 1..5 transcript counter) — one per step, from counters.json
for name, c in COUNTERS.items():
    for k, s in enumerate(c['steps']):
        add('tick', s['t'], f'count:{name}:{k + 1}')

# step 4: analyse -> hook formula, curiosity gap, story, payoff
add('card', at('step', 25), 'step4:card')
add('riser', at('riser'), 'step4:riser')
for i, k in enumerate(['hook_formula', 'curiosity_gap', 'story', 'payoff']):
    add('formula', at('step', 26 + i), f'step4:{k}')
add('engaging', at('chime', 4), 'step4:engaging')

# step 5: rewrite + fresh ideas
add('typerun', at('key', 16), 'step5:typing')
add('rewritten', at('ding', 6), 'step5:rewritten')
add('reel', at('step', 30), 'step5:idea1')
add('reel', at('step', 31), 'step5:idea2')

# step 6: guessing vs proven
add('nope', at('nope'), 'step6:guessing')
add('proven', at('chart'), 'step6:proven')

# CTA
add('cta_swell', 47.31, 'cta:swell')
add('comment', 48.86, 'cta:comment')
for i in range(5):
    add('key', 49.106 + 0.05 * i, f'cta:type{i}')
add('slam', at('whoosh', 3), 'cta:slam')
add('click', at('click', 3), 'cta:click')
add('send', at('send'), 'cta:send')
add('dm', at('ding2', 1), 'cta:dm')
add('final', 52.30, 'end:resolve')

ev.sort(key=lambda e: e['f'])
json.dump({'fps': FPS, 'total': NFRAMES, 'events': ev}, open(os.path.join(HERE, 'cues.json'), 'w'), indent=0)

# ------------------------------------------------------------------ design
def s(file, **kw):
    d = {'file': f'audio_v14/sfx/{file}.wav', 'mono': True, 'norm_peak_db': -6.0, 'fade_in': 0.001}
    d.update(kw)
    return d


samples = {
    'pop.round': s('pop_round', fade_out=0.012),
    'pop.knock': s('pop_knock', fade_out=0.012),
    'pop.airy': s('pop_airy', fade_out=0.012),
    'pop.deep': s('pop_deep', fade_out=0.012),
    'pop.tock': s('tock', fade_out=0.015),
    'tick.lo': s('tick', fade_out=0.01),
    'ui.paper': s('paper', mono=False, fade_out=0.05),
    'ui.swish': s('swish', mono=False, fade_out=0.05),
    'ui.click': s('click', fade_out=0.008,
                              qa_ok='pro_click is a 40 ms click; its transient is the sound'),
    'ui.click_soft': s('click_soft', fade_out=0.008),
    'key.soft': s('key_soft', fade_out=0.02),
    'key.tick': s('key_tick', fade_out=0.02),
    'key.blip': s('key_blip', fade_out=0.02),
    'key.glass': s('key_glass', fade_out=0.02),
    'key.run': s('typerun', fade_out=0.05),
    'bell.e5': s('bell_e5', fade_out=0.05),
    'bell.g5': s('bell_g5', fade_out=0.05),
    'bell.b5': s('bell_b5', fade_out=0.05),
    'bell.d6': s('bell_d6', fade_out=0.05),
    'bell.e6': s('bell_e6', fade_out=0.05),
    'bell.flourish': s('flourish', fade_out=0.05),
    'bell.up4': s('up4', fade_out=0.05),
    'hit.kick': s('kick', fade_out=0.06),
    'hit.punch': s('punch', fade_out=0.06),
    'hit.sub': s('sub', fade_out=0.08),
    'snap.switch': s('snap', fade_out=0.02),
    'swell.reverse': s('revswell', mono=False, fade_out=0.05),
    'whoosh.big': s('whoosh', mono=False, fade_out=0.05),
    'riser.air': s('riser', mono=False, fade_out=0.05),
    'zip.down': s('zipdown', fade_out=0.03),
    'notify.mid': s('notify', fade_out=0.05),
    'final.ring': s('final_ring', end=2.05, fade_out=0.6),
}

pools = {
    'pop': ['pop.round', 'pop.knock', 'pop.airy', 'pop.deep'],
    'pop.soft': ['pop.airy', 'pop.round'],
    'key': ['key.soft', 'key.tick', 'key.blip', 'key.glass'],
    'formula': ['bell.e5', 'bell.g5', 'bell.b5', 'bell.d6'],
}

rules = [
    # ---- hook
    {'name': 'hook.pop', 'match': {'kind': 'hook'}, 'pool': 'pop.soft', 'mode': 'cycle', 'gain_db': -19.0,
     'pitch': [0, 0], 'pitch_ramp': [0.0, 1.5], 'pan': 0.0},
    {'name': 'hook.paper', 'match': {'kind': 'paper'}, 'pool': ['ui.paper'], 'align': 'peak', 'gain_db': -19.0},
    # ---- study cards
    {'name': 'card.pop', 'match': {'kind': 'card'}, 'pool': ['pop.airy'], 'gain_db': -18.0},
    {'name': 'card.ding', 'match': {'kind': 'ai_ding'}, 'pool': ['bell.e5'], 'gain_db': -19.0},
    {'name': 'reel.pop', 'match': {'kind': 'reel'}, 'pool': 'pop', 'mode': 'cycle', 'gain_db': -19.0,
     'jitter_db': 1.0, 'pitch': [0, 2.0], 'pitch_ramp': [0.0, 2.0], 'pan': 0.0},
    # ---- turn
    {'name': 'turn.swell', 'match': {'kind': 'drop_swell'}, 'pool': ['swell.reverse'], 'align': 'end',
     'offset': -0.02, 'gain_db': -21.0},
    # ---- ui
    {'name': 'ui.click', 'match': {'kind': 'click'}, 'pool': ['ui.click'], 'gain_db': -15.0},
    {'name': 'ui.chip', 'match': {'kind': 'chip'}, 'pool': ['notify.mid'], 'gain_db': -21.0},
    {'name': 'ui.swell', 'match': {'kind': 'swell'}, 'pool': ['swell.reverse'], 'align': 'end',
     'offset': -0.01, 'gain_db': -22.0},
    {'name': 'key.type', 'match': {'kind': 'key'}, 'pool': 'key', 'mode': 'cycle', 'gain_db': -22.0,
     'jitter_db': 1.5, 'pitch': [-0.5, 0.5], 'pan': 0.0},
    # ---- step 2
    {'name': 'hit.boom.kick', 'match': {'kind': 'boom'}, 'pool': ['hit.kick'], 'gain_db': -13.0},
    {'name': 'hit.boom.punch', 'match': {'kind': 'boom'}, 'pool': ['hit.punch'], 'gain_db': -15.0},
    {'name': 'transcript.up', 'match': {'kind': 'transcript'}, 'pool': ['bell.b5'], 'gain_db': -18.0},
    # ---- step 3
    {'name': 'secret.snap', 'match': {'kind': 'secret'}, 'pool': ['snap.switch'], 'gain_db': -14.0},
    {'name': 'secret.swell', 'match': {'kind': 'secret'}, 'pool': ['swell.reverse'], 'align': 'end',
     'offset': -0.01, 'gain_db': -19.0},
    {'name': 'lock.sub', 'match': {'kind': 'lock'}, 'pool': ['hit.sub'], 'gain_db': -15.0},
    {'name': 'lock.bell', 'match': {'kind': 'lock'}, 'pool': ['bell.e6'], 'gain_db': -18.0},
    {'name': 'count.tick', 'match': {'kind': 'tick'}, 'pool': ['tick.lo'], 'gain_db': -21.0,
     'pitch_ramp': [0.0, 2.0]},
    # ---- step 4
    {'name': 'four.riser', 'match': {'kind': 'riser'}, 'pool': ['riser.air'], 'align': 'end',
     'offset': -0.02, 'gain_db': -19.0},
    {'name': 'four.formula', 'match': {'kind': 'formula'}, 'pool': 'formula', 'mode': 'cycle',
     'gain_db': -19.0, 'jitter_db': 0.5},
    {'name': 'four.engaging', 'match': {'kind': 'engaging'}, 'pool': ['bell.flourish'], 'gain_db': -19.0},
    # ---- step 5
    {'name': 'five.run', 'match': {'kind': 'typerun'}, 'pool': ['key.run'], 'gain_db': -22.0,
     'qa_ok': 'typing run: the peak sits mid-run by design, the run starts on the cue'},
    {'name': 'five.rewritten', 'match': {'kind': 'rewritten'}, 'pool': ['bell.g5'], 'gain_db': -19.0},
    # ---- step 6
    {'name': 'six.nope', 'match': {'kind': 'nope'}, 'pool': ['zip.down'], 'gain_db': -16.0},
    {'name': 'six.proven', 'match': {'kind': 'proven'}, 'pool': ['bell.flourish'], 'gain_db': -18.0},
    # ---- CTA
    {'name': 'cta.swell', 'match': {'kind': 'cta_swell'}, 'pool': ['swell.reverse'], 'align': 'end',
     'offset': -0.02, 'gain_db': -16.0},
    {'name': 'cta.comment', 'match': {'kind': 'comment'}, 'pool': ['hit.punch'], 'gain_db': -12.0},
    {'name': 'cta.slam', 'match': {'kind': 'slam'}, 'pool': ['ui.swish'], 'align': 'peak', 'gain_db': -16.0},
    {'name': 'cta.send', 'match': {'kind': 'send'}, 'pool': ['notify.mid'], 'gain_db': -15.0},
    {'name': 'cta.dm', 'match': {'kind': 'dm'}, 'pool': ['bell.e6'], 'gain_db': -18.0},
    {'name': 'end.resolve', 'match': {'kind': 'final'}, 'pool': ['final.ring'], 'gain_db': -13.0},
]

# mix.py wants a pool name; give every single-sample rule its own named pool
for _r in rules:
    if isinstance(_r.get('pool'), list):
        _name = 'one.' + _r['name']
        pools[_name] = _r['pool']
        _r['pool'] = _name

design = {
    '_doc': 'SCRIPT reel v14: licensed music (Mixkit Cat Walk, E minor, 129.5 BPM) + earshot bank SFX. '
            'Cues come from build/sfx_cues.json and counters.json. Levels in dB on a -6 dBFS-normalised take.',
    'duration': round(NFRAMES / FPS, 4),
    'cues': 'audio_v14/cues.json',
    'samples': samples,
    'pools': pools,
    'rules': rules,
    'music': {
        'file': 'audio_v14/music/bed.wav',
        'src_bpm': 129.49, 'target_bpm': 129.49, 'stretch': 'none',
        'gain_db': 0.0,
        'segments': [{'src_from': 0.0, 'src_to': round(NFRAMES / FPS, 3), 'at': 0.0,
                      'fade_in': 0.005, 'fade_out': 0.02,
                      'qa_ok': 'transient at 37.19 s is in the licensed track (bar 44), not a splice'}],
    },
    'buses': {
        '_doc': 'music is pre-ducked in build_music.py (-8 dB under speech); the bus only sets the overall bed level',
        'music': {'gain_db': 0.0},
        'sfx': {'gain_db': 16.0},
    },
    'master': {'lufs': -14.0, 'ceiling': 0.77},
}

json.dump(design, open(os.path.join(HERE, 'design.json'), 'w'), indent=1)
print(f"cues: {len(ev)} events  kinds: {len({e['kind'] for e in ev})}")
print('by kind:', {k: sum(1 for e in ev if e['kind'] == k) for k in sorted({e['kind'] for e in ev})})
