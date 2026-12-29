// Assembles compositions/*.html from src/scenes/*.html by expanding shared partials.
// Run: node src/build.mjs
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const srcDir = path.join(root, "src/scenes");
const outDir = path.join(root, "compositions");
fs.mkdirSync(outDir, { recursive: true });

const HANDLE = "@HANEEFBUILDS.AI";

const FONTS = [300, 400, 500, 600, 700]
  .map(
    (w) =>
      `@font-face{font-family:"HB Sans";src:url("assets/fonts/inter-tight-latin-${w}-normal.woff2") format("woff2");font-weight:${w};font-style:normal;}`,
  )
  .concat(
    [400, 500].map(
      (w) =>
        `@font-face{font-family:"HB Mono";src:url("assets/fonts/jetbrains-mono-latin-${w}-normal.woff2") format("woff2");font-weight:${w};font-style:normal;}`,
    ),
  )
  .concat([
    `@font-face{font-family:"HB Cond";src:url("assets/fonts/oswald-latin-500-normal.woff2") format("woff2");font-weight:500;font-style:normal;}`,
  ])
  .join("\n");

const BASE = `
#root{position:absolute;inset:0;overflow:hidden;font-family:"HB Sans",sans-serif;
  --paper:#E4E0DE;--ink:#141519;--cobalt:#0B5FA3;--navy:#0B2A5C;--orange:#F09458;--night:#0B0C10;--sand:#F3D3A5;}
#root *{box-sizing:border-box;}
.fill{position:absolute;left:0;top:0;width:1080px;height:1920px;}
.ch{display:none;}
.cur{display:inline-block;width:0.045em;height:0.78em;background:var(--orange);margin-left:0.04em;vertical-align:-0.04em;}
.lt{font-weight:400;} .bd{font-weight:700;}
.mono{font-family:"HB Mono",monospace;font-weight:500;text-transform:uppercase;}
.wm{font-family:"HB Sans";white-space:nowrap;letter-spacing:-0.035em;line-height:1;}
.wm .a{font-weight:400;} .wm .b{font-weight:700;} .wm .d{color:var(--orange);font-weight:700;}
/* instagram tag */
.ig{position:absolute;display:flex;flex-direction:column;gap:14px;}
.ig.tr{right:62px;top:484px;align-items:flex-end;}
.ig.tl{left:62px;top:1060px;align-items:flex-start;}
.ig svg{width:58px;height:58px;overflow:visible;}
.ig svg .st{fill:none;stroke:currentColor;stroke-width:2;}
.ig svg .dt{fill:currentColor;}
.ig .hd{font-family:"HB Cond";font-weight:500;font-size:25px;letter-spacing:0.02em;line-height:1;}
.ig.tr svg{margin-right:22px;}
.ig.light{color:#fff;} .ig.dark{color:var(--ink);}
.tr{position:absolute;inset:0;z-index:80;pointer-events:none;overflow:hidden;}
.tr .iris{position:absolute;left:50%;top:50%;width:2800px;height:2800px;margin:-1400px 0 0 -1400px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#0B5FA3 0 62%,rgba(11,95,163,.9) 70%,rgba(11,95,163,0) 76%);clip-path:circle(78% at 50% 50%);}
.tr .grain{position:absolute;inset:0;opacity:.06;mix-blend-mode:multiply;background-image:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");}
`;

const igMarkup = (id, cls) => `<div class="ig ${cls}" id="${id}">
  <svg viewBox="0 0 24 24"><rect class="st" x="2.6" y="2.6" width="18.8" height="18.8" rx="5.4"/><circle class="st" cx="12" cy="12" r="4.4"/><circle class="dt" cx="17.3" cy="6.7" r="1.15"/></svg>
  <div class="hd">${HANDLE}</div>
</div>`;

const wmMarkup = (id, extra = "") =>
  `<div class="wm" id="${id}" ${extra}><span class="a">haneef</span><span class="b">builds</span><span class="d">.</span><span class="a">ai</span></div>`;

const LIB = `
function hbChars(el){
  const walk=(node)=>{[...node.childNodes].forEach(n=>{
    if(n.nodeType===3){const f=document.createDocumentFragment();
      for(const c of n.textContent){const s=document.createElement('span');s.className='ch';s.textContent=c;f.appendChild(s);}
      n.replaceWith(f);}
    else if(n.nodeType===1&&!n.classList.contains('cur')&&!n.classList.contains('nosplit'))walk(n);});};
  walk(el);return el.querySelectorAll('.ch');
}
function hbType(tl,el,t,dt){const cs=el.querySelectorAll('.ch');cs.forEach((c,i)=>tl.set(c,{display:'inline'},t+i*dt));return t+cs.length*dt;}
function hbBlink(tl,cur,t0,t1,p){p=p||0.5;for(let t=t0;t<t1-0.02;t+=p){tl.set(cur,{opacity:0},t+p/2);if(t+p<t1)tl.set(cur,{opacity:1},t+p);}}
function hbRng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
`;

// Lucide icons (ISC) inlined as symbols
const ICON_NAMES = [
  "code-xml", "terminal", "git-branch", "mouse-pointer-2", "braces", "sparkles", "bot", "bug",
  "component", "cpu", "zap", "layers", "wand-sparkles", "type", "palette", "package",
  "rocket", "database", "git-merge", "square-terminal",
];
const iconDir = path.join(root, "node_modules/lucide-static/icons");
const ICONS =
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>` +
  ICON_NAMES.map((n) => {
    const svg = fs.readFileSync(path.join(iconDir, `${n}.svg`), "utf8");
    const inner = svg.replace(/<!--[\s\S]*?-->/g, "").replace(/^[\s\S]*?<svg[\s\S]*?>/, "").replace(/<\/svg>[\s\S]*$/, "").trim();
    return `<symbol id="ic-${n}" viewBox="0 0 24 24">${inner}</symbol>`;
  }).join("") +
  `</defs></svg>`;

for (const f of fs.readdirSync(srcDir).filter((f) => f.endsWith(".html"))) {
  let s = fs.readFileSync(path.join(srcDir, f), "utf8");
  s = s.replace("/*FONTS*/", FONTS).replace("/*BASE*/", BASE).replace("/*LIB*/", LIB).replace("<!--ICONS-->", ICONS);
  s = s.replace(/<!--IG:([\w-]+):([\w ]+)-->/g, (_, id, cls) => igMarkup(id, cls));
  s = s.replace(/<!--WM:([\w-]+)-->/g, (_, id) => wmMarkup(id));
  fs.writeFileSync(path.join(outDir, f), s);
  console.log("built", f);
}
export { ICON_NAMES };
