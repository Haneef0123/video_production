#!/usr/bin/env python3
"""Alignment graph + metrics: every word, every SFX cue, the beat grid and the picture cuts on one picture.

Outputs qa/alignment.png (the graph) and qa/alignment.json (the numbers):
  cues            count, per 10 s
  cue_to_word     each cue matched to the nearest spoken word, delta in ms
  orphans         cues more than 250 ms from any word
  on_beat         share of cues within 30 ms of a measured beat
  cuts_sounded    share of picture cuts with an onset within 100 ms
  drop            the word the music drop was built on, and its distance to the actual drop

Usage:
  python3 audit_alignment.py --reel reels/<name> --audio audio/out/final.wav \
      [--cues audio/cues.json] [--timeline qa/timeline.json]
"""
import argparse, json, os, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle


def load_json(p, default=None):
    try:
        return json.load(open(p))
    except Exception:
        return default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reel', required=True)
    ap.add_argument('--audio', required=True)
    ap.add_argument('--cues', default=None)
    ap.add_argument('--timeline', default=None)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()

    reel = a.reel.rstrip('/')
    out = a.out or os.path.join(reel, 'qa')
    os.makedirs(out, exist_ok=True)
    cues_p = a.cues or os.path.join(reel, 'audio', 'cues.json')
    words = json.load(open(os.path.join(reel, 'words.json')))
    cues = json.load(open(cues_p))
    cues = cues.get('events', cues) if isinstance(cues, dict) else cues
    cues = [{'t': (c.get('f', 0) / 30.0) if 'f' in c else c.get('t', 0), 'kind': c.get('kind', c.get('name', '?'))} for c in cues]
    tl = load_json(a.timeline) if a.timeline else None

    import librosa
    y, sr = librosa.load(a.audio, sr=22050, mono=True)
    dur = len(y) / sr
    tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
    tempo = float(np.atleast_1d(tempo)[0])

    wtimes = np.array([w['start'] for w in words])
    cue_t = np.array([c['t'] for c in cues])
    deltas = []
    for t in cue_t:
        i = int(np.argmin(np.abs(wtimes - t)))
        deltas.append((float(t), words[i]['w'], round((t - wtimes[i]) * 1000)))
    orphan = [d for d in deltas if abs(d[2]) > 250]
    onbeat = 0
    if len(beats):
        for t in cue_t:
            if np.min(np.abs(beats - t)) <= 0.030: onbeat += 1
    cuts = []
    if tl and tl.get('cuts'):
        cuts = tl['cuts']
    cut_sounded = 0
    for c in cuts:
        if len(cue_t) and np.min(np.abs(cue_t - c)) <= 0.10: cut_sounded += 1

    metrics = {
        'duration': round(dur, 2), 'tempo': round(tempo, 1), 'beats': int(len(beats)),
        'words': len(words), 'cues': len(cues),
        'cues_per_10s': round(len(cues) / (dur / 10), 1),
        'on_beat_pct': round(100 * onbeat / max(len(cues), 1), 1),
        'orphans': len(orphan),
        'median_cue_word_ms': int(np.median([abs(d[2]) for d in deltas])) if deltas else None,
        'cuts': len(cuts), 'cuts_sounded_pct': round(100 * cut_sounded / max(len(cuts), 1), 1) if cuts else None,
    }
    json.dump({'metrics': metrics, 'cue_to_word': deltas, 'orphans': orphan}, open(os.path.join(out, 'alignment.json'), 'w'), indent=1)

    # ---------------------------------------------------------------- graph
    fig, ax = plt.subplots(figsize=(26, 7.6), dpi=110)
    lanes = [('words', 3.0), ('cues', 2.2), ('beats', 1.4), ('cuts', 0.7)]
    for name, yy in lanes:
        ax.text(-0.6, yy, name, ha='right', va='center', fontsize=11, color='#6E6B64', family='monospace')
    # words: a tick per word, and a label only for the words a cue actually lands on
    linked = {round(t, 3) for t, _, d in deltas if abs(d) <= 250}
    for w in words:
        ax.plot([w['start'], w['start']], [2.78, 3.02], color='#C9C4BC', lw=0.7)
        ax.plot([w['start'], w['end']], [2.9, 2.9], color='#E4DFD8', lw=1.2)
    for t, w, d in deltas:
        if abs(d) > 250: continue
        ax.text(t, 3.08, w, fontsize=7.2, rotation=90, va='bottom', ha='center', color='#2F2C29')
    # cues
    kinds = sorted({c['kind'] for c in cues})
    cmap = {k: plt.cm.tab20(i % 20) for i, k in enumerate(kinds)}
    for c in cues:
        ax.plot([c['t']], [2.2], marker='v', ms=7, color=cmap[c['kind']])
    # beats
    for b in beats:
        ax.plot([b, b], [1.25, 1.55], color='#C9C4BC', lw=0.8)
    # cuts
    if cuts:
        for c in cuts:
            ax.plot([c, c], [0.45, 0.95], color='#2F2C29', lw=1.4)
    # cue -> word links
    for t, w, d in deltas:
        if abs(d) <= 250:
            ax.plot([t, t], [2.2, 2.72], color='#F4A884', lw=0.6, alpha=0.55)
    ax.set_xlim(0, dur); ax.set_ylim(0.3, 3.6)
    ax.set_yticks([]); ax.set_xlabel('seconds')
    ax.set_title(f"alignment · {os.path.basename(reel)} · {metrics['cues']} cues · "
                 f"{metrics['on_beat_pct']}% on beat · median cue→word {metrics['median_cue_word_ms']} ms · "
                 f"{metrics['orphans']} orphan(s)", fontsize=11, loc='left', color='#2F2C29')
    for s in ('top', 'right', 'left'):
        ax.spines[s].set_visible(False)
    ax.grid(axis='x', color='#EFECE7', lw=0.6)
    ax.legend([plt.Line2D([], [], marker='v', ls='', color=cmap[k]) for k in kinds][:12], kinds[:12],
              loc='upper center', bbox_to_anchor=(0.5, -0.12), ncol=min(len(kinds), 12), frameon=False, fontsize=8)
    fig.tight_layout()
    fig.savefig(os.path.join(out, 'alignment.png'), bbox_inches='tight')
    print(json.dumps(metrics, indent=1))
    print('wrote', os.path.join(out, 'alignment.png'))
    # gates
    bad = []
    if metrics['orphans']: bad.append(f"{metrics['orphans']} orphan cue(s)")
    if metrics['cuts'] and metrics['cuts_sounded_pct'] < 80: bad.append(f"only {metrics['cuts_sounded_pct']}% of cuts sounded")
    if metrics['cues_per_10s'] < 3: bad.append("fewer than 3 cues per 10 s")
    if bad:
        print('ALIGNMENT WARN:', '; '.join(bad))
        sys.exit(1)


if __name__ == '__main__':
    main()
