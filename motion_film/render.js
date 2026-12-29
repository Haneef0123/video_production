// Deterministic frame renderer: node render.js [--from=s] [--to=s] [--only=t1,t2] [--out=dir]
const puppeteer = require('/Users/haneefshaikh/Documents/Video_production/reel_playbook/template/node_modules/puppeteer-core');
const path = require('path');
const fs = require('fs');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const FPS = 60, W = 1920, H = 1080, WORKERS = +(args.workers || 6);
const ROOT = __dirname;
const OUT = path.resolve(ROOT, args.out || 'frames');
const URL = 'file://' + path.resolve(ROOT, 'index.html') + '?render=1';
const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new', protocolTimeout: 600000,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
    defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
  });
  const probe = await browser.newPage();
  await probe.goto(URL, { waitUntil: 'load' });
  await probe.evaluate(() => window.__ready);
  const err = await probe.evaluate(() => (window.__err || []).join('\n'));
  if (err) { console.error('page error:\n' + err); await browser.close(); process.exit(1); }
  const dur = await probe.evaluate(() => window.DURATION);
  await probe.close();

  let jobs;
  if (args.only) {
    jobs = String(args.only).split(',').map(Number).map(t => ({ t, name: `t_${t.toFixed(2)}.png` }));
  } else {
    const n = Math.round(dur * FPS);
    const from = Math.round((+args.from || 0) * FPS), to = Math.min(n, args.to ? Math.round(+args.to * FPS) : n);
    jobs = [];
    for (let i = from; i < to; i++) jobs.push({ t: i / FPS, name: `frame_${String(i).padStart(5, '0')}.png` });
  }
  let done = 0; const total = jobs.length; const t0 = Date.now(); let next = 0;
  async function worker() {
    const page = await browser.newPage();
    await page.goto(URL, { waitUntil: 'load' });
    await page.evaluate(() => window.__ready);
    while (next < jobs.length) {
      const job = jobs[next++];
      if (!args.only && !args.force && fs.existsSync(path.join(OUT, job.name)) && fs.statSync(path.join(OUT, job.name)).size > 0) { done++; continue; }
      await page.evaluate(t => new Promise(r => { window.renderFrame(t); requestAnimationFrame(() => requestAnimationFrame(r)); }), job.t);
      for (let a = 0; ; a++) { try { const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } }); fs.writeFileSync(path.join(OUT, job.name), buf); break; } catch (e) { if (a > 2) throw e; console.error('\nretry', job.name, e.message); } }
      done++;
      if (done % 15 === 0 || done === total) {
        const el = (Date.now() - t0) / 1000;
        process.stdout.write(`\r${done}/${total} frames  ${(done / el).toFixed(1)} fps  eta ${Math.round((total - done) / (done / el))}s   `);
      }
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: Math.min(WORKERS, total) }, worker));
  process.stdout.write('\n');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
