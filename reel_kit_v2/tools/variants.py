#!/usr/bin/env python3
"""Music x palette variants of an existing reel. Voice, words and frames are reused — zero ElevenLabs credits.

  python3 variants.py --reel reels/youtube_agent --pairs "a=Deep Urban,b=Hazy After Hours,c=Tech House vibes"
  # -> <reel>/reel_<tag>_a.mp4 ... one per pair, each with its own bed and palette

Each variant: bed from the track's drop (energetic from frame 0) + the palette's effects + the same voice,
mastered to -14 LUFS and muxed onto <reel>/build/video_silent.mp4.
"""
import argparse, json, os, subprocess, sys
import numpy as np, soundfile as sf

KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(KIT)
SR = 48000
MIX = os.path.join(ROOT, 'tools/earshot/skills/real-sound/scripts/mix.py')
MASTER = os.path.join(ROOT, 'tools/earshot/skills/real-sound/scripts/master.py')
PY = os.path.join(ROOT, 'tools/earshot/.venv/bin/python')
FF = '/opt/homebrew/bin/ffmpeg'


def design(reel, tag, pal, dur, out):
    base = f'audio/palette/{pal}'
    names = ['pop_0', 'pop_1', 'pop_2', 'pop_3', 'tick', 'click', 'key_0', 'key_1', 'key_2', 'key_3',
             'bell_0', 'bell_1', 'bell_2', 'bell_3', 'bell_4', 'bell_5', 'kick', 'punch', 'sub', 'snap',
             'revswell', 'riser', 'swish', 'zip', 'notify', 'final']
    S = {}
    for n in names:
        kw = {'mono': True, 'norm_peak_db': -6.0, 'fade_in': 0.001}
        if n.startswith('bell') or n == 'final': kw['fade_out'] = 0.05
        if n in ('revswell', 'riser', 'swish'): kw['mono'] = False
        if n == 'final': kw['end'] = 2.05; kw['fade_out'] = 0.6
        S[n] = {'file': f'{base}/{n}.wav', **kw}
    pools = {'pop': ['pop_0', 'pop_1', 'pop_2', 'pop_3'], 'key': ['key_0', 'key_1', 'key_2', 'key_3'],
             'bell': ['bell_0', 'bell_1', 'bell_2', 'bell_3'], 'rev': ['revswell'], 'tick': ['tick'],
             'click': ['click'], 'notify': ['notify'], 'punch': ['punch'], 'sub': ['sub'],
             'riser': ['riser'], 'swish': ['swish'], 'zip': ['zip'], 'final': ['final']}
    for k in ['bell_0', 'bell_4', 'bell_5']:
        pools[k] = [k]

    def r(name, kind, pool, **kw):
        d = {'name': name, 'match': {'kind': kind}, 'pool': pool}; d.update(kw); return d

    rules = [
        r('hook', 'hook', 'pop', mode='cycle', gain_db=-18, pitch_ramp=[0, 1.5]),
        r('card', 'card', 'pop', mode='cycle', gain_db=-18),
        r('chip', 'chip', 'tick', gain_db=-20, pitch_ramp=[0, 2]),
        r('ding', 'ding', 'bell_0', gain_db=-17),
        r('ding2', 'ding2', 'bell_4', gain_db=-17),
        r('click', 'click', 'click', gain_db=-14),
        r('tick', 'tick', 'tick', gain_db=-19, pitch_ramp=[0, 2]),
        r('pop', 'pop', 'pop', mode='cycle', gain_db=-19, jitter_db=1),
        r('riser', 'riser', 'riser', align='end', offset=-0.03, gain_db=-18),
        r('slam', 'slam', 'punch', gain_db=-11),
        r('slam2', 'slam2', 'sub', gain_db=-13),
        r('whoosh', 'whoosh', 'rev', align='end', offset=-0.02, gain_db=-17),
        r('chime', 'chime', 'bell_5', gain_db=-17),
        r('hit', 'hit', 'punch', gain_db=-11),
        r('key', 'key', 'key', mode='cycle', gain_db=-18, jitter_db=1.5, pitch=[-0.5, 0.5]),
        r('send', 'send', 'notify', gain_db=-14),
    ]
    d = {'duration': dur, 'cues': 'audio/cues.json', 'samples': S, 'pools': pools, 'rules': rules,
         'music': {'file': f'audio/var_{tag}/bed.wav', 'src_bpm': 123, 'target_bpm': 123, 'stretch': 'none',
                   'gain_db': 0, 'segments': [{'src_from': 0, 'src_to': dur, 'at': 0, 'fade_in': 0.005,
                                               'fade_out': 0.02, 'qa_ok': 'inside the licensed track'}]},
         'buses': {'music': {'gain_db': 0}, 'sfx': {'gain_db': 16}},
         'master': {'lufs': -14.0, 'ceiling': 0.72}}
    json.dump(d, open(out, 'w'), indent=1)


def final_mix(reel, tag):
    d = os.path.join(reel, 'audio', f'var_{tag}')
    voice, vsr = sf.read(os.path.join(reel, 'voice/voice_final.wav'), dtype='float32')
    if voice.ndim > 1: voice = voice.mean(1)
    if vsr != SR:
        from scipy import signal
        voice = signal.resample_poly(voice, SR, vsr).astype('float32')
    music, _ = sf.read(os.path.join(d, 'out/stems/music.wav'), dtype='float32')
    sfx, _ = sf.read(os.path.join(d, 'out/stems/sfx.wav'), dtype='float32')
    n = len(music); voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(voice ** 2, np.ones(hop) / hop, 'same')); act = e > e.max() * 0.02
    v_rms = float(np.sqrt(np.mean(voice[act] ** 2)))
    m_act = act if music.ndim == 1 else np.stack([act, act], axis=1)
    m_rms = float(np.sqrt(np.mean(music[m_act] ** 2)))
    g = 10 ** ((20 * np.log10(v_rms / m_rms) - 12.5) / 20)
    if music.ndim == 2: voice = np.stack([voice, voice], axis=1)
    mix = voice + (music + sfx) * g
    mix = mix / max(1.0, float(np.abs(mix).max()) / 0.98)
    raw = os.path.join(d, 'out/mix_before_master.wav'); sf.write(raw, mix, SR, subtype='FLOAT')
    out = os.path.join(d, 'out/final.wav')
    subprocess.run([sys.executable, MASTER, raw, out, '--lufs', '-14', '--ceiling', '0.72'],
                   capture_output=True, text=True)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reel', required=True)
    ap.add_argument('--pairs', required=True, help="a=Deep Urban,b=Hazy After Hours")
    ap.add_argument('--tag', default=None, help="output suffix (default: variant letter)")
    a = ap.parse_args()
    reel = a.reel.rstrip('/')
    meta = json.load(open(os.path.join(reel, 'build/meta.json')))
    dur = round(meta['frames'] / 30.0, 3)

    for pair in a.pairs.split(','):
        pal, _, track = pair.partition('=')
        pal, track = pal.strip(), track.strip()
        tag = f'{a.tag}_{pal}' if a.tag else pal
        d = os.path.join(reel, 'audio', f'var_{tag}')
        os.makedirs(os.path.join(d, 'out'), exist_ok=True)
        subprocess.run([sys.executable, os.path.join(KIT, 'tools/music_build.py'), '--reel', reel,
                        '--track', track, '--out', os.path.join(d, 'bed.wav')], check=True)
        design(reel, tag, pal, dur, os.path.join(d, 'design.json'))
        r = subprocess.run([PY, '-I', MIX, '--root', reel, '--design', f'audio/var_{tag}/design.json',
                            '--cues', 'audio/cues.json', '--out', f'audio/var_{tag}/out/premix.wav',
                            '--stems', f'audio/var_{tag}/out/stems', '--report', f'audio/var_{tag}/out/mix_report.json',
                            '--no-master'], capture_output=True, text=True,
                           env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
        if r.returncode != 0:
            print('MIX FAIL', tag, (r.stdout + r.stderr)[-400:]); continue
        fin = final_mix(reel, tag)
        mp4 = os.path.join(reel, f'reel_{tag}.mp4')
        subprocess.run([FF, '-y', '-v', 'error', '-i', os.path.join(reel, 'build/video_silent.mp4'), '-i', fin,
                        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0',
                        '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-r', '30',
                        '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', mp4], check=True)
        print(f'{tag}: {track} + palette {pal} -> {mp4}')


if __name__ == '__main__':
    main()
