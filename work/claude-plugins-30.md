# The 30 plugins from the "30 best Claude plugins" reel — verified list

Source: `DfBQ1AgOC1S_h264.MP4` (58.4 s reel, 5 chapters × 6 items).
Verified against the GitHub API on **29 Oct 2026**. Stars shown are live as of that check; the reel's
on-screen total was 3,852,400 and the live combined total is **3,938,809**.

Install lines are copied from each repo's own README (not invented). Where a repo gives several routes,
the shortest one is shown.

---

## 01 — Code like a senior dev

| # | Plugin | Repo | ★ | What it actually is | Install |
|---|---|---|---|---|---|
| 1 | Superpowers | [obra/superpowers](https://github.com/obra/superpowers) | 307,878 | Agentic skills framework + full software-development methodology (plan, TDD, review) | `/plugin install superpowers@claude-plugins-official` |
| 2 | Matt Pocock Skills | [mattpocock/skills](https://github.com/mattpocock/skills) | 306,154 | His real `.agents` skill directory — TypeScript and engineering workflow skills | `claude plugin install mattpocock-skills@claude-plugins-official` |
| 3 | ECC | [affaan-m/ECC](https://github.com/affaan-m/ECC) | 292,174 | "Agent harness performance optimization": skills, instincts, memory, security, hooks | `npx ecc-universal@2.2.3 setup` |
| 4 | Karpathy Skills | [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) | 226,190 | A single CLAUDE.md derived from Karpathy's coding opinions — counters common bad habits | `/plugin marketplace add forrestchang/andrej-karpathy-skills` → `/plugin install andrej-karpathy-skills@karpathy-skills` |
| 5 | Ponytail | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | 179,648 | Makes the agent think like "the laziest senior dev" — least code that works | `/plugin marketplace add DietrichGebert/ponytail` → `/plugin install ponytail@ponytail` |
| 6 | Agent Skills | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) | 111,590 | 25 production-grade engineering skills (review, quality, shipping) | `npx skills add addyosmani/agent-skills` |

## 02 — Research and understanding

| # | Plugin | Repo | ★ | What it actually is | Install |
|---|---|---|---|---|---|
| 7 | Graphify | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | 138,215 | Turns a codebase + docs + SQL + PDFs into a queryable knowledge graph | `graphify install` |
| 8 | Agent Reach | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach) | 105,956 | Gives agents access to X, Reddit, YouTube, Chinese platforms behind login walls. Chinese-first docs, English at `docs/README_en.md` | see repo (README) |
| 9 | Understand Anything | [Egonex-AI/Understand-Anything](https://github.com/Egonex-AI/Understand-Anything) | 88,831 | Multi-agent pipeline builds a knowledge graph + interactive dashboard of any codebase | `/plugin marketplace add Egonex-AI/Understand-Anything` → `/plugin install understand-anything` |
| 10 | Last 30 Days | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | 65,832 | Researches a topic across Reddit, X, YouTube, HN, Polymarket for the last month | `/plugin marketplace add mvanhorn/last30days-skill` → `/plugin install last30days` |
| 11 | Career Ops | [career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops) | 78,524 | Job-search agent: scans boards, scores each job 1–5 against your CV | `npx @santifer/career-ops init` |
| 12 | REA | [morluto/rea](https://github.com/morluto/rea) | 405,214 | Reverse-engineering agents: app behaviour down to native binaries. Biggest repo in the list | `npx rea-agents setup` |

## 03 — Big projects, fewer tokens

| # | Plugin | Repo | ★ | What it actually is | Install |
|---|---|---|---|---|---|
| 13 | gstack | [garrytan/gstack](https://github.com/garrytan/gstack) | 138,123 | Garry Tan's 23 opinionated Claude Code tools (CEO, designer, engineer roles) | `git clone … ~/.claude/skills/gstack && ./setup` |
| 14 | Caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | 115,927 | "Why use many token when few token do trick" — compression skill + proxy | `claude plugin marketplace add JuliusBrussee/caveman && claude plugin install caveman@caveman` |
| 15 | Claude-Mem | [thedotmack/claude-mem](https://github.com/thedotmack/claude-mem) | 104,178 | Persistent context across sessions — captures and replays what the agent did | `npx claude-mem install` |
| 16 | Headroom | [headroomlabs-ai/headroom](https://github.com/headroomlabs-ai/headroom) | 78,209 | Compresses tool output, logs, files and RAG chunks before they hit the model | `npm install headroom-ai` (SDK) |
| 17 | GSD | [gsd-build/get-shit-done](https://github.com/gsd-build/get-shit-done) | 64,188 | Spec-driven "get shit done" meta-prompting system. **Archived — moved to [open-gsd/gsd-core](https://github.com/open-gsd/gsd-core)** | use the new repo |
| 18 | BMAD Method | [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) | 54,728 | Breakthrough Method for Agile AI-Driven Development — one agent per agile role | `npx bmad-method install` |

## 04 — Design and visuals

| # | Plugin | Repo | ★ | What it actually is | Install |
|---|---|---|---|---|---|
| 19 | UI UX Pro Max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 142,306 | Design intelligence + reference library for professional UI across platforms | `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill` → `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill` |
| 20 | Taste | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 105,028 | Art direction, reference images and a browser so the agent stops making generic sites | `npx skills add Leonxlnx/taste-skill` |
| 21 | Archify | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 91,248 | Turns an idea, plan or codebase into an interactive diagram | `npx skills add tt-a1i/archify -g` |
| 22 | Impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | 94,089 | Design vocabulary for agents — "polish", "bolder", "critique", plus a CLI detector | `npx impeccable install` |
| 23 | PPT Master | [hugohe3/ppt-master](https://github.com/hugohe3/ppt-master) | 70,624 | Documents or topics → real native PowerPoint (native shapes, transitions) | `git clone https://github.com/hugohe3/ppt-master.git` |
| 24 | Diagram Design | [cathrynlavery/diagram-design](https://github.com/cathrynlavery/diagram-design) | 62,672 | Editorial/magazine-style diagram design skill | `npx skills add cathrynlavery/diagram-design` |

## 05 — Writing and video

| # | Plugin | Repo | ★ | What it actually is | Install |
|---|---|---|---|---|---|
| 25 | Skills by Anthropic | [anthropics/skills](https://github.com/anthropics/skills) | 184,636 | Anthropic's own public skills repo (document-skills, example-skills) | `/plugin marketplace add anthropics/skills` → `/plugin install document-skills@anthropic-agent-skills` |
| 26 | OpenMontage | [calesthio/OpenMontage](https://github.com/calesthio/OpenMontage) | 72,865 | Open-source agentic video production system: 12 pipelines, 100+ blocks | `git clone … && npm install` |
| 27 | HyperFrames | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | 75,126 | Write HTML/CSS/GSAP, render video — the same approach your own reel kit uses | `npx hyperframes skills update` |
| 28 | Humanizer | [blader/humanizer](https://github.com/blader/humanizer) | 62,148 | Strips the AI-writing tells out of text | `/plugin marketplace add blader/humanizer` → `/plugin install humanizer@humanizer` |
| 29 | I Have ADHD | [ayghri/i-have-adhd](https://github.com/ayghri/i-have-adhd) | 59,294 | Stops the agent burying the answer — answer first, detail after | per repo `AGENTS.md` |
| 30 | Marketing Skills | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | 57,214 | CRO, copywriting, SEO, analytics, growth skills | `npx skills add coreyhaines31/marketingskills` |

---

## Things worth knowing before publishing this as "all 30 links"

1. **Two links have rotted.** `gsd-build/get-shit-done` is **archived** (README: "GSD has moved", now
   `open-gsd/gsd-core`). `santifer/career-ops` **redirects** to `career-ops-hq/career-ops`, though its
   npm package is still `@santifer/career-ops`.
2. **One install path points at a different owner.** The Karpathy repo lives under `multica-ai`, but its
   marketplace command targets `forrestchang/andrej-karpathy-skills`. Use the command from the README;
   just expect the mismatch if you screenshot it.
3. **They are not all the same kind of thing.** 21 are agent skills/plugins you install into Claude Code;
   5 are CLIs or SDKs (ECC, caveman, claude-mem, headroom, career-ops, rea); 2 are full applications
   (OpenMontage, PPT Master). One repo, `headroomlabs-ai/headroom`, is a library you import, not a skill.
4. **Licences vary:** MIT for ~19, Apache-2.0 for 6 (graphify, caveman, claude-mem, headroom, archify,
   impeccable, hyperframes), AGPL-3.0 for OpenMontage, NOASSERTION for BMAD. AGPL matters if you resell.
5. **The reel's numbers hold up.** Individual star counts roll up from 0 in ~0.8 s, so any single frame
   shows a partial number — the final values match the API within normal growth. The hook's
   3,852,400 vs today's 3,938,809 is a ~2% gap, i.e. captured a little earlier, not fabricated.
6. **Two descriptions are stale-ish.** "GSD — plans and builds step by step" is fine, but the repo it
   links to is no longer the active project. "Understand Anything — a guided tour of any codebase" is a
   knowledge graph + dashboard, not a tour.
