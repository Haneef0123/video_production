"""Cut "Tick Tick Boom" (Sage The Gemini) into beds for the McDonald's reel, owner-supplied file.

The rap vocal runs almost wall to wall, so the beds use the demucs instrumental stem: no lyric ever sits under the
voiceover. The song's 1.8 s beat break (source 88.68-90.51 s) is placed so the beat slams back in on the red
"i'm lovin' it" burst (reel 21.70 s); the break itself sits under "You can't say McDonald's without saying".

  bed_ttb.wav       instrumental only, ends with a 1.0 s fade at the reel's end
  bed_ttb_hook.wav  same, then after the last spoken word the song's final "tick tick boom" chant (full mix) as an outro

Run: .venv/bin/python remotion_reels/public/mcd/make_ttb_bed.py <reel_seconds> <voice_end_seconds> [<hook_reel_seconds>]
"""
import json, subprocess, sys
import numpy as np

ROOT = '/Users/haneefshaikh/Documents/Video_production'
STEMS = f'{ROOT}/reels/mcdonalds_india/music_src/stems/htdemucs/tick_tick_boom'
FULL = f'{ROOT}/reels/mcdonalds_india/music_src/tick_tick_boom.mp3'
OUT = f'{ROOT}/remotion_reels/public/mcd/music'
SR = 48000
BEAT = 60 / 129.2  # measured tempo

# source beats (snapped with librosa beat_track): steady section, the run into the break, beat return
A_START, A_END = 54.056, 60.976  # 15 beats of steady groove
B_START = 75.743                 # beat return after the 74.40 break; steady until the 88.68 break
RETURN_SRC, RETURN_REEL = 90.511, 21.70
HOOK_SRC = 125.22                # final "Tick tick boom" (vocal), beat falls away after 125.92


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def cut(x, a, b):
    return x[int(round(a * SR)):int(round(b * SR))].copy()


def join(parts, xf=0.03):
    out = parts[0]
    n = int(xf * SR)
    ramp = np.linspace(0, 1, n)[:, None]
    for p in parts[1:]:
        out[-n:] = out[-n:] * (1 - ramp) + p[:n] * ramp
        out = np.concatenate([out, p[n:]])
    return out


def fade_end(x, secs):
    n = int(secs * SR)
    x[-n:] *= (np.linspace(1, 0, n) ** 2)[:, None]
    return x


def save(name, x):
    x *= 10 ** (-3 / 20) / np.abs(x).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                    '-c:a', 'pcm_s24le', f'{OUT}/{name}'], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{name}: {len(x) / SR:.3f} s')


reel_len, hook_reel = float(sys.argv[1]), float(sys.argv[2])
hook_len = float(sys.argv[3]) if len(sys.argv) > 3 else reel_len  # the outro chant needs a longer reel
inst = load(f'{STEMS}/no_vocals.wav')
splice_reel = RETURN_REEL - (RETURN_SRC - B_START)          # where part B starts in the reel
a_len = splice_reel
assert abs(a_len - (A_END - A_START)) < BEAT / 2, f'part A must fill {a_len:.3f}s, has {A_END - A_START:.3f}s'
partA = cut(inst, A_END - a_len, A_END)                      # ends exactly on the A_END beat
tail = max(reel_len, hook_len) - splice_reel + 0.2
partB = cut(inst, B_START, B_START + tail)
bed = join([partA, partB])
save('bed_ttb.wav', fade_end(bed[: int(reel_len * SR)].copy(), 1.0))

# outro: switch to the full mix on a beat so the final chant starts just after the last spoken word
full = load(FULL)
k = int(np.ceil((hook_reel - RETURN_REEL) / BEAT))
switch_reel = RETURN_REEL + k * BEAT                         # first reel beat after the voice ends
switch_src = HOOK_SRC - 0.08                                 # tiny pre-roll; the beat falls away under the chant
head = bed[: int(switch_reel * SR)]
outro = cut(full, switch_src, switch_src + (hook_len - switch_reel) + 0.05)
hook = join([head, outro])[: int(hook_len * SR)]
save('bed_ttb_hook.wav', fade_end(hook, 0.35))
print(json.dumps({'splice_reel': round(splice_reel, 3), 'switch_reel': round(switch_reel, 3),
                  'chant_at_reel': round(switch_reel + HOOK_SRC - switch_src, 3)}))
