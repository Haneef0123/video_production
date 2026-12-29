# Reel Production SOP & Framework — "REA: Reverse Engineer Anything"

**Account:** @haneefbuilds.ai (AI tools · Claude Code · dev tools carousels and reels)
**Reference build:** "REA — Reverse Engineer Anything" Instagram Reel, project folder `/workspace/rea-reel/`
**Document type:** Standard Operating Procedure + reusable framework
**Audience:** Content team (strategists, researchers, scriptwriters, build operators, audio, QA, publishers)
**Version:** 1.4 (19 Oct 2026). History: v1.0 18 Oct 2026; v1.1 19 Oct 2026: audio rule + review/approval process; v1.2 19 Oct 2026: **Phase 0 pre-production gate** using the ig skills, every check ≥ 85 or PASS before any production; v1.3 19 Oct 2026: lessons from the JEV reel (proof-hook preference, connectivity rule, voice gaps, CTA/loop, gate vs owner wording, live swap checklist); **v1.4 19 Oct 2026: payoff-first hook rule** (never open on paywalls / plan limits; access caveats later or omit)
**Second reference build (v1.3):** "JEV — TypeSafe's decision model" reel v6, project folder `/workspace/jev-reel/` (Appendix F)

---

## 0. How to use this document

This SOP takes apart one finished reel, the REA explainer, and turns it into a process anyone on the team can repeat. Every phase follows the same pattern:

0. **Phase 0 gate first.** Section 2A runs before Phases 3–6. Phases 1–2 only produce *drafts* (facts, script, captions, post caption) that feed the gate; nothing is produced until the gate passes.
1. **Steps.** For each step: *what was done*, *why*, *alternatives considered* and the *decision criteria* that settled it.
2. **Phase checklist.** Tick-box actions to copy into your task tracker.
3. **Templates.** Copy-paste artefacts such as briefs, tables, logs and commands.
4. **Acceptance criteria.** Pass/fail gates. A phase is done only when every gate passes.

At the end you will find the **Master Checklist**, a **Troubleshooting table** built from real problems we hit, **Roles & Handoffs**, **Time & Cost** figures from this run, and **Appendices** with the actual final script, design tokens and beat timing table.

> **AUDIO RULE (owner decision, 19 Oct 2026; overrides anything older in this document).** The soundtrack is **only the voiceover plus tick sounds synced to on-screen numbers** counting up or appearing (score gauges, counters, numbered list items, percent counters). **No** swooshes or slide/scene-change sounds, **no** pops, **no** typing/key sounds, **no** dings, **no** music. A tick that is not tied to a number is dropped. When removing sounds from an existing mix, the **voice level must stay unchanged** (reuse the same final gain; never re-normalise to the new, quieter peak). Where this document describes the REA v1 mix (swooshes, pops, keys, dings), that is historical and is marked as superseded.
>
> **PRE-PRODUCTION GATE (owner rule, v1.2).** Before ANY production work (voiceover/TTS, audio, `PROMPT.md`/`index.html`, rendering), the reel must pass **Phase 0** (Section 2A): every numeric ig-skill check scores **≥ 85** and every pass/fail check **PASSES**, logged attempt by attempt in `<reel>/gate_report.md`. If a check is under 85, rewrite and re-score until it passes. No exceptions; the older "hook ≥ 50" rule is replaced by **≥ 85**.
>
> **REVIEW RULE (19 Oct 2026).** (1) Score the spoken first line with `python3 ~/.claude/skills/ig-reel/hookscore.py --hook "<line>"` in the Phase 0 gate and again before posting, and re-run the full gate after any hook/script/caption edit; it must be **≥ 85** (STRONG, no dealbreaker). (2) Build changes as **separate test versions**, never on top of `final_with_voice.mp4`. (3) Give the owner **phone-friendly review copies** (H.264 Main, yuv420p, CRF 23, AAC 128k, `+faststart`). (4) Replace `final_with_voice.mp4` **only after the owner approves**, and back up the old one first (e.g. `final_with_voice_v1.mp4`).
>
> **JEV LESSONS + owner rules (v1.3–v1.4, 19 Oct 2026).** Seven rules; each is written into its section below. Rules 1–6 from the JEV reel; rule 7 from Claude Motion scripting (owner: "always lead with payoff").
> 1. **Proof-hook preference** (S3, S7, Step 1.2, Step 6.1): open with an **independently measured** cost/speed number, not a vendor's own "Nx faster / Nx cheaper" multiplier; **label every third-party figure in the caption** (whose test it was).
> 2. **Connectivity rule** (S9, Step 2.1, Phase 0 G7): every spoken beat must **hand off to the next** ("So say…", "It answers…", "The catch, though?"). Tip-list scripts (disconnected one-liners) are banned and fail Phase 0.
> 3. **Voice gaps** (A8, Step 3.2): baseline **0.22 s** between lines; a short extra breath (**~0.30–0.35 s**) **only** after a question→answer or before a caveat; never long dead air. Reference: `/workspace/jev-reel/timing_v6_meta.json`.
> 4. **CTA / loop** (S6, S10, Step 6.1): the keyword sits on the **last slide and in the caption**; "Follow" is **spoken in the video only** (one ask in the caption); the loop comes from a **natural shared word** with the hook (JEV: "decisions"), never a forced callback echo (e.g. "Two cents a thousand?").
> 5. **Gate vs owner wording** (Section 2A): if the owner's exact hook/line scores under 85, deliver the gated rewrite next to the owner's version with both scores and get an **explicit pick** before any production.
> 6. **Live swap checklist** (Step 5.2b): on approval → **back up** → replace **`final_with_voice.mp4` + `caption.txt` together** → **update the scheduled routine prompt** → **sync the share/ phone copy**.
> 7. **Payoff-first hook (v1.4, owner rule 19 Oct 2026)** (S3, Step 2.1): **ALWAYS lead with payoff.** Never open a reel on paywalls, plan limits (Free / Pro / Team / Enterprise), or other demotivating access restrictions. Put access caveats later in the script or omit them from the spoken track. Opening with "you can't use this unless you pay" makes people scroll away.

> **Labels used in this document.** **[MEASURED]** means read straight from a project file or from ffprobe/ffmpeg on the final MP4. **[CONVERSATION]** means taken from the production conversation and not visible in the files. **[RECONSTRUCTED]** means a command or script that was not saved in the folder and has been rebuilt here so it can be reused. See Appendix E for the full list of gaps and assumptions.

---

## 1. Executive summary

The REA reel is a **41.0-second, 1080×1920, 30 fps, 12-beat** vertical explainer about the open-source GitHub repo **morluto/rea** ("Reverse engineer anything with agents, from app behavior down to native binaries"). It follows the account's proven explainer pattern:

**hook → repo card with live star counter → problem → install command → compatibility → example prompt → capability proof (×2) → differentiator (evidence) → outcome → trust (local + MIT) → comment-keyword CTA + follow.**

It was built **code-first, not timeline-first**:

- **Audio-first timing.** Text-to-speech voice-over lines were generated *before* the visuals (edge-tts, `en-US-AndrewNeural`, rate +8%) and silence-trimmed. Their real durations (`timing.json`) set the locked beat windows in the brief.
- **One written brief (`PROMPT.md`).** It held the purpose, legal tone, *verified facts only*, brand look, safe zones, caption rules, a deterministic technical approach and a 12-beat storyboard with timings to 0.01 s. It was handed to **Claude Code CLI** (`--model opus`), which worked autonomously.
- **Deterministic rendering.** Claude Code produced one self-contained `index.html` exposing `window.renderFrame(t)`, a pure function of time. `render.js` (puppeteer-core + Chrome, 4 workers) screenshotted 1,230 PNG frames, and ffmpeg encoded them to H.264.
- **Separate audio track.** The v1 REA mix synthesised ticks, typing, dings, pops and swooshes in Python/numpy at exact animation timestamps, ducked under the voice, with no music. **Superseded (19 Oct 2026):** the soundtrack is now voice + number ticks only (see the Audio rule above and Step 3.5).
- **Frame-by-frame QA.** The AI agents can't watch or listen, so quality came from spot frames at every beat midpoint, contact sheets, ffprobe/loudness measurements and a **human listen before posting**.
- **Publishing.** Upload through Instagram web with the **9:16 crop explicitly selected**, a brand-voice caption, and a posting time chosen by the account owner from Instagram Insights.

**Key numbers [MEASURED]:** 41.000 s · 1,230 frames · H.264 High, yuv420p · AAC-LC 48 kHz stereo ~189 kbps · integrated loudness −16.6 LUFS · true peak −1.9 dBFS · 8.57 MB (8,574,526 bytes) · first Claude Code build 10.9 min at $2.19 · fix pass 3.5 min, cumulative session cost $2.57.

**The single most important lesson:** the work is only as good as the brief. Every fact, timing, colour, safe-zone coordinate and caption word was fixed in `PROMPT.md` before any rendering started. The build agent's job was execution and self-QA, not invention.

---

## 2. The Quality Bar: what makes this reel the standard

A future reel matches the standard when it meets **every** criterion below. These are pass/fail gates, not suggestions.

### 2.1 Format & technical

| # | Criterion | Target (REA actual) | Tolerance / rule |
|---|---|---|---|
| Q1 | Resolution | 1080×1920 | Exact |
| Q2 | Frame rate | 30 fps constant (30/1) | Exact |
| Q3 | Duration | 41.0 s | 35–50 s. Reference reels: REA 41.0 s, Dev Tool Daily #006 47.1 s |
| Q4 | Video codec | H.264 High, yuv420p, `+faststart` | Exact (yuv420p is required for Instagram/phone playback) |
| Q5 | Encode quality | libx264 `-crf 16 -preset slow` | CRF ≤ 18 |
| Q6 | File size | 8.6 MB | < 50 MB. Typical 5–20 MB |
| Q7 | Audio codec | AAC-LC, 48 kHz, stereo | Exact |
| Q8 | Loudness | −16.6 LUFS integrated, LRA 1.7 LU | −18 to −14 LUFS |
| Q9 | Peak | −1.9 dBFS true peak | ≤ −1.0 dBFS, no clipping |
| Q10 | Frame count | 1,230 = 41.0 × 30 | = duration × fps |

### 2.2 Structure & storytelling

| # | Criterion | Rule |
|---|---|---|
| S1 | Beat count | 12 beats (accept 10–13). One idea per beat. |
| S2 | Beat length | 1.7–4.0 s of speech per beat (REA range 1.72–3.92 s). Final CTA beat holds 2–3 s after speech ends. |
| S3 | Hook | Beat 1 states the **payoff** in ≤ 10 words, and **frame 0 must already look finished** (header + caption + card visible; no fade-in from black). The spoken first line scores **≥ 85, STRONG, no dealbreaker** on `~/.claude/skills/ig-reel/hookscore.py` (Phase 0 gate G2; re-run after every hook edit). **Payoff-first (v1.4, owner rule):** ALWAYS open on what the viewer gets (result, speed, cost win, capability). **Never** open on paywalls, plan limits (Free / Pro / Team / Enterprise), or demotivating access restrictions — those go later as a short caveat or are omitted from the spoken track. **Proof-hook preference (v1.3):** when the hook uses a number, prefer an independently measured cost/speed/accuracy figure ("1,000 decisions only cost you 2 cents") over a vendor's own "Nx faster/cheaper" multiplier. |
| S4 | Proof early | Social proof (repo name + star counter) appears by ~3 s. |
| S5 | Arc | Hook → What/proof → Problem → How (install) → Works-with → How (prompt) → Capabilities → Differentiator → Outcome → Trust → CTA. |
| S6 | CTA | Comment-keyword CTA ("Comment **KEYWORD** for the link") + Follow, shown with a comment box, a DM "link sent ✓" chip and a Follow → Following button. **v1.3:** the keyword must appear **on the last slide** (spoken + caption on screen) **and** in the post caption. "Follow for …" is **spoken in the video only** (its own beat or line before the keyword beat); the post caption carries **one ask only** (the keyword). |
| S7 | Facts | Every number, name and claim on screen or in the VO appears in the Fact Verification Log with a primary source and a snapshot date. **v1.3:** each Fact Log row is tagged **INDEPENDENT** (third-party measurement), **VENDOR CLAIM** (the company's own benchmark) or **VENDOR, CHECKED** (vendor claim we verified from primary pricing/docs). Vendor multipliers that independent tests contradict are not used at all (JEV: 193x/444x dropped). Comparisons are made against a **frontier** model (the gap vs small cheap models is much smaller and must not be implied). |
| S8 | Legal/ethical tone | Never "clone apps"/"copy products". Frame tools as "understand how it works, then build your own". No real third-party logos or brand names in mock UIs. |
| S9 | Connectivity (v1.3) | Every spoken beat **hands off to the next**: it answers, continues or turns the previous line with a link word or a question→answer pair ("So say your agent asks…" → "It answers true or false…"; "The catch, though?" to turn into a caveat; "And…" to add). Read lines 1→N aloud: if any line could be shuffled without anyone noticing, it is a tip list and **fails**. Checked in Phase 0 (G7). |
| S10 | Loop (v1.3) | The last line shares a **natural** word with the hook so a replay feels continuous (JEV v6: hook "1,000 decisions…" ↔ CTA "Want the docs for your decisions? Comment JEV."). Never bolt on a callback that just echoes the hook for the score ("Two cents a thousand?" was rejected by the owner). |

### 2.3 Captions

| # | Criterion | Rule |
|---|---|---|
| C1 | Presence | Every beat has one bottom caption. Captions are the main storytelling device, so the reel must make sense on mute. |
| C2 | Typeface | Inter 800, 84–86 px (auto-shrinks in 2 px steps to ≥ 60 px to fit), line-height 1.1, letter-spacing −0.02em, white, soft text shadow. |
| C3 | Length | ≤ 3 lines and about ≤ 10 words (REA: 5–10 words). The Dev Tool Daily reference used shorter 2–6 word captions; both are acceptable as long as they stay within 3 lines. |
| C4 | Highlight | 1–3 key words/phrases per caption in the peach gradient (`background-clip: text`). Commands are highlighted in Geist Mono at ~66 px. |
| C5 | Position | Caption box x = 80–1000, y = 1290–1550, centred around y ≈ 1420. Never overlaps scene visuals (scene area y = 350–1280). |
| C6 | Motion | In: fade + 34 px rise over 0.25 s at `cap_in`. Out: 0.16 s fade + 18 px lift starting 0.12 s before the next caption. |
| C7 | Text = meaning of VO | The caption carries the same meaning as the spoken line but in visual form: digits instead of spelled-out numbers ("317K+" ↔ "over three hundred seventeen thousand"), real symbols (".NET" ↔ "dot net"). |

### 2.4 Layout, safe zones & brand

| # | Criterion | Rule |
|---|---|---|
| L1 | Header | Brand wordmark text (`{{BRAND_WORDMARK}}`, currently `HANEEFBUILDS.AI`) uppercase, Inter 300, 26 px, letter-spacing 0.5em, #93949A, centred, text centre line at y ≈ 291. On **every** frame, always on top (z-index above everything), never covered. |
| L2 | Safe zone | All important content within y = 250–1650 and x = 60–1020. Nothing important in the top 250 px, the bottom 270 px, or the right 120 px strip below y = 1100 (Instagram UI buttons). |
| L3 | Scene area | Scene container 960×930 at (60, 350), i.e. y = 350–1280. |
| L4 | Colours | Background #0E0F13 · cards #17181D with 2 px #2C2D32 borders, radius 28 px · accent gradient #F4A884 → #97533C · text #FFFFFF / #93949A · terminal green #7EE0A0, used sparingly. |
| L5 | Background | Faint drifting node-and-line network (opacity ~5–8%) + soft peach radial glow. Must never compete with content. |
| L6 | Motion | Everything eased (cubic/expo out, back-out for pops). Nothing static for more than ~1 s; never busy. Scene transitions 0.3 s slide/scale + fade. |
| L7 | Legibility | All text readable at phone size. Body/mono text ≥ 20 px, card titles ≥ 38 px. |

### 2.5 Audio

| # | Criterion | Rule |
|---|---|---|
| A1 | Voice | edge-tts `en-US-AndrewNeural`, rate `+8%`, one MP3 per line, silence-trimmed. |
| A2 | Sync | Each line starts at its beat's voice start and **ends before the beat window closes** (0.22 s gap before the next line). If a line overruns: rewrite it shorter, then re-time, and only as a last resort speed it up (atempo ≤ 1.15). |
| A3 | Music | **None.** No background music. (Removing music from a pre-mixed track later is unreliable.) |
| A4 | SFX | **Number ticks only.** Synthesised `tick()` sounds locked to on-screen numbers counting up or appearing: score gauges, counters, numbered list items, percent counters. **No** swooshes/slide-change sounds, pops, typing/key sounds, dings or any other SFX. A tick not tied to a number is dropped. |
| A5 | Ducking | Ticks reduced by ~40% under speech (80 ms smoothed envelope). The voice is always the dominant layer. |
| A6 | Human listen | A person listens to the phone-friendly review copy on phone speakers **and** headphones before it is approved for posting. |
| A7 | Voice level | When an audio edit removes or changes sounds, the voice level stays identical to the approved mix (same final gain constant). Verify with a sample diff: the audio may change only around the edited sound times. |
| A8 | Voice gaps (v1.3, owner-approved) | Baseline **0.22 s** of silence between lines. A short extra breath of **~0.30–0.35 s** is allowed **only** (a) after a question, before its answer, and (b) before/inside a caveat ("The catch, though?" → caveat). Nowhere else; no gap > 0.40 s mid-script (no dead air), none < 0.22 s. The CTA hold after the last line (2–3 s) is not a gap. Reference pattern: JEV v6 `timing_v6_meta.json` (Appendix F). Record any non-baseline gap and its reason in the delivery notes. |

### 2.6 Visual QA proof

| # | Criterion | Rule |
|---|---|---|
| V1 | Spot frames | Frames at t = 0, the middle of every beat, every transition and t = DURATION − 0.1 were viewed and passed. |
| V2 | Defects | No blank, clipped, overlapping, garbled, low-contrast or empty-looking frames. Header never covered. |
| V3 | Post-encode check | Frames pulled from the **encoded MP4** (not just the PNGs) at the transitions and at the beats that were fixed. |

---

## 2A. Phase 0: Pre-production gate (ig skills, every check ≥ 85 or PASS)

**Rule (owner, v1.2):** nothing is produced (no TTS/voice, no audio, no `PROMPT.md`/`index.html`, no render) until every check below passes. Numeric checks need **≥ 85**; pass/fail checks must **PASS**. If a check fails, rewrite the text and re-run; repeat until the whole gate passes. Every attempt is logged in `<reel>/gate_report.md`. Phases 1–2 produce the drafts the gate scores; Phase 3 starts only after **GATE: PASSED**.

### Inputs (`/workspace/<reel>/gate/`)

| File | Content |
|---|---|
| `hooks.txt` | 3+ spoken hook candidates, one per line, from **different** formulas in `~/.claude/skills/ig-reel/hooks.json` |
| `script_display.txt` | the full spoken script, one beat per line, in **display spelling** (digits and symbols as shown on screen, e.g. "13", "100", "MIT"); line 1 = the chosen hook. Phonetic TTS spelling lives only in `script.py`; the words must otherwise be identical |
| `caption.txt` | the post caption exactly as it will be posted |
| `keywords.txt` | comma-separated search terms the caption must contain (e.g. `claude code,instagram reels,hook`) |
| `target.txt` | target length in seconds (e.g. `30`) |
| `manual.md` | copy of `/workspace/sop/gate_templates/manual.md`: the pass/fail VOICE and PLAN checklists |

### The checks (what each tool really outputs, and how it counts)

| # | Check | Tool (real output) | Threshold to pass | Type |
|---|---|---|---|---|
| G1 | Hook candidates ranked | `hookscore.py gate/hooks.txt` → HOOK RANKING, score 0–100 + STRONG/OK/WEAK per hook | ≥ 3 candidates from different formulas; the chosen hook is the top-ranked one or a rewrite that beats it | pass/fail |
| G2 | Spoken first line | `hookscore.py --hook "<line 1>"` → HOOK SCORE 0–100 (LENGTH, SPECIFICITY, STAKES, FRONTLOAD, ADDRESS), verdict, DEALBREAKER lines | **score ≥ 85**, verdict STRONG, **no dealbreaker** | numeric |
| G3 | Beat sheet | `beats.py gate/script_display.txt --target T` → beat sheet + notes (est. at 165 wpm) | **no flags and no problem notes**: hook ≤ 3 s, every beat ≤ 4 s, no run of 3 beats with nothing concrete, beat 1 has a number or name, a "Loops:" note is present, "Length is on target" (±10%) | pass/fail |
| G4 | Script reads human | `detect.py gate/script_display.txt` → HUMAN SCORE 0–100 (BURSTINESS, SPECIFICITY, SLOP DENSITY, FINGERPRINT, VOICE) + PASS/REVIEW/FLAGGED | **HUMAN SCORE ≥ 85** and verdict PASS | numeric |
| G5 | Caption lint | `caption.py gate/caption.txt --keywords "…"` → PASS/WARN/FAIL per line + VERDICT FIX/REVIEW/READY (exit 0 only on READY) | **VERDICT READY** (no WARN, no FAIL; all keywords present) | pass/fail |
| G6 | Caption reads human | `detect.py gate/caption.txt` → HUMAN SCORE 0–100 | **HUMAN SCORE ≥ 85** and verdict PASS | numeric |
| G7 | voice.md alignment | `gate/manual.md` § VOICE, checked against `~/.claude/instagram/voice.md` (sound, off-limits, proof, the ask, visual brand) | **every box ticked**; any open box fails | pass/fail (judged) |
| G8 | ig-plan fit | `gate/manual.md` § PLAN, per `~/.claude/skills/ig-plan/SKILL.md` (post type Proof/Teach/Opinion/Story/Offer, theme = a voice.md position, format, no back-to-back type, hooks.json formula number, swipe.md evidence if it exists) | **every box ticked** | pass/fail (judged) |

Pass/fail checks count toward the gate as hard requirements: one FAIL = **GATE: FAILED**, exactly like a numeric score under 85. The tool's own pass marks are lower (hookscore STRONG ≥ 70, detect PASS ≥ 70, ig-reel's "under 50 = no hook"); the gate's **85** is the owner's stricter bar and always wins.

**Not part of the gate (no reel-level output):** `/ig-profile` (scores the profile, rubric.json) and `/ig-audit` (account-level); `/ig-viral` `swipe.py` needs a hand-collected TSV of reels, so it only feeds G8 when `~/.claude/instagram/swipe.md` exists; `/ig-carousel`, `/ig-story`, `/ig-comment`, `/ig-reply`, `/ig-dm`, `/ig-repurpose` have no scoring script.

### Running it

```bash
cd /workspace/<reel>
mkdir -p gate && cp /workspace/sop/gate_templates/manual.md gate/manual.md   # then write the other gate/ files
python3 /workspace/sop/gate.py /workspace/<reel> --note "attempt 1: first draft"
#  -> prints PASS/FAIL per check, appends "## Attempt N" with a results table to gate_report.md,
#     exit code 0 only when GATE: PASSED
```

### The rewrite loop

1. Read the weakest property the tool names (`Weakest property: …`, `Weakest signal: …`, beats.py notes, caption WARN/FAIL lines).
2. Rewrite only what that property needs (e.g. STAKES → add what the viewer loses/gains; BURSTINESS → vary sentence length; "hook runs 4.0 s" → cut to ≤ 8 words; "nothing concrete" → put a number or name in one of those beats; caption WARN → fix that line). `humanize.py --report` can strip machine artefacts, but the rewrite is by hand in the owner's voice.
3. Re-check facts: a rewrite may not add any claim that is not in the Fact Log.
4. Re-run `gate.py` with `--note` describing the change. Repeat until **GATE: PASSED**. Never edit `gate_report.md` by hand or delete failed attempts; they are the audit trail.
5. If the script changes later (any stage), re-run the gate before continuing.

### Gate report format (`gate_report.md`, written by gate.py)

```
## Attempt 3 (2026-10-19 09:50 UTC)
Change since last attempt: split beat 3, added a number to beat 10
Spoken hook: "…"
| Check | Tool | Threshold | Result | Pass |
| G2 Spoken first line hook score | hookscore.py --hook | >= 85, STRONG, no dealbreaker | 87.1 STRONG … | PASS |
…
**GATE: PASSED**
```

### Owner wording vs the gate (v1.3)

When the owner (or a brief from another agent on the owner's behalf) supplies an **exact** hook or line and it scores **under 85** (or fails any check):
1. Do **not** silently swap it, and do **not** produce with the failing line.
2. Score it, keep it in `gate_report.md`, and write gated rewrites that keep the owner's intent (same facts, same angle). Move any good part that doesn't fit the hook to a later beat (JEV: "Answered in milliseconds" moved to its own beat).
3. Deliver to the owner side by side: **owner's version + score + the weakest property**, and **the gated rewrite + score**.
4. Get an **explicit pick** ("keep the gated hook") before Phase 3 starts. If the owner insists on the failing wording, that is an owner override and is recorded in `gate_report.md` with the date.

*JEV example:* the owner's "A thousand AI decisions. Two cents. Answered in milliseconds." scored 49.2 (low STAKES/ADDRESS, ~9 words past the 3 s hook limit). The gated rewrite "A thousand decisions only cost you two cents." scored 100; the owner picked it before production.

### Connectivity check (v1.3, part of G7)

Before running `gate.py`, read `gate/script_display.txt` top to bottom and tick the connectivity box in `gate/manual.md` § VOICE only if every line hands off to the next (S9). Typical fixes: add the answer verb after a question ("It answers…"), open a caveat with a turn ("The catch, though?"), join a list item with "And…"/"Plus…"/"So…". After any fix, re-run the whole gate (a fix can lower G4).

### Phase 0 acceptance criteria

- **AC0.1** The last attempt in `gate_report.md` reads **GATE: PASSED**, with G2, G4, G6 ≥ 85 and G1, G3, G5, G7, G8 PASS.
- **AC0.2** Every attempt is logged, with a note on what changed.
- **AC0.3** `script.py` (phonetic TTS lines) says the same words as `gate/script_display.txt`.
- **AC0.4** The owner has seen the passing report before Phase 3 starts.
- **AC0.5 (v1.3)** If the owner supplied exact wording that failed, the owner made an explicit pick between their version and the gated rewrite (recorded in `gate_report.md`).
- **AC0.6 (v1.3)** The connectivity box (S9) in `gate/manual.md` is ticked honestly; no tip-list script.
- **Second verification:** after production, the gate is re-run on the final texts (QA check 16) and measured timing is compared with the beat limits (QA check 16b).

**Reference (19 Oct 2026, current skill-pack reel scored after the fact):** G2 84.4 (FAIL, weakest STAKES), G3 FAIL (hook ~4.0 s, beats 3 and 7 over 4 s, beats 9–11 not concrete), G4 73.5 (FAIL, weakest BURSTINESS), G5 READY (PASS), G6 86.4 (PASS). Under v1.2 that reel would not have been allowed into production without rewrites.

---

## 3. Phase 1: Ideation & Strategy

### Step 1.1 Choose the topic (the tool/repo)

- **What was done:** The account owner asked for a reel about the GitHub repo "reverse engineer anything". We searched GitHub. The best match was **morluto/rea (REA)**: website rea.tools, npm package `rea-agents`, MIT licence, written in TypeScript.
- **Why:** The name matched the request exactly. The repo has very strong social proof (hundreds of thousands of stars), a one-command install and works with the agents our audience already uses (Claude Code, Cursor, Codex). That is exactly the "AI dev tools for builders" niche.
- **Alternatives considered:** `JCodesMore/ai-website-cloner-template`, `design-extract`, and `svssdeva/agentic-skills` (extract-design-system skill). They were rejected because REA was the exact name match. The others are narrower (websites/design only) and lean closer to "cloning", which is a legal-tone risk.
- **Decision criteria:**
  1. Exact match to what was asked for.
  2. Primary sources exist (repo, README, npm package).
  3. A strong proof number (stars).
  4. Install in one command.
  5. Works with tools our audience already uses.
  6. Can be framed in an ethical way.

### Step 1.2 Verify facts from primary sources

- **What was done:** Facts were checked live through the GitHub API (stars 317,448; forks 80,502 at snapshot time), the README (tagline, workflow, targets, example prompt) and **by installing the npm package and counting its tool contracts** (207 in v6.7.0).
- **Why:** An earlier research pass took "82 tools" from the README. The installed package proved that figure was out of date. Only the verified list went into `PROMPT.md`, under the heading "Verified facts (use ONLY these; do not invent others)".
- **Alternatives considered:** Trusting earlier research notes or the README text, which was rejected because it was demonstrably stale. Using an aggregator site or AI summary, also rejected because it isn't a primary source.
- **Decision criteria:** Every on-screen claim needs a primary source (API, package contents, official README/site) and a snapshot date. Prefer rounded, durable phrasing for numbers that drift: the caption says "317K+" and "200+ tools", while the counter shows the exact snapshot number.
- **Proof-hook preference (v1.3):** for the hook and the proof beats, prefer numbers **someone independent measured** (an open benchmark repo, a third-party test) over the vendor's own "Nx faster / Nx cheaper" marketing. Vendor multipliers are easy to inflate and hard to trust; independent numbers feel real and stop the scroll better. If a vendor claim is used, verify it from primary pricing/docs and phrase it precisely (JEV: "238 times more **per input token**" vs Claude Fable, checked on Anthropic's pricing page). Drop vendor numbers that independent tests contradict, and always compare against a frontier model. Tag every row INDEPENDENT / VENDOR CLAIM / VENDOR, CHECKED (S7), and credit every third-party figure in the post caption (Step 6.1).

### Step 1.3 Fix the legal / ethical framing

- **What was done:** We wrote a "LEGAL TONE (important)" block into the brief: REA is for investigating software you have the right to analyse. Never say or imply "clone apps" or "copy other products". The message is **"understand how it works, then build your own version."** No real third-party logos or brand names. The mock app in beat 3 is a generic window titled "some app".
- **Why:** Reverse-engineering content can easily read as an invitation to piracy. That is a risk to the account, to the platform relationship and to the tool's own positioning.
- **Alternatives considered:** A punchier "clone any app" hook, rejected because it creates legal and brand risk. Showing a real app (e.g. a well-known notes app), rejected because of trademark/brand-name risk.
- **Decision criteria:** Would a reasonable viewer read this as encouraging infringement? If yes, rewrite.

### Step 1.4 Benchmark the format against the account's standard

- **What was done:** We studied the account's carousel visuals (`carousel_ref_1..3.png`) for brand tokens:
  - wordmark HANEEFBUILDS.AI: uppercase, wide-tracked, light sans, #93949A, centred at ~y 291 of 1920
  - background #0E0F13, cards #17181D, borders #2C2D32
  - peach → burnt-orange accents #F4A884 → #97533C

  We also studied the reference reel **"Dev Tool Daily #006"** (a 47 s whisper.cpp explainer). Its caption-per-beat structure (GitHub card, star counter, flow, target grid, terminal, licence card, comment-keyword CTA, DM mockup, follow outro) became the beat template.
- **Why:** Reels and carousels should look like one brand. A known-good structure removes guesswork and makes reels comparable to each other.
- **Alternatives considered:** A new visual style per video, rejected because it breaks brand recognition. Talking-head or screen-recording formats, rejected because they need on-camera time and real screen captures, and can't be rendered deterministically.
- **Decision criteria:** A viewer who knows our carousels must recognise the reel instantly. Every element maps to a brand token.

### Step 1.5 Define the goal metric and CTA mechanic

- **What was done:** We set the purpose as "show the repo and make people **comment 'REA'** to get the link, and follow". The CTA beat dramatises this with a comment box, a DM chip and a Follow button.
- **Why:** A comment keyword gives a measurable action (comments signal engagement) and a reason to follow. It also keeps the link off-screen, so the video doesn't depend on a link in the bio.
- **Alternatives considered:** "Link in bio" (weaker and not measurable per post). A plain on-screen URL (hard to type from a phone and not trackable).
- **Decision criteria:** The CTA must be a single short keyword, ideally the tool's own name, and a person (or the team's DM process) must be ready to send the link to everyone who comments. See Phase 6.

### Phase 1 checklist

- [ ] Topic request captured, with the exact repo name/URL confirmed by search
- [ ] 2–4 alternative repos listed, with the reason each was rejected
- [ ] Facts pulled from primary sources (GitHub API, README, package/registry, official site), each with a snapshot date
- [ ] Counted/derived numbers verified by installing or inspecting the artefact (not just the README)
- [ ] Legal-tone statement written (what we will and won't say)
- [ ] Brand references (carousel PNGs + reference reel) copied into the project folder
- [ ] CTA keyword chosen (short, ideally the tool name) and DM fulfilment owner assigned

### Phase 1 template: Fact Verification Log

| # | Claim (as it will appear) | Exact value | Primary source (URL / command) | Method | Snapshot date/time | Verified by | Display form |
|---|---|---|---|---|---|---|---|
| 1 | Repo | github.com/morluto/rea | GitHub search + repo page | Manual | 2026-10-18 | — | `morluto / rea` |
| 2 | Stars | 317,448 | `https://api.github.com/repos/morluto/rea` → `stargazers_count` | API | 2026-10-18 | — | counter 317,448; caption "317K+" |
| 3 | Forks | 80,502 | same API → `forks_count` | API | 2026-10-18 | — | 80,502 |
| 4 | Version | v6.7.0 | `npm view rea-agents version` | Registry | 2026-10-18 | — | (not shown on screen) |
| 5 | Tool count | 207 tool contracts | installed package, contracts counted | Install + count | 2026-10-18 | — | "200+ tools" (README said 82: stale) |
| 6 | Install | `npx rea-agents setup` | README | Read | 2026-10-18 | — | terminal + caption |
| 7 | Agents | Claude Code, Codex, Cursor, Gemini CLI, Grok Build, other MCP agents | README / setup | Read | 2026-10-18 | — | 4 chips + "+ any MCP agent" |
| 8 | Targets | native binaries (Hopper/Ghidra/IDA), Electron/JS, .NET, firmware, websites, Android APKs | README | Read | 2026-10-18 | — | beats 7–8 |
| 9 | Licence | MIT | repo licence file / API `license.spdx_id` | API | 2026-10-18 | — | beat 11 |
| 10 | Local analysis + evidence records | — | README | Read | 2026-10-18 | — | beats 9, 11 |

*Rule:* if a value can drift (stars, forks, version, tool count), record the snapshot time and **re-check within 24 h of posting**.

### Phase 1 template: Topic decision record

```
TOPIC: {{TOOL_NAME}}  ({{OWNER}}/{{REPO}})
Requested as: "{{USER_REQUEST_WORDING}}"
Best match because: {{REASON}}
Alternatives: {{ALT_1}} (rejected: {{WHY}}), {{ALT_2}} (rejected: {{WHY}})
Audience fit (AI dev tools for builders): {{YES/NO + why}}
Proof number: {{STARS}} stars @ {{SNAPSHOT_DATE}}
One-line install: {{INSTALL_CMD}}
Legal tone: {{WHAT_WE_SAY}} / never: {{WHAT_WE_NEVER_SAY}}
CTA keyword: {{KEYWORD}}   DM owner: {{PERSON}}
```

### Phase 1 acceptance criteria

- **AC1.1** The topic is an exact match to the request, or a deliberate substitution approved by the account owner.
- **AC1.2** 100% of the claims planned for the script are in the Fact Log with a primary source and a snapshot date.
- **AC1.3** At least one counted/derived number has been confirmed against the artefact itself (package, binary, API).
- **AC1.4** The legal-tone statement exists and the account owner has seen it.
- **AC1.5** The CTA keyword is chosen and someone owns DM fulfilment.

---

## 4. Phase 2: Scriptwriting & Concept

### Step 2.1 Write the 12-beat script (the VO line comes first)

- **What was done:** We wrote 12 voice-over lines (`script.py`), one idea per line, following the arc in S5. The full script is in Appendix A.
- **Why:** In a voice-led reel the spoken line sets the pace. Writing VO first lets us measure real durations and lock the timing before any visuals exist.
- **Alternatives considered:** Writing captions first and fitting the VO to them, rejected because speech length is what actually controls timing. Free-form narration without beats, rejected because it can't be storyboarded or captioned cleanly.
- **Decision criteria:**
  - Each line is about 6–14 words and conversational, in second person ("your AI", "you love").
  - Each line contains exactly one new piece of information.
  - Lines 1–3 must hook (**payoff → proof → problem**) before any "how". **Payoff-first (v1.4):** beat 1 is the win the viewer wants, never a paywall or plan-limit warning (Free/Pro/Team/Enterprise). Access caveats, if needed, land mid/late script after the payoff is clear.
  - **Connectivity (v1.3, S9):** each line hands off to the next. A question is followed by its answer ("So say your agent asks Jev if a ticket's a refund." → "It answers true or false. Plus a probability."); a caveat opens with a turn ("The catch, though?"); additions use "And…/Plus…/So…". No tip lists of disconnected one-liners. Explain it the way you would to a friend: plain words, no jargon the viewer has to decode (the owner rejected "One builder's test? 73%, zero training." as unclear).

### Step 2.2 Write captions as the visual twin of each line

- **What was done:** For every VO line we wrote a caption that says the same thing in visual form, then marked the key words for highlighting (`**word**` in the brief, `<span class="hl">` in HTML). Examples:
  - VO "over three hundred seventeen thousand stars" → caption "**317K+** stars"
  - VO "npx rea agents setup" → caption in mono: `npx rea-agents setup`
  - VO "dot net" → caption "**.NET**"
- **Why:** TTS reads digits and symbols badly, and viewers read them faster than words. Separating "what's said" from "what's shown" gives the best of both.
- **Alternatives considered:** Verbatim auto-captions, rejected because they're long, spell out numbers and weaken the highlights. Captions with no highlight, rejected because the account's style highlights key words.
- **Decision criteria:**
  - ≤ 3 lines at 84–86 px within 920 px width.
  - About ≤ 10 words.
  - 1–3 highlights, always on the "noun of value" (tool name, number, capability, CTA keyword).

### Step 2.3 Phonetic VO spelling

- **What was done:** We spelled the VO text for the TTS engine: "npx rea agents setup" (no hyphen), "dot net", "three hundred seventeen thousand", and "Comment REA and I'll send you the link".
- **Why:** Hyphens, dots and big numbers can be read strangely or too fast by TTS.
- **Alternatives:** SSML phoneme tags (not needed for these words).
- **Decision criteria:** Listen to each MP3. If a word sounds wrong, respell it phonetically and regenerate that line only.

### Step 2.4 Storyboard each beat (scene concept)

- **What was done:** For each beat we wrote one visual metaphor that *proves* the caption:

| Beat | Scene concept |
|---|---|
| 1 | Hex dump scanned into pseudo-code |
| 2 | GitHub-style repo card with a star counter |
| 3 | Generic app window with a highlighted feature next to a crossed-out `{ }` "Source code — not available to you" card |
| 4 | Terminal typing the install command, with ✓ output lines |
| 5 | Agent chips connected to a central REA hub |
| 6 | Chat prompt box typing the example prompt, plus "Investigating…" bubble |
| 7 | Split card: assembly → pseudo-code, with Hopper/Ghidra chips |
| 8 | Grid of 5 target cards, highlighted in sync with the spoken words |
| 9 | Big "200+" counter + evidence-record card with "✓ verified" stamp |
| 10 | Decompile → Understand → Recreate stacked flow |
| 11 | "Runs locally" + "MIT License" cards |
| 12 | Comment box typing "REA" → posted bubble → DM "link sent ✓" chip → Follow → Following |

- **Why:** One concrete UI metaphor per beat matches the reference reel and reads instantly on a phone. UI mockups (terminal, card, chat) are native to a dev-tool audience.
- **Alternatives considered:** Stock footage or real screen recordings, rejected because they can't be rendered deterministically and risk third-party branding. Abstract shapes only, rejected because they say nothing about the claim.
- **Decision criteria:** Mute the VO and hide the caption. Can a developer still roughly guess what the beat is about from the scene alone? If not, redesign it.

### Step 2.5 Plan visual events against the VO words

- **What was done:** Inside each beat we pinned micro-events to spoken words:
  - beat 8: highlight Electron at ~23.5 → .NET ~24.4 → firmware ~25.1 → websites ~25.9
  - beat 4: typing runs 9.95→11.6, progress bar completes by ~13.0
  - beat 6: typing 17.1→19.2, send press ~19.4
  - beat 12: typing 35.3→35.9, Post ~36.2, Follow pulse ~37.8, Following by ~38.6
- **Why:** When the picture reacts to the word being spoken, the reel feels "edited". It also gives the number ticks exact timestamps to hit.
- **Decision criteria:** Every highlight or completion event lands within ±0.2 s of its word, or is anticipated up to 0.2 s early.

### Phase 2 checklist

- [ ] 10–13 VO lines, one idea each, arc S5 respected
- [ ] Every claim in the script appears in the Fact Log
- [ ] Captions written: ≤ 3 lines, ≤ ~10 words, 1–3 highlights each
- [ ] Phonetic VO spellings for commands, symbols and numbers
- [ ] One scene concept per beat. Generic UI only, no real brands.
- [ ] Micro-events planned against spoken words
- [ ] Legal-tone pass on the full script (search for "clone", "copy", "steal", "hack")
- [ ] Connectivity read-aloud: every line hands off to the next (S9); last line shares a natural word with the hook (S10)
- [ ] Hook numbers are independent where possible; vendor claims tagged and checked (S7)
- [ ] Script, captions and post caption drafted into `<reel>/gate/` and the **Phase 0 gate passed** (`gate_report.md` ends with GATE: PASSED; spoken first line ≥ 85)

### Phase 2 template: Script table

| Beat | Purpose | VO line (phonetic, for TTS) | Caption (`**hl**`) | Scene concept | Micro-events (t) | SFX cues | Fact Log # |
|---|---|---|---|---|---|---|---|
| 1 | Hook | {{line}} | {{caption}} | {{scene}} | {{events}} | ticks on any number/gauge count-up | — |
| 2 | Proof | … | … with **{{STARS_SHORT}}** stars | repo card + counter | counter 0→{{STARS}} | 16 ticks during the count | 2,3 |
| 3 | Problem | … | … | … | … | … | … |
| 4 | Install | … | One install: **`{{INSTALL_CMD}}`** | terminal | typing {{a}}→{{b}} | — (ticks only if a % counter shows) | 6 |
| 5 | Works with | … | Works with **{{AGENTS}}** & more. | chips → hub | staggered pops | — | 7 |
| 6 | How to use | … | Just ask: **"{{PROMPT}}"** | prompt box | typing, send | — | — |
| 7 | Capability 1 | … | … | … | … | ticks only if numbers count | 8 |
| 8 | Capability 2 | … | … | grid | word-synced highlight | — | 8 |
| 9 | Differentiator | … | … | counter + evidence | … | ticks during the count | 5 |
| 10 | Outcome | … | Then **build your own** version. | flow | … | — | — |
| 11 | Trust | … | Runs **locally.** **{{LICENSE}}** licensed. | 2 cards | … | — | 9 |
| 12 | CTA | Comment {{KEYWORD}} and I'll send you the link. Follow for AI dev tools. | Comment **{{KEYWORD}}** for the link. **Follow** for AI dev tools. | comment → DM → follow | typing, post, follow | — | — |

### Phase 2 acceptance criteria

- **AC2.1** The script reads as a complete story with the sound off (captions alone).
- **AC2.2** Every caption fits in ≤ 3 lines at 84 px in a 920 px box (check during build; auto-fit may shrink to ≥ 60 px).
- **AC2.3** No caption or VO line contains a claim missing from the Fact Log.
- **AC2.4** The legal-tone search returns zero risky phrasings.
- **AC2.5** The account owner (or lead) has approved the script table.

---

## 5. Phase 3: Visual & Audio Design (pre-production)

> **Entry condition:** `gate_report.md` shows **GATE: PASSED** (Section 2A). Do not generate TTS, write `PROMPT.md` or render anything before that.

### Step 3.1 Generate the voice-over and measure it (audio-first timing)

- **What was done:** `tts.py` generated `tts/00.mp3 … 11.mp3` with `edge_tts.Communicate(text, "en-US-AndrewNeural", rate="+8%")` inside a project venv (`venv/`). Each file was silence-trimmed to `trim/NN.wav` (48 kHz). The trimmed durations were written to `timing.json` as start/dur/end per line.
- **Why:** Locking the beat timings to real speech is what made the visuals line up. The brief could say exactly when each caption appears.
- **Alternatives considered:**
  - Recording a human voice: higher warmth, but slower to turn around and harder to iterate per line.
  - Other TTS voices: AndrewNeural at +8% was already the voice of the Dev Tool Daily reels, so it keeps the series consistent.
  - Generating one long VO file: rejected because per-line files allow per-line fixes and exact placement.
- **Decision criteria:**
  - The voice is consistent with earlier reels.
  - Each line is intelligible on phone speakers.
  - The total speech fits within the target duration with a 2–3 s CTA hold.

### Step 3.2 Derive the beat clock from the measured lines

- **What was done:** We laid lines end-to-end with a **0.22 s gap**: `start[i+1] = end[i] + 0.22`, with the first line starting at 0.30 s. For every beat:
  - **caption-in** = voice start − 0.15 s
  - **scene-in** = caption-in − 0.15 s (applied in `renderFrame`)
  - **beat end** = the next line's voice start

  The last line ends at 38.70 s and the video holds until **41.0 s**. The full table is in Appendix C.
- **Why:** Leading the voice slightly with the caption and visual (0.15–0.30 s) feels responsive, because the viewer reads the caption as they hear it. The 0.22 s gap gives each line room to breathe. The 2.3 s hold lets the CTA and Follow animation finish.
- **Alternatives considered:** Fixed-length beats (e.g. 4 s each, as in the Dev Tool Daily script), rejected because short lines leave dead air and long lines overrun. In the Dev Tool Daily mix, one line needed `atempo=1.15` and another needed a −0.25 s shift to fit its fixed slot.
- **Voice gaps (v1.3, A8):** 0.22 s is the baseline. Add a short extra breath only where comprehension needs it: after a question before its answer, and before a caveat. JEV v6 (owner-approved as "exactly what's needed"): 0.22 s everywhere except 0.32 s after the refund question (line 5→6), 0.35 s before "The catch, though?" (7→8) and 0.30 s after "though?" into the caveat body (8→9). Implement as a per-line `gaps` list in `make_timing.py` (see `make_timing_v6.py`) and write it to `timing_meta.json`.
- **Decision criteria:** No line overlaps the next beat, no beat has more than ~0.5 s of silence before its line, and every gap follows A8 (0.22 baseline; ≤ ~0.35 s only at question→answer or caveat).

### Step 3.3 Set brand tokens and layout grid

- **What was done:** The brief pinned these values:
  - canvas 1080×1920
  - colour tokens (Section 2.4 / Appendix B)
  - fonts: Inter 300/800/900 and Geist Mono (IBM Plex Mono as fallback), installed system-wide
  - header spec
  - safe zone
  - scene area y = 350–1280 and caption band y ≈ 1350–1500
  - card style: radius 28, 2 px border

  `index.html` implemented these as CSS classes: `.card`, `.pill`, `.grad` (text gradient), `.gradbg`, `.hl`, `.accentbar`, `.lbl`, `.mono`.
- **Why:** Fixed tokens make every scene look like part of one system. The fixed zones guarantee that the header, captions and Instagram UI never collide.
- **Alternatives:** Letting the build agent choose its own styles. That was rejected because results would drift between videos.
- **Decision criteria:** Every colour, font and size used in the HTML traces back to a token.

### Step 3.4 Design the motion language

- **What was done:** The brief specified:
  - eased motion only (cubic/expo out)
  - 0.3 s slide/scale + fade transitions
  - captions fade + rise over 0.25 s
  - "gentle motion always, nothing static > ~1 s, not busy"
  - typing effects driven by t, with a blinking cursor
  - a star counter easing to its final value over ~1.6 s

  `index.html` implemented a small motion library:
  - easings: `eo3`, `eo5`, `eoX` (expo out), `eio` (cubic in-out), `eback` (back-out overshoot)
  - `P(t, start, dur, ease)`: clamped, eased progress
  - `pop(el, t, start, dur, dy)`: fade over 0.22 s, rise and back-out scale from 0.86
  - `blink(t)`: cursor at 2.4 Hz
  - `fmt()`: number formatting with commas
  - a deterministic `hash()` for "random" hex flicker
- **Why:** Pure functions of t give identical output every time a frame is rendered, which makes parallel rendering, spot checks and re-renders reliable.
- **Alternatives:** CSS animations or requestAnimationFrame timelines. Both were rejected because they aren't reproducible frame-by-frame in headless capture.
- **Decision criteria:** Rendering the same t twice gives identical pixels. No element is static for more than ~1 s; the drifting background plus a ±5 px sine float on each scene ensure this.

### Step 3.5 Design the SFX palette: number ticks only (no music)

- **Current rule (19 Oct 2026, owner decision):** the only sound effect is `tick()`, and only where a number is counting up or appearing on screen. Everything else is silent apart from the voice.

| SFX | Recipe | Used for |
|---|---|---|
| `tick(f)` | 40 ms sine + noise, 8 ms decay; pitch may rise across a count | score gauge count-ups, counters (stars, "13", "200+"), formula/rubric counters, numbered list items (#1…#4, 01…12), percent counters (DECOMPILING 0→100%) |

- **Not used (removed by the owner):** `swoosh()` on slide/scene changes, `pop()` on card/chip/button entries, `key()` typing clicks, `ding()` on completions/✓, and any music. A `tick()` on something that is not a number (for example a lock, a flash, a comment bubble, an Enter key press) is also dropped.
- **Ambiguous cases:** if a tick sits on a beat where a number is visibly changing (e.g. a percent counter running while code lines reveal), keep it; if no number changes at that moment, drop it. List every judgement call in the delivery notes.
- **Why:** The owner prefers a clean, voice-led soundtrack; numbers are the one place where a sound adds meaning (it makes the count feel real). Synthesised ticks are royalty-free, sit exactly on animation timestamps and stay a separate stem. Music stays out: in the earlier Dev Tool Daily edit music was baked into the mix and removing it needed a loop-period median/spectral-gating estimate (`sub.py`, `sub2.py`) that was only partly successful.
- **History:** the REA v1 mix also used `key()`, `ding()`, `pop()` and a `swoosh()` on every beat change. That palette is **superseded**; reels already built that way get a test version with those calls removed (Step 5.1).
- **Decision criteria:**
  - Every tick lines up with a visible number change (±0.05 s).
  - No other SFX type is present.
  - Ticks never mask a word and are not harsh on phone speakers.

### Phase 3 checklist

- [ ] Phase 0 gate passed (`gate_report.md`: GATE: PASSED) before any of the items below
- [ ] VO MP3s generated (one per line), listened to and phonetics fixed
- [ ] Lines silence-trimmed to 48 kHz WAV, and `timing.json` written
- [ ] Beat clock computed (gap 0.22, caption lead 0.15, CTA hold 2–3 s); extra breaths only per A8, listed with reasons
- [ ] Brand tokens copied from the config block (Section 10.1) into the brief
- [ ] Reference images in the project folder (carousel refs)
- [ ] Number-tick cue list drafted per beat (only events where a number counts up or appears); no other SFX
- [ ] Music: confirmed none

### Phase 3 acceptance criteria

- **AC3.1** `timing.json` exists. Every `end[i] + 0.22 ≤ start[i+1]`. The last end is ≤ DURATION − 2.0 s. Any gap above 0.22 s is ≤ ~0.35 s and sits at a question→answer or caveat (A8).
- **AC3.2** Every VO line is intelligible and has correct pronunciation (human listen).
- **AC3.3** The brief has hex values for every colour and px values for header, caption and safe zone.
- **AC3.4** The tick cue list covers every on-screen number count-up/reveal and contains nothing else (no swoosh, pop, key, ding or music).

---

## 6. Phase 4: Production / Execution (build & render)

### Step 4.1 Set up the project folder

- **What was done:** We created `/workspace/rea-reel/` and copied in the carousel reference PNGs. `puppeteer-core` was installed locally (`node_modules/`), and `render.js` was copied from the working `/workspace/leads-video/render.js`, an earlier landscape project (1920×1080) used as the starting point.
- **Why:** One folder per video keeps follow-up edits (`--continue`) and re-renders possible. Reusing a renderer that already worked removes setup risk.
- **Decision criteria:** The folder is self-contained, and nothing depends on the network at render time.

### Step 4.2 Write PROMPT.md (the brief)

- **What was done:** We wrote a ~12 KB brief with these sections:
  1. Task + autonomy rules ("NEVER ask questions", "Do not post or send", "Do NOT touch audio", silent deliverable path and spec)
  2. Purpose/audience
  3. LEGAL TONE
  4. Verified facts (use ONLY these)
  5. Look (colours, fonts, header, safe zone, captions, transitions)
  6. Technical approach (deterministic render, renderer reuse, encode command, self-check)
  7. DURATION + storyboard (12 beats with `cap_in`, voice window, beat end, exact caption text with `**highlights**`, and scene description with micro-event times)
  8. Deliverables checklist
- **Why:** The CLI agent runs unattended. Anything not in the brief gets invented, and invention is where errors come from (facts, brands, layout).
- **Alternatives:** A short prompt plus iteration, rejected because it costs more rounds and gives inconsistent results. Hand-coding the HTML, rejected because it is far slower; the agent wrote ~61 KB of animation code in one pass.
- **Decision criteria:** A new operator could hand the brief to the agent with zero extra context and get a reel that passes the Quality Bar. The template is in Section 6-T1.

### Step 4.3 Run Claude Code headless

- **What was done:** We ran the following in the background:
  ```bash
  export PATH=$PATH:/home/box/.local/bin
  cd /workspace/rea-reel
  claude -p "$(cat PROMPT.md)" --model opus --dangerously-skip-permissions \
         --output-format json > claude_out.json 2> claude_err.txt
  ```
  The run lasted ~10.9 min (651,984 ms wall, 25 turns) and cost **$2.19** [MEASURED, `claude_out.json`].
- **Why:**
  - `-p` runs non-interactively.
  - `--model opus` always points at the newest Opus.
  - The permission-skip flag lets the agent write files and run node/ffmpeg without prompts. Use it *only* inside the sandboxed box project folder; the brief also restricts the agent to that folder.
  - JSON output records cost, duration and the summary.
- **Alternatives:** Interactive Claude Code session (needs a human present); other agents (not the team standard; the skill `create-video-with-claude-cli` makes this the default).
- **Decision criteria:** `claude_err.txt` is empty, `"is_error": false`, `"subtype": "success"`, and `video_silent.mp4` exists.

### Step 4.4 The renderFrame(t) architecture (what the agent built)

`index.html` is one self-contained file: inline CSS, inline SVG icons, a `<canvas>` background and no network. Its architecture:

1. **Static DOM per scene.** Twelve `.scene` containers (`#s1 … #s12`), each 960×930 at (60, 350), hold cards, pills and SVGs placed absolutely. A `#caps` layer (z-index 50) holds one `.cap` div per beat. `#header` (z-index 100) sits above everything.
2. **`BEATS` array.** `{cap: <caption-in time>, html: <caption HTML with .hl spans>, mono?: true}` for 12 beats. Captions are built from it at load.
3. **`fitCaptions()`.** After fonts load, each caption starts at 86 px and shrinks in 2 px steps until it fits in 3 lines (≥ 60 px). Mono command captions get a 66 px highlight.
4. **`drawBg(t)`.** Canvas network of 54 nodes on deterministic pseudo-random sine orbits, plus a slow drift (+3 px/s). Lines are drawn between nodes < 300 px apart (alpha ≤ 0.075), every 5th node is peach, and faint peach rings breathe. A radial peach glow layer pulses at 0.8 + 0.2·sin(0.8t).
5. **`sceneN(t)` functions.** Each sets its elements' opacity, transform, text and clip-path from t only. Techniques used:
   - **Scan/unmask** (beat 1): a scan-line position `sp` moves down. Rows above it cross-fade from hex (`hexRow`, flicker driven by `hash`) to syntax-highlighted pseudo-code. A "DECOMPILING n%" → "DECOMPILED 100%" label tracks progress.
   - **Counters** (beats 2, 9): `fmt(317448 * eo5(progress))` with tabular numerals. The star icon rotates while counting, then gets a damped "boing". The "200+" plus sign pops in separately with back-out easing; this fixed a garbled overlap.
   - **Typing** (beats 4, 6, 12): `n = floor(progress × len)` characters, the newest character tinted peach, and a blinking cursor span.
   - **Staggered pops** (beats 5, 8, 10, 11): `pop()` at listed times. SVG connector lines and arrows are drawn with `stroke-dashoffset`.
   - **Word-synced highlight** (beat 8): a timed index array moves a peach glow border (`.hiring`) from card to card.
   - **Reveal by clip** (beat 9): evidence lines wipe in with `clip-path: inset()`. A rotated "✓ verified" stamp scales from 1.8 → 1.
   - **Button press** (beats 6, 12): scale down to 0.82–0.93, then back-out recovery, with an expanding ring. Follow → Following cross-fades background and label.
   - **End-hold fade** (beat 12): non-essential skeleton rows fade to ~30% from 39.3 s so the CTA reads cleanly.
6. **`renderFrame(t)` orchestrator.**
   - Draws the background.
   - For each scene, computes in = `cap − 0.15` and out = the next `cap − 0.15`.
   - Shows the scene only inside its window, entering with a 70 px slide + scale 0.97→1 (expo out) and leaving with a 70 px slide out + 4% shrink, plus a quick opacity crossfade so outgoing and incoming scenes don't overlap messily (a fix made during self-QA).
   - Adds a gentle ±5 px float.
   - Animates captions: in over 0.25 s, out 0.12 s before the next caption.
7. **Render contract.** `window.DURATION = 41.0`. `window.__ready` resolves after the fonts load (`document.fonts.load` for each weight, then `document.fonts.ready`), `fitCaptions()` and `renderFrame(0)`. Without `?render=1` the page plays itself in real time for browser preview.

### Step 4.5 Render frames and encode

- **What was done:** `render.js` launches Chrome headless through puppeteer-core (`/usr/bin/google-chrome`, `--no-sandbox --disable-gpu --hide-scrollbars --force-color-profile=srgb --font-render-hinting=none`) at 1080×1920, DPR 1. It reads `DURATION`, builds the jobs `i/30` for i < 1230, and runs 4 worker pages. Each worker awaits `__ready`, then for each job calls `renderFrame(t)`, waits two rAFs, screenshots a PNG (3 retries) and skips frames that already exist unless `--force`. Flags: `--from`, `--to`, `--only=t1,t2` (spot checks write `t_XX.XX.png`), `--out=dir`, `--workers`.

  Encode:
  ```bash
  ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p \
         -crf 16 -preset slow -movflags +faststart video_silent.mp4
  ```
- **Why:** Frame-exact, reproducible output. Partial re-renders are possible (delete the affected frames, re-run). The sRGB profile keeps colours consistent.
- **Alternatives:** Screen-recording a live page (dropped frames, timing jitter); After Effects/Remotion (heavier toolchain, not the team standard).
- **Decision criteria:** Exactly 1,230 frames, the silent MP4 is 41.000 s, and ffprobe shows 1080×1920 yuv420p at 30/1.

### Step 4.6 Agent self-QA and the human-directed fix pass

- **What was done:** The brief required spot frames at t = 0, the middle of every beat and t = 40.9 (`check/`). The agent viewed them and fixed:
  1. "200+" counter garbled: the "+" drew over the "2"
  2. the `{ }` icon in beat 3 wrapped onto two lines
  3. in beat 1, hex and code text overlapped at the scan line, including on frame 0
  4. messy overlap between outgoing and incoming scenes during transitions
  5. empty space at the bottom of the terminal card
  6. the prompt scene sat too high

  In review, **beat 10 looked empty** (small chips in a row on a big canvas). A second run (`claude -p "<changes>" --continue …`, ~3.5 min, 8 turns, `claude_out2.json`) redesigned it as **three large stacked 900×170 cards** (number badge, 56 px title, gray subtitle), with peach down-arrows drawing in, "Recreate" filling with the gradient at 31.3 s and a `</> your own code` card below. While doing this, the agent also fixed a clipped last line in the code card.
- **Why:** The agents can't watch video. Still frames at known-risky moments (frame 0, beat midpoints, transitions, the end) are the only reliable visual check. "Looks empty" is a human design judgement that the brief can't fully predict.
- **Decision criteria for a fix pass:** any V2 defect, or any beat a reviewer calls weak (empty, unclear or cluttered). Fixes go through `--continue` in the same session so the agent keeps its context.

### 6-T1 Template: PROMPT.md brief (built from the real REA brief)

```markdown
# Task: build a finished 1080x1920 Instagram Reel (HTML-rendered, deterministic) about the GitHub repo "{{TOOL_DISPLAY_NAME}}"

Work fully autonomously. NEVER ask questions. Do not post or send anything anywhere. Work only inside this folder (/workspace/{{SLUG}}/). Do NOT touch audio: the voiceover and SFX are produced separately and muxed afterwards. Your deliverable is a SILENT video file: `/workspace/{{SLUG}}/video_silent.mp4` (H.264, yuv420p, 1080x1920, 30 fps, exactly DURATION seconds). Also leave `index.html` and `render.js` in the folder.

## Purpose / audience
Instagram Reel for the account @{{HANDLE}} ({{ACCOUNT_POSITIONING}}). Audience: developers and AI-curious builders scrolling on a phone. Purpose: show the open-source repo {{TOOL_SHORT}} and make people comment "{{KEYWORD}}" to get the link and follow. The visuals must be clean, legible at phone size, modern dev-tool aesthetic.

LEGAL TONE (important): {{LEGAL_TONE_STATEMENT}} Do not show any real third-party app logos/brand names.

## Verified facts (use ONLY these; do not invent others)
- Repo: github.com/{{OWNER}}/{{REPO}}, site {{SITE}}, package `{{PACKAGE}}` ({{VERSION}}), license {{LICENSE}}, language {{LANGUAGE}}.
- Tagline: "{{TAGLINE}}"
- GitHub stars: {{STARS_EXACT}} (final counter value; animate up to it). Forks: {{FORKS_EXACT}}.
- {{FACT_N}} ...
- Install: `{{INSTALL_CMD}}`. Setup supports {{AGENTS}}.
- Example prompt from README: "{{README_PROMPT}}"

## Look (must match the account's carousels — see carousel_ref_1.png..3.png in this folder; LOOK at them with the Read tool first and match the vibe)
- Canvas 1080x1920. Background {{BG}} with faint network / geometric line pattern (very subtle, slowly drifting nodes+lines, opacity ~5-8%).
- Cards: fill {{CARD}}, 2px border {{BORDER}}, radius ~28px. Accent: gradient {{ACCENT_1}} -> {{ACCENT_2}} (highlights, big numbers, progress lines, highlighted caption word). Text {{TEXT}}; secondary {{TEXT_2}}. Code font: "{{MONO_FONT}}". UI font: "{{UI_FONT}}" (800-900 captions, 300 header). Terminal accent {{GREEN}} sparingly.
- HEADER (every frame, always on top, never covered): the text `{{BRAND_WORDMARK}}` exactly, uppercase, {{UI_FONT}} weight 300, ~26px, letter-spacing ~0.5em, color {{TEXT_2}}, centered, center line at y ≈ {{HEADER_Y}}px. No other header/badge.
- Instagram safe zone: ALL important content between y=250 and y=1650 and x=60..1020. Nothing important in the top 250px, bottom 270px, or the right 120px strip below y=1100.
- CAPTIONS: every beat has a big bottom caption (bold white {{UI_FONT}} 800, ~84-92px, centered, max 2-3 lines, line-height 1.1) at about y=1350..1500 (centered ≈1420), KEY word(s) highlighted with the accent gradient (background-clip:text). Fade + slight rise 0.25s in at beat start; quick crossfade out. Captions never overlap scene visuals: scene visuals live in y=350..1280.
- Scene transitions: quick (0.3s) slide/scale+fade. Everything eased (cubic/expo out). Gentle motion always (nothing static > ~1s) but not busy.

## Technical approach (deterministic render)
- ONE self-contained `index.html`, NO network, no external assets (inline SVG/CSS). Animation is a pure function `window.renderFrame(t)` that sets all state from t only — no CSS animations/transitions, no requestAnimationFrame dependence. Expose `window.DURATION` (= {{DURATION}}) and `window.__ready` (Promise resolving after document.fonts.ready). Loaded at `file://.../index.html?render=1`, viewport 1080x1920, body margin 0, overflow hidden.
- Typing effects driven by t with a blinking cursor. Counters ease-out, formatted with commas.
- Copy /workspace/rea-reel/render.js (working puppeteer-core renderer; puppeteer-core is already in ./node_modules — do not npm install). executablePath /usr/bin/google-chrome, args --no-sandbox --disable-gpu --hide-scrollbars. Writes frames/frame_%05d.png; supports --from/--to/--only=t1,t2. {{DURATION}}s*30fps = {{FRAMES}} frames; 4 workers.
- Encode: `ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4`
- Self-check: render spot frames with --only into check/ at the middle of EVERY beat and at t=0 and t={{DURATION_MINUS_0.1}}, VIEW them with the Read tool, fix anything blank, clipped, overlapping, low-contrast, header covered, or ugly; re-render until polished. Only then render all frames and encode. Keep frames/.

## DURATION = {{DURATION}} s. Storyboard (voiceover is fixed; captions appear at `cap_in`, scene visuals start at the same time or up to 0.2s earlier, each beat's scene lands within ~0.6s)
Captions: write the exact words shown; `**word**` = highlighted.

1. cap_in {{CAP_1}}, voice {{VS_1}}–{{VE_1}}, beat to {{BE_1}} — {{PURPOSE_1}}. Caption: "{{CAPTION_1}}" Scene: {{SCENE_1}} Frame 0 must already look good: header + caption visible + card.
2. cap_in {{CAP_2}}, voice {{VS_2}}–{{VE_2}}, beat to {{BE_2}} — Caption: "{{CAPTION_2}}" Scene: {{SCENE_2 incl. micro-event times}}
...
12. cap_in {{CAP_12}}, voice {{VS_12}}–{{VE_12}}, beat to {{DURATION}} — Caption: "Comment **{{KEYWORD}}** for the link. **Follow** for AI dev tools." Scene: comment box types "{{KEYWORD}}" (~{{T}}), Post press, comment bubble `@you  {{KEYWORD}}`, DM "link sent ✓" chip, Follow pill ("Follow @{{HANDLE}}") pulses then "Following ✓". Hold final composition until {{DURATION}}; header stays to the end.

Keep header + caption consistent across beats. No caption exceeds 3 lines or x=60..1020.

## Deliverables checklist
- index.html, render.js, frames/ ({{FRAMES}} PNGs), check/ (spot frames), video_silent.mp4 (1080x1920, 30fps, {{DURATION}}s, no audio).
- When finished, print a 5-line summary of what you built and which spot-checks you fixed.
```

### Phase 4 checklist

- [ ] Project folder created; refs, `render.js` and `node_modules/puppeteer-core` present
- [ ] PROMPT.md filled from the template. Every `{{placeholder}}` replaced (search for `{{`).
- [ ] Storyboard timings pasted from `timing.json` math (Appendix C formula)
- [ ] Claude Code launched in the background, with start time noted
- [ ] On finish: `claude_err.txt` empty, `is_error:false`, cost/duration logged
- [ ] `video_silent.mp4` probed (duration, resolution, fps, pix_fmt, frame count)
- [ ] Reviewer looked at the `check/` frames and a 12-up contact sheet
- [ ] Fix pass via `--continue` if any beat fails, then re-render the affected frames

### Phase 4 acceptance criteria

- **AC4.1** `video_silent.mp4`: 1080×1920, 30/1, yuv420p, duration = DURATION ± 0.01 s, frames = DURATION × 30, no audio stream.
- **AC4.2** `index.html` has no network requests (search for `http` in `src=`/`url(`; only inline assets allowed).
- **AC4.3** `renderFrame(t)` is deterministic: rendering the same t twice gives identical PNGs (compare with md5sum).
- **AC4.4** Every check frame passes V2 (no defects), and no beat is judged "empty" or "busy" by the reviewer.

---

## 7. Phase 5: Post-Production / Editing & QA

### Step 5.1 Mix voice and number ticks (`audio.py`)

- **What is done (current process):**
  1. Each trimmed line is loaded and **RMS-normalised to 0.13**, given 10 ms fade in/out and placed at its `timing.json` start, sample-accurately in numpy (equivalent to ffmpeg `adelay`).
  2. Only `tick()` cues tied to on-screen numbers are added (Step 3.5). No swoosh, pop, key, ding or music.
  3. A voice-activity envelope, smoothed with an 80 ms box filter, ducks the ticks by 40% under speech; the tick bus is scaled by 0.55.
  4. The mix is summed and peak-normalised (REA v1: to 0.8 only if exceeded; skill-pack reel: to 0.708 ≈ −3 dBFS after a gentle tanh soft-limit above 0.5).
  5. The result is written as dual-mono stereo 16-bit 48 kHz WAV and encoded to AAC 48 kHz.
- **Editing an existing mix (removing or swapping sounds):** keep the **voice level unchanged**. Re-run the same `audio.py` logic with the unwanted cues skipped, but reuse the **original normalisation gain** (the `pk` value printed by the approved mix) instead of re-normalising to the new, quieter peak. Keep random-number consumption identical (still call the removed generators, just don't add them) so the remaining sounds are bit-identical. Verify:
  - regenerating with nothing removed reproduces the approved WAV exactly (sample-equal), and
  - a sample diff against the approved WAV shows changes **only** around the removed cue times.
  Write the result to a new file (e.g. `audio/mix_numbersonly.wav`); never overwrite the approved mix.
- **Why:**
  - Per-line RMS normalisation makes all lines equally loud.
  - Ducking keeps words clear.
  - A fixed gain constant means removing sounds never changes how loud the voice is.
  - A separate stem and a script mean any level can be changed and re-mixed in seconds.
- **Alternatives:** A DAW mix (not scriptable or reproducible by agents). ffmpeg `amix` + `sidechaincompress` (possible, but less precise per cue).
- **Decision criteria:** Integrated loudness −18 to −14 LUFS, true peak ≤ −1 dBFS, voice clearly on top on phone speakers. REA v1 result: −16.6 LUFS, −1.9 dBTP [MEASURED]; removing non-number SFX lowers loudness slightly (≈ −0.2 to −0.4 LU), which is expected and fine.

### Step 5.2 Mux audio and video

- **What is done:** Mux `video_silent.mp4` + the new audio into a **test version** with faststart (for the first build of a brand-new reel the test version may be named `final_with_voice.mp4` directly, because nothing approved exists yet; for any change to an approved reel, use a new name such as `final_with_voice_<change>.mp4`). Commands [RECONSTRUCTED]:
  ```bash
  ffmpeg -y -i audio/mix.wav -c:a aac -b:a 192k -ar 48000 audio/mix.m4a
  ffmpeg -y -i video_silent.mp4 -i audio/mix.m4a -map 0:v:0 -map 1:a:0 \
         -c:v copy -c:a copy -shortest -movflags +faststart final_with_voice.mp4
  ```
- **Why:** Stream-copying the video means no second encode and no quality loss. `+faststart` lets playback start before the whole file has downloaded.
- **Decision criteria:** The file has exactly one video and one audio stream, the same duration as planned, and the size is reasonable.

### Step 5.2b Review copies, approval and replacing the final

- **What is done:**
  1. Make a phone-friendly review copy of each test version for the owner:
     ```bash
     ffmpeg -y -i final_with_voice_<change>.mp4 -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 23 -preset medium \
            -c:a aac -b:a 128k -ar 48000 -movflags +faststart /workspace/share/<folder>/<reel>_test.mp4
     ```
  2. The owner reviews it on a phone (picture and sound).
  3. **Only after the owner approves:** run the **live swap checklist** below.
  4. If posts are scheduled from `final_with_voice.mp4`, never touch it while the test is under review.

  **Live swap checklist (v1.3, owner-approved; do all steps, in order):**
  1. **Back up** the live pair first, under a non-overwriting name: `cp -n final_with_voice.mp4 final_with_voice_pre_<ver>.mp4` and `cp -n caption.txt caption_pre_<ver>.txt` (JEV: `final_with_voice_pre_v6.mp4`, `caption_pre_v6.txt`).
  2. **Replace both together:** `final_with_voice.mp4` ← the approved full-quality `final_with_voice_<ver>.mp4`, and `caption.txt` ← the approved `caption_<ver>.txt`. Never swap the video without its caption (or the reverse); a mismatched pair can post a caption that describes a different script.
  3. **Update the scheduled routine prompt** (the scheduled posting job/routine that publishes the reel) so it names the new file, caption, duration and version, and still says "post only at the owner-chosen time".
  4. **Sync the share/ phone copy:** `/workspace/share/<slug>/<slug>.mp4` (plus `caption_<ver>.txt`, contact sheet) must match the new live file, so the owner's phone review copy is what will post.
  5. **Verify:** checksums of live vs approved files match (`md5sum`), ffprobe duration matches, the routine prompt mentions the new version; then tell the owner what is live and where the backup is.
- **Why:** Scheduled posts read `final_with_voice.mp4`; building on top of it risks posting an unapproved edit. Review copies are small, start fast and play everywhere.
- **Decision criteria:** Owner approval recorded; backup of video **and** caption exists before replacement; video and caption swapped together; scheduled routine updated; share copy in sync; the replaced final passes Step 5.3/5.4 again.

### Step 5.3 Technical QA (measure)

```bash
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,sample_rate,channels,nb_frames -of default=nw=1 final_with_voice.mp4
ffmpeg -hide_banner -i final_with_voice.mp4 -af ebur128=peak=true,volumedetect -f null - 2>&1 | grep -E "I:|LRA:|Peak:|max_volume|mean_volume"
```
REA results: h264 High 1080×1920 yuv420p 30/1, 1,230 frames; AAC LC 48 kHz 2 ch; 41.000 s; 8,574,526 B; I −16.6 LUFS; LRA 1.7 LU; peak −1.9 dBFS; mean −19.4 dB.

### Step 5.4 Visual QA on the encoded file

- **What was done:** We extracted frames from the **final MP4** into `qa/` (f_0.1, f_8.8, f_17.5, f_21.5, f_25.2, f_30.4, f_31.0, f_31.8, f_36.5, f_40.9) and made a beat-10 sheet (`qa/beat10_sheet.png`). This confirmed the fixed beats and that the header and captions survive encoding.
  ```bash
  for t in 0.1 1.6 5.3 8.6 12.5 15.2 18.6 21.8 25.2 28.7 31.8 33.6 38.9 40.9; do
    ffmpeg -v error -y -ss $t -i final_with_voice.mp4 -frames:v 1 -vf scale=270:480 qa/f_$t.png; done
  ffmpeg -y -pattern_type glob -i 'qa/f_*.png' -vf "tile=7x2:padding=8:color=0x0E0F13" qa/sheet.png
  ```
- **Why:** Encoding can soften thin text and gradients. Checking the actual deliverable catches problems the PNGs hide.
- **Decision criteria:** V1–V3 all pass. Check the header at y≈291, captions inside 80–1000 px, nothing important in the right strip below y=1100, and no clipping.

### Step 5.5 Sync QA (agent) + human listen (mandatory)

- **What was done:** The agent checked sync numerically: every line's end is before the next beat start (`timing.json`), and tick cue times match the number animations in `index.html` (counter, gauge and percent start/end times). A human then listens to the review copy before approval.
- **Why:** An agent can't hear "a line sounds rushed" or "a tick is shrill". Only a human can sign off on audio feel.
- **Decision criteria:** The human reviewer signs off on:
  - Pronunciation: tool name, commands, numbers
  - No clipped word starts or ends
  - Ticks never cover a word; no SFX other than number ticks is audible
  - Comfortable loudness on phone speakers and headphones

### Phase 5 template: QA checklist (copy per video)

| # | Check | How | Pass? | Notes |
|---|---|---|---|---|
| 1 | Resolution 1080×1920, 30/1, yuv420p, H.264 | ffprobe | ☐ | |
| 2 | Duration within ±0.01 s of plan; frames = dur×30 | ffprobe nb_frames | ☐ | |
| 3 | AAC 48 kHz stereo present | ffprobe | ☐ | |
| 4 | Loudness −18…−14 LUFS; true peak ≤ −1 dBFS | ebur128 | ☐ | |
| 5 | Header text exact, y≈291, on every sampled frame | contact sheet | ☐ | |
| 6 | Frame 0 looks finished (header + caption + card) | qa/f_0.1 | ☐ | |
| 7 | Each beat midpoint: no clipping/overlap/garble/empty | 12-up sheet | ☐ | |
| 8 | Captions ≤ 3 lines, inside x=80–1000, y≈1290–1550 | sheet | ☐ | |
| 9 | Nothing important in top 250 / bottom 270 / right strip below 1100 | sheet + Instagram UI overlay check | ☐ | |
| 10 | Transitions clean (no double-exposure mess) | frames at each cap_in | ☐ | |
| 11 | Numbers on screen match Fact Log (re-check drifting ones) | Fact Log | ☐ | |
| 12 | No real third-party logos/brand names; legal tone | review | ☐ | |
| 13 | Every VO line ends before next beat | timing.json | ☐ | |
| 14 | Human listen: phone speaker + headphones | person | ☐ | |
| 15 | CTA keyword matches DM process and caption | review | ☐ | |
| 16 | Second verification of the Phase 0 gate: re-run `gate.py` on the final spoken script, on-screen text and post caption; all checks still ≥ 85 / PASS (spoken first line ≥ 85) | `python3 /workspace/sop/gate.py /workspace/<reel> --note "post-production re-check"` | ☐ | |
| 16b | Measured timing agrees with the gate: spoken hook line ≤ 3.0 s and every line ≤ 4.0 s in `timing.json` (or the on-screen visual changes inside any longer line) | `timing.json` | ☐ | |
| 17 | Audio = voice + number ticks only (no swoosh/pop/key/ding/music); every tick on a number | audio.py cue list + diff | ☐ | |
| 18 | Voice level unchanged vs. the approved mix (edits only) | same gain constant + sample diff | ☐ | |
| 19 | Phone review copy made (H.264 Main, yuv420p, CRF 23, AAC 128k, +faststart) and owner approved | ffprobe + owner | ☐ | |
| 20 | Old final **and** `caption.txt` backed up before replacing; both swapped together; scheduled routine prompt updated; share/ phone copy synced (Step 5.2b live swap checklist) | ls + md5sum + routine prompt | ☐ | |
| 21 | Voice gaps follow A8 (0.22 s baseline; ~0.30–0.35 s only at question→answer / caveat; no dead air) | `timing_meta.json` + human listen | ☐ | |

### Phase 5 acceptance criteria

- **AC5.1** All 22 QA checks (1–21 plus 16b) pass, with the reviewer's name recorded.
- **AC5.2** Loudness and peak are within spec. If not, adjust the voice RMS/tick gain in `audio.py` and re-mux. Never re-encode the video for this.
- **AC5.3** The human audio sign-off is recorded.
- **AC5.4** The final file is named and stored per the folder convention (Section 10.2).

---

## 8. Phase 6: Publishing / Handoff

### Step 6.1 Prepare the caption (post copy)

- **What was done:** We wrote the post caption in brand voice: **one value sentence** about what the tool lets you do, then **"Follow @haneefbuilds.ai for more AI dev tools"**. The comment-keyword CTA is in the video itself.
- **v1.3 rule (supersedes the REA caption pattern above):** the caption opens with the **keyword ask** ("Comment "KEYWORD" and I'll DM you …") and carries **one ask only**; "Follow" is spoken in the video, not repeated in the caption. Every third-party number is **credited inline** (whose test, e.g. "an independent test, WallerChen's jev-measured repo on GitHub, measured …"), and every vendor figure is labelled as the vendor's claim (and "so I checked it" if verified). Add one honest caveat if the script has one. The JEV v6 caption (`/workspace/jev-reel/caption.txt`) is the reference.
- **Why:** The video carries the story. The caption reinforces the value and the follow ask without repeating the script.
- **Alternatives:** A long thread-style caption, rejected as off-brand for this format. Hashtag walls: not part of the documented brand voice (team decision; see Appendix E).
- **Decision criteria:**
  - ≤ 2 short paragraphs.
  - The value sentence is accurate per the Fact Log and in the legal-tone frame.
  - The handle is correct (it comes from the brand token).
  - (v1.3) One ask only (the keyword); every third-party figure credited; vendor figures labelled as claims.

**Caption template:**

```
{{VALUE_SENTENCE: what {{TOOL_SHORT}} lets you do, in "understand, then build your own" framing}}

Comment "{{KEYWORD}}" and I'll DM you {{THE_LINK_OR_DOCS}}.      (v1.3: required, first line, the ONLY ask)

{{1-2 plain sentences: what it does, one concrete use case}}

{{Proof, each figure credited: "An independent test, {{WHO}}, measured {{NUMBER}}." / "{{N}}x is {{VENDOR}}'s claim, so I checked it: …"}}

{{One honest caveat}}

{{hashtags optional (JEV used 3)}}
(v1.3: no "Follow @{{HANDLE}}" line in the caption; Follow is spoken in the video.)
```

*Example in REA framing (illustrative, not the verbatim posted caption):* "REA lets your AI agent take apart how software works, from app behaviour down to native binaries, with evidence for every claim, so you can build your own version. Follow @haneefbuilds.ai for more AI dev tools."

### Step 6.2 Choose the posting time (owner decision, from Insights)

- **What was done:** The account owner decides when to post. Posting is deliberately delayed to hit peak audience reach. The team prepares everything, and posting happens at the chosen time.
- **How to pick the time (procedure, no fixed "best time"):**
  1. In the Instagram app, open **Professional dashboard → Insights → Total followers / Audience** and find **"Most active times"** (by day and by hour).
  2. Note the top 2–3 hour blocks for the planned weekday, and record the time zone the dashboard uses.
  3. Cross-check against **past reels' Insights** (reach, plays, engagement in the first hours) to see which posting hours did best for *this* account.
  4. Pick a slot shortly before an activity peak, so the reel collects early engagement as activity rises.
  5. Avoid clashing with your own recent posts. Leave enough spacing between posts (team rule; track in the content calendar).
  6. Record the chosen time and the reasoning in the Publish Log, then review results after 24 h / 72 h to refine the rule.
- **Why:** The account's own audience data beats generic advice. Do not hard-code "best times" in briefs.

### Step 6.3 Upload through Instagram web (browser automation) — crop guard

- **What was done:** The reel was posted through Instagram web using browser automation. **Lesson learned:** the web uploader **defaulted to a square (1:1) crop**, which cut off the top of the 1080×1920 reel, including the HANEEFBUILDS.AI header. A previous reel had to be **deleted and reposted** because of this.
- **Rule:** In the crop step, **always click the crop/aspect icon and select 9:16 (portrait/original)**. Then **verify the preview shows the header at the top and the caption band at the bottom** before continuing. Take a screenshot of the preview for the Publish Log.
- **Also verify:**
  - the cover/thumbnail frame looks finished (frame 0 is designed for this)
  - the profile grid crop preview is acceptable (key content sits in the centre band)
  - the caption text is pasted exactly
  - the reel is shared as a Reel, if the uploader offers that option
- **Alternatives:** The mobile app (crop is less error-prone, but it's manual and needs a phone). Meta's own scheduling tools (worth evaluating for timed posts, but not used in this run).

### Step 6.4 After posting: verify and fulfil

- **Rule:**
  1. Open the live reel and confirm the 9:16 framing, header and audio.
  2. Check the profile grid thumbnail.
  3. Start the comment-keyword fulfilment: everyone who comments the keyword gets the link by DM, as promised in the video.
  4. Log the post URL.
- **Why:** The CTA is a promise. Unanswered comments damage trust and waste the engagement.

### Phase 6 template: Publish / Hand-off checklist

- [ ] `gate_report.md`: Phase 0 passed before production AND the post-production re-run passed (spoken first line ≥ 85)
- [ ] Owner approved the phone review copy; the approved version replaced `final_with_voice.mp4` with the previous final backed up
- [ ] Final file: `final_with_voice.mp4` passed the QA checklist (attach the sheet)
- [ ] Human audio sign-off recorded
- [ ] Drifting facts re-checked within 24 h (stars/forks/version/tool count). Update the video or caption if materially changed.
- [ ] Caption written from the template; keyword correct and on the last slide too; one ask only (no Follow line); every third-party figure credited; legal tone OK
- [ ] Live swap done as a pair (video + caption), scheduled routine prompt updated, share/ copy synced (Step 5.2b)
- [ ] Posting time chosen by the account owner from Insights, with the time zone noted
- [ ] Upload: **9:16 selected**; preview shows the header + bottom caption (screenshot saved)
- [ ] Cover frame acceptable; grid preview acceptable
- [ ] Nothing posted without the owner's go-ahead (agents never post or send on their own)
- [ ] After posting: live check (framing, audio), post URL logged
- [ ] Keyword DM fulfilment owner active for the first 48 h
- [ ] 24 h / 72 h metrics logged (plays, reach, comments with keyword, follows)

### Phase 6 template: Publish Log

| Field | Value |
|---|---|
| Video slug / file | {{SLUG}} / final_with_voice.mp4 (size, duration) |
| Fact re-check date/time | |
| Caption (final text) | |
| Planned post time + TZ + Insights evidence | |
| Crop verified 9:16 (screenshot path) | |
| Posted at / URL | |
| DM fulfilment owner | |
| 24 h: plays / reach / comments / keyword comments / follows | |
| 72 h: same metrics | |
| Learnings for next video | |

### Phase 6 acceptance criteria

- **AC6.1** The live reel shows full 9:16 framing with the header visible (verified after posting).
- **AC6.2** The owner approved the posting time, recorded with its Insights rationale.
- **AC6.3** The caption follows the template and contains no unverified claim; third-party figures are credited and vendor figures labelled (v1.3).
- **AC6.4** The keyword DM process is running and the post URL is logged.

---

## 9. Master Checklist (one page, in order)

**Ideation & Strategy**
- [ ] Topic confirmed (exact repo), alternatives logged
- [ ] Facts verified from primary sources, with snapshot dates; counted numbers checked against the artefact
- [ ] Legal-tone statement; CTA keyword; DM owner

**Script & Concept**
- [ ] 10–13 beats; VO lines (phonetic); captions (≤ 3 lines, ≤ ~10 words, 1–3 highlights)
- [ ] (Spoken first line ≥ 85 is checked in the Phase 0 gate below)
- [ ] Scene concept + micro-events per beat; no real brands
- [ ] (v1.3) Connectivity read-aloud passes (S9); loop via a natural shared word (S10); hook numbers independent, vendor claims tagged (S7)
- [ ] Script table approved

**Phase 0: Pre-production gate (blocks everything below)**
- [ ] `gate/` inputs written: hooks.txt (3+ candidates), script_display.txt, caption.txt, keywords.txt, target.txt, manual.md
- [ ] G1 3+ hooks ranked · G2 spoken hook ≥ 85 STRONG · G3 beats.py clean · G4 script human ≥ 85 · G5 caption READY · G6 caption human ≥ 85 · G7 voice.md PASS · G8 ig-plan PASS
- [ ] Every attempt logged in `gate_report.md`; last attempt = **GATE: PASSED**; owner shown the report
- [ ] (v1.3) Owner's exact wording failed? Both versions + scores shown; explicit owner pick recorded

**Visual & Audio Design**
- [ ] TTS generated (AndrewNeural +8%), trimmed, `timing.json` written
- [ ] Beat clock computed (gap 0.22, caption lead 0.15, CTA hold 2–3 s); extra breaths ~0.30–0.35 s only at question→answer / caveat (A8)
- [ ] Brand tokens pulled from config; number-tick cue list only (no swoosh/pop/key/ding); no music

**Production**
- [ ] PROMPT.md from the template, no `{{` left
- [ ] Claude Code run (background), cost/time logged
- [ ] `video_silent.mp4` probed; check frames reviewed; fix pass via `--continue` if needed

**Post-Production & QA**
- [ ] Second verification: `gate.py` re-run on final texts passes; measured hook ≤ 3.0 s, lines ≤ 4.0 s
- [ ] `audio.py` mix (voice + number ticks only) → mix.wav → mix.m4a; muxed with faststart into a test version
- [ ] Phone review copy made (Main, CRF 23, AAC 128k, +faststart); owner approval; live swap checklist: backup → replace video + caption together → update scheduled routine prompt → sync share/ copy
- [ ] ffprobe + ebur128 within spec
- [ ] Encoded-file contact sheet reviewed (15-point QA)
- [ ] Human listen sign-off

**Publishing**
- [ ] Facts re-checked ≤ 24 h before posting
- [ ] Caption from template (keyword first, one ask, figures credited); owner picks the time from Insights
- [ ] **9:16 crop selected and preview verified (header visible)**
- [ ] Live check, URL logged, DM fulfilment, 24 h/72 h metrics

---

## 10. Reusable configuration, folder structure and commands

### 10.1 Brand tokens (change in one place)

The account may be renamed (a "Buildkit" brand is under consideration). **Never hard-code brand strings or colours in a brief.** Keep them in `brand.json` in the shared templates folder and substitute them into PROMPT.md, the caption template and the CTA beat.

```json
{
  "BRAND_WORDMARK": "HANEEFBUILDS.AI",
  "HANDLE": "haneefbuilds.ai",
  "ACCOUNT_POSITIONING": "AI dev tools for builders",
  "FOLLOW_LINE": "Follow for AI dev tools.",
  "CAPTION_FOLLOW_LINE": "Follow @haneefbuilds.ai for more AI dev tools",
  "HEADER": { "font": "Inter", "weight": 300, "size_px": 26, "letter_spacing_em": 0.5, "color": "#93949A", "center_y_px": 291 },
  "COLORS": {
    "BG": "#0E0F13", "CARD": "#17181D", "BORDER": "#2C2D32",
    "ACCENT_1": "#F4A884", "ACCENT_2": "#97533C",
    "TEXT": "#FFFFFF", "TEXT_2": "#93949A", "GREEN": "#7EE0A0",
    "CODE_DIM": "#6B6C72", "HEX_DIM": "#7D7E85"
  },
  "FONTS": { "UI_FONT": "Inter", "MONO_FONT": "Geist Mono", "MONO_FALLBACK": "IBM Plex Mono" },
  "CAPTION": { "weight": 800, "size_px": 86, "min_px": 60, "line_height": 1.1, "max_lines": 3, "box": [80, 1290, 1000, 1550] },
  "SAFE_ZONE": { "x": [60, 1020], "y": [250, 1650], "right_strip_below_y": 1100, "right_strip_px": 120 },
  "SCENE_AREA": { "x": 60, "y": 350, "w": 960, "h": 930 },
  "VOICE": { "engine": "edge-tts", "voice": "en-US-AndrewNeural", "rate": "+8%" }
}
```

*Rename procedure:*
1. Update `BRAND_WORDMARK`, `HANDLE` and `CAPTION_FOLLOW_LINE` (and colours, if the rebrand changes them).
2. Regenerate the carousel reference PNGs.
3. Re-check the header width. A longer wordmark at 0.5em tracking must stay within x = 60–1020; reduce the tracking or size if it doesn't.
4. Re-render existing templates and check frame 0.

### 10.2 Folder structure (per video)

```
/workspace/<slug>/                 e.g. /workspace/rea-reel/
|-- PROMPT.md                      brief given to Claude Code (keep forever)
|-- brand.json                     copy of brand tokens used (snapshot)
|-- facts.md                       Fact Verification Log
|-- script.py                      list L of VO lines (phonetic)
|-- tts.py                         edge-tts generation -> tts/NN.mp3
|-- tts/  trim/                    raw MP3s, silence-trimmed 48 kHz WAVs
|-- timing.json                    [{i,start,dur,end}] per line
|-- timing_meta.json               (v1.3) per-line gaps, DURATION, last speech end, CTA hold
|-- carousel_ref_1..3.png          brand references
|-- index.html                     renderFrame(t) animation (agent output)
|-- render.js                      puppeteer-core renderer
|-- package.json  node_modules/    puppeteer-core
|-- venv/                          python venv with edge-tts + numpy
|-- check/                         spot frames t_XX.XX.png (agent self-QA)
|-- frames/                        frame_00000.png ... (keep until posted)
|-- video_silent.mp4               agent deliverable
|-- audio.py  audio/mix.wav  audio/mix.m4a
|-- final_with_voice.mp4           FINAL deliverable (live; swapped only with caption.txt)
|-- caption.txt                    live post caption (pair of final_with_voice.mp4)
|-- final_with_voice_pre_<ver>.mp4  caption_pre_<ver>.txt   backups made at each live swap
|-- qa/                            frames from the final MP4 + sheets
|-- claude_out.json  claude_out2.json  claude_err*.txt   run logs (cost/time)
`-- publish_log.md
```

### 10.3 Command sheet (copy-paste)

```bash
# 0. setup
SLUG=my-tool-reel; mkdir -p /workspace/$SLUG && cd /workspace/$SLUG
cp /workspace/rea-reel/render.js /workspace/rea-reel/package.json /workspace/rea-reel/carousel_ref_*.png .
cp -r /workspace/rea-reel/node_modules .          # puppeteer-core
python3 -m venv venv && ./venv/bin/pip install edge-tts numpy

# 1. facts (examples)
curl -s https://api.github.com/repos/OWNER/REPO > facts_api.json   # read stargazers_count, forks_count, license
npm view PACKAGE version
mkdir -p /tmp/pkg && cd /tmp/pkg && npm pack PACKAGE && tar xzf *.tgz && ls package   # inspect / count contents
cd /workspace/$SLUG

# 1b. PHASE 0 GATE (must pass before step 2; repeat rewrite -> re-run until GATE: PASSED)
mkdir -p gate && cp /workspace/sop/gate_templates/manual.md gate/manual.md
#    write gate/hooks.txt (3+ spoken hook candidates, different hooks.json formulas), gate/script_display.txt
#    (one beat per line, digits/symbols as shown; line 1 = chosen hook), gate/caption.txt, gate/keywords.txt, gate/target.txt
python3 ~/.claude/skills/ig-reel/hookscore.py gate/hooks.txt                 # G1 rank candidates
python3 ~/.claude/skills/ig-reel/hookscore.py --hook "<line 1>"              # G2 >= 85 STRONG, no dealbreaker
python3 ~/.claude/skills/ig-reel/beats.py gate/script_display.txt --target 30 # G3 no flags/notes, loop present
python3 ~/.claude/skills/ig-human/detect.py gate/script_display.txt          # G4 HUMAN SCORE >= 85
python3 ~/.claude/skills/ig-caption/caption.py gate/caption.txt --keywords "claude code,instagram reels"  # G5 VERDICT READY
python3 ~/.claude/skills/ig-human/detect.py gate/caption.txt                 # G6 HUMAN SCORE >= 85
python3 ~/.claude/skills/ig-human/humanize.py gate/script_display.txt --report   # helper when G4/G6 fail (then rewrite by hand)
#    tick gate/manual.md (G7 voice.md, G8 ig-plan) only for items that are true
python3 /workspace/sop/gate.py /workspace/$SLUG --note "attempt notes"       # runs G1-G8, appends to gate_report.md, exit 0 = PASSED

# 2. TTS (script.py defines L = [...])  -- only after GATE: PASSED
mkdir -p tts trim && ./venv/bin/python tts.py

# 3. trim silence -> 48 kHz mono WAV   [RECONSTRUCTED: exact original command not saved]
for f in tts/*.mp3; do n=$(basename $f .mp3)
  ffmpeg -v error -y -i $f -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" -ar 48000 -ac 1 trim/$n.wav; done

# 4. timing.json (gap 0.22 s, first line at 0.30 s)   [RECONSTRUCTED]
./venv/bin/python make_timing.py
#    make_timing.py: for each trim/NN.wav in order -> duration d via ffprobe;
#    start = previous end + gap[i] (first = 0.30); write [{i,start,dur,end}] to timing.json
#    gap[i] = 0.22 baseline; ~0.30-0.35 only after a question->answer or before a caveat (A8; see make_timing_v6.py)
#    cap_in = start - 0.15 ; beat_end = next start ; last beat holds to DURATION (>= last end + 2.0)

# 5. build with Claude Code (background)
export PATH=$PATH:/home/box/.local/bin
claude -p "$(cat PROMPT.md)" --model opus --dangerously-skip-permissions --output-format json > claude_out.json 2> claude_err.txt
#    fixes (same session):
claude -p "<describe the fix, e.g. Beat 10 looks empty: redesign as ...; re-render and re-encode>" --continue --model opus --dangerously-skip-permissions --output-format json > claude_out2.json 2> claude_err2.txt

# 6. manual render / spot checks if needed
node render.js --only=0,1.6,5.3 --out=check
node render.js --force                      # full render (or delete affected frames and re-run)
ffmpeg -y -framerate 30 -i frames/frame_%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow -movflags +faststart video_silent.mp4

# 6b. second verification: re-run the full Phase 0 gate on the final texts (must still pass; spoken first line >= 85)
python3 /workspace/sop/gate.py /workspace/$SLUG --note "post-production re-check"

# 7. audio (voice + number ticks ONLY) + mux into a TEST version
./venv/bin/python audio.py                  # -> audio/mix.wav  (no swoosh/pop/key/ding/music)
ffmpeg -y -i audio/mix.wav -c:a aac -b:a 192k -ar 48000 audio/mix.m4a
ffmpeg -y -i video_silent.mp4 -i audio/mix.m4a -map 0:v:0 -map 1:a:0 -c copy -shortest -movflags +faststart final_with_voice_test.mp4

# 7b. phone-friendly review copy for the owner
mkdir -p /workspace/share/$SLUG
ffmpeg -y -i final_with_voice_test.mp4 -c:v libx264 -profile:v main -pix_fmt yuv420p -crf 23 -preset medium \
       -c:a aac -b:a 128k -ar 48000 -movflags +faststart /workspace/share/$SLUG/${SLUG}_test.mp4

# 7c. ONLY after owner approval: live swap checklist (Step 5.2b) -- VER=v6 etc.
cp -n final_with_voice.mp4 final_with_voice_pre_$VER.mp4 && cp -n caption.txt caption_pre_$VER.txt   # 1. backup both
cp final_with_voice_$VER.mp4 final_with_voice.mp4 && cp caption_$VER.txt caption.txt                # 2. replace together
#  3. update the scheduled routine prompt (file, caption, version, duration; post only at the owner's time)
cp final_with_voice.mp4 /workspace/share/$SLUG/$SLUG.mp4 && cp caption.txt /workspace/share/$SLUG/caption_$VER.txt  # 4. sync share (or the phone copy of the same version)
md5sum final_with_voice.mp4 final_with_voice_$VER.mp4 caption.txt caption_$VER.txt                   # 5. verify

# 8. QA
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_frames,sample_rate,channels -of default=nw=1 final_with_voice_test.mp4
ffmpeg -hide_banner -i final_with_voice_test.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
mkdir -p qa   # then extract mid-beat frames + contact sheet as in Step 5.4
```

---

## 11. Troubleshooting (real issues from this and previous runs)

| # | Symptom | Root cause | Fix applied | Prevention rule |
|---|---|---|---|---|
| T1 | Posted reel showed a square crop and the header was cut off | Instagram web uploader defaults to 1:1 crop | Reel deleted and reposted with the 9:16 crop | Always select 9:16 and screenshot the preview showing the header before sharing (Phase 6.3) |
| T2 | "82 tools" in research vs 207 actual | README text out of date | Installed the npm package and counted tool contracts (207). Caption says "200+ tools" | Verify counted numbers against the artefact; Fact Log with snapshot dates |
| T3 | Star count different on posting day | Stars drift continuously | Counter shows the snapshot (317,448); caption uses "317K+" | Re-check within 24 h; prefer "300K+"-style rounded captions; note the snapshot date |
| T4 | "200+" counter garbled | "+" glyph positioned over the "2" during the count | Separate "+" element popping in after the count finishes | Spot-check frames *during* counters, not only after |
| T5 | `{ }` icon wrapped onto two lines (beat 3) | Mono glyph text wrapping inside a fixed-width box | No-wrap on the glyph box | Brief rule: icon/glyph text never wraps; check at the beat midpoint |
| T6 | Hex and code text overlapped at the scan line, including frame 0 | Both layers visible at the same row during the cross-fade | Per-row hex fade-out ahead of the code fade-in; frame 0 re-checked | Always spot-check t = 0 and every "reveal" mid-point |
| T7 | Scenes double-exposed during transitions | Outgoing scene still visible while the next scene slid in | Outgoing scene fades out quickly (0.18 s) before the incoming one is fully visible | Check frames at each `cap_in` ± 0.1 s |
| T8 | Beat 10 looked empty | Small chips in a row on a 960×930 canvas | Fix run (3.5 min): three large stacked cards, arrows, gradient fill, code card | Rule: each scene's main element fills ≥ 60% of the scene area; reviewer looks at a contact sheet |
| T9 | Last line of the code card clipped (beat 10 fix) | Card height too small for the content | Taller card + tighter line-height | Check for clipping after every layout change |
| T10 | Terminal card had dead space at the bottom | Card height fixed before content was final | Shortened card | Size cards to content + 36–48 px padding |
| T11 | Music couldn't be removed cleanly (Dev Tool Daily #006) | Music was mixed into the only audio track | Loop-period median / spectral-gating estimate (`sub.py`, `sub2.py`), residual high-pass blend (`mix.py`): imperfect | No music in new reels; SFX generated as a separate stem |
| T12 | VO line too long for its slot (Dev Tool Daily) | Fixed 4–5 s slots | `atempo=1.15` on one line, −0.25 s shift on another | Audio-first timing (beat windows from measured TTS); rewrite before speeding up; atempo ≤ 1.15 |
| T13 | Baked-in text in the header area of an older video had to be removed | Text burned into the source video | `patch.py` / `patch2.py`: per-frame inpainting / edge interpolation of the region (y≈248–344) | Render the header from brand tokens in the HTML; never bake brand text into source footage |
| T14 | `claude: command not found` | CLI not on PATH | `export PATH=$PATH:/home/box/.local/bin` | Included in the command sheet |
| T15 | Agent can't judge audio feel | No listening ability | Numeric checks + a human listen | Human sign-off is a required gate (A6/AC5.3) |
| T16 | Risk: fonts render as fallback | Screenshot taken before fonts loaded | `__ready` awaits `document.fonts.load` for every weight + `fonts.ready` | Keep the `__ready` contract; render.js awaits it per worker |
| T18 | Owner disliked slide-change sounds (and later all non-number SFX) | Swoosh on every beat change; pops/keys/dings on events | Rebuilt mixes with swooshes removed, then voice + number ticks only; 8 alternative transition sounds were trialled first and rejected | Audio rule: voice + number ticks only (A4, Step 3.5) |
| T19 | Removing sounds could change the voice level | Re-normalising to the new, lower peak raises everything | Reused the approved mix's gain constant; diff showed changes only at removed cue times | A7 / Step 5.1: fixed gain, sample diff |
| T20 | Risk of posting an unapproved edit | Scheduled posts read `final_with_voice.mp4` | Built `_noswoosh` / `_numbersonly` test versions + phone copies; final untouched until approval; backups `final_with_voice_v1.mp4` | Step 5.2b: test → review copy → approval → backup → replace |
| T21 | Hook/script judged only after production (e.g. hook 84.4 accepted under the old ≥ 50 rule; beats over 4 s found after render) | Scoring happened after the build | Phase 0 gate before any production; ≥ 85 on every numeric check | Section 2A; `gate.py` exit code blocks Phase 3 |
| T22 | Spelled-out numbers ("thirteen", "one hundred") score as not concrete in hookscore/beats/detect | Tools count digits and names as concrete | Score the **display** script (digits) in `gate/script_display.txt`; keep phonetic spelling only in `script.py` for TTS | G2–G4 always run on display spelling; spoken words otherwise identical |
| T23 | Hook relied on vendor multipliers (193x/444x) that independent tests did not support (JEV) | Vendor's own workflow benchmarks; independent medians ~7x faster / ~30x cheaper | Hook rebuilt on an independent number (2 cents per 1,000 decisions); only the checked input-price 238x kept, labelled | Proof-hook preference (S3, S7, Step 1.2); credit every figure in the caption |
| T24 | Owner: "point 6 is just a point, no continuity"; caveat had no turn word (JEV v5) | Script written as a list of facts | v6 rewrite: "It answers…" after the question; "The catch, though?" before the caveat | Connectivity rule S9; checked in Phase 0 (G7 box) |
| T25 | Owner's exact hook scored 49.2 (JEV v4) | Too long for 3 s; weak STAKES/ADDRESS | Gated rewrite (100) delivered with both scores; owner picked it; "milliseconds" moved to a later beat | Section 2A "Owner wording vs the gate" |
| T26 | Owner didn't understand "One builder's test? 73%, zero training." and "Two cents a thousand? Comment JEV." | Compressed jargon; CTA callback forced for the loop score | Slide removed; CTA rewritten as "Want the docs for your decisions? Comment JEV." | Plain-language lines (Step 2.1); loop via natural shared word (S10) |
| T27 | Owner asked for "exactly the right" pauses | Uniform 0.22 s gaps rushed the question→answer and the caveat | Extra breaths 0.32/0.35/0.30 s only there (timing_v6) | A8 voice-gap rule |
| T28 | Risk: new video goes live with the old caption or the scheduled job still points at the old file | Video, caption and routine prompt updated separately | v6 swap: backup → video + caption together → routine prompt updated → share copy synced | Step 5.2b live swap checklist |
| T29 | Owner: opening Claude Motion with "Nobody tells you Motion skips Free and Pro" demotivates and loses interest (19 Oct 2026) | Hook led with a paywall / plan limit | Rewrite: lead with the payoff (code-made explainers from your report); put Team/Enterprise later or omit from spoken | Payoff-first rule S3 / Step 2.1 (v1.4) |
| T17 | Agent adds labels not in the facts | Gaps in the brief | Agent listed its filler labels ("some app", "the feature you love", "device images", "your machine", "open source", illustrative code); reviewed | Require the agent to list every non-fact label in its summary; reviewer approves or removes |

---

## 12. Roles & handoffs

| Role | Owns | Inputs | Outputs / handoff artefact | Gate |
|---|---|---|---|---|
| **Account owner (Haneef)** | Topic approval, script approval, posting time, final go-ahead | Ideas, Insights | Approved topic/script; chosen time | AC1.1, AC2.5, AC6.2 |
| **Researcher / Strategist** | Topic match, alternatives, Fact Log, legal tone, CTA keyword | Request | Topic decision record, `facts.md` | Phase 1 AC |
| **Scriptwriter** | VO lines, captions, highlights, scene concepts, micro-events | Fact Log | Script table, `script.py` | Phase 2 AC |
| **Scriptwriter / gatekeeper** | Phase 0 gate: writes `gate/` inputs, runs `gate.py`, rewrites until PASSED, shows `gate_report.md` to the owner | Fact Log, voice.md | `gate_report.md` (GATE: PASSED) | Section 2A |
| **Audio producer** | TTS, trimming, `timing.json`, number-tick cue list, `audio.py` mix, review copies | Script | `timing.json`, `audio/mix.m4a` | AC3.1, AC5.2 |
| **Build operator** | PROMPT.md, Claude Code runs, fix passes, render/encode | Script + timing + tokens | `video_silent.mp4`, run logs | Phase 4 AC |
| **QA reviewer** (a different person from the build operator) | 15-point QA, contact sheet, human listen | Final MP4 | Signed QA checklist | Phase 5 AC |
| **Publisher** | Caption, crop guard, upload at the chosen time, live check, URL log | QA'd MP4 + approved caption + time | Publish Log | Phase 6 AC |
| **Community / DM** | Keyword replies with the link for 48 h+ | Live post | DM log | AC6.4 |

**Handoff rules:**
1. Every handoff is a file in the project folder, not a chat message.
2. The receiver checks the previous phase's acceptance criteria before starting.
3. AI agents (Claude Code, Grok Bot) **never post, send or DM** without the owner's explicit instruction.

---

## 13. Time & cost (from this run)

| Stage | Measured / estimated | Source |
|---|---|---|
| Claude Code build run #1 | **10.9 min** wall (651,984 ms; API 474 s; 25 turns), **$2.19** | `claude_out.json` [MEASURED] |
| Claude Code fix run #2 (beat 10) | **3.5 min** wall (209,910 ms; 8 turns); cumulative session cost **$2.57** (≈ $0.38 for the fix) | `claude_out2.json` [MEASURED] |
| Frame render + encode | Included inside the agent runs (1,230 frames, 4 workers, x264 preset slow) | [MEASURED as part of the runs] |
| TTS + trim + `timing.json` | ~2–5 min | estimate |
| `audio.py` mix + mux | < 1 min compute; ~15–30 min to tune the cue list | estimate |
| Research & fact verification | ~20–40 min (incl. npm install + count) | estimate |
| Script + brief writing | ~30–60 min (with templates, ~20–30 min) | estimate |
| QA (visual + human listen) | ~15–20 min | estimate |
| Publishing (caption, crop guard, live check) | ~10–15 min + DM fulfilment | estimate |
| **Total compute cost** | **≈ $2.57** of Claude Code usage per reel with one fix pass | [MEASURED] |
| **Total elapsed** | ~2–3 h of focused team time per reel once templates are used | estimate |

*Budget rule:* one build plus ≤ 2 fix passes (target ≤ $4). If a third fix is needed, the brief was under-specified, so fix the template.

---

## Appendix A: The actual final script (REA)

| Beat | Purpose | Voice-over line (as sent to TTS) | On-screen caption (highlights in **bold**) |
|---|---|---|---|
| 1 | Hook | This repo lets your AI reverse engineer anything. | This repo lets your **AI reverse engineer** anything. |
| 2 | Proof | It's called REA, and it has over three hundred seventeen thousand stars. | It's called **REA**, with **317K+** stars. |
| 3 | Problem | See a feature you love, but have no source code? | See a feature you love? **No source code.** |
| 4 | Install | Install it with one command: npx rea agents setup. | One install: **npx rea-agents setup** (mono) |
| 5 | Works with | It works with Claude Code, Cursor, Codex, and more. | Works with **Claude Code, Cursor, Codex** & more. |
| 6 | How | Then just ask: use REA to understand how this works. | Just ask: **"Use REA to understand how this works."** |
| 7 | Capability 1 | It decompiles native binaries through Hopper or Ghidra. | Decompiles **native binaries** via Hopper or Ghidra. |
| 8 | Capability 2 | Electron apps, dot net, firmware, and websites too. | Electron, **.NET**, **firmware** and **websites** too. |
| 9 | Differentiator | Over two hundred tools, and every claim comes with evidence. | **200+ tools.** Every claim comes with **evidence**. |
| 10 | Outcome | Then your agent can build your own version. | Then **build your own** version. |
| 11 | Trust | It all runs locally, and it's MIT licensed. | Runs **locally.** **MIT** licensed. |
| 12 | CTA | Comment REA and I'll send you the link. Follow for AI dev tools. | Comment **REA** for the link. **Follow** for AI dev tools. |

**Scene summary per beat (as built):**
1. `target.bin` card: hex rows (12 bytes/row, peach flicker) scanned by a glowing peach line into syntax-highlighted pseudo-code of a `search()` function. Label "DECOMPILING n%" → "DECOMPILED 100%".
2. Giant "REA" gradient wordmark (250 px, weight 900), `github.com/morluto/rea`, a repo card with an accent bar, the description, MIT and TypeScript pills, a rotating star with a counter to 317,448, and forks 80,502.
3. Generic "some app" window (traffic lights, search bar, 4 list rows), a "the feature you love" sparkle tag, and a card with a crossed-out `{ }` reading "Source code — not available to you" plus a padlock.
4. Terminal: `$ npx rea-agents setup` typed, "Installing…" with a progress bar to 100% (turning green), and ✓ lines for detected agents, MCP server registered and skill installed.
5. Central peach "REA" hub with four chips (Claude Code, Cursor, Codex, Gemini CLI), each with a check, plus a dimmer "+ any MCP agent", joined by drawn connector lines.
6. "ASK YOUR AGENT" prompt box typing the prompt (REA in peach), a send-button press with a ring, and an "Investigating…" bubble.
7. Split card: assembly listing → pseudo-code reveal, with Hopper and Ghidra chips and a progress line.
8. 2×2 + full-width grid: Native binaries, Electron / JS, .NET, Firmware, Websites, each with a peach-stroke SVG icon. The highlight follows the spoken words.
9. Counter "200+" with the label "MCP TOOLS · one CLI + MCP server", and an evidence-record card (claim / evidence / limitations) with a "✓ verified" stamp.
10. Three stacked numbered cards: 01 Decompile "read the binary" → 02 Understand "trace it with evidence" → 03 Recreate "write your own version" (fills with the gradient), with a `</> your own code` card.
11. "Runs locally · your machine" card (laptop + shield check) and "MIT License · free to use" card (document + MIT badge with a shine sweep).
12. Comments card: typing "REA" → Post → `@you REA` bubble + "DM · link sent ✓" chip; a "Follow @haneefbuilds.ai" pill pulses, then "Following ✓"; non-essentials fade for the end hold.

![Figure: frames from the middle of each beat of final_with_voice.mp4 (beats 1–6 top row, 7–12 bottom row)](assets/contact_sheet.png)

---

## Appendix B: Design tokens (as implemented in index.html)

| Token | Value | Usage |
|---|---|---|
| Canvas | 1080×1920, DPR 1 | viewport |
| Background | #0E0F13 + canvas network (54 nodes, links < 300 px, alpha ≤ 0.075; every 5th node peach α0.16) + radial glow rgba(244,168,132,0.07) at (540, 820) | `#bg`, `#glow` |
| Card | #17181D, 2 px #2C2D32, radius 28 px | `.card` |
| Pill | same fill/border, radius 999 px | `.pill` |
| Accent text gradient | 100°: #F6B190 → #EC9670 45% → #C9704D 80% → #A85C40 | `.grad` (big numbers, wordmark) |
| Accent fill gradient | 120°: #F4A884 → #D9805E 55% → #97533C | `.gradbg` (buttons, Recreate) |
| Caption highlight | 100°: #F8B796 → #EE9A74 40% → #D27852 75% → #B0623F | `.hl` |
| Accent bar | 6 px vertical #F4A884 → #97533C | `.accentbar` |
| Text | #FFFFFF; secondary #93949A; body light #D4D5DA | — |
| Code tokens | keyword #F4A884, string/ok #7EE0A0, comment #6B6C72, function #FFFFFF, number #E9C29F, punctuation #93949A, hex dim #7D7E85, offsets #55565C | `.tok-*` |
| Header | `HANEEFBUILDS.AI`, Inter 300, 26 px, letter-spacing 0.5em (+ text-indent 0.5em for true centring), #93949A, box top 274 px, height 34 → centre y 291, z-index 100 | `#header` |
| Caption | Inter 800, 86 px (fit ≥ 60), lh 1.1, ls −0.02em, box x 80–1000, y 1290–1550, shadow 0 4px 30px rgba(0,0,0,.55) | `.cap` |
| Labels | Geist Mono 24 px, 500, uppercase, ls 0.1em, #F4A884 | `.lbl` |
| Scene area | 960×930 at (60, 350) | `.scene` |
| Easing set | eo3, eo5, eoX (expo), eio (cubic in-out), eback (1.70158) | motion |
| Transitions | scene in: 70 px slide + scale 0.97→1 over 0.35 s (expo); opacity in 0.22 s after +0.08 s; out: 70 px + 4% shrink over 0.3 s, opacity out 0.18 s; float ±5 px | `renderFrame` |
| Caption motion | in 0.25 s, opacity k^1.4, rise 34 px; out 0.16 s starting next cap − 0.12, lift 18 px | `renderFrame` |
| Cursor | 0.08em bar, peach, blink 2.4 Hz | `CURSOR`, `blink` |

---

## Appendix C: Timing table (REA, locked)

> Note: the "Key micro-events" column records the REA v1 animation and sound cue times. Under the 19 Oct 2026 audio rule only the number-tick cues remain audible; pops, dings, key clicks and swooshes listed here are historical.

Formula: `voice_start[1] = 0.30`; `voice_start[i+1] = voice_end[i] + 0.22`; `cap_in = voice_start − 0.15`; `scene_in = cap_in − 0.15`; `beat_end = voice_start[i+1]` (last beat → DURATION 41.0).

| Beat | Scene in | Caption in | Voice start | Voice end | Line dur (s) | Beat end | Key micro-events (s) |
|---|---|---|---|---|---|---|---|
| 1 | 0.00 (visible at frame 0) | 0.15 | 0.30 | 3.03 | 2.73 | 3.25 | scan 0→2.95; ticks 0.9/1.5; ding 2.1 |
| 2 | 2.95 | 3.10 | 3.25 | 7.17 | 3.92 | 7.39 | counter 3.3→4.9 (16 ticks 3.45–5.0); ding 5.05 |
| 3 | 7.09 | 7.24 | 7.39 | 9.65 | 2.26 | 9.87 | pop 7.55; ding 8.6 |
| 4 | 9.57 | 9.72 | 9.87 | 13.30 | 3.43 | 13.52 | typing 9.95→11.6; bar 11.9→13.0; ✓ lines 12.15/12.5/12.85 |
| 5 | 13.22 | 13.37 | 13.52 | 16.74 | 3.22 | 16.96 | chip pops 13.45–14.9; ding 15.9 |
| 6 | 16.66 | 16.81 | 16.96 | 19.99 | 3.03 | 20.21 | typing 17.1→19.2; send 19.4; bubble 19.55 |
| 7 | 19.91 | 20.06 | 20.21 | 23.23 | 3.02 | 23.45 | line ticks 20.6–22.35; ding 22.7 |
| 8 | 23.15 | 23.30 | 23.45 | 26.86 | 3.41 | 27.08 | highlight Electron 23.5 · .NET 24.4 · firmware 25.1 · websites 25.9 |
| 9 | 26.78 | 26.93 | 27.08 | 30.17 | 3.09 | 30.39 | count 26.95→27.85; "+" 27.85; evidence 27.65–28.45; stamp 29.0 |
| 10 | 30.09 | 30.24 | 30.39 | 32.10 | 1.72 | 32.32 | cards 30.2/30.5/30.8; arrows 30.4/30.7; Recreate fill 31.3; code card 31.35 |
| 11 | 32.02 | 32.17 | 32.32 | 34.76 | 2.44 | 34.98 | cards 32.1/32.35; badge 32.7; ding 33.9 |
| 12 | 34.68 | 34.83 | 34.98 | 38.70 | 3.72 | 41.00 | type "REA" 35.3→35.9; Post 36.15–36.3; DM chip 36.7; Follow pulse 37.8; Following 38.3–38.6; fade 39.3 |

Total speech 34.0 s within a 41.0 s video (83%). CTA hold after the last word: 2.3 s.

---

## Appendix D: Audio pipeline parameters (REA v1, audio.py; swoosh/typing/pop/ding rows SUPERSEDED by the 19 Oct 2026 audio rule)

| Parameter | Value |
|---|---|
| Sample rate / format | 48 kHz, mono stems → 16-bit stereo WAV → AAC-LC ~189 kbps |
| Voice | edge-tts en-US-AndrewNeural, rate +8%, 12 lines, silence-trimmed |
| Voice level | each line RMS-normalised to 0.13; 10 ms fades |
| Placement | sample offset = `timing.json` start (equivalent to ffmpeg adelay) |
| Transition swoosh | ~~at every cap_in − 0.05 s~~ **removed (superseded)** |
| Typing | ~~key clicks during typing~~ **removed (superseded)**; pops and dings likewise removed |
| Counter ticks (kept) | DECOMPILING % ticks (beat 1), 16 rising ticks (beat 2 stars), percent-counter ticks (beat 7), 18 rising ticks (beat 9 "200+"); non-number ticks dropped |
| Ducking | ticks × (1 − 0.4 × voice envelope), 80 ms smoothing |
| Tick bus | × 0.55 |
| Safety | peak-normalise to 0.8 only if exceeded |
| Final measured | I −16.6 LUFS, LRA 1.7 LU, true peak −1.9 dBFS, mean −19.4 dB |
| Music | none |

---

## Appendix E: Gaps, assumptions & items not verifiable from files

1. **Silence-trim command and `timing.json` generator were not saved.** `trim/*.wav` (48 kHz) and `timing.json` exist and match (durations 2.73…3.72 s), but the exact ffmpeg filter and threshold used are unknown. Section 10.3 gives a reconstructed equivalent.
2. **Mux and AAC encode commands were not saved.** They were reconstructed from the measured output (AAC-LC 48 kHz stereo ~189 kbps, H.264 stream with faststart).
3. **"adelay" placement.** The conversation describes placing lines with ffmpeg `adelay`. The saved `audio.py` places them by sample offset in numpy, which gives the same result. Both are documented.
4. **Tempo ≤ 1.15×.** In the REA build every line fit its window, so no tempo change appears in `audio.py`. The 1.15× cap comes from the earlier Dev Tool Daily `mix.py` and is kept as a rule.
5. **Conversation-only facts [CONVERSATION]:** the fact values (stars, forks, version, tool count), the 82→207 correction, the alternatives considered, the Instagram crop incident, posting through browser automation and the scheduling intent. No fact log or publish log was saved in the files. The fact values match `PROMPT.md`.
6. **The verbatim posted caption was not available.** The caption example here is illustrative, written to the stated structure.
7. **Not stated here because they are unknown:** hashtag policy, the DM fulfilment method (manual or automated), the reel's performance metrics and the posting time actually chosen. Posting time must come from Instagram Insights.
8. **Fix-run cost.** `claude_out2.json` reports a cumulative session cost of $2.57. The ≈ $0.38 fix cost is derived by subtraction.
9. **Human team time estimates** (research, scripting, QA, publishing) are estimates, not measured.
10. **Dev Tool Daily #006 details** (47.08 s duration, AndrewNeural +8%, music-removal scripts, header-region inpainting) are from the `/workspace` files. The "2–6 word caption" pattern is from the conversation.
11. **"Buildkit"** is only a candidate rename. Section 10.1 is designed so that a rename touches only `brand.json`.

---

## Appendix F: JEV reel v6 reference (v1.3, 19 Oct 2026)

Project `/workspace/jev-reel/` · live file `final_with_voice.mp4` (v6, 34.0 s) + `caption.txt` · backups `final_with_voice_pre_v6.mp4`, `caption_pre_v6.txt` · share copy `/workspace/share/jev/jev_reel_v6.mp4`.

**Gate:** hook 100 (gated rewrite chosen by the owner over his 49.2 original), script human 85.1, caption READY.

**Spoken script (display spelling, `gate_v6/script_display.txt`) and how each line hands off (S9):**

| # | Line | Hand-off |
|---|---|---|
| 1 | 1,000 decisions only cost you 2 cents. | Hook: independent cost number |
| 2 | That's TypeSafe's Jev. It doesn't chat. It only decides. | Names what the hook was about |
| 3 | Plus your output? Not billed. | "Plus" adds to the cost story |
| 4 | On Claude Fable, the input alone costs you 238 times more. | Frontier comparison, input price only (vendor claim, checked) |
| 5 | So say your agent asks Jev if a ticket's a refund. | "So" moves to the use case; poses a question |
| 6 | It answers true or false. Plus a probability. | Answers line 5 (extra breath before it) |
| 7 | That takes milliseconds. Under half a second. | "That" refers back to the answer |
| 8 | The catch, though? | Turn into the caveat (extra breath before and after) |
| 9 | You have to spell out every option before Jev can answer. | Honest caveat |
| 10 | And your Claude Code still writes the code that calls it. | "And" adds the second limit |
| 11 | Follow for AI dev tools. | Follow: spoken only, not in the caption |
| 12 | Want the docs for your decisions? Comment JEV. | Keyword on the last slide; "decisions" loops to the hook |

**Voice gaps (`timing_v6_meta.json`, owner-approved):** after lines 1–11 → 0.22, 0.22, 0.22, 0.22, **0.32** (question→answer), 0.22, **0.35** (before the caveat turn), **0.30** (into the caveat body), 0.22, 0.22, 0.22. Last speech ends 30.92 s; CTA hold 3.08 s; DURATION 34.0 s. Loudness −17.1 LUFS, true peak −3.0 dBTP. Audio: voice + number ticks only ($0.02, $0, 238x, 0.78, ~0.2 s).

**Caption pattern:** keyword ask first ("Comment "JEV" and I'll DM you the docs…"), plain explanation, every figure credited (WallerChen's jev-measured, The AI Operator; 238x labelled as TypeSafe's claim and checked against Anthropic's pricing page; frontier-vs-small-model caveat), one honest caveat, 3 hashtags, no Follow line.

