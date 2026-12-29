"""Voiceover with the HOUSE TTS only: script.txt -> `voiceover` CLI -> public/voiceover.mp3 + .srt -> phrases.json.

Never use another engine (no edge-tts, ElevenLabs or macOS say). If `voiceover` fails, stop and show the error.

Usage (from the project root):
  .venv/bin/python reel_playbook/tools/voice.py reels/<name>

script.txt   the narration exactly as written: one sentence per line, a blank line between paragraphs
             (0.30 s pause inside a paragraph, 0.55 s between paragraphs with --pauses natural).
fixes.txt    optional pronunciation rescues, one `word=rescue` per line (e.g. Transcriptik=Transcriptic).
             niche=neesh is always included (the house default). Never edit the audio to fix a word.
reel.json    "voice": {"voice": "ICL_en_male_310M_CoreyK", "pace": "natural", "pauses": "natural"}
             pace: natural | fast (1.07) | punchy (1.15) | slow (0.92). If it feels rushed or slow, change the pace
             and re-run. Never post-process the mp3 (no atempo, pitch shift, EQ or compression).

Writes reels/<name>/public/voiceover.mp3 + voiceover.srt (the files the CLI made; never edit them),
voice/voiceover.json (the CLI's JSON), voice/phrases.json (one entry per SRT cue, with the display text from
script.txt), voice/voice_final.wav (a decoded copy of the mp3 for Whisper and the mix: same audio, no processing).
"""
import sys, os, re, json, subprocess

HOUSE_FIXES = 'niche=neesh'
DEFAULTS = dict(voice='ICL_en_male_310M_CoreyK', pace='punchy', pauses='tight')   # v12 defaults


def sentences(text):
    """Same sentence split as the house engine (studio/engine.py split_segments), without the fixes applied."""
    out = []
    for para in [p for p in text.strip().split('\n\n') if p.strip()]:
        for line in para.splitlines():
            out += [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"\'“])', line.strip()) if s.strip()]
    return out


def srt_cues(path):
    cues = []
    for blk in open(path, encoding='utf-8').read().strip().split('\n\n'):
        lines = blk.strip().splitlines()
        a, b = [x.strip() for x in lines[1].split('-->')]
        ts = lambda s: int(s[:2]) * 3600 + int(s[3:5]) * 60 + int(s[6:8]) + int(s[9:12]) / 1000
        cues.append((ts(a), ts(b), ' '.join(lines[2:])))
    return cues


def main():
    reel = sys.argv[1]
    cfg = json.load(open(os.path.join(reel, 'reel.json')))
    v = {**DEFAULTS, **cfg.get('voice', {})}
    fixes = HOUSE_FIXES
    fp = os.path.join(reel, 'fixes.txt')
    if os.path.exists(fp):
        fixes += '\n' + '\n'.join(l.strip() for l in open(fp, encoding='utf-8') if '=' in l and not l.startswith('#'))
    os.makedirs(os.path.join(reel, 'voice'), exist_ok=True)
    out_mp3 = os.path.join(reel, 'public', 'voiceover.mp3')
    cmd = ['voiceover', '--text', os.path.join(reel, 'script.txt'), '--voice', v['voice'], '--pace', v['pace'],
           '--pauses', v['pauses'], '--fixes', fixes, '-o', out_mp3]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr or r.stdout)
        raise SystemExit(f'voiceover failed (exit {r.returncode}). Do NOT substitute another TTS engine.')
    info = json.loads(r.stdout)
    json.dump(info, open(os.path.join(reel, 'voice', 'voiceover.json'), 'w'), indent=1)
    print(json.dumps(info, indent=1))

    display = sentences(open(os.path.join(reel, 'script.txt'), encoding='utf-8').read())
    cues = srt_cues(info['srt'])
    if len(display) != len(cues):
        raise SystemExit(f'script has {len(display)} sentences but the SRT has {len(cues)} cues')
    phrases = [dict(idx=i, text=d, spoken=c[2], start=round(c[0], 3), end=round(c[1], 3)) for i, (d, c) in enumerate(zip(display, cues))]
    json.dump(phrases, open(os.path.join(reel, 'voice', 'phrases.json'), 'w'), indent=1)
    # decoded copy for Whisper / mix (format conversion only)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out_mp3, '-c:a', 'pcm_s16le', os.path.join(reel, 'voice', 'voice_final.wav')], check=True)
    for p in phrases: print(f"{p['start']:6.2f}-{p['end']:6.2f}  {p['text']}")
    print(f"duration {info['duration']:.2f} s, {len(phrases)} cues")


if __name__ == '__main__':
    main()
