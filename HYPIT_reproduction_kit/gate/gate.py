#!/usr/bin/env python3
"""Phase 0 pre-production gate for reels (SOP v1.2).

Usage:  python3 /workspace/sop/gate.py /workspace/<reel>      [--note "what changed"]
Reads   <reel>/gate/hooks.txt          3+ spoken hook candidates, one per line (different hooks.json formulas)
        <reel>/gate/script_display.txt  one beat per line, display spelling (digits/symbols), line 1 = chosen hook
        <reel>/gate/caption.txt         post caption
        <reel>/gate/keywords.txt        comma-separated search terms for caption.py --keywords
        <reel>/gate/target.txt          target length in seconds (e.g. 30)
        <reel>/gate/manual.md           pass/fail checklist (voice.md alignment + ig-plan fit), every box [x]
Appends one numbered attempt to <reel>/gate_report.md. Exit 0 only if every check passes (GATE: PASSED).
"""
import json, subprocess, sys, os, re, datetime, argparse
SK = os.path.expanduser('~/.claude/skills')
NUM_MIN = 85.0

def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('reel'); ap.add_argument('--note', default='')
    a = ap.parse_args(); g = os.path.join(a.reel, 'gate')
    rd = lambda f: open(os.path.join(g, f), encoding='utf-8').read()
    rows = []  # (check, tool, threshold, result, pass)
    # G1 hook candidates
    hooks = [l.strip() for l in rd('hooks.txt').splitlines() if l.strip()]
    _, out, _ = run(['python3', f'{SK}/ig-reel/hookscore.py', os.path.join(g, 'hooks.txt'), '--json'])
    ranked = json.loads(out); ranked = ranked if isinstance(ranked, list) else [ranked]
    ranked.sort(key=lambda r: -r['score'])
    rows.append(('G1 Hook candidates ranked', 'hookscore.py hooks.txt', '>= 3 candidates',
                 '; '.join(f"{r['score']:.1f} {r['verdict']} \"{r['hook']}\"" for r in ranked), len(hooks) >= 3))
    # G2 chosen spoken hook
    script = [l.strip() for l in rd('script_display.txt').splitlines() if l.strip()]
    hook = script[0]
    _, out, _ = run(['python3', f'{SK}/ig-reel/hookscore.py', '--hook', hook, '--json'])
    h = json.loads(out)
    ok = h['score'] >= NUM_MIN and h['verdict'] == 'STRONG' and not h['flags']
    rows.append(('G2 Spoken first line hook score', 'hookscore.py --hook', '>= 85, STRONG, no dealbreaker',
                 f"{h['score']:.1f} {h['verdict']} weakest={h['weakest']} flags={h['flags'] or 'none'}", ok))
    # G3 beats
    target = rd('target.txt').strip()
    _, out, _ = run(['python3', f'{SK}/ig-reel/beats.py', os.path.join(g, 'script_display.txt'), '--target', target, '--json'])
    b = json.loads(out)
    flags = [f"beat {r['n']}: {f}" for r in b['beats'] for f in r['flags']]
    bad = [n for n in b['notes'] if not (n.startswith('Loops:') or n.startswith('Length is on target'))]
    has_loop = any(n.startswith('Loops:') for n in b['notes'])
    ok = not flags and not bad and has_loop
    rows.append(('G3 Beat sheet clean', f'beats.py --target {target}', 'no flags/notes; hook <= 3 s; beats <= 4 s; loop; length +/-10%',
                 f"~{b['total_seconds']}s; flags={flags or 'none'}; problems={bad or 'none'}; loop={'yes' if has_loop else 'NO'}", ok))
    # G4 script human score
    _, out, _ = run(['python3', f'{SK}/ig-human/detect.py', os.path.join(g, 'script_display.txt'), '--json'])
    d = json.loads(out)
    rows.append(('G4 Script human score', 'detect.py script_display.txt', '>= 85 (and PASS)',
                 f"{d['human_score']:.1f} {d['verdict']}", d['human_score'] >= NUM_MIN and d['verdict'] == 'PASS'))
    # G5 caption lint
    kw = rd('keywords.txt').strip()
    code, out, _ = run(['python3', f'{SK}/ig-caption/caption.py', os.path.join(g, 'caption.txt'), '--keywords', kw, '--json'])
    c = json.loads(out)
    nonpass = [f"{x['check']}={x['status']}" for x in c['checks'] if x['status'] != 'PASS']
    rows.append(('G5 Caption lint', 'caption.py --keywords', 'VERDICT READY (every line PASS)',
                 f"{c['verdict']}; {nonpass or 'all PASS'}", c['verdict'] == 'READY'))
    # G6 caption human score
    _, out, _ = run(['python3', f'{SK}/ig-human/detect.py', os.path.join(g, 'caption.txt'), '--json'])
    d = json.loads(out)
    rows.append(('G6 Caption human score', 'detect.py caption.txt', '>= 85 (and PASS)',
                 f"{d['human_score']:.1f} {d['verdict']}", d['human_score'] >= NUM_MIN and d['verdict'] == 'PASS'))
    # G7/G8 manual pass/fail
    man = rd('manual.md')
    for sec, name in (('VOICE', 'G7 voice.md alignment'), ('PLAN', 'G8 ig-plan fit')):
        m = re.search(rf'## {sec}\b(.*?)(?=\n## |\Z)', man, re.S)
        body = m.group(1) if m else ''
        done = re.findall(r'- \[[xX]\]', body); todo = re.findall(r'- \[ \]', body)
        rows.append((name, 'gate/manual.md (agent + owner)', 'every box ticked',
                     f"{len(done)} ticked, {len(todo)} open", bool(done) and not todo))
    passed = all(r[4] for r in rows)
    rep = os.path.join(a.reel, 'gate_report.md')
    n = 1
    if os.path.exists(rep):
        n = len(re.findall(r'^## Attempt ', open(rep).read(), re.M)) + 1
    else:
        open(rep, 'w').write(f"# Pre-production gate report: {os.path.basename(a.reel.rstrip('/'))}\n\nRule: every numeric check >= 85, every pass/fail check PASS. Production (voice, audio, index.html, render) starts only after an attempt shows GATE: PASSED.\n")
    ts = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    with open(rep, 'a') as f:
        f.write(f"\n## Attempt {n} ({ts})\n\n")
        if a.note: f.write(f"Change since last attempt: {a.note}\n\n")
        f.write(f"Spoken hook: \"{hook}\"\n\n| Check | Tool | Threshold | Result | Pass |\n|---|---|---|---|---|\n")
        for r in rows: f.write(f"| {r[0]} | `{r[1]}` | {r[2]} | {str(r[3]).replace('|','/')} | {'PASS' if r[4] else '**FAIL**'} |\n")
        f.write(f"\n**GATE: {'PASSED' if passed else 'FAILED'}**\n")
    for r in rows: print(f"{'PASS' if r[4] else 'FAIL'}  {r[0]}: {r[3]}")
    print(f"GATE: {'PASSED' if passed else 'FAILED'}  (attempt {n} logged in {rep})")
    sys.exit(0 if passed else 1)

if __name__ == '__main__':
    main()
