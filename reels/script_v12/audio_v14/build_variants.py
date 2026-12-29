"""Build 5 scored versions of the SCRIPT reel: 5 licensed tracks x 5 SFX palettes.

Each version keeps the same picture, voice and cue list (62 events from build/sfx_cues.json + counters.json).
What changes: the music track (with its own bar grid and drop) and the material family of the effects.

Music edit rule (same as v15):
  intro   = the 9.27 s immediately BEFORE the track's drop, low-passed 1.1 kHz  (filter opens on the drop)
  groove  = from the drop, an integer number of the track's own bars, as close to 29.3 s as possible
  lift    = a loud bar-aligned section later in the same track, run to the end of the film
  rides   = "secret" 20.35-22.30 LP 600 + -3 dB, "Comment" 48.80-52.60 LP 900 + -6 dB, exp fade 53.0-54.43
  duck    = -8 dB under speech, 180 ms attack / 450 ms release

Usage: .venv/bin/python reels/script_v12/audio_v14/build_variants.py [a b c d e]
"""
import json
import os
import subprocess
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
REEL = os.path.dirname(HERE)
ROOT = os.path.abspath(os.path.join(REEL, '..', '..'))      # Video_production
SR = 48000
FPS = 30
NFRAMES = 1633
DUR = NFRAMES / FPS
T_DROP = 9.27
SECRET = (20.35, 22.30)
CTA = (48.80, 52.60)
END_FADE = (53.0, DUR)

EARSHOT = '/Users/haneefshaikh/Documents/Video_production/tools/earshot/.venv/bin/python'
MIX = '/Users/haneefshaikh/Documents/Video_production/tools/earshot/skills/real-sound/scripts/mix.py'
MASTER = '/Users/haneefshaikh/Documents/Video_production/tools/earshot/skills/real-sound/scripts/master.py'
FFMPEG = '/opt/homebrew/bin/ffmpeg'

# ---------------------------------------------------------------- tracks (measured)
# drop: the track's loudest entry; lift_src: a loud bar-aligned section used after the groove
TRACKS = {
    'a': dict(name='Cat Walk', artist='Arulo', bpm=129.49, bar=1.8534, drop=29.309, groove_bars=16,
              lift_src=88.619, mood='house', file='cat_walk_src.wav'),
    'b': dict(name='Deep Urban', artist='Eugenio Mininni', bpm=123.0, bar=1.9512, drop=15.482, groove_bars=15,
              lift_src=62.31, mood='deep house', file='deep_urban_src.wav'),
    'c': dict(name='Golden Storm', artist='Diego Nava', bpm=129.2, bar=1.8576, drop=15.122, groove_bars=8,
              lift_src=44.58, mood='EDM', file='golden_storm_src.wav'),
    'd': dict(name='Rising Forest', artist='Diego Nava', bpm=123.0, bar=1.9512, drop=46.452, groove_bars=15,
              lift_src=62.05, mood='melodic house', file='rising_forest_src.wav'),
    'e': dict(name='Ramp It Up', artist='Ahjay Stelino', bpm=117.5, bar=2.0426, drop=16.625, groove_bars=15,
              lift_src=34.71, mood='tech underscore', file='ramp_it_up_src.wav'),
}

# ---------------------------------------------------------------- palettes
# role -> (bank id, pitch, render notes)
PALETTES = {
    'a': dict(   # crisp / tech: the v15 palette
        label='crisp tech',
        pop=['pro_pop_in/round', 'pro_pop_in/knock', 'pro_pop_in/airy', 'pro_pop_in/deep'],
        tock='knock/plastic', tick='hover_tick/mid', tick_hi='hover_tick/detent',
        click='pro_click/mouse', click_soft='pro_click/soft',
        keys=['pro_typing_key/soft', 'pro_typing_key/tick', 'pro_typing_key/blip', 'pro_typing_key/glass'],
        run='pro_typing_run/soft',
        bells=[('mallet/celesta', 'E5'), ('mallet/celesta', 'G5'), ('mallet/celesta', 'B5'),
               ('mallet/celesta', 'D6'), ('mallet/celesta', 'E6'), ('mallet/flourish', 'E5')],
        kick=('cut_hit/kick', 'E1'), punch=('cut_hit/punch', 'E1'), sub=('cut_hit/sub', 'E1'),
        snap='fit/snap/switch_flip', revswell='reverse_swell/short', whoosh='pro_whoosh_big/tonal',
        riser='pro_riser/air_gate', zip='pro_zip/down', notify=('notify/mid_tine', 'E6'),
        swish='swish/bright', final=('pluck/kalimba_ring', 'E5'), trim_db=0.0),
    'b': dict(   # wood and felt: warm, acoustic, no glass
        label='wood and felt',
        pop=['fit/pop/mouth_plop', 'knock/wood', 'fit/pop/lip_pop', 'knock/plastic'],
        tock='knock/wood', tick='fit/tick/domino', tick_hi='knock/desk',
        click='pro_tap/knock', click_soft='pro_tap/soft',
        keys=['fit/key/medium', 'fit/key/thock', 'fit/key/lubed', 'fit/key.space/thock_space'],
        run='pro_typing_run/soft',
        bells=[('mallet/marimba', 'E4'), ('mallet/marimba', 'G4'), ('mallet/pluck', 'B4'),
               ('mallet/marimba', 'D5'), ('mallet/pluck', 'E5'), ('mallet/flourish', 'E4')],
        kick=('cut_hit/kick', 'E1'), punch=('fit/hit/bamboo_tok', None), sub=('cut_hit/rumble', 'E1'),
        snap='fit/snap/switch_flip', revswell='reverse_swell/short', whoosh='whoosh_big/thump',
        riser='pro_riser/roll', zip='downlifter/tape', notify=('notify/mid_wood', None),
        swish='swish/cane', final=('mallet/pluck', 'E4'), trim_db=-1.0),
    'c': dict(   # digital: data, zips, glass clicks; glitch only on the turn
        label='digital glitch',
        pop=['pro_pop/tink', 'pro_pop/boop', 'pro_pop/chirp', 'pro_pop/bloop'],
        tock='knock/snap', tick='pro_hover_tick/glass', tick_hi='pro_hover_tick/ping',
        click='pro_click/glass', click_soft='pro_click/tink',
        keys=['pro_typing_key/blip', 'pro_typing_key/tick', 'pro_typing_key/glass', 'pro_typing_key/crackle'],
        run='pro_typing_run/blip',
        bells=[('pro_notify/ding_1822', None), ('mallet/glock', 'G6'), ('mallet/glock', 'B6'),
               ('mallet/celesta', 'D6'), ('mallet/celesta', 'E6'), ('pro_shimmer/m3', None)],
        kick=('pro_sub_drop/quick', 'E1'), punch=('glitch/hit', None), sub=('pro_sub_drop/low', 'E1'),
        snap='fit/snap/switch_flip', revswell='reverse_swell/ring', whoosh='pro_zip/up',
        riser='pro_riser/nblips', zip='pro_zip/down', notify=('pro_notify/ding_2045', None),
        swish='swish/zing', final=('pro_logo_sting/taps_tone', None), trim_db=-1.5),
    'd': dict(   # glass and air: drips, glock, shimmer
        label='glass and air',
        pop=['drip/plink', 'drip/bubble', 'drip/drop', 'drip/tiny'],
        tock='fit/land.light/fingertip_book', tick='pro_hover_tick/soft', tick_hi='hover_tick/ping',
        click='pro_click/glass', click_soft='pro_click/soft',
        keys=['pro_typing_key/glass', 'pro_typing_key/soft', 'fit/land.light/finger_phone', 'pro_typing_key/tick'],
        run='pro_typing_run/glass',
        bells=[('mallet/glock', 'E6'), ('mallet/glock', 'G6'), ('mallet/glock', 'B6'),
               ('mallet/celesta', 'D6'), ('mallet/celesta', 'E6'), ('mallet/flourish', 'E6')],
        kick=('cut_hit/air', 'E1'), punch=('cut_hit/punch', 'E1'), sub=('cut_hit/sub', 'E1'),
        snap='fit/snap/switch_flip', revswell='reverse_swell/breath', whoosh='swipe/velvet',
        riser='pro_shimmer/m1', zip='downlifter/air_fall', notify=('pro_notify/ding_2045', None),
        swish='swish/soft', final=('pluck/kalimba_soft', 'E5'), trim_db=-1.0),
    'e': dict(   # sub and impact: heavy, cinematic
        label='sub and impact',
        pop=['knock/desk', 'knock/double', 'pro_pop_in/deep', 'knock/wood'],
        tock='knock/desk', tick='fit/tick/domino', tick_hi='knock/snap',
        click='pro_click/soft', click_soft='pro_click/soft',
        keys=['fit/key/thock', 'fit/key/medium', 'pro_typing_key/tick', 'fit/key/lubed'],
        run='pro_typing_run/standard',
        bells=[('mallet/marimba', 'E4'), ('mallet/marimba', 'G4'), ('mallet/celesta', 'B5'),
               ('mallet/celesta', 'D6'), ('mallet/celesta', 'E6'), ('mallet/flourish', 'E5')],
        kick=('cut_hit/kick', 'E1'), punch=('cut_hit/punch', 'E1'), sub=('cut_hit/sub', 'E1'),
        snap='fit/snap/switch_flip', revswell='whoosh_big/reverse', whoosh='whoosh_big/deep',
        riser='pro_riser/roll', zip='downlifter/sub_sink', notify=('notify/mid_tine', 'E6'),
        swish='swish/blade', final=('pluck/kalimba_ring', 'E5'), trim_db=-2.0),
}


# ---------------------------------------------------------------- helpers
def db(x):
    return 20 * np.log10(max(float(x), 1e-12))


def load(path):
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    assert sr == SR, (path, sr)
    return x


def lp(x, fc, order=4):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'lowpass', output='sos'), x, axis=0).astype('float32')


def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'highpass', output='sos'), x, axis=0).astype('float32')


def seg(x, a, b):
    return np.array(x[int(round(a * SR)):int(round(b * SR))], dtype='float32')


def xfade(a, b, n):
    n = min(n, len(a), len(b))
    w = np.linspace(0, np.pi / 2, n)[:, None]
    a = a.copy(); b = b.copy()
    a[-n:] *= np.cos(w); b[:n] *= np.sin(w)
    return a, b


def env(t, points):
    return np.interp(t, [p[0] for p in points], [p[1] for p in points])


def make_bed(track, out_path):
    src = load(os.path.join(HERE, 'music', track['file']))
    n = int(round(DUR * SR)); t = np.arange(n) / SR
    drop = track['drop']
    intro = seg(src, drop - T_DROP, drop)
    groove_len = track['groove_bars'] * track['bar']
    groove = seg(src, drop, drop + groove_len)
    lift_at = T_DROP + groove_len
    lift = seg(src, track['lift_src'], track['lift_src'] + (DUR - lift_at))

    groove = np.pad(groove, ((0, max(0, int(round(groove_len * SR)) - len(groove))), (0, 0)))[:int(round(groove_len * SR))]
    lift = np.pad(lift, ((0, max(0, int(round((DUR - lift_at) * SR)) - len(lift))), (0, 0)))
    xf = int(0.06 * SR)
    groove, lift = xfade(groove, lift, xf)
    bed = np.concatenate([intro, groove, lift])[:n]
    if len(bed) < n:
        bed = np.pad(bed, ((0, n - len(bed)), (0, 0)))

    dry = bed
    lp1100, lp600, lp900 = lp(bed, 1100), lp(bed, 600), lp(bed, 900)
    w_intro = env(t, [(-1, 1.0), (T_DROP - 0.025, 1.0), (T_DROP + 0.02, 0.0)])
    w_secret = env(t, [(SECRET[0] - 0.20, 0.0), (SECRET[0], 1.0), (SECRET[1], 1.0), (SECRET[1] + 0.25, 0.0)])
    w_cta = env(t, [(CTA[0] - 0.25, 0.0), (CTA[0], 1.0), (CTA[1], 1.0), (CTA[1] + 0.4, 0.35)])
    mix = dry + (lp1100 - dry) * w_intro[:, None] + (lp600 - dry) * w_secret[:, None] + (lp900 - dry) * w_cta[:, None]

    gain = -3.0 * w_secret - 6.0 * w_cta - 1.5 * w_intro

    v, vsr = sf.read(os.path.join(REEL, 'voice', 'voice_final.wav'), dtype='float32')
    if v.ndim > 1:
        v = v.mean(1)
    if vsr != SR:
        v = signal.resample_poly(v, SR, vsr).astype('float32')
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))
    hot = (e > e.max() * 0.02).astype(np.float32)
    w8 = 10 ** (-8 / 20)
    duck = np.empty(n, dtype=np.float32); g = 1.0
    dn = (1 - w8) / int(0.18 * SR); up = (1 - w8) / int(0.45 * SR)
    for i in range(n):
        tgt = w8 if hot[i] else 1.0
        g = max(tgt, g - dn) if tgt < g else min(tgt, g + up)
        duck[i] = g
    gain += 20 * np.log10(duck)

    fade = np.ones(n)
    a, b = int(END_FADE[0] * SR), int(END_FADE[1] * SR)
    fade[a:b] = np.linspace(1, 0, b - a) ** 2
    fade[b:] = 0
    gain += 20 * np.log10(np.maximum(fade, 1e-6))
    fi = int(0.35 * SR)
    gain[:fi] += 20 * np.log10(np.maximum(np.linspace(0, 1, fi) ** 0.5, 1e-6))

    mix = mix * (10 ** (gain / 20))[:, None]
    mix = hp(mix, 32)
    mid = mix.mean(1, keepdims=True)
    mix = mid + (mix - mid) * 1.5
    mix *= 10 ** (-3.0 / 20) / max(float(np.abs(mix).max()), 1e-9)
    sf.write(out_path, mix, SR, subtype='FLOAT')
    return dict(src_from=round(drop - T_DROP, 3), drop=drop, groove_bars=track['groove_bars'],
                lift_at=round(lift_at, 3), lift_src=track['lift_src'], bed_s=round(len(mix) / SR, 2))


def render_takes(pal, outdir):
    os.makedirs(outdir, exist_ok=True)
    jobs = {}
    for i, rid in enumerate(pal['pop']):
        jobs[f'pop_{i}'] = (rid, None)
    jobs['tock'] = (pal['tock'], None)
    jobs['tick'] = (pal['tick'], None)
    jobs['tick_hi'] = (pal['tick_hi'], None)
    jobs['click'] = (pal['click'], None)
    jobs['click_soft'] = (pal['click_soft'], None)
    for i, rid in enumerate(pal['keys']):
        jobs[f'key_{i}'] = (rid, None)
    jobs['typerun'] = (pal['run'], None)
    for i, (rid, pitch) in enumerate(pal['bells']):
        jobs[f'bell_{i}'] = (rid, pitch)
    for name in ['kick', 'punch', 'sub', 'snap', 'revswell', 'whoosh', 'riser', 'zip', 'notify', 'swish', 'final']:
        jobs[name] = pal[name] if isinstance(pal[name], tuple) else (pal[name], None)
    for name, (rid, pitch) in jobs.items():
        path = os.path.join(outdir, f'{name}.wav')
        if os.path.exists(path):
            continue
        cmd = [EARSHOT, '-m', 'earshot', 'sfx', 'render', rid, '-o', path]
        if pitch:
            cmd += ['--pitch', pitch]
        r = subprocess.run(cmd, capture_output=True, text=True, env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
        if r.returncode != 0:
            print('RENDER FAIL', name, rid, r.stderr[-200:])
    return jobs


def make_design(var, pal, bed_name, outdir):
    S = {}
    for i in range(4):
        S[f'pop.{i}'] = dict(file=f'audio_v14/var_{var}/sfx/pop_{i}.wav', mono=True, norm_peak_db=-6.0, fade_out=0.012)
    S['tock'] = dict(file=f'audio_v14/var_{var}/sfx/tock.wav', mono=True, norm_peak_db=-6.0, fade_out=0.015)
    S['tick'] = dict(file=f'audio_v14/var_{var}/sfx/tick.wav', mono=True, norm_peak_db=-6.0, fade_out=0.01)
    S['tick_hi'] = dict(file=f'audio_v14/var_{var}/sfx/tick_hi.wav', mono=True, norm_peak_db=-6.0, fade_out=0.01)
    S['click'] = dict(file=f'audio_v14/var_{var}/sfx/click.wav', mono=True, norm_peak_db=-6.0, fade_out=0.008)
    S['click_soft'] = dict(file=f'audio_v14/var_{var}/sfx/click_soft.wav', mono=True, norm_peak_db=-6.0, fade_out=0.008)
    for i in range(4):
        S[f'key.{i}'] = dict(file=f'audio_v14/var_{var}/sfx/key_{i}.wav', mono=True, norm_peak_db=-6.0, fade_out=0.02)
    S['run'] = dict(file=f'audio_v14/var_{var}/sfx/typerun.wav', mono=True, norm_peak_db=-6.0, fade_out=0.05)
    for i in range(6):
        S[f'bell.{i}'] = dict(file=f'audio_v14/var_{var}/sfx/bell_{i}.wav', mono=True, norm_peak_db=-6.0, fade_out=0.05)
    S['kick'] = dict(file=f'audio_v14/var_{var}/sfx/kick.wav', mono=True, norm_peak_db=-6.0, fade_out=0.06)
    S['punch'] = dict(file=f'audio_v14/var_{var}/sfx/punch.wav', mono=True, norm_peak_db=-6.0, fade_out=0.06)
    S['sub'] = dict(file=f'audio_v14/var_{var}/sfx/sub.wav', mono=True, norm_peak_db=-6.0, fade_out=0.08)
    S['snap'] = dict(file=f'audio_v14/var_{var}/sfx/snap.wav', mono=True, norm_peak_db=-6.0, fade_out=0.02)
    S['revswell'] = dict(file=f'audio_v14/var_{var}/sfx/revswell.wav', mono=False, norm_peak_db=-6.0, fade_out=0.05)
    S['whoosh'] = dict(file=f'audio_v14/var_{var}/sfx/whoosh.wav', mono=False, norm_peak_db=-6.0, fade_out=0.05)
    S['riser'] = dict(file=f'audio_v14/var_{var}/sfx/riser.wav', mono=False, norm_peak_db=-6.0, fade_out=0.05)
    S['zip'] = dict(file=f'audio_v14/var_{var}/sfx/zip.wav', mono=True, norm_peak_db=-6.0, fade_out=0.03)
    S['notify'] = dict(file=f'audio_v14/var_{var}/sfx/notify.wav', mono=True, norm_peak_db=-6.0, fade_out=0.05)
    S['swish'] = dict(file=f'audio_v14/var_{var}/sfx/swish.wav', mono=False, norm_peak_db=-6.0, fade_out=0.05)
    S['final'] = dict(file=f'audio_v14/var_{var}/sfx/final.wav', end=2.05, mono=True, norm_peak_db=-6.0, fade_out=0.6)

    pools = {
        'pop': [f'pop.{i}' for i in range(4)],
        'pop.soft': ['pop.1', 'pop.2'],
        'key': [f'key.{i}' for i in range(4)],
        'formula': [f'bell.{i}' for i in range(4)],
    }

    def rule(name, kind, pool, **kw):
        d = {'name': name, 'match': {'kind': kind}, 'pool': pool}
        d.update(kw)
        return d

    trim = 0.0
    if var == 'c':
        trim = -2.0          # digital bells sit high; pull the whole tuned layer down
    if var == 'a':
        trim = 0.0

    rules = [
        rule('hook.pop', 'hook', 'pop.soft', mode='cycle', gain_db=-19.0, pitch_ramp=[0.0, 1.5], pan=0.0),
        rule('hook.paper', 'paper', 'ui.paper', align='peak', gain_db=-19.0),
        rule('card.pop', 'card', 'ui.airy', gain_db=-18.0),
        rule('card.ding', 'ai_ding', 'ui.bell0', gain_db=-19.0 + trim),
        rule('reel.pop', 'reel', 'pop', mode='cycle', gain_db=-19.0, jitter_db=1.0, pitch=[0, 2.0], pitch_ramp=[0.0, 2.0], pan=0.0),
        rule('turn.swell', 'drop_swell', 'ui.rev', align='end', offset=-0.02, gain_db=-21.0),
        rule('ui.click', 'click', 'ui.click', gain_db=-15.0),
        rule('ui.chip', 'chip', 'ui.notify', gain_db=-19.0),
        rule('ui.swell', 'swell', 'ui.rev', align='end', offset=-0.01, gain_db=-21.0),
        rule('key.type', 'key', 'key', mode='cycle', gain_db=-18.0, jitter_db=1.5, pitch=[-0.5, 0.5], pan=0.0),
        rule('hit.boom.kick', 'boom', 'ui.kick', gain_db=-13.0),
        rule('hit.boom.punch', 'boom', 'ui.punch', gain_db=-13.0),
        rule('transcript.up', 'transcript', 'ui.bell2', gain_db=-17.0 + trim),
        rule('secret.snap', 'secret', 'ui.snap', gain_db=-13.0),
        rule('secret.swell', 'secret', 'ui.rev', align='end', offset=-0.01, gain_db=-17.0),
        rule('lock.sub', 'lock', 'ui.sub', gain_db=-14.0),
        rule('lock.bell', 'lock', 'ui.bell4', gain_db=-16.0),
        rule('count.tick', 'tick', 'ui.tick', gain_db=-19.0, pitch_ramp=[0.0, 2.0]),
        rule('four.riser', 'riser', 'ui.riser', align='end', offset=-0.02, gain_db=-18.0),
        rule('four.formula', 'formula', 'formula', mode='cycle', gain_db=-17.0 + trim, jitter_db=0.5),
        rule('four.engaging', 'engaging', 'ui.bell5', gain_db=-18.0 + trim),
        rule('five.run', 'typerun', 'ui.run', gain_db=-20.0,
             qa_ok='typing run: the peak sits mid-run by design, the run starts on the cue'),
        rule('five.rewritten', 'rewritten', 'ui.bell1', gain_db=-18.0 + trim),
        rule('six.nope', 'nope', 'ui.zip', gain_db=-17.0 if var == 'a' else -15.0),
        rule('six.proven', 'proven', 'ui.bell5', gain_db=-16.0),
        rule('cta.swell', 'cta_swell', 'ui.rev', align='end', offset=-0.02, gain_db=-17.0),
        rule('cta.comment', 'comment', 'ui.punch', gain_db=-11.0),
        rule('cta.slam', 'slam', 'ui.swish', align='peak', gain_db=-17.0 if var == 'a' else -15.0),
        rule('cta.send', 'send', 'ui.notify', gain_db=-14.0),
        rule('cta.dm', 'dm', 'ui.bell4', gain_db=-16.0 + trim),
        rule('end.resolve', 'final', 'ui.final', gain_db=-13.0),
    ]

    # alias single-sample pools
    singles = {
        'ui.paper': ['pops_paper'], 'ui.airy': ['pop.2'], 'ui.bell0': ['bell.0'], 'ui.rev': ['revswell'],
        'ui.click': ['click'], 'ui.notify': ['notify'], 'ui.kick': ['kick'], 'ui.punch': ['punch'],
        'ui.bell2': ['bell.2'], 'ui.snap': ['snap'], 'ui.sub': ['sub'], 'ui.bell4': ['bell.4'],
        'ui.tick': ['tick'], 'ui.riser': ['riser'], 'ui.bell5': ['bell.5'], 'ui.run': ['run'],
        'ui.bell1': ['bell.1'], 'ui.zip': ['zip'], 'ui.swish': ['swish'], 'ui.final': ['final'],
    }
    S['pops_paper'] = dict(file=f'audio_v14/var_{var}/sfx/paper.wav', mono=False, norm_peak_db=-6.0, fade_out=0.05)

    for k, v in singles.items():
        pools[k] = v

    design = {
        'duration': round(DUR, 4),
        'cues': f'audio_v14/var_{var}/cues.json',
        'samples': S, 'pools': pools, 'rules': rules,
        'music': {'file': f'audio_v14/var_{var}/music/bed.wav', 'src_bpm': 120, 'target_bpm': 120,
                  'stretch': 'none', 'gain_db': 0.0,
                  'segments': [{'src_from': 0.0, 'src_to': round(DUR, 3), 'at': 0.0,
                                'fade_in': 0.005, 'fade_out': 0.02,
                                'qa_ok': 'transients inside the licensed track, not splices'}]},
        'buses': {'music': {'gain_db': 0.0}, 'sfx': {'gain_db': 16.0}},
        'master': {'lufs': -14.0, 'ceiling': 0.72 if var == 'b' else 0.77},
    }
    if var in ('b', 'e'):
        design['place'] = [
            {'sample': 'sub', 'at': 9.27, 'gain_db': -13.0, 'align': 'attack'},
            {'sample': 'sub', 'at': 48.86, 'gain_db': -15.0, 'align': 'attack'},
        ]
    p = os.path.join(outdir, 'design.json')
    json.dump(design, open(p, 'w'), indent=1)
    return p


def final_mix(var, outdir):
    voice, vsr = sf.read(os.path.join(REEL, 'voice', 'voice_final.wav'), dtype='float32')
    if voice.ndim > 1:
        voice = voice.mean(1)
    if vsr != SR:
        voice = signal.resample_poly(voice, SR, vsr).astype('float32')
    music, _ = sf.read(os.path.join(outdir, 'out', 'stems', 'music.wav'), dtype='float32')
    sfx, _ = sf.read(os.path.join(outdir, 'out', 'stems', 'sfx.wav'), dtype='float32')
    n = len(music)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(voice ** 2, np.ones(hop) / hop, 'same'))
    act = e > e.max() * 0.02
    v_rms = float(np.sqrt(np.mean(voice[act] ** 2)))
    m_act = act if music.ndim == 1 else np.stack([act, act], axis=1)
    m_rms = float(np.sqrt(np.mean(music[m_act] ** 2)))
    gdb = 20 * np.log10(v_rms / m_rms) - 12.5
    g = 10 ** (gdb / 20)
    if music.ndim == 2:
        voice = np.stack([voice, voice], axis=1)
    mix = voice + (music + sfx) * g
    mix = mix / max(1.0, float(np.abs(mix).max()) / 0.98)
    raw = os.path.join(outdir, 'out', 'mix_before_master.wav')
    sf.write(raw, mix, SR, subtype='FLOAT')
    out = os.path.join(outdir, 'out', 'final.wav')
    subprocess.run([sys.executable, MASTER, raw, out, '--lufs', '-14', '--ceiling', '0.77'],
                   capture_output=True, text=True)
    y, _ = sf.read(out, dtype='float32')
    m = pyln.Meter(SR)
    return round(float(m.integrated_loudness(y)), 2), round(gdb, 2)


def build(var):
    trk, pal = TRACKS[var], PALETTES[var]
    outdir = os.path.join(HERE, f'var_{var}')
    os.makedirs(os.path.join(outdir, 'music'), exist_ok=True)
    os.makedirs(os.path.join(outdir, 'out'), exist_ok=True)
    print(f'=== {var}: {trk["name"]} ({trk["mood"]}) + {pal["label"]}')

    src = os.path.join(HERE, 'music', trk['file'])
    if not os.path.exists(src):
        subprocess.run([FFMPEG, '-y', '-v', 'error', '-i', f'{ROOT}/work/mixkit/dl/{trk["name"].replace(" ", "_")}.mp3',
                        '-ac', '2', '-ar', '48000', '-c:a', 'pcm_f32le', src], check=True)
    info = make_bed(trk, os.path.join(outdir, 'music', 'bed.wav'))
    print(' bed', info)

    render_takes(pal, os.path.join(outdir, 'sfx'))
    # paper swipe is shared across palettes
    paper = os.path.join(outdir, 'sfx', 'paper.wav')
    if not os.path.exists(paper):
        subprocess.run([EARSHOT, '-m', 'earshot', 'sfx', 'render', 'swipe/paper', '-o', paper],
                       capture_output=True, text=True, env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})

    cues_src = json.load(open(os.path.join(HERE, 'cues.json')))
    json.dump(cues_src, open(os.path.join(outdir, 'cues.json'), 'w'), indent=0)
    design = make_design(var, pal, 'bed.wav', outdir)

    r = subprocess.run([sys.executable, '-I', MIX, '--root', REEL, '--design', os.path.relpath(design, REEL),
                        '--cues', os.path.relpath(os.path.join(outdir, 'cues.json'), REEL),
                        '--out', os.path.relpath(os.path.join(outdir, 'out', 'premix_raw.wav'), REEL),
                        '--stems', os.path.relpath(os.path.join(outdir, 'out', 'stems'), REEL),
                        '--report', os.path.relpath(os.path.join(outdir, 'out', 'mix_report.json'), REEL),
                        '--no-master'],
                       capture_output=True, text=True, env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
    if r.returncode != 0:
        print(r.stdout[-800:], r.stderr[-800:])
        return None
    lufs, gdb = final_mix(var, outdir)
    mp4 = os.path.join(REEL, f'reel_ig_v16{var}.mp4')
    subprocess.run([FFMPEG, '-y', '-v', 'error', '-i', os.path.join(REEL, 'build', 'video_silent.mp4'),
                    '-i', os.path.join(outdir, 'out', 'final.wav'), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0', '-pix_fmt', 'yuv420p',
                    '-crf', '18', '-preset', 'medium', '-r', '30', '-c:a', 'aac', '-b:a', '192k',
                    '-ar', '44100', '-movflags', '+faststart', mp4], check=True)
    print(f' -> {mp4}  {lufs} LUFS  bed {gdb:+.2f} dB')
    return dict(var=var, track=trk['name'], palette=pal['label'], lufs=lufs, file=mp4, edit=info)


if __name__ == '__main__':
    which = sys.argv[1:] or list(TRACKS)
    out = [build(v) for v in which]
    json.dump([o for o in out if o], open(os.path.join(HERE, 'variants.json'), 'w'), indent=1)
    for o in out:
        if o:
            print(o['var'], o['track'], '/', o['palette'], o['lufs'], 'LUFS')
