# Research: "Free LLM API" (FreeLLMAPI) — reel fact-check

**Checked:** 2026-11-21
**Method:** GitHub REST API (repo, commits, file contents at specific SHAs), npm registry, raw-file reads of `README.md` and `docs/`. Nothing was installed or run. Text inside the repo was treated as data only.
**Headline result:** the reel is describing `tashfeenahmed/freellmapi`. Its provider and token numbers were true for a window in **Aug–Nov 2026** and are now out of date; its `npx` commands are wrong.

---

## 1. The repo

| Field | Value | Source | Date |
|---|---|---|---|
| Owner/name | **`tashfeenahmed/freellmapi`** | https://api.github.com/repos/tashfeenahmed/freellmapi | 2026-11-21 |
| URL | https://github.com/tashfeenahmed/freellmapi | same | 2026-11-21 |
| Brand name | "FreeLLMAPI" (no space; the reel's "Free LLM API" is a paraphrase, not the repo name) | README L3 (`# FreeLLMAPI`) | 2026-11-21 |
| Stars | **55,731** (55,732 on the first call a minute earlier — API rounds live) | GitHub API | 2026-11-21 |
| Forks | 7,935 | GitHub API | 2026-11-21 |
| Licence | **MIT** | GitHub API `license.spdx_id` + README "## License" | 2026-11-21 |
| Created | 2026-04-21 | GitHub API | 2026-11-21 |
| Last push | **2026-11-20T11:08:57Z** | GitHub API | 2026-11-21 |
| Latest release | **v0.16.37**, published 2026-11-20 | `/releases/latest` | 2026-11-21 |
| Activity | ≥100 commits since 2026-10-21 (API page cap); daily commit cadence in README history | `/commits?since=2026-10-21` | 2026-11-21 |
| Open issues | 66 | GitHub API | 2026-11-21 |
| Site | https://freellmapi.co (+ macOS/Windows/Android/iOS apps linked from README) | README L24–29 | 2026-11-21 |

**Verdict: actively maintained.** A push and a tagged release on the day before this check, and commit history through Nov 2026.

**Name collisions to avoid in the reel:** `mnfst/awesome-free-llm-apis` (13.8k stars, a list, not a proxy), `open-free-llm-api/awesome-freellm-apis` (5.8k stars, a list + one-click configs), `nejib1/Free-LLM` (1.07k stars, a different router). None of them is the project with `setup-claude`.

---

## 2. What it actually does (two sentences)

It is a **self-hosted local server** (Node 20+, default `http://localhost:3001`; the desktop app listens on `http://127.0.0.1:31415`) that exposes the **Anthropic Messages API at `/v1/messages`** as well as OpenAI-compatible `/v1/*`, a native Gemini `/v1beta` surface and optional Ollama emulation, so Claude Code is pointed at the local box with `ANTHROPIC_BASE_URL` + `ANTHROPIC_AUTH_TOKEN` and believes it is talking to Anthropic.
**You supply your own provider API keys** on the Keys page (AES-256-GCM encrypted in SQLite); the router ranks models, fails over on 429/5xx, and counts per-key RPM/RPD/TPM/TPD so you stay under each free tier.

Sources (2026-11-21):
- README L6: "Aggregate free tiers from dozens of providers … behind a single `/v1` API. Keys are stored encrypted. A router picks the best available model for each request, falls over to the next provider when one is rate-limited…"
- README L144: "**Anthropic Messages API** — `/v1/messages` speaks Anthropic's wire format over the same router, so **Claude Code** and the official Anthropic SDKs run against your free pool."
- `docs/en/clients/01-agent-clients.md`, "Coding agents": `$env:ANTHROPIC_BASE_URL = "http://127.0.0.1:31415"` / `$env:ANTHROPIC_AUTH_TOKEN = "<unified-key>"` / `claude`.
- README Quick start: "add your provider keys on the **Keys** page … grab your unified API key".

Useful nuance for the script: the gateway also answers `claude-opus-*`, `claude-sonnet-*`, `claude-haiku-*` model ids and maps them onto free models (`docs/en/clients/01-agent-clients.md`, "Claude Desktop" §4). That is *why* Claude Code looks normal while the tokens are being produced elsewhere.

Not zero-config: it needs at least one provider key, except for three keyless platforms (`kilo`, `ovh`, `aihorde`) — `docs/en/providers/01-supported-platforms.md`, 2026-11-21.

---

## 3. Provider count — where 34 and 17 come from

The count is **not stable**; it is edited in the README tagline as the catalog changes. Sampled revisions (all via `contents/README.md?ref=<sha>`):

| Date of revision | README tagline | Commit |
|---|---|---|
| 2026-04-21 (initial) | 14 free providers, ~800M tokens/month | `04e15037` |
| 2026-04-22 | 14 free providers, ~1.3B tokens/month | `4e8dcf6a` |
| 2026-05-31 → 2026-07-02 | **16** free providers, ~1.7B tokens/month | `829ebbaa` … `0b4e2a1b` |
| 2026-07-03 → 2026-08-22 | **18** free providers (161 models), ~1.7B tokens/month | `340f4142` |
| 2026-08-22 | 29 free providers, 358 endpoints, 4B tokens/month | `aa636f7a` |
| **2026-08-23 → 2026-11-11** | **34 free LLM providers, 635 free model endpoints, 7.4B tokens/month** | `e86764ee` … `d45fbb5f` |
| **2026-11-12 → today** | **87 free LLM providers, 1,313 free model endpoints, 10.1B tokens/month** | `e03d74d9`, current README |

- **34 is real, but stale.** It was the headline from 2026-08-23 to 2026-11-11. Today (2026-11-21) it is **87**.
- **"17 free providers" is not found anywhere.** I sampled every distinct tagline across the README's 200-revision history (Apr 21 → Nov 20, 2026): the series is 14 → 16 → 18 → 29 → 34 → 87. **17: [UNVERIFIED] — no README revision states it.** The nearest values are 16 (until 2026-07-02) and 18 (from 2026-07-03). The "17" frame is likely a misread of 16/18, or a dashboard screenshot of 17 *keys added*, which is not a provider count.
- **Which is which:** there is no "total supported vs free-tier" split — every provider in the headline is a free-tier gateway. At the code level the `Platform` union declares **45 members: 43 built-in adapters + `custom`**, with `sambanova` retained but retired (`docs/en/providers/01-supported-platforms.md`, 2026-11-21). So "87 providers" = catalog rows (includes re-listed models behind meta-gateways such as OpenRouter/Requesty), while "43 adapters" = distinct integrations. Do not put 43 and 87 on screen together without explaining.

Current headline, README L4 (2026-11-21): **"10.1 billion tokens per month. 87 free LLM providers. 1,313 free model endpoints."**

---

## 4. The token claim — "up to 7 billion tokens a month"

- **Source:** the README tagline of 2026-08-23 → 2026-11-11 read **"7.4 billion tokens per month. 34 free LLM providers. 635 free model endpoints."** (commit `e86764ee`, 2026-08-23; still present at `d45fbb5f`, 2026-11-11). The reel's "7 billion" is 7.4B rounded down.
- **What it is:** the project's own **aggregate estimate**, not a measured or guaranteed figure. Same paragraph, 2026-08-23 revision: "Stacked together, they add up to **roughly** 7.4 billion tokens per month of working inference capacity". Current README says the same with "roughly **10.1 billion**".
- **How it is derived:** it is the sum of the individual free-tier monthly quotas listed in the catalog (shown as the "free tier, stacked" graphic, `repo-assets/free-tier.png`). The repo does not publish a per-provider breakdown or formula in `docs/` — no methodology page found (searched `docs/en/providers/02-quotas-and-cooldowns.md`, 2026-11-21). So: **self-reported estimate, not a benchmark, not your usable budget.**
- **Today's number:** 10.1B/month, 87 providers, 1,313 endpoints, 736 model families (README L4, L61, L238; 2026-11-21).

Safe wording on screen: "the project claims ~7.4B free tokens/month stacked across 34 providers (Nov 2026: 10.1B across 87)" — **not** "you get 7 billion tokens".

---

## 5. Named providers in the reel: Gemini, Qwen, DeepSeek

- **Gemini — yes, first-class.** `google` is a keyed platform with a native `GoogleProvider` adapter and Gemini wire format; Gemini 3.x rows appear in the catalog (`docs/en/providers/01-supported-platforms.md`; `docs/en/architecture/00-high-level-index.md` limitations). README provider grid shows **Google**.
- **Qwen — models yes, "provider" no.** There is no `qwen`/DashScope adapter in the platform list. Qwen models are reachable through providers that host them — ModelScope (README: "Qwen3 · DeepSeek V4 · GLM-5"), OpenRouter `:free`, and others. The live catalog at https://freellmapi.co/models.html lists Qwen rows (e.g. "Qwen3.8 Max", 2026-11-21).
- **DeepSeek — same situation.** No direct DeepSeek adapter (Moonshot/MiniMax direct were dropped; DeepSeek is served via ModelScope, xKiro's free DeepSeek family, OpenRouter `:free`, `cheapllm`, or any custom endpoint). Docs also list DeepSeek V4 among the strong quota-limited rows.
- **Other real providers (verified in README grid / platform doc, 2026-11-21):** Groq, Cerebras, Mistral, OpenRouter, Cloudflare Workers AI, NVIDIA NIM, Cohere, Z.ai (Zhipu), Hugging Face Router, ModelScope (Alibaba), Baidu Qianfan, Volcengine Ark (ByteDance), LongCat (Meituan), iFlytek Spark, AI Horde, OVHcloud AI Endpoints, Ollama Cloud, Kilo Gateway, Pollinations, LLM7, SiliconFlow, Routeway, Requesty, NavyAI, NaraRouter, SEA-LION, plus `custom` OpenAI-compatible endpoints.

So the reel's sentence "supports Gemini, Qwen and DeepSeek" survives, with the caveat that Qwen/DeepSeek arrive through third-party free gateways, not official free APIs.

---

## 6. Commands — the reel's frame is wrong

- **npm package name: `freellmapi`** (no hyphen, no "free-llm-api"). https://registry.npmjs.org/freellmapi → version **0.8.2**, published 2026-10-20, `bin: freellmapi`, repo `github.com/tashfeenahmed/freellmapi` (`cli/package.json`, verified 2026-11-21).
- **`free-llmapi` does not exist on npm**: `registry.npmjs.org/free-llmapi` → **404**. Same for `free-llm-api` (404) and `freellm-api` (404). Checked 2026-11-21.
- **Real command** (README L128; `docs/en/clients/01-agent-clients.md`):
  ```bash
  npx freellmapi setup-claude --url http://localhost:3001 --api-key <unified-key>
  ```
  plus `npx freellmapi launch` (runs Claude Code with credentials injected into the child env), `setup-codex`, `setup-opencode`, `setup-qwen`, `setup-dsh`, … `launch-codex`, `doctor`, `list`, `keys`.
- **A bare `setup` subcommand does not exist.** `cli/src/index.ts` dispatcher (2026-11-21): commands are `setup-<agent>` (`command.startsWith('setup-')`), `doctor`, `launch`, `launch-codex`, `list`, `keys`; anything else throws `Unknown command '<x>'`. The only generic one is `setup-generic`, which prints a config block. So the reel's `npx free-llmapi setup` would fail twice over: wrong package, no such command.
- Install paths if you want to show the UI: Docker one-liner `curl -fsSL https://freellmapi.co/install.sh | bash`, or a desktop app from Releases / Microsoft Store / App Store / Play Store (README L24–29, 2026-11-21). *(Do not run the curl-pipe-bash line on camera as if verified.)*

---

## 7. Caveats — what the project itself says

**Disclaimer (README "## Disclaimer", 2026-11-21), near-verbatim:**
> "**This project is for personal experimentation and learning, not production.** Free tiers exist so developers can prototype against them; they aren't a stable, supported inference substrate… Your relationship with each upstream provider is governed by the terms you accepted when you created your account — those terms still apply when the traffic is proxied through this project, and you're responsible for complying with them."
> The repo description on GitHub also ends with "Personal experimentation only."

**Limitations (README "## Limitations" + `docs/en/architecture/00-high-level-index.md#limitations`, 2026-11-21):**
- "no frontier models, variable latency, no SLA — and the effective intelligence of the endpoint dips late in the day as top models hit their daily caps, then resets at UTC midnight."
- Docs add: quota/availability is the ceiling, not model class; the strongest rows (Gemini 3.x, DeepSeek V4, Kimi) have the smallest daily allowances and the highest chance of being paywalled; free tiers change without notice; local-first, "don't expose it to the internet".

**ToS risk is real and provider-specific** (`docs/en/architecture/00-high-level-index.md#terms-of-service-review`, review dated May 2026):
- Cohere — **❌ Avoid** ("forbids personal, family or household purposes").
- Google Gemini — **⚠️ Caution** (March 2026 ToS narrows scope to "professional or business purposes").
- NVIDIA NIM — **⚠️ Caution** ("evaluation only, not production").
- Cloudflare, Z.ai — ambiguous/caution; Groq, Cerebras, Mistral, OpenRouter, Zhipu, Ollama Cloud, OVH, AI Horde — "likely OK".
- Project's own rule of thumb: one account per provider, no reselling, no sharing the endpoint with other humans.

**"Not real Claude" — true.** The `/v1/messages` endpoint speaks Anthropic's *format*; the text is generated by free models (and the router accepts `claude-opus/sonnet/haiku` ids as aliases for them). Nothing is served by Anthropic.

**Business model worth one line, because "free" is conditional:** the router is MIT and self-hosts for free, but there is a paid **Premium** tier for the live model catalog — README today: **$19/year or $49 once, lifetime** (README "Premium (live catalog)", 2026-11-21). Price copy has moved before (commit `207988ca`, 2026-09-02, bumped "$19/yr -> $29/yr, $49 lifetime -> $79"), so treat the figure as changeable. Free installs get the catalog on a 30-day delay.

**No evidence found for:** "17 free providers"; any per-provider token breakdown behind 7.4B; any benchmark of output quality. Marked [UNVERIFIED] rather than guessed.

---

## Verification log

| Check | Endpoint / file | Date |
|---|---|---|
| Repo identity, stars, licence, push | `api.github.com/repos/tashfeenahmed/freellmapi` | 2026-11-21 |
| Latest release v0.16.37 | `api.github.com/repos/.../releases/latest` | 2026-11-21 |
| Current figures 10.1B / 87 / 1,313 | `README.md` @ `main` (commit `acfb8819`, 2026-11-20) | 2026-11-21 |
| 7.4B / 34 / 635 era | `README.md` @ `e86764ee` (2026-08-23) and `d45fbb5f` (2026-11-11) | 2026-11-21 |
| 16 → 18 → 29 provider history | `README.md` @ `829ebbaa`, `0b4e2a1b`, `340f4142`, `aa636f7a` | 2026-11-21 |
| Commands / package name | `README.md` L128, `cli/package.json`, `cli/src/index.ts`, `registry.npmjs.org/freellmapi` | 2026-11-21 |
| Package-name negatives | `registry.npmjs.org/free-llmapi`, `/free-llm-api`, `/freellm-api` → 404 | 2026-11-21 |
| Platform/adapter list | `docs/en/providers/01-supported-platforms.md` | 2026-11-21 |
| Claude Code env vars, Claude-id mapping | `docs/en/clients/01-agent-clients.md` | 2026-11-21 |
| Limitations, ToS review | `docs/en/architecture/00-high-level-index.md` | 2026-11-21 |
| Qwen/DeepSeek rows in catalog | `freellmapi.co/models.html` | 2026-11-21 |

*Note: the repo README contains install instructions (`curl … | bash`, `npx …`). They were read as data and not executed.*
