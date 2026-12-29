#!/usr/bin/env python3
"""Extract everything from a reference video: script, voice profile, sounds, cuts, sections, palette.

Output: <out>/
  reference.mp4            copy of the source (not modified)
  audio.wav                48 kHz mono
  frames/                  contact sheet + one frame every 2 s
  transcript.txt           plain transcript
  script.txt               one sentence per line (ready for the kit)
  words.json               word timings (Whisper)
  voiceover.srt            cues per sentence
  timeline.json            earshot: sections, events, beats, cuts
  sheet.png                earshot's annotated listening sheet
  palette.json             dominant colours + light/dark read
  ANALYSIS.md              the human-readable dossier

Usage:
  python3 analyze_reference.py <video> --out <dir> [--name slug] [--separate]
"""
import argparse, json, os, re, subprocess, sys
import numpy as np

ROOT = '/Users/haneefshaikh/Documents/Video_production'
FF = '/opt/homebrew/bin/ffmpeg'
FP = '/opt/homebrew/bin/ffprobe'
EPY = os.path.join(ROOT, 'tools/earshot/.venv/bin/python')


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def probe(video):
    o = run([FP, '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration,size,bit_rate', '-of', 'json', video]).stdout
    return json.loads(o)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--out', required=True)
    ap.add_argument('--name', default=None)
    ap.add_argument('--separate', action='store_true', help='try demucs to split voice/music (needs demucs installed)')
    a = ap.parse_args()
    out = a.out.rstrip('/'); os.makedirs(out, exist_ok=True)
    os.makedirs(os.path.join(out, 'frames'), exist_ok=True)
    info = probe(a.video)
    dur = float(info['format']['duration'])
    v = next(s for s in info['streams'] if s['codec_type'] == 'video')
    aud = next((s for s in info['streams'] if s['codec_type'] == 'audio'), None)
    fps = v.get('r_frame_rate', '30/1')

    # ---------------------------------------------------------------- media
    wav = os.path.join(out, 'audio.wav')
    run([FF, '-y', '-v', 'error', '-i', a.video, '-vn', '-ac', '1', '-ar', '48000', wav])
    run([FF, '-y', '-v', 'error', '-i', a.video, '-vf', 'fps=1/2,scale=270:-1,tile=5x4', '-frames:v', '1',
         os.path.join(out, 'frames', 'contact.png')])
    run([FF, '-y', '-v', 'error', '-i', a.video, '-vf', 'fps=1/2,scale=540:-1',
         os.path.join(out, 'frames', 'f_%03d.png')])

    # ---------------------------------------------------------------- transcript
    import librosa
    y16, sr = librosa.load(wav, sr=16000, mono=True)
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(y16.astype(np.float32), language='en', word_timestamps=True, vad_filter=True)
    segs = list(segs)
    raw_words = [(w.word.strip(), float(w.start), float(w.end)) for s in segs for w in (s.words or []) if w.word.strip()]
    full = ' '.join(t for t in (s.text.strip() for s in segs) if t)
    lines = [x.strip() for x in re.split(r'(?<=[.!?])\s+', full) if x.strip()]
    # assign each word to the sentence that covers its running token count
    bounds, acc = [], 0
    for line in lines:
        acc += len(line.split())
        bounds.append(acc)
    words, k = [], 0
    for wtxt, st, en in raw_words:
        while k < len(bounds) - 1 and len(words) >= bounds[k]:
            k += 1
        words.append({'w': wtxt, 'start': round(st, 3), 'end': round(en, 3), 'phrase': k})
    open(os.path.join(out, 'transcript.txt'), 'w').write(' '.join(lines) + '\n')
    open(os.path.join(out, 'script.txt'), 'w').write('\n'.join(lines) + '\n')
    json.dump(words, open(os.path.join(out, 'words.json'), 'w'), indent=0)

    def ts(t):
        h, r = divmod(max(t, 0), 3600); mi, r = divmod(r, 60)
        return f'{int(h):02d}:{int(mi):02d}:{r:06.3f}'.replace('.', ',')
    with open(os.path.join(out, 'voiceover.srt'), 'w') as f:
        for i, line in enumerate(lines, 1):
            ws = [w for w in words if w['phrase'] == i - 1]
            if ws: f.write(f'{i}\n{ts(ws[0]["start"])} --> {ts(ws[-1]["end"])}\n{line}\n\n')

    # ---------------------------------------------------------------- voice profile
    y, sr2 = librosa.load(wav, sr=22050, mono=True)
    f0, vf, vp = librosa.pyin(y, fmin=70, fmax=400, sr=sr2, frame_length=2048, hop_length=256, fill_na=np.nan)
    voiced = f0[~np.isnan(f0)]
    st = 12 * np.log2(voiced / np.median(voiced)) if len(voiced) > 10 else np.array([0.0])
    last = words[-1]['end'] if words else dur
    gaps = [words[i + 1]['start'] - words[i]['end'] for i in range(len(words) - 1)]
    big = [g for g in gaps if g > 0.18]
    voice = {'words': len(words), 'spoken_s': round(last, 2), 'wpm': round(len(words) / last * 60, 1) if last else 0,
             'pauses_gt_180ms': len(big), 'mean_pause': round(float(np.mean(big)), 2) if big else 0,
             'max_pause': round(float(max(gaps)), 2) if gaps else 0,
             'f0_median': round(float(np.median(voiced)), 1) if len(voiced) else None,
             'pitch_sd_st': round(float(np.std(st)), 2),
             'sentences': len(lines),
             'words_per_sentence': round(len(words) / max(len(lines), 1), 1)}

    # ---------------------------------------------------------------- earshot listen
    tl = os.path.join(out, 'timeline.json')
    r = run([EPY, '-m', 'earshot', 'timeline', a.video, '--json'], env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
    if r.returncode == 0 and r.stdout.strip():
        open(tl, 'w').write(r.stdout)
    run([EPY, '-m', 'earshot', 'sheet', a.video, '-o', os.path.join(out, 'sheet.png')],
        env={**os.environ, 'PATH': '/opt/homebrew/bin:' + os.environ['PATH']})
    tld = {}
    try: tld = json.load(open(tl))
    except Exception: pass

    # ---------------------------------------------------------------- palette
    from PIL import Image
    shots = sorted([f for f in os.listdir(os.path.join(out, 'frames')) if f.startswith('f_')])
    cols = []
    for f in shots[:12]:
        im = Image.open(os.path.join(out, 'frames', f)).convert('RGB').resize((120, 213))
        q = im.quantize(colors=5, method=Image.MEDIANCUT).convert('RGB')
        for cnt, c in sorted(q.getcolors(120 * 213), reverse=True)[:3]:
            rgb = c if isinstance(c, tuple) else ((c >> 16) & 255, (c >> 8) & 255, c & 255)
            cols.append((cnt, '#%02x%02x%02x' % tuple(rgb[:3])))
    cols.sort(reverse=True)
    seen, pal = set(), []
    for cnt, hx in cols:
        if hx in seen: continue
        seen.add(hx); pal.append(hx)
        if len(pal) >= 6: break
    def lum(hx):
        r, g, b = (int(hx[i:i + 2], 16) for i in (1, 3, 5))
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    bg = pal[0]; light = lum(bg) > 110
    palette = {'colours': pal, 'background': bg, 'look': 'light paper' if light else 'dark', 'frames_sampled': len(shots[:12])}
    json.dump(palette, open(os.path.join(out, 'palette.json'), 'w'), indent=1)

    # ---------------------------------------------------------------- report
    secs = tld.get('sections') or []
    events = tld.get('events') or []
    cuts = tld.get('cuts') or []
    summary = tld.get('summary', '')
    md = []
    md.append(f'# Reference analysis — {os.path.basename(a.video)}')
    md.append('')
    md.append(f'- **{dur:.2f} s** · {v.get("width")}×{v.get("height")} · {fps} · '
              f'{aud.get("codec_name") if aud else "no audio"} {aud.get("sample_rate") if aud else ""}')
    md.append(f'- **Voice**: {voice["wpm"]} wpm, {voice["words"]} words in {voice["spoken_s"]}s, '
              f'{voice["sentences"]} sentences ({voice["words_per_sentence"]} words each), '
              f'{voice["pauses_gt_180ms"]} pauses >180 ms (avg {voice["mean_pause"]}s)')
    md.append(f'- **Pitch**: median {voice["f0_median"]} Hz, sd {voice["pitch_sd_st"]} st')
    md.append(f'- **Look**: {palette["look"]}, background `{palette["background"]}`, palette {", ".join(palette["colours"])}')
    if summary:
        md.append('')
        md.append('## What earshot heard')
        md.append('')
        md.append('```')
        md.append(summary)
        md.append('```')
    md.append('')
    md.append('## Script (verbatim)')
    md.append('')
    for i, line in enumerate(lines, 1):
        md.append(f'{i}. {line}')
    md.append('')
    md.append('## Sections')
    for s in secs:
        tag = (s.get('music_genre') or [{}])[0].get('tag', '')
        md.append(f'- {s["start"]:.1f}–{s["end"]:.1f}s · {tag}')
    md.append('')
    md.append(f'## Picture · {len(cuts)} cuts')
    md.append('')
    md.append(' | '.join(f'{c:.2f}' for c in cuts[:40]))
    md.append('')
    md.append(f'## Sound · {len(events)} events')
    md.append('')
    for e in events[:24]:
        md.append(f'- {e.get("t", 0):.2f}s · {e.get("shape", "")} · {e.get("band", "")} · peak {e.get("peak_dbfs", "")} dBFS')
    md.append('')
    md.append('## How this maps to kit v2')
    md.append('')
    md.append(f'- pace {voice["wpm"]} wpm → set the ElevenLabs tempo so the read lands near it '
              f'(raw ElevenLabs ≈160 wpm; atempo = target/160)')
    md.append(f'- {voice["sentences"]} sentences → {voice["sentences"]} headline blocks; one shot per idea, '
              f'cuts in the pauses (`cut(word)`)')
    md.append(f'- look is {"light" if light else "dark"} → kit templates are light paper; '
              f'{"use as-is" if light else "expect to invert the page background"}')
    md.append(f'- palette from the reference: {", ".join(palette["colours"][:4])}')
    md.append('')
    open(os.path.join(out, 'ANALYSIS.md'), 'w').write('\n'.join(md) + '\n')
    json.dump({'voice': voice, 'palette': palette, 'duration': dur, 'fps': fps,
               'resolution': [v.get('width'), v.get('height')], 'cuts': cuts},
              open(os.path.join(out, 'analysis.json'), 'w'), indent=1)

    # optional separation
    if a.separate:
        r = run(['demucs', '-n', 'htdemucs', '--two-stems=vocals', '-o', os.path.join(out, 'stems'), wav])
        if r.returncode != 0:
            md2 = ('\n> **Voice/music separation skipped** — demucs is not installed. '
                   'Install with `pip install demucs` (or run the file through UVR) and re-run with `--separate`.\n')
            open(os.path.join(out, 'ANALYSIS.md'), 'a').write(md2)
    print(f'analysed {dur:.1f}s: {len(words)} words, {len(cuts)} cuts, {len(events)} events -> {out}/ANALYSIS.md')


if __name__ == '__main__':
    main()
