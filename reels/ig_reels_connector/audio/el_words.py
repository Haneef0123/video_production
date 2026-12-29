"""Word timings for the ElevenLabs take: whole-file Whisper, aligned to the known script.

words.py transcribes each SRT cue on its own. The ElevenLabs take is one continuous read, so this does the same
job in one pass: Whisper with word timestamps, difflib alignment to script.txt, unmatched words interpolated by
character length between their matched neighbours. Writes words.json + phrases.json + the SRT record.

Usage: .venv/bin/python reels/<name>/audio/el_words.py reels/<name>
"""
import difflib
import json
import os
import re
import sys

import librosa
import numpy as np
from faster_whisper import WhisperModel

REEL = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def sentences(text):
    out = []
    for para in [p for p in text.strip().split('\n\n') if p.strip()]:
        for line in para.splitlines():
            out += [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"\'“])', line.strip()) if s.strip()]
    return out


def main():
    script = open(os.path.join(REEL, 'script.txt'), encoding='utf-8').read()
    sents = sentences(script)
    words = [w for s in sents for w in s.split()]
    wav = os.path.join(REEL, 'voice', 'voice_final.wav')

    x, sr = librosa.load(wav, sr=16000)
    model = WhisperModel('small.en', device='cpu', compute_type='int8')
    # no initial_prompt: a long prompt makes small.en hallucinate on the opening line
    segs, _ = model.transcribe(x, word_timestamps=True, language='en',
                               condition_on_previous_text=False, vad_filter=True)
    hw = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    heard = [h[0] for h in hw]
    print('whisper heard:', ' '.join(heard)[:400])

    sm = difflib.SequenceMatcher(None, [norm(w) for w in words], [norm(h[0]) for h in hw], autojunk=False)
    t = [None] * len(words)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            t[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])

    iv = librosa.effects.split(x, top_db=35, frame_length=512, hop_length=128)
    onset = float(iv[0][0]) / 16000 if len(iv) else 0.0
    if t[0]:
        t[0] = (max(t[0][0], onset), max(t[0][1], onset + 0.08))
    else:
        t[0] = (onset, onset + 0.2) if len(words) == 1 else None

    i = 0
    while i < len(words):
        if t[i] is not None:
            i += 1
            continue
        j = i
        while j < len(words) and t[j] is None:
            j += 1
        lo = t[i - 1][1] if i > 0 else onset
        hi = t[j][0] if j < len(words) else len(x) / 16000
        L = [len(norm(w)) + 1 for w in words[i:j]]
        acc = lo
        for k, ln in enumerate(L):
            d = (hi - lo) * ln / sum(L)
            t[i + k] = (acc, acc + d)
            acc += d
        i = j

    # Whisper puts the next sentence's first word at the pause onset. Snap every sentence boundary to the
    # acoustic silence between its last and first word, so cuts and reveals land in silence, never in a word.
    sil = []
    for a, b in zip(iv[:-1], iv[1:]):
        s0, s1 = a[1] / 16000, b[0] / 16000
        if s1 - s0 > 0.18:
            sil.append((s0, s1))
    bounds, acc = [], 0
    for sent in sents[:-1]:
        acc += len(sent.split())
        bounds.append(acc - 1)
    for j in bounds:
        lo, hi = t[j][1], t[j + 1][0]
        cands = [(s0, s1) for (s0, s1) in sil if s0 >= lo - 0.10 and s1 <= hi + 0.90]
        if not cands:
            continue
        s0, s1 = min(cands, key=lambda ab: abs(ab[0] - lo))
        t[j] = (t[j][0], max(t[j][0] + 0.05, s0))
        t[j + 1] = (s1, max(t[j + 1][1], s1 + 0.08))

    for k in range(1, len(t)):
        if t[k][0] < t[k - 1][0] + 0.04:
            t[k] = (t[k - 1][0] + 0.04, max(t[k][1], t[k - 1][0] + 0.08))

    out, wi = [], 0
    phrases = []
    for si, s in enumerate(sents):
        n = len(s.split())
        chunk = t[wi:wi + n]
        phrases.append(dict(idx=si, text=s, spoken=s, start=round(chunk[0][0], 3), end=round(chunk[-1][1], 3)))
        for w, (a, b) in zip(s.split(), chunk):
            out.append(dict(w=w, start=round(a, 3), end=round(b, 3), phrase=si))
        wi += n

    json.dump(out, open(os.path.join(REEL, 'words.json'), 'w'), indent=0)
    json.dump(phrases, open(os.path.join(REEL, 'voice', 'phrases.json'), 'w'), indent=1)

    def ts(v):
        h, r = divmod(v, 3600); m, sec = divmod(r, 60)
        return f'{int(h):02d}:{int(m):02d}:{sec:06.3f}'.replace('.', ',')
    srt = [f'{i}\n{ts(p["start"])} --> {ts(p["end"])}\n{p["spoken"]}\n' for i, p in enumerate(phrases, 1)]
    open(os.path.join(REEL, 'public', 'voiceover.srt'), 'w', encoding='utf-8').write('\n'.join(srt))
    info = {'audio': os.path.join(REEL, 'public', 'voiceover.mp3'), 'srt': os.path.join(REEL, 'public', 'voiceover.srt'),
            'duration': round(len(x) / 16000, 3), 'cues': len(phrases), 'voice': 'ElevenLabs Chris',
            'model': 'eleven_multilingual_v2', 'pace': 'natural', 'pauses': 'natural'}
    json.dump(info, open(os.path.join(REEL, 'voice', 'voiceover.json'), 'w'), indent=1)

    missing = sum(1 for a, b in zip(words, heard) if False)
    print(f'{len(out)} words, {len(phrases)} cues, audio {len(x)/16000:.2f}s')
    for p in phrases:
        print(f'{p["start"]:6.2f}-{p["end"]:6.2f}  {p["text"]}')


if __name__ == '__main__':
    main()
