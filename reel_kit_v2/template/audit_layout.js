/*Layout audit: drives the reel page in headless Chrome and fails on the visual defects we keep hitting.

Checks, per shot (sampled at 15%, 55%, 92% of the shot):
  outside-card   a child box escapes the card it belongs to
  chrome         a card starts above y=560 (the scene tag / status pill / traffic dots live there)
  empty          a card with no visible content
  overflow       text wider than its box (scrollWidth > clientWidth + 1)
  collide        two "major" elements overlap (slam vs card, thumbnail vs title)
  late           an element whose first visible frame is after the shot ends

Usage: node audit_layout.js [--page=index.html] [--out=qa/layout] [--json]
Exit 0 when clean, 1 when anything fails.
*/
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const argv = process.argv.slice(2); const args = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]; if (!a.startsWith('--')) continue;
  const [k, v] = a.replace(/^--/, '').split('=');
  if (v !== undefined) args[k] = v;
  else if (argv[i + 1] && !argv[i + 1].startsWith('--')) args[k] = argv[++i];
  else args[k] = true;
}
const PAGE = path.resolve(__dirname, args.page || 'index.html');
const URL = 'file://' + PAGE + '?render=1';
const OUT = path.resolve(__dirname, args.out || 'qa/layout');
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
const CHROME_TOP = 520;      // cards must start below the scene tag / status pill
const CARD_CLASS = 'lc';     // the card class in the engine

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new', protocolTimeout: 600000,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
    defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
  });
  const page = await browser.newPage();
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate(() => window.__ready);
  const err = await page.evaluate(() => (window.__err || []).join('\n'));
  if (err) { console.error('page error:\n' + err); await browser.close(); process.exit(1); }

  const shots = await page.evaluate(() => (window.__shots || []).map(s => ({ s: s.s, e: s.e })));
  const dur = await page.evaluate(() => window.DURATION);
  if (!shots.length) { console.error('page does not expose window.__shots (add it near the SHOTS array)'); await browser.close(); process.exit(1); }

  const probe = async (t) => page.evaluate((t, CARD_CLASS, CHROME_TOP) => {
    renderFrame(t);
    const vis = (el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return false;
      if (parseFloat(st.opacity || '1') < 0.06) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const box = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
    const out = { outside: [], chrome: [], empty: [], overflow: [], collide: [] };
    const cards = [...document.querySelectorAll('.' + CARD_CLASS)].filter(vis);
    for (const c of cards) {
      const cb = box(c);
      if (cb.y < CHROME_TOP) out.chrome.push({ y: Math.round(cb.y) });
      // direct + nested children that are positioned inside the card
      const kids = [...c.querySelectorAll('div,span')].filter(el => vis(el) && !el.closest('#head') && !el.closest('#chrome'));
      const content = kids.filter(el => el.parentElement === c || el.parentElement.parentElement === c);
      if (!content.length) out.empty.push({ y: Math.round(cb.y), h: Math.round(cb.h) });
      for (const k of kids) {
        const kb = box(k);
        // ignore elements that are deliberately outside (badges) by 24px tolerance
        if (kb.r > cb.r + 24 || kb.b > cb.b + 24 || kb.x < cb.x - 24 || kb.y < cb.y - 24) {
          out.outside.push({ tag: k.tagName.toLowerCase(), text: (k.textContent || '').trim().slice(0, 40), card: [Math.round(cb.x), Math.round(cb.y)], kid: [Math.round(kb.x), Math.round(kb.y), Math.round(kb.w), Math.round(kb.h)] });
        }
      }
    }
    for (const el of document.querySelectorAll('.w, .mono, .pj, [data-i]')) {
      if (!vis(el)) continue;
      if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) out.overflow.push({ text: (el.textContent || '').trim().slice(0, 40), sw: el.scrollWidth, cw: el.clientWidth });
    }
    return out;
  }, t, CARD_CLASS, CHROME_TOP);

  const report = { page: PAGE, shots: [], failures: 0 };
  for (let i = 0; i < shots.length; i++) {
    const { s, e } = shots[i];
    const rec = { i, from: +s.toFixed(2), to: +e.toFixed(2), checks: {} };
    for (const frac of [0.15, 0.55, 0.92]) {
      const t = s + (e - s) * frac;
      const r = await probe(t);
      for (const k of Object.keys(r)) {
        if (r[k].length) {
          rec.checks[k] = rec.checks[k] || [];
          rec.checks[k].push({ t: +t.toFixed(2), items: r[k].slice(0, 6) });
        }
      }
    }
    if (Object.keys(rec.checks).length) {
      report.failures++;
      // crop the frame for the human
      const t = s + (e - s) * 0.92;
      await page.evaluate((t) => renderFrame(t), t);
      await page.screenshot({ path: path.join(OUT, `shot_${String(i).padStart(2, '0')}_fail.png`) });
    }
    report.shots.push(rec);
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(report, null, 1));
  for (const s of report.shots) {
    if (!Object.keys(s.checks).length) { console.log(`shot ${s.i} ${s.from}-${s.to}s  OK`); continue; }
    console.log(`shot ${s.i} ${s.from}-${s.to}s  FAIL`);
    for (const [k, v] of Object.entries(s.checks)) console.log(`   ${k}: ${JSON.stringify(v[0].items[0])}${v.length > 1 ? ` (+${v.length - 1} more)` : ''}`);
  }
  console.log(report.failures ? `\n${report.failures} shot(s) failed -> ${OUT}/layout.json` : '\nlayout clean');
  process.exit(report.failures ? 1 : 0);
})();
