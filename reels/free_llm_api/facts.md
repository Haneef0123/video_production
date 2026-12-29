# Facts — "run Claude Code for free" (FreeLLMAPI)

Checked 2026-11-21 against the live repo. Full detail in `research.md` (written by the research pass).

## What is on screen / in the voice
| Claim | Status | Source |
|---|---|---|
| Repo is **tashfeenahmed/freellmapi** (brand "FreeLLMAPI") | verified | github.com/tashfeenahmed/freellmapi |
| **55,731 stars**, MIT licence, last push 2026-11-20, release v0.16.37 | verified | GitHub API, 2026-11-21 |
| It lets Claude Code talk to free model providers through a local proxy | verified | README |
| **87 free providers** (spoken) | verified | README, 2026-11-21 (also 1,313 endpoints) |
| **up to 10 billion tokens a month** (spoken) | verified as "10.1B" | README, 2026-11-21 |
| Gemini, Qwen, DeepSeek supported | verified | README provider list (Qwen and DeepSeek only via third-party gateways) |
| Install: `npx freellmapi setup-claude` | verified | README; npm package is `freellmapi` (the hyphenated `free-llmapi` 404s) |
| "It's not real Claude" / "not for client work" | our own characterisation, consistent with the project's own framing | README caveats |

## Notes for publishing
- The reference said 34 providers / 7B tokens (true Aug–Nov 2026). The owner asked to re-record with the current figures, so the voice and picture now say **87 providers / 10B tokens**, matching the README on 2026-11-21. The provider tray shows a sample of chips under an "87 providers" badge.
- The repo name is **freellmapi** (no hyphen) — the on-screen repo chip and the install command use it.
- Star count and provider count move fast on this repo; anything quoted needs a date.
