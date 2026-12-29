# Research: "Content Skills" (Ootto Claude Content Skills)

Researched 2026-11-20. Repo facts come from the GitHub API and the repo files themselves (README, `.claude-plugin/*.json`,
`install.sh`, `LICENSE`, `skills/*/SKILL.md`). The project was not installed or run.

## Identification

- **Real name:** Claude Content Skills, by **Ootto**. Repo **`Ootto-AI/claude-content-skills`**.
  https://github.com/Ootto-AI/claude-content-skills
- **"with auto" in the reference = "with Ootto"** (pronounced "auto"). Ootto is the company's paid autopilot product:
  https://www.ootto.ai
- **Author:** GitHub org `Ootto-AI` (display name "Ootto AI"). The only contributor is `jayant8904` (32 commits), per the
  GitHub contributors API. The Virality skill is built on posts from @jayantcreates.ai (README). Copyright line: "Copyright (c) 2026 Ootto".
- Created 2026-06-14; last push 2026-11-07 (GitHub API).
- **Not to be confused with:** `vyralcontent/content-skills` (1 skill, 260 stars), `vstorm-co/content-skills` (27 stars),
  `artemnovitckii/content-skills` (5 skills), or `social-media-skills/skills` (106 skills, 347 stars). None of them has 54 skills or an Ootto link.

## Claim-by-claim check

| Reference claim | Verdict | Facts |
|---|---|---|
| "Someone just built a complete Instagram agency" | **Exaggerated** | It is a folder of 55 markdown prompt files (Claude "skills"). They don't run on their own; you run them in Claude. The README calls it "Claude skills that work like a whole content team in one install". |
| "and made it free" | **True for the skills, misleading overall** | The skills are MIT, free, no account needed. The autopilot (Ootto) is paid, from $10/week. Some steps also need third-party services (see Costs). |
| "It's called Content Skills" | **Close** | The exact name is "Claude Content Skills" (repo `claude-content-skills`); the marketplace name is `ootto-content-skills`. |
| "54 AI specialists" | **Out of date (was right)** | Repo has **55** `SKILL.md` files today. It had exactly **54** from 2026-10-14 (Virality added) to 2026-11-02 (Humanizer added), not counting a 60-skill YouTube commit that was reverted the same day (2026-10-17). Counted per commit with the GitHub trees API. 2 of the 55 are bundled from other repos: Agent Reach (Panniantong/Agent-Reach, MIT) and Humanizer (blader/humanizer, MIT). The README shows 30 as "the 30 Instagram skills"; the rest are broader social marketing (LinkedIn, X threads, paid social, UTM, etc.). The plugin manifest still says "13 free Claude skills" (stale). "AI specialists" is framing: they are prompts, not separate agents. |
| "open source on GitHub" | **True** | MIT licence (GitHub API `license.spdx_id = MIT`, LICENSE file, plugin.json `"license": "MIT"`). |
| "a strategist who finds what's blowing up in your niche" | **True (merges 2-3 skills)** | README labels **Going Viral** "Strategist" (goal, emotion, hook, funnel). Finding what's blowing up is **Trend Spotter** ("what is breaking in your niche") and **Content Research** ("research any niche → find what blew up → the playbook"). |
| "a hook writer" | **True** | **Viral Hook Writer** (role: Hook writer): "10 scroll-stopping hooks for the first 1-3 seconds, ranked". Also Hook Mining, Virality ("Hook doctor"), A/B Hook Tester. |
| "a scripter" | **True** | **Reel Scripter** (role: Scriptwriter): "a tight 30-45s original script". |
| "an editor" | **Partly** | **Reel Builder** is labelled "Editor", but it writes a beat-by-beat plan (script, on-screen text, visuals, caption), not a video edit. **Humanizer** is also labelled "Editor" (text clean-up). The Content Factory skill can render through Remotion if you install it. |
| "even a comment manager who DMs your leads" | **True, with conditions** | **Comment Responder** (role: Lead-gen): public link-free reply + DM with the resource + log the lead. The skill writes a rule for "the Ootto comment monitor's `auto_responses.json`" and says to run it unattended you point it at "a scheduled runner (e.g. a cron / GitHub Action)". So 24/7 DMs need Ootto or your own runner plus Instagram API access. Also **DM Script Writer** ("from comment to booked call"). |
| "Each one with its own job and its own method" | **True** | Every skill folder is one job with its own instructions (README: "the rest each do one job in the pipeline"). |
| "It plugs straight into Claude" | **True** | Claude Code plugin marketplace, or `install.sh` copies the skills into `~/.claude/skills/`. Or paste a skill's prompt into claude.ai. It is skills, not an MCP server. |
| "and with auto, it posts to your Instagram for you" | **True for Ootto (paid); the free route needs Composio** | Ootto: "you can turn on auto-posting", and every plan says nothing is posted until you approve it. Free route: the **Content Factory** skill posts via the **Composio MCP → Instagram** "after your OK" (pauses for approval). |

## Install (exact, from README)

Claude Code plugin marketplace (recommended):

```
/plugin marketplace add Ootto-AI/claude-content-skills
/plugin install claude-content-skills@ootto-content-skills
```

Manual (macOS / Linux):

```
git clone --depth 1 https://github.com/Ootto-AI/claude-content-skills.git
bash claude-content-skills/install.sh
```

Then restart Claude Code and run e.g. `/content-factory` or `/viral-hook-writer`. The whole pipeline is `/content-factory`
(niche, @handle, optional viral reel to model, CTA keyword).

## How auto-posting actually works

1. **Free / DIY (Content Factory skill):** step 0 connects the **Apify MCP** (reel scraping/teardown), the **Composio MCP →
   Instagram** (post + comment/DM), and **Remotion** (render). Step 7: "Composio actually publishes to your Instagram (after your OK)".
   The skill says "Never fake a render or a post." (Source: `skills/content-factory/SKILL.md`; commit 2026-07-13 "call Apify + Remotion + Composio directly (no Ootto MCP wrapper)".)
2. **Paid (Ootto):** connects to Instagram through Instagram's own login; auto-posting and comment-to-DM can be switched on.
   Weekly and Self-serve plans "work inside your Claude". https://www.ootto.ai

## Costs and caveats

- **Ootto plans** (https://www.ootto.ai, read 2026-11-20): Weekly **$10/week** (up to 16 reels/week, 1 brand); Self-serve
  **$48/month** (up to 100 reels/month, up to 50 brands); Starter **$199/month**; Done-for-you **$499/month**. No free tier shown.
  Ootto recommends Claude Pro or Max ("Claude Free doesn't allow enough usage for a full reel build").
- **Instagram account type:** posting through Composio's Instagram toolkit needs an **Instagram Business or Creator account** linked
  through Meta/Facebook Login (https://docs.composio.dev/kb/guide/toolkits-instagram, https://composio.dev/toolkits/instagram).
  A linked Facebook Page is likely needed too: [UNVERIFIED] (only a third-party page says so).
- **Composio and Apify pricing:** both are third-party services with their own accounts; exact free-tier limits [UNVERIFIED].
- **Ootto's account requirements** (Business/Creator? Meta app review?): not stated on its site [UNVERIFIED].
- The README's results ("36,369 views, 20,548 accounts reached" in 7 days, "560 comments classified") come from Ootto's own blog
  and are unaudited. Ootto's blog is promotion for the paid product.
- The README is partly stale or mixed: the GitHub description says "NotebookLM memory", the README says Obsidian; plugin.json says 13 skills.
- The free skills are "the manual, do-it-yourself version" (README); the hands-off version is the paid product.

## Facts table

| Claim | Source | Date |
|---|---|---|
| Repo is `Ootto-AI/claude-content-skills`, name "Claude Content Skills" | https://github.com/Ootto-AI/claude-content-skills | 2026-11-20 |
| Licence MIT | GitHub API `/repos/Ootto-AI/claude-content-skills/license`; LICENSE file | 2026-11-20 |
| 520 stars, 81 forks, 4 open issues | GitHub API `/repos/Ootto-AI/claude-content-skills` | 2026-11-20 |
| Created 2026-06-14, last push 2026-11-07 | GitHub API | 2026-11-20 |
| 55 SKILL.md files now | GitHub trees API (HEAD) | 2026-11-20 |
| 54 skills between 2026-10-14 and 2026-11-02 | GitHub trees API per commit | 2026-11-20 |
| 2 bundled skills: Agent Reach, Humanizer (both MIT) | README skill table | 2026-11-20 |
| 30 skills grouped as "the 30 Instagram skills" (Memory 1, Study 5, Create 12, Distribute & convert 8, Grow & analyze 6) | README; https://www.ootto.ai/blog/30-claude-skills-for-instagram | 2026-11-20 |
| Plugin manifest still says "13 free Claude skills", v1.4.0 | `.claude-plugin/plugin.json` | 2026-11-20 |
| Team roles: Going Viral = Strategist, Viral Hook Writer = Hook writer, Reel Scripter = Scriptwriter, Reel Builder/Humanizer = Editor, Comment Responder = Lead-gen | README skill table | 2026-11-20 |
| Trend Spotter: "what is breaking in your niche" | README; `skills/trend-spotter/SKILL.md` | 2026-11-20 |
| Comment Responder: public reply (no link) + DM + log lead; uses Ootto comment monitor `auto_responses.json` or a cron/GitHub Action | `skills/comment-responder/SKILL.md` | 2026-11-20 |
| Install via `/plugin marketplace add Ootto-AI/claude-content-skills` then `/plugin install claude-content-skills@ootto-content-skills`, or `install.sh` → `~/.claude/skills/` | README; `install.sh`; `.claude-plugin/marketplace.json` | 2026-11-20 |
| Free pipeline posts via Composio MCP → Instagram after user OK; scraping via Apify MCP; render via Remotion | `skills/content-factory/SKILL.md` | 2026-11-20 |
| Ootto: auto-posting optional, nothing posted without approval, comment-to-DM | https://www.ootto.ai | 2026-11-20 |
| Ootto pricing $10/wk, $48/mo, $199/mo, $499/mo; no free tier listed | https://www.ootto.ai | 2026-11-20 |
| Composio Instagram needs a Business/Creator account via Meta login | https://docs.composio.dev/kb/guide/toolkits-instagram | 2026-11-20 |
| Sole contributor `jayant8904` | GitHub API contributors | 2026-11-20 |
| Composio/Apify exact costs | [UNVERIFIED] | — |
| Ootto's Instagram account requirements | [UNVERIFIED] | — |

## Safe script wording (suggested)

- Say "55 free Claude skills" (or "50+"), not 54, and "skills" or "prompts", not "AI specialists" or an "agency".
- Say "open source, MIT licence, on GitHub: Ootto-AI/claude-content-skills".
- For posting: "connect Instagram through Composio, or Ootto's paid autopilot, and it can post for you after you approve".
  Mention that it needs a Business or Creator account.
