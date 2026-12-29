"""Word timing: voice_final.wav -> words.json (every display word with its start/end in seconds).

Usage: .venv/bin/python reel_playbook/tools/words.py reels/<name>

Each phrase (voice/phrases.json) is cut out and transcribed ON ITS OWN by faster-whisper small.en with word timestamps,
using the phrase text as the prompt. (One pass over the whole file can drop words: it lost the first three words of the
SCRIPT reel.) The display words are matched to the whisper words; unmatched ones (numbers like "25,000", respelled names)
are filled in by character length between their matched neighbours. The first word starts at the first
sound in the cue, found from the audio (house TTS cues begin ~0.4 s before the voice; Whisper puts word 1 at 0). Every word starts at least
0.04 s after the one before.
"""
import sys, os, re, json, difflib, numpy as np, librosa
from faster_whisper import WhisperModel

reel = sys.argv[1]; vd = os.path.join(reel, 'voice')
P = json.load(open(os.path.join(vd, 'phrases.json')))
x, _ = librosa.load(os.path.join(vd, 'voice_final.wav'), sr=16000)   # pass audio as an array (PyAV file decode breaks)
m = WhisperModel('small.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
out, heard = [], []
for p in P:
    ws = p['text'].split()
    a0 = max(0.0, p['start'] - 0.05); seg = x[int(a0 * 16000):int((p['end'] + 0.08) * 16000)]
    segs, _ = m.transcribe(seg, word_timestamps=True, initial_prompt=p['text'], language='en', condition_on_previous_text=False)
    hw = [(w.word.strip(), a0 + w.start, a0 + w.end) for s_ in segs for w in s_.words]
    heard += [h[0] for h in hw]
    sm = difflib.SequenceMatcher(None, [norm(w) for w in ws], [norm(h[0]) for h in hw], autojunk=False)
    t = [None] * len(ws)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            t[blk.a + k] = (max(p['start'], hw[blk.b + k][1]), min(p['end'], hw[blk.b + k][2]))
    iv = librosa.effects.split(seg, top_db=35, frame_length=512, hop_length=128)
    onset = a0 + iv[0][0] / 16000 if len(iv) else p['start']   # first sound in the cue (TTS clips have lead-in silence)
    if t[0]: t[0] = (max(t[0][0], onset), max(t[0][1], onset + 0.08))
    else: t[0] = (onset, onset + 0.2) if len(ws) == 1 else None
    i = 0
    while i < len(ws):
        if t[i] is not None: i += 1; continue
        j = i
        while j < len(ws) and t[j] is None: j += 1
        lo = t[i - 1][1] if i > 0 else onset
        hi = t[j][0] if j < len(ws) else p['end']
        L = [len(norm(w)) + 1 for w in ws[i:j]]; acc = lo
        for k, l in enumerate(L):
            d = (hi - lo) * l / sum(L); t[i + k] = (acc, acc + d); acc += d
        i = j
    for k in range(1, len(t)):
        if t[k][0] < t[k - 1][0] + 0.04: t[k] = (t[k - 1][0] + 0.04, max(t[k][1], t[k - 1][0] + 0.08))
    for w, (s0, e0) in zip(ws, t): out.append(dict(w=w, start=round(s0, 3), end=round(e0, 3), phrase=p['idx']))
json.dump(out, open(os.path.join(reel, 'words.json'), 'w'), indent=0)
print(' '.join(f"{o['w']}@{o['start']:.2f}" for o in out))
print('\nwhisper heard:', ' '.join(heard))
