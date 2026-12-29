# Reference reel breakdown: DenC99pp7OS (fetched 2026-10-23 03:33 UTC)

## Source + stats
- URL: https://www.instagram.com/reel/DenC99pp7OS/  · files: DenC99pp7OS.mp4, DenC99pp7OS.info.json
- Creator: @sneakylarper ("Sneaky Larper | Dev Tools"), the SAME creator as the JOBS reference (DepbjidJHrj). Follower count not in info.json (null); ~1,509 per earlier check.
- Posted 2026-10-17 21:13 UTC (Oct 18, 02:43 IST). Likes 2,036 · Comments 1,090 · Views: not public (null). Duration 45.7 s, 1080x1920.
- Their caption says "This reel was made with it" (i.e. made with Hypit). Possibly a promo/partner post; not verifiable.

## Transcript (faster-whisper small.en, transcript.json)
| # | start-end (s) | line | gap after |
|---|---|---|---|
| 1 | 0.00-5.96 | This GitHub repo hit 23,000 stars, and it clones viral videos with AI agents. | 0.62 (0.54 inside, after "stars,") |
| 2 | 6.58-7.20 | It's called Hypit. | 0.52 |
| 3 | 7.72-9.88 | Step one, find a reel that's already working. | 0.52 (0.54 after "one,") |
| 4 | 10.40-13.92 | Step two, give it to your coding agent, like Claude Code or Codex. | 0.70 |
| 5 | 14.62-16.00 | It doesn't just copy the script. | 0.56 |
| 6 | 16.56-17.92 | It rebuilds the whole format. | 0.56 |
| 7 | 18.48-21.68 | Captions, B-roll, effects, all timed to the words. | 0.62 (0.34/0.46 between items) |
| 8 | 22.30-23.96 | Step three, swap what you want. | 0.38 |
| 9 | 24.34-27.76 | A new host, a new hook, a new product, even a new language. | 0.00 (0.14-0.34 between items) |
| 10 | 27.76-30.66 | Then ship a hundred variants from one workflow. | 0.60 |
| 11 | 31.26-34.30 | It's open source with no seat pricing and no watermark. | 0.38 |
| 12 | 34.68-36.76 | You only pay for the AI models you choose. | 0.58 |
| 13 | 37.34-38.58 | Install it with one command. | 0.68 |
| 14 | 39.26-41.58 | Comment HYPIT, and I'll send you the link. | 0.56 |
| 15 | 42.14-44.16 | Follow for a new dev tool every day. | tail 1.5 s |

## Structure (beats)
1. Hook 0-6 s: social proof number + what it does ("hit 23,000 stars" + "clones viral videos with AI agents"). Payoff lands at ~4 s (slow, 151 wpm).
2. Name 6.6 s ("It's called Hypit"), fast and punchy (290 wpm).
3. 3-step tutorial skeleton (Step one / two / three) with a "not just X, the whole Y" contrast between steps 2 and 3.
4. Feature list as rhythmic triplets ("Captions, B-roll, effects" / "a new host, a new hook, a new product, even a new language").
5. Scale payoff (100 variants) -> money objection handled (open source, no seat pricing, no watermark, pay only for models) -> friction removal (one command).
6. CTA keyword HYPIT -> Follow line. Same template as the JOBS reference: stars hook, name, mechanism, proof, install, comment, follow.

## Voice (voice/ana.py, same method as repost-eval/voice)
- Same voice as the JOBS reference: Resemblyzer similarity 0.99 to DepbjidJHrj. Best TTS match en-US-AndrewMultilingualNeural (0.935 long sample / 0.915), then AndrewNeural (0.898). Male, US accent, calm-confident.
- Pace: 170 WPM overall (125 words / 44.2 s), 231 WPM articulation with pauses removed. Per-line 150-290 WPM: hook and the "Captions, B-roll, effects" list are slow (150), short punch lines fast (260-290).
- Pauses: 0.52-0.70 s between sentences, 0.3-0.5 s between list items, 0.54 s after "Step one,". Very regular.
- Pitch: median 121 Hz, p5-p95 75-196 Hz, 16.5 st range (expressive). Loudness -17.2 LUFS integrated, peak -1.4 dBFS (same mastering as JOBS ref).

## Audio / SFX / music
- No continuous music bed: some gaps drop to -64 / -85 dBFS (near silence), only 2.6% digital silence overall.
- SFX in the gaps: most sentence gaps sit at -21 to -30 dBFS with onsets inside them (3.1, 6.4, 7.5, 10.2, 14.1, 16.1, 18.0, 20.2, 21.8, 24.3, 31.1, 34.4, 37.2, 38.7, 41.6 s...), i.e. UI clicks/typing/whoosh/ding cues on each reveal. Tail 1.5 s at -43 dBFS.

## Visuals (contact.png, frames/)
- Light theme: white / very light grey background, product-UI mockup cards with thin borders, small top bar with a "repo" pill and "hypit" label, blue accent.
- Layout: top-left two-line headline. Line 1 bold black, line 2 bold BLUE, building word by word in sync with speech (kinetic captions are the headline). Card below the headline illustrates the line. Small pixel-art logo near the bottom.
- Reveals are progressive: star counter counts up 0 -> 22,736 -> 23,019 on screen; reel cards pop in one by one; terminal prompt types "clone this reel as a workflow"; timeline tracks fill (captions, B-roll, effects) one by one; swap form fields fill one by one (host, hook, product, language); "Ship 100 variants" counter runs 0 -> 51 -> 100 with a colour grid; open-source checklist ticks one item at a time; install command types out; comment box types "HYPIT" and then a DM bubble + Follow card appear.
- One stick-figure doodle (line 5, "I just copy the script") as a pattern interrupt.
- Note: on-screen star count (22,736 / 23,019) is lower than the spoken 23,000-ish; it was a snapshot.

## Fact log (subject: Hypit, verified 2026-10-23)
| Claim | Source | Status |
|---|---|---|
| Repo hypit-ai/hypit, 24,891 stars, 2,816 forks, created 2026-07-29, TypeScript | GitHub API, 2026-10-23 03:34 UTC | verified (reel's "23,000" is stale) |
| Agents (Claude Code, Codex) clone a video as a full workflow: footage, captions, B-roll, effects, anchored to words not seconds | README | verified |
| Swap host, hook, product, language, aspect ratio | README "Viral clones" | verified |
| "Rewrite a line and the timing re-flows itself" | README "Localized versions" | verified |
| One workflow, 100 variants | README "Why Hypit" | verified (capability claim, not a measured result) |
| No Hypit seat pricing, per-render fees or added watermark; model services billed separately; coding agent has its own charges | README + quickstart | verified |
| Install: `npx skills add hypit-ai/hypit -g` (one command installs the skill; the agent prepares the `@hypit/hypit` executable on first use) | README, quickstart | verified, with that nuance |
| Can render captions/motion graphics/code visuals with no generation-model calls | README | verified |
| "Open source" | LICENSE = "Hypit Open Source License", a MODIFIED Apache 2.0 (no multi-tenant SaaS / commercial redistribution without a commercial license; must keep Hypit logo/name in CLI/reports). GitHub shows license "Other". Outputs belong to the user. | true as the project's own label, but not OSI open source; we say "free" in the script and name the license in the caption |
| "100M views" (repo tagline) | marketing only | NOT used |
| "This reel was made with it" | creator's claim | not verifiable; we can't say it unless we build ours with Hypit |

## Visual recommendation
- Our data (likes+comments per 24 h, public counts only, low confidence, n=1 each). JOBS DeyWZe0TNqk: 6+6 in 21 h (about 13.6/24 h). It used the reference script in our Claude Motion light style, and it's our best so far. Claude Motion Des_nDwTrRT (light cream/peach): 6.3. JEV: 5.1. BUILD (dark, tier list): 3.8 (now 2+0 at 38 h). Skill pack: 3.0. Whisper: 1.4. REA: 1.2. Light beats dark.
- Use the JOBS build recipe again (/workspace/jobs-reel/build_A/PROMPT.md):
  - Warm light grey background with white UI cards and peach accents.
  - Karaoke headline with blur-in, plus the HANEEFBUILDS.AI header and a "recreated demo" footer.
  - Borrow the reference's reveal mechanics: a star count-up, step cards one at a time, the swap form filling field by field, the 100-tile variant grid, ticks on the pricing checklist, a typed install command, and the comment box typing the keyword.
- Don't use the reference's white/blue GitHub look, and don't show real third-party logos (voice.md).
- Audio: voice plus number ticks only by default. JOBS had an owner exception for SFX; the reference uses click and ding cues in its gaps.
