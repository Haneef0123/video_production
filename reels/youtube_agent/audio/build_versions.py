"""Five music/SFX variants of the YouTube Agent reel. Voice, words and picture are untouched.

Each variant: one licensed track started at its drop (so the reel is energetic from frame 0), one earshot palette.
No tempo change, no splice — a single continuous section, ducked under the voice, filtered down for the CTA.
"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from scipy import signal

ROOT = '/Users/haneefshaikh/Documents/Video_production'
HERE = os.path.join(ROOT, 'reels/youtube_agent')
AUD = os.path.join(HERE, 'audio')
SR = 48000
FPS = 30
META = json.load(open(os.path.join(HERE, 'build/meta.json')))
WORDS = json.load(open(os.path.join(HERE, 'words.json')))
N = int(META['frames']); DUR = N / FPS

MIX = os.path.join(ROOT, 'tools/earshot/skills/real-sound/scripts/mix.py')
MASTER = os.path.join(ROOT, 'tools/earshot/skills/real-sound/scripts/master.py')
PY = os.path.join(ROOT, 'tools/earshot/.venv/bin/python')
FF = '/opt/homebrew/bin/ffmpeg'

def at(w, n=1):
    c = 0
    for x in WORDS:
        if x['w'].lower().strip('.,!?"') == w:
            c += 1
            if c == n: return float(x['start'])
    raise KeyError(w)

T_CTA = at('comment') - 0.45

TRACKS = {
    'a': dict(name='Deep Urban', file='Deep_Urban', drop=15.482, note='deep house, 123'),
    'b': dict(name='Hazy After Hours', file='Hazy_After_Hours', drop=15.60, note='atmospheric house, 123'),
    'c': dict(name='Tech House vibes', file='Tech_House_vibes', drop=15.60, note='tech house, 123'),
    'd': dict(name='Minimal Emotion', file='Minimal_Emotion', drop=31.58, note='minimal techno, 129'),
    'e': dict(name='Brainiac', file='Brainiac', drop=18.39, note='electro groove, 117.5'),
}
PALETTES = {'a': 'crisp tech', 'b': 'wood and felt', 'c': 'digital glitch', 'd': 'glass and air', 'e': 'sub and impact'}

def load(p):
    x, sr = sf.read(p, dtype='float32', always_2d=True)
    assert sr == SR, (p, sr)
    return x

def lp(x, fc, order=4):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'lowpass', output='sos'), x, axis=0).astype('float32')

def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc / (SR / 2), 'highpass', output='sos'), x, axis=0).astype('float32')

def env(t, pts): return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])

def bed(track, out):
    srcp = os.path.join(AUD, 'music', f'{track["file"]}_src.wav')
    if not os.path.exists(srcp):
        subprocess.run([FF, '-y', '-v', 'error', '-i', os.path.join(ROOT, f'work/mixkit/dl/{track["file"]}.mp3'),
                        '-ac', '2', '-ar', '48000', '-c:a', 'pcm_f32le', srcp], check=True)
    src = load(srcp)
    n = int(round(DUR * SR)); t = np.arange(n) / SR
    seg = np.array(src[int(track['drop'] * SR):int(track['drop'] * SR) + n], dtype='float32')
    seg = np.pad(seg, ((0, max(0, n - len(seg))), (0, 0)))[:n]

    w_cta = env(t, [(T_CTA - 0.25, 0.0), (T_CTA, 1.0), (DUR - 1.2, 1.0), (DUR - 0.6, 0.4)])
    mix = seg + (lp(seg, 900) - seg) * w_cta[:, None]
    gain = -5.0 * w_cta

    v, vsr = sf.read(os.path.join(HERE, 'voice/voice_final.wav'), dtype='float32')
    if v.ndim > 1: v = v.mean(1)
    if vsr != SR: v = signal.resample_poly(v, SR, vsr).astype('float32')
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    hop = int(0.01 * SR)
    e = np.sqrt(np.convolve(v ** 2, np.ones(hop) / hop, 'same'))
    hot = (e > e.max() * 0.02).astype(np.float32)
    w8 = 10 ** (-8 / 20); duck = np.empty(n, dtype=np.float32); g = 1.0
    dn = (1 - w8) / int(0.18 * SR); up = (1 - w8) / int(0.45 * SR)
    for i in range(n):
        tgt = w8 if hot[i] else 1.0
        g = max(tgt, g - dn) if tgt < g else min(tgt, g + up)
        duck[i] = g
    gain += 20 * np.log10(duck)

    fade = np.ones(n); a, b = int((DUR - 1.3) * SR), int(DUR * SR)
    fade[a:b] = np.linspace(1, 0, b - a) ** 2; fade[b:] = 0
    gain += 20 * np.log10(np.maximum(fade, 1e-6))
    fi = int(0.12 * SR); gain[:fi] += 20 * np.log10(np.maximum(np.linspace(0, 1, fi) ** 0.5, 1e-6))

    mix = mix * (10 ** (gain / 20))[:, None]
    mix = hp(mix, 32)
    mid = mix.mean(1, keepdims=True); mix = mid + (mix - mid) * 1.5
    mix *= 10 ** (-3.0 / 20) / max(float(np.abs(mix).max()), 1e-9)
    sf.write(out, mix, SR, subtype='FLOAT')
    return round(len(mix) / SR, 2)

def design(var, pal_var, bedpath, out):
    pal = f'../script_v12/audio_v14/var_{pal_var}/sfx'
    S = {}
    def s(name, f, **kw):
        d = {'file': f'{pal}/{f}.wav', 'mono': True, 'norm_peak_db': -6.0, 'fade_in': 0.001}; d.update(kw); S[name] = d
    for i in range(4): s(f'pop.{i}', f'pop_{i}', fade_out=0.012)
    s('tock', 'tock', fade_out=0.015); s('tick', 'tick', fade_out=0.01); s('click', 'click', fade_out=0.008)
    for i in range(4): s(f'key.{i}', f'key_{i}', fade_out=0.02)
    for i in range(6): s(f'bell.{i}', f'bell_{i}', fade_out=0.05)
    s('kick', 'kick', fade_out=0.06); s('punch', 'punch', fade_out=0.06); s('sub', 'sub', fade_out=0.08)
    s('snap', 'snap', fade_out=0.02); s('rev', 'revswell', mono=False, fade_out=0.05)
    s('riser', 'riser', mono=False, fade_out=0.05); s('swish', 'swish', mono=False, fade_out=0.05)
    s('zip', 'zip', fade_out=0.03); s('notify', 'notify', fade_out=0.05); s('final', 'final', end=2.05, fade_out=0.6)
    pools = {'pop': [f'pop.{i}' for i in range(4)], 'key': [f'key.{i}' for i in range(4)],
             'bell': [f'bell.{i}' for i in range(4)], 'rev': ['rev'], 'tick': ['tick'], 'click': ['click'],
             'notify': ['notify'], 'punch': ['punch'], 'sub': ['sub'], 'riser': ['riser'], 'swish': ['swish'],
             'zip': ['zip'], 'final': ['final'], 'kick': ['kick'], 'snap': ['snap'], 'tock': ['tock']}
    for k in ['bell.0', 'bell.4', 'bell.5']: pools[k] = [k]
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
    d = {'duration': round(DUR, 4), 'cues': 'audio/cues.json', 'samples': S, 'pools': pools, 'rules': rules,
         'music': {'file': bedpath, 'src_bpm': 123, 'target_bpm': 123, 'stretch': 'none', 'gain_db': 0,
                   'segments': [{'src_from': 0, 'src_to': round(DUR, 3), 'at': 0, 'fade_in': 0.005, 'fade_out': 0.02,
                                 'qa_ok': 'inside the licensed track'}]},
         'buses': {'music': {'gain_db': 0.0}, 'sfx': {'gain_db': 16.0}},
         'master': {'lufs': -14.0, 'ceiling': 0.72}}
    json.dump(d, open(out, 'w'), indent=1)

def final(var, d):
    sys.path.insert(0, os.path.join(ROOT, 'reels/script_v12/audio_v14'))
    voice, vsr = sf.read(os.path.join(HERE, 'voice/voice_final.wav'), dtype='float32')
    if voice.ndim > 1: voice = voice.mean(1)
    if vsr != SR: voice = signal.resample_poly(voice, SR, vsr).astype('float32')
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
    subprocess.run([sys.executable, MASTER, raw, out, '--lufs', '-14', '--ceiling', '0.72'], capture_output=True, text=True)
    return out

def build(var):
    trk = TRACKS[var]
    d = os.path.join(AUD, f'var_{var}'); os.makedirs(os.path.join(d, 'out'), exist_ok=True)
    b = bed(trk, os.path.join(d, 'bed.wav'))
    design(var, var, f'audio/var_{var}/bed.wav', os.path.join(d, 'design.json'))
    r = subprocess.run([PY, '-I', MIX, '--root', HERE, '--design', f'audio/var_{var}/design.json',
                        '--cues', 'audio/cues.json', '--out', f'audio/var_{var}/out/premix.wav',
                        '--stems', f'audio/var_{var}/out/stems', '--report', f'audio/var_{var}/out/mix_report.json',
                        '--no-master'], capture_output=True, text=True,
                       env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
    if r.returncode != 0:
        print('MIX FAIL', var, (r.stdout + r.stderr)[-500:]); return None
    fin = final(var, d)
    mp4 = os.path.join(HERE, f'reel_yt_{var}.mp4')
    subprocess.run([FF, '-y', '-v', 'error', '-i', os.path.join(HERE, 'build/video_silent.mp4'), '-i', fin,
                    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0',
                    '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-r', '30',
                    '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', mp4], check=True)
    print(f'{var}: {trk["name"]} ({trk["note"]}) + {PALETTES[var]}  {b}s -> {mp4}')
    return mp4

if __name__ == '__main__':
    for v in (sys.argv[1:] or list(TRACKS)):
        build(v)
