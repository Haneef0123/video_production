#!/usr/bin/env python3
"""Emit a native HyperFrames composition (declarative GSAP) in the HANEEFBUILDS house look,
using the real word timings from reels/script/words.json, so the output can be compared
frame-for-frame with the same scenes built in our own renderFrame(t) engine."""
import json, os, html

ROOT = "/Users/haneefshaikh/Documents/Video_production"
W = [x for x in json.load(open(f"{ROOT}/reels/script/words.json"))]

BLOCKS = [
    (0.30, 2.60, ["Stop", "creating", "Instagram", "content", "from", "scratch."], ["Instagram", "content"], "scratch.", 84),
    (3.11, 5.95, ["Here's", "how", "to", "use", "AI", "to", "study", "videos", "with", "millions", "of", "views"],
     ["AI", "millions of views"], None, 74),
    (5.95, 8.80, ["and", "turn", "their", "winning", "structures", "into", "your", "own", "original", "content."],
     ["winning structures", "original content"], None, 74),
    (9.27, 12.60, ["First,", "find", "a", "viral", "Reel", "in", "your", "niche,", "copy", "its", "link,"],
     ["viral Reel", "copy its link,"], None, 78),
]

def start_of(word, after=0.0):
    for x in W:
        if x["start"] >= after - 0.02 and x["w"].lower().strip(".,!\"'") == word.lower().strip(".,!\"'"):
            return x["start"], x["end"]
    raise SystemExit("word not found: " + word)

# collapse multi-word keys into single spans
def group(words, keys):
    keyset = set(keys)
    out, i = [], 0
    while i < len(words):
        hit = None
        for k in keys:
            kw = k.split()
            if words[i:i + len(kw)] == kw:
                hit = (k, len(kw)); break
        if hit:
            out.append(("key", hit[0])); i += hit[1]
        else:
            out.append(("w", words[i])); i += 1
    return out

def esc(s): return html.escape(s, quote=True)

caption_css = """
  .cap { position:absolute; left:90px; top:222px; width:900px; height:250px; display:flex; flex-wrap:wrap;
         justify-content:center; align-content:flex-end; text-align:center;
         font-family:"Plus Jakarta Sans",sans-serif; font-weight:600; letter-spacing:-0.025em;
         color:#8A8780; }
  .cap .u { display:inline-block; white-space:pre; margin-right:0.16em; will-change:opacity,transform; }
  .cap .k { font-weight:800; color:#1A1A1E; }
  .pillwrap { position:relative; display:inline-block; margin-right:0.16em; white-space:pre; }
  .pillbg { position:absolute; inset:-0.06em -0.14em -0.08em -0.14em; background:#F4A884; border-radius:18px;
            transform-origin:0 50%; box-shadow:0 10px 24px -10px rgba(151,83,60,0.45); }
  .pillwrap .u { position:relative; margin-right:0; color:#1A1A1E; font-weight:800; }
"""

def caption_block(start, end, words, keys, pill, fs):
    lh = round(fs * 1.15)
    parts, delays = [], []
    for kind, txt in group(words, keys):
        # time = first word's start
        t = start_of(txt.split()[0], start)[0]
        if pill and txt == pill:
            parts.append(f'<span class="pillwrap"><span class="pillbg" data-w="{txt}"></span><span class="u">{esc(txt)}</span></span>')
        else:
            cls = "u k" if kind == "key" else "u"
            parts.append(f'<span class="{cls}" data-w="{esc(txt)}">{esc(txt)}</span>')
        delays.append((txt, t))
    return f'''
    <div class="cap clip" id="cap-{start}" data-start="{start}" data-duration="{end-start:.2f}" style="font-size:{fs}px;line-height:{lh}px">
      {''.join(parts)}
    </div>''', delays

caps, all_delays = [], []
for (s, e, words, keys, pill, fs) in BLOCKS:
    c, d = caption_block(s, e, words, keys, pill, fs)
    caps.append(c); all_delays += d

# GSAP: per-word rise+blur in, pill wipe per phrase
word_tweens = "\n".join(
    f'    tl.fromTo(\'[data-w="{txt}"]\', {{ opacity:0, y:10, filter:"blur(10px)" }}, '
    f'{{ opacity:1, y:0, filter:"blur(0px)", duration:0.14, ease:"power3.out" }}, {t:.3f});'
    for txt, t in all_delays if txt != "scratch."
)


s1 = '''
    <!-- S1: a script draft with every hook idea crossed out -> "from scratch" -->
    <section id="s1" class="clip scene" data-layout-allow-overflow data-start="0" data-duration="3.05" data-track-kind="graphics">
      <div class="card" id="draft" style="left:110px;top:660px;width:860px;height:600px">
        <div class="bar">
          <i style="background:#EFA59B"></i><i style="background:#F1D29E"></i><i style="background:#C9C6C0"></i>
          <span class="ttl"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#C8693F" stroke-width="2.2" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>my_next_reel.txt</span>
          <span class="chip">example data</span>
        </div>
        <div class="line" id="l1">Hook: "Day 1 of posting…"<b class="strike" id="st1"></b></div>
        <div class="line" id="l2">Hook: "5 tips to grow…"<b class="strike" id="st2"></b></div>
        <div class="line" id="l3">Hook: "Watch till the end…"<b class="strike" id="st3"></b></div>
        <div class="line" id="l4" style="color:#A3A09A">Hook: <b class="caret" id="caret"></b></div>
      </div>
      <div class="slam" id="scratchpill" style="left:0;width:1080px;top:1330px;display:flex;justify-content:center">
        <div class="peachpill">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#1A1A1E" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>from scratch
        </div>
      </div>
    </section>'''

s2 = '''
    <!-- S2: three viral reels -> AI studies them -> winning structure -> your reel -->
    <section id="s2" class="clip scene" data-layout-allow-overflow data-start="3.05" data-duration="9.55" data-track-kind="graphics">
      <div class="reel" id="r1" style="left:120px;top:600px"><div class="thumb g0">MK</div><span class="views">2.4M</span></div>
      <div class="reel" id="r2" style="left:425px;top:600px"><div class="thumb g2">JS</div><span class="views">1.8M</span></div>
      <div class="reel" id="r3" style="left:730px;top:600px"><div class="thumb g4">LA</div><span class="views">3.1M</span></div>
      <svg id="wires" width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
        <path class="wire" d="M235 970 C 235 1010, 540 970, 540 1022" pathLength="1" fill="none" stroke="#E0875F" stroke-width="5" stroke-linecap="round"/>
        <path class="wire" d="M540 970 C 540 1010, 540 990, 540 1022" pathLength="1" fill="none" stroke="#E0875F" stroke-width="5" stroke-linecap="round"/>
        <path class="wire" d="M845 970 C 845 1010, 540 970, 540 1022" pathLength="1" fill="none" stroke="#E0875F" stroke-width="5" stroke-linecap="round"/>
      </svg>
      <div id="aipill" class="pillrow" style="left:0;width:1080px;top:1022px;display:flex;justify-content:center;opacity:0">
        <div class="aipill"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="#C8693F" stroke-width="2.2" stroke-linecap="round"><path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>AI studies them</div>
      </div>
      <div class="card" id="struct" style="left:220px;top:1150px;width:640px;height:104px">
        <span class="mini">winning structure</span>
        <div class="bars"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>
      </div>
      <div class="card" id="yours" style="left:270px;top:1302px;width:540px;height:224px">
        <div class="mini-thumb g1">you</div>
        <div><div class="yt">your reel</div><div class="peachpill sm" id="orig">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#1A1A1E" stroke-width="3" stroke-linecap="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>original</div></div>
      </div>
    </section>'''

css = """
    @font-face { font-family:"Plus Jakarta Sans"; src: local("Plus Jakarta Sans"), local("PlusJakartaSans[wght]"); font-weight:200 800; }
    @font-face { font-family:"Geist Mono"; src: local("Geist Mono"), local("GeistMono[wght]"); font-weight:100 900; }
    :root { --ground:#E9E7E3; --ink:#1A1A1E; --sub:#6E6B64; --peach:#F4A884; --line:#E2DFDA; }
    * { margin:0; padding:0; box-sizing:border-box; }
    html, body { width:1080px; height:1920px; overflow:hidden; background:#E9E7E3; }
    body { font-family:"Plus Jakarta Sans",sans-serif; -webkit-font-smoothing:antialiased; }
    #root { position:relative; width:1080px; height:1920px; overflow:hidden;
            background:linear-gradient(160deg,#E9E7E3 0%,#D9D6D0 100%); }
    .grid { position:absolute; inset:0;
            background-image:linear-gradient(rgba(20,20,22,0.06) 1px,transparent 1px),
                             linear-gradient(90deg,rgba(20,20,22,0.06) 1px,transparent 1px);
            background-size:64px 64px; background-position:28px 0; }
    .glow { position:absolute; left:-160px; top:-200px; width:1400px; height:1600px;
            background:radial-gradient(closest-side,rgba(255,255,255,0.55),rgba(255,255,255,0)); }
    .chrome { position:absolute; left:0; top:0; width:1080px; height:1920px; }
    .brand { position:absolute; left:80px; top:74px; font:700 26px "Geist Mono",monospace; letter-spacing:0.16em; color:#1A1A1E; }
    .tag { position:absolute; left:80px; top:492px; display:flex; align-items:center; gap:14px;
           font:500 24px "Geist Mono",monospace; letter-spacing:0.12em; color:#6E6B64; }
    .tag i { width:12px; height:12px; background:#F4A884; display:block; }
    .status { position:absolute; right:80px; top:492px; display:flex; align-items:center; gap:10px;
              padding:8px 18px 9px 16px; border-radius:999px; background:#fff; border:2px solid #E2DFDA;
              font:400 23px "Geist Mono",monospace; box-shadow:0 4px 12px -6px rgba(70,58,46,0.25); }
    .status i { width:11px; height:11px; border-radius:6px; display:block; }
    .foot { position:absolute; left:0; width:1080px; top:1640px; display:flex; justify-content:center;
            font:400 23px "Geist Mono",monospace; color:#6E6B64; opacity:0.85; }
    .foot span { display:flex; align-items:center; gap:10px; }
    .foot b { width:9px; height:9px; border-radius:5px; background:currentColor; display:block; }
    .scene { position:absolute; inset:0; }
    .card { position:absolute; background:#fff; border:2px solid #E2DFDA; border-radius:26px;
            box-shadow:0 34px 70px -24px rgba(70,58,46,0.30),0 10px 24px -8px rgba(70,58,46,0.12); }
    .card .bar { position:absolute; left:0; top:0; width:100%; height:64px; border-bottom:2px solid #EFECE7;
                 display:flex; align-items:center; }
    .card .bar i { width:15px; height:15px; border-radius:8px; margin-left:26px; display:block; }
    .card .bar i:first-child { margin-left:28px; }
    .card .ttl { position:absolute; left:0; right:0; display:flex; align-items:center; justify-content:center; gap:10px;
                 font:700 28px "Plus Jakarta Sans",sans-serif; color:#1A1A1E; }
    .chip { position:absolute; right:26px; top:14px; font:400 24px "Geist Mono",monospace; color:#6E6B65;
            padding:9px 18px 10px; border-radius:999px; background:#F4F2EE; border:2px solid #E2DFDA; }
    .line { position:absolute; left:52px; font:600 40px "Plus Jakarta Sans",sans-serif; color:#1A1A1E; white-space:pre; }
    #l1 { top:116px } #l2 { top:220px } #l3 { top:324px } #l4 { top:428px }
    .line { position:relative; }
    .strike { position:absolute; left:-6px; top:26px; height:4px; border-radius:2px; background:#8A8780;
              transform-origin:0 50%; transform:scaleX(0); }
    #st1 { width:512px } #st2 { width:432px } #st3 { width:520px }
    .caret { display:inline-block; width:4px; height:38px; background:#1A1A1E; margin-left:6px; }
    .slam, .pillrow { position:absolute; }
    .peachpill { display:inline-flex; align-items:center; gap:12px; padding:0 34px 0 26px; height:96px;
                 border-radius:999px; background:linear-gradient(90deg,#F4A884 0%,#E48F69 55%,#97533C 100%);
                 font:800 44px "Plus Jakarta Sans",sans-serif; color:#1A1A1E; white-space:nowrap;
                 box-shadow:0 20px 34px -18px rgba(151,83,60,0.6); }
    .peachpill.sm { height:64px; padding:0 24px 0 18px; font-size:32px; gap:8px; }
    .reel { position:absolute; width:230px; height:360px; border-radius:22px; overflow:hidden;
            background:#fff; border:2px solid #E2DFDA; box-shadow:0 24px 40px -22px rgba(70,58,46,0.45); }
    .thumb { position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
             font:700 24px "Geist Mono",monospace; color:rgba(255,255,255,0.85); }
    .g0 { background:linear-gradient(160deg,#F4A884,#C8693F) } .g2 { background:linear-gradient(160deg,#F7BC9F,#E0875F) }
    .g4 { background:linear-gradient(160deg,#E9A183,#97533C) } .g1 { background:linear-gradient(160deg,#F4A884,#97533C) }
    .views { position:absolute; left:16px; bottom:14px; font:800 34px "Plus Jakarta Sans",sans-serif; color:#fff; }
    .aipill { display:inline-flex; align-items:center; gap:12px; height:80px; padding:0 30px 0 22px;
              border-radius:999px; background:#fff; border:3px solid #E8956E;
              font:800 36px "Plus Jakarta Sans",sans-serif; color:#1A1A1E; white-space:nowrap;
              box-shadow:0 14px 28px -14px rgba(151,83,60,0.55); }
    .mini { position:absolute; left:26px; top:16px; font:400 24px "Geist Mono",monospace; color:#6E6B64; }
    .bars { position:absolute; left:40px; top:52px; width:560px; height:40px; display:flex; gap:6px; }
    .bars i { height:40px; border-radius:10px; transform-origin:0 50%; transform:scaleX(0); }
    .b1 { width:120px; background:#F4A884 } .b2 { width:96px; background:#F7BC9F }
    .b3 { width:208px; background:#E48F69 } .b4 { width:120px; background:#97533C }
    .mini-thumb { position:absolute; left:16px; top:14px; width:110px; height:196px; border-radius:18px;
                  display:flex; align-items:center; justify-content:center; font:700 22px "Geist Mono",monospace; color:#fff; }
    .yt { position:absolute; left:150px; top:40px; font:800 44px "Plus Jakarta Sans",sans-serif; color:#1A1A1E; }
    #orig { position:absolute; left:150px; top:112px; }
"""

def tl_word(txt): return txt

word_tweens = "\n".join(
    f"    tl.fromTo(`[data-w=\"{txt}\"]`, {{opacity:0, y:10, filter:'blur(10px)'}}, "
    f"{{opacity:1, y:0, filter:'blur(0px)', duration:0.14, ease:'power3.out'}}, {t:.3f});"
    for txt, t in all_delays if "\"" not in txt
)

# scene beats (from real word times)
b_create = start_of("creating", 0.4)[0]
b_insta  = start_of("Instagram", 0.5)[0]
b_content= start_of("content", 1.3)[0]
b_scratch= start_of("scratch.", 2.0)[0]
b_videos = start_of("videos", 4.4)[0]
b_mill   = start_of("millions", 5.0)[0]
b_win    = start_of("winning", 6.4)[0]
b_struct = start_of("structures", 6.6)[0]
b_orig   = start_of("original", 7.7)[0]
b_first  = start_of("First,", 9.2)[0]

beats = f"""
    tl.fromTo('#draft',   {{opacity:0, y:26, scale:0.98}}, {{opacity:1, y:0, scale:1, duration:0.28, ease:'power3.out'}}, 0.10);
    tl.fromTo('#st1',     {{scaleX:0}}, {{scaleX:1, duration:0.22, ease:'power2.inOut'}}, {b_create:.3f});
    tl.fromTo('#st2',     {{scaleX:0}}, {{scaleX:1, duration:0.22, ease:'power2.inOut'}}, {b_insta:.3f});
    tl.fromTo('#st3',     {{scaleX:0}}, {{scaleX:1, duration:0.22, ease:'power2.inOut'}}, {b_content:.3f});
    tl.fromTo('#scratchpill', {{opacity:0, scale:1.5, rotate:-4}}, {{opacity:1, scale:1, rotate:-4, duration:0.18, ease:'back.out(1.6)'}}, {b_scratch:.3f});

    tl.fromTo('#r1', {{opacity:0, scale:0.92, y:18}}, {{opacity:1, scale:1, y:0, duration:0.2, ease:'power3.out'}}, {b_videos:.3f});
    tl.fromTo('#r2', {{opacity:0, scale:0.92, y:18}}, {{opacity:1, scale:1, y:0, duration:0.2, ease:'power3.out'}}, {b_videos+0.1:.3f});
    tl.fromTo('#r3', {{opacity:0, scale:0.92, y:18}}, {{opacity:1, scale:1, y:0, duration:0.2, ease:'power3.out'}}, {b_videos+0.2:.3f});
    tl.fromTo('.wire', {{opacity:0, strokeDasharray:'0 2'}}, {{opacity:1, strokeDasharray:'1 2', duration:0.3, ease:'power2.out'}}, {b_videos+0.1:.3f});
    tl.fromTo('#aipill', {{opacity:0, scale:0.9}}, {{opacity:1, scale:1, duration:0.2, ease:'power3.out'}}, {b_videos+0.25:.3f});
    tl.fromTo('#struct', {{opacity:0, scale:0.94}}, {{opacity:1, scale:1, duration:0.2, ease:'power3.out'}}, {b_win:.3f});
    tl.fromTo('.b1', {{scaleX:0}}, {{scaleX:1, duration:0.2, ease:'power2.out'}}, {b_struct:.3f});
    tl.fromTo('.b2', {{scaleX:0}}, {{scaleX:1, duration:0.2, ease:'power2.out'}}, {b_struct+0.08:.3f});
    tl.fromTo('.b3', {{scaleX:0}}, {{scaleX:1, duration:0.2, ease:'power2.out'}}, {b_struct+0.16:.3f});
    tl.fromTo('.b4', {{scaleX:0}}, {{scaleX:1, duration:0.2, ease:'power2.out'}}, {b_struct+0.24:.3f});
    tl.fromTo('#yours', {{opacity:0, scale:0.94}}, {{opacity:1, scale:1, duration:0.24, ease:'power3.out'}}, {b_orig:.3f});
    tl.fromTo('#orig',  {{opacity:0, scale:0.8}}, {{opacity:1, scale:1, duration:0.2, ease:'power3.out'}}, {b_orig+0.12:.3f});
"""

tags = f"""
    tl.fromTo('#tag1', {{opacity:0}}, {{opacity:1, duration:0.2}}, 0);
    tl.set('#tag1', {{opacity:0}}, 3.05);
    tl.set('#tag2', {{opacity:1}}, 3.05);
"""

pill_tw2 = "\n".join([
    f"    tl.fromTo(`[data-w=\"{t}\"]`, {{scaleX:0}}, {{scaleX:1, duration:0.18, ease:'power3.out'}}, {s:.3f});"
    for t, s in [("scratch.", b_scratch)]
])

out = f"""<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <title>HOOK (native HyperFrames test)</title>
    <script src="assets/gsap.min.js"></script>
    <style>{css}{caption_css}</style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="12.6"
         data-width="1080" data-height="1920">
      <div class="grid"></div>
      <div class="glow"></div>
      {''.join(caps)}
      {s1}
      {s2}

      <div class="chrome clip" id="chrome" data-start="0" data-duration="12.6" data-track-kind="graphics">
        <div class="brand">HANEEFBUILDS.AI</div>
        <div class="tag" id="tag1"><i></i>FROM SCRATCH</div>
        <div class="tag" id="tag2" style="opacity:0"><i></i>THE METHOD</div>
        <div class="status"><i style="background:#3FB950"></i>recreated demo</div>
        <div class="foot"><span><b></b>recreated demo</span></div>
      </div>

      <audio id="vo" data-start="0" data-duration="12.6" src="assets/hook.wav"></audio>
    </div>

    <script>
      const tl = gsap.timeline({{ paused: true }});
      // Every element that appears later must hold its "before" state from t=0:
      // GSAP fromTo does not back-fill, so an unset element is visible before its beat.
      tl.set(['#draft','#scratchpill'], {{opacity:0}}, 0);
      tl.set(['#r1','#r2','#r3','#struct','#yours','#orig'], {{opacity:0}}, 0);
      tl.set(['.b1','.b2','.b3','.b4'], {{scaleX:0}}, 0);
      tl.set('.wire', {{opacity:0}}, 0);
      tl.set('#tag2', {{opacity:0}}, 0);
{word_tweens}
{pill_tw2}
{beats}
{tags}
      tl.set({{}}, {{}}, 12.6);
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
      tl.seek(0, false);
    </script>
  </body>
</html>
"""
path = f"{ROOT}/work/hf_test/hf-portrait/index.html"
open(path, "w").write(out)
print("wrote", path, len(out), "bytes;", len(all_delays), "word/beat tweens")
