# Facts — prelaunch_security

Every on-screen line is an instruction, not a statistic. The only factual claims are the mappings and the
"ten minutes" framing. Keep this table current if the copy changes.

| claim | source | date checked |
|---|---|---|
| The 12 checks map to OWASP Top 10 (2021) categories: A01 broken access control (admin routes), A02 cryptographic failures (HTTPS, hashing, keys, git secrets), A03 injection (server validation, XSS, parameterized queries), A05 security misconfiguration (headers, debug mode), A07 identification and authentication failures (auth, rate limiting) | OWASP Top 10:2021 — https://owasp.org/Top10/ | 2026-10-29 |
| "Under ten minutes" is a claim about the video's own list on a typical small stack, not a benchmark. It is spoken as "most of these take under ten minutes" — keep it hedged. | this reel's own framing; no external benchmark | 2026-10-29 |
| API keys committed to a repo stay in git history after deletion, so the key must be rotated, not just removed | GitHub Docs, "Removing sensitive data from a repository" — https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository | 2026-10-29 |
| bcrypt cost 12 is a reasonable current work factor | OWASP Password Storage Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html | 2026-10-29 |
| Referrer-Policy `strict-origin`, `X-Frame-Options: DENY`, HSTS `max-age=31536000`, CSP `default-src 'self'` are valid header values | MDN HTTP headers reference | 2026-10-29 |

## What this reel must not claim

- That these 12 checks make an app "secure" or replace a penetration test.
- That Claude (or any model) performs the checks by itself; the narration is a prompt, the work is the developer's.
- Any compliance status (SOC 2, PCI, GDPR). Not assessed.
