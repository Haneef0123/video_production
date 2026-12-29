#!/usr/bin/env python3
"""Build five motion variants of the haneefbuilds reel from the master project.

Each variant gets a different transition language, role/name/wheel/montage motion,
and a different generated score (see make_scores.py).
"""
import os, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
CUTS = [0, 2, 5.4, 7.4, 8.4, 14.9, 21.3, 25.5667, 30]

VARIANTS = {
    "v1_slide": {
        "name": "Slide / Cut",
        "fx_css": """
#fx{position:absolute;inset:0;pointer-events:none;z-index:90;overflow:hidden;}
.fx-bar{position:absolute;top:0;width:360px;height:1920px;transform:translateY(-105%);}
.fx-b1{left:0;background:#F09458;} .fx-b2{left:360px;background:#E4E0DE;} .fx-b3{left:720px;background:#141519;}
""",
        "fx_html": '<div id="fx"><i class="fx-bar fx-b1"></i><i class="fx-bar fx-b2"></i><i class="fx-bar fx-b3"></i></div>',
        "fx_js": """
  const cuts = %s;
  cuts.forEach((t) => {
    tl.set(".fx-bar", { yPercent: -105 }, Math.max(0, t - 0.10));
    tl.to(".fx-bar", { yPercent: 0, duration: 0.12, ease: "power2.in", stagger: 0.02 }, Math.max(0, t - 0.10));
    tl.to(".fx-bar", { yPercent: 105, duration: 0.16, ease: "power2.out", stagger: 0.02 }, t + 0.04);
  });
""" % CUTS,
        "roles": """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        tl.fromTo("#ro-p" + i, { x: 1080 }, { x: 0, duration: 0.26, ease: "power3.out" }, t);
        if (i > 1) tl.to("#ro-p" + (i - 1), { x: -1080, duration: 0.26, ease: "power3.in" }, t);""",
        "name": ('{ x: 600, y: 820 }', '{ x: 0, y: 0, duration: 0.65, ease: "power3.out" }'),
        "wheel_draw": None,
        "wheel_cfg": {"R": 330, "STEP": 17, "spin": 0.9, "stepdur": 0.26, "stepgap": 0.40},
        "montage": """      SEQ.forEach((p, k) => {
        const t = k * F;
        tl.set("#mt-" + p, { opacity: 1 }, t);
        if (k > 0) tl.fromTo("#mt-" + p, { x: 1080 }, { x: 0, duration: 0.10, ease: "power3.out" }, t);
      });""",
    },
    "v2_bloom": {
        "name": "Bloom / Soft",
        "fx_css": """
#fx{position:absolute;inset:0;pointer-events:none;z-index:90;overflow:hidden;}
#fx-blob{position:absolute;left:50%;top:50%;width:2600px;height:2600px;margin:-1300px 0 0 -1300px;border-radius:50%;
  background:radial-gradient(circle at 50% 50%, #0B5FA3 0 58%, rgba(11,95,163,0.85) 66%, rgba(11,95,163,0) 74%);
  clip-path:circle(0% at 50% 50%);}
#fx-grain{position:absolute;inset:0;opacity:.05;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)'/%3E%3C/svg%3E");}
""",
        "fx_html": '<div id="fx"><div id="fx-blob"></div><div id="fx-grain"></div></div>',
        "fx_js": """
  const cuts = %s;
  cuts.forEach((t) => {
    tl.set("#fx-blob", { clipPath: "circle(0%% at 50%% 50%%)", opacity: 1 }, Math.max(0, t - 0.02));
    tl.to("#fx-blob", { clipPath: "circle(78%% at 50%% 50%%)", duration: 0.46, ease: "power2.inOut" }, Math.max(0, t - 0.02));
    tl.to("#fx-blob", { opacity: 0, duration: 0.28, ease: "power1.out" }, t + 0.30);
  });
""" % CUTS,
        "roles": """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        tl.fromTo("#ro-p" + i, { opacity: 0, scale: 1.06, filter: "blur(14px)" },
          { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.5, ease: "power2.out" }, t);
        if (i > 1) tl.to("#ro-p" + (i - 1), { opacity: 0, duration: 0.5 }, t);""",
        "name": ('{ y: 820, filter: "blur(18px)", opacity: 0.25 }', '{ y: 0, filter: "blur(0px)", opacity: 1, duration: 0.85, ease: "power2.out" }'),
        "wheel_draw": """      function draw() {
        items.forEach((el, i) => {
          let d = i - st.pos;
          d = ((d % N) + N + N / 2) % N - N / 2;
          const a = d * STEP;
          if (Math.abs(a) > 92) { el.style.opacity = 0; return; }
          const rad = (a * Math.PI) / 180;
          const y = R * Math.sin(rad), z = R * (Math.cos(rad) - 1);
          const near = Math.max(0, 1 - Math.abs(d));
          el.style.transform = `translate3d(${(-z * 0.18).toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${(-a).toFixed(2)}deg)`;
          el.style.opacity = ((0.34 + 0.66 * near) * Math.pow(Math.cos(rad), 0.9)).toFixed(3);
          el.style.filter = `blur(${(Math.abs(d) > 1.2 ? 1.6 : 0).toFixed(1)}px)`;
          const hot = st.hot * near;
          el.style.color = hot > 0.5 ? "#F09458" : "#F1EEEC";
        });
      }""",
        "wheel_cfg": {"R": 300, "STEP": 15, "spin": 1.7, "stepdur": 0.45, "stepgap": 0.55},
        "montage": """      SEQ.forEach((p, k) => {
        const t = k * F;
        tl.set("#mt-" + p, { opacity: k === 0 ? 1 : 0 }, t);
        if (k > 0) tl.to("#mt-" + p, { opacity: 1, duration: 0.14, ease: "power1.out" }, t);
      });""",
    },
    "v3_glitch": {
        "name": "Glitch / Terminal",
        "fx_css": """
#fx{position:absolute;inset:0;pointer-events:none;z-index:90;overflow:hidden;}
#fx-scan{position:absolute;inset:0;opacity:.16;mix-blend-mode:multiply;
  background:repeating-linear-gradient(0deg,rgba(0,0,0,.35) 0 1px,transparent 1px 4px);}
#fx-gl{position:absolute;inset:0;opacity:0;mix-blend-mode:screen;
  background:linear-gradient(90deg,rgba(255,0,70,.55),transparent 32%,transparent 68%,rgba(0,245,255,.55));}
.fx-slice{position:absolute;left:0;width:1080px;height:42px;background:#F09458;opacity:0;}
.fx-slice.s2{background:#E4E0DE;} .fx-slice.s3{background:#0B5FA3;}
""",
        "fx_html": '<div id="fx"><div id="fx-scan"></div><div id="fx-gl"></div><i class="fx-slice s1"></i><i class="fx-slice s2"></i><i class="fx-slice s3"></i></div>',
        "fx_js": """
  const cuts = %s;
  const seed = (n) => { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const rnd = seed(31);
  cuts.forEach((t, ci) => {
    tl.set("#fx-gl", { opacity: 0.85 }, Math.max(0, t - 0.01));
    tl.to("#fx-gl", { opacity: 0, duration: 0.14, ease: "steps(4)" }, t + 0.03);
    [".fx-slice.s1", ".fx-slice.s2", ".fx-slice.s3"].forEach((sel, si) => {
      const y = Math.floor(rnd() * 1700) + 60;
      tl.set(sel, { opacity: 0.9, y: y, scaleY: 0.6 + rnd() }, Math.max(0, t - 0.02 + si * 0.015));
      tl.to(sel, { opacity: 0, y: y + (rnd() - 0.5) * 240, duration: 0.13, ease: "steps(3)" }, t + 0.04 + si * 0.02);
    });
  });
""" % CUTS,
        "roles": """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        tl.fromTo("#ro-p" + i, { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.24, ease: "steps(5)" }, t);
        if (i > 1) tl.set("#ro-p" + (i - 1), { opacity: 0 }, t);""",
        "name": ('{ y: 820, clipPath: "inset(100% 0 0 0)" }', '{ y: 0, clipPath: "inset(0% 0 0 0)", duration: 0.45, ease: "steps(6)" }'),
        "wheel_draw": """      function draw() {
        items.forEach((el, i) => {
          let d = i - st.pos;
          d = ((d % N) + N + N / 2) % N - N / 2;
          const a = d * STEP;
          if (Math.abs(a) > 92) { el.style.opacity = 0; return; }
          const rad = (a * Math.PI) / 180;
          const y = R * Math.sin(rad), z = R * (Math.cos(rad) - 1);
          const near = Math.max(0, 1 - Math.abs(d));
          const jit = Math.sin(i * 12.9898 + st.pos * 7.233) * 7;
          el.style.transform = `translate3d(${(jit - z * 0.18).toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${(-a).toFixed(2)}deg)`;
          el.style.opacity = ((0.34 + 0.66 * near) * Math.pow(Math.cos(rad), 0.9)).toFixed(3);
          const hot = st.hot * near;
          el.style.color = hot > 0.5 ? "#F09458" : "#F1EEEC";
        });
      }""",
        "wheel_cfg": {"R": 330, "STEP": 17, "spin": 0.7, "stepdur": 0.2, "stepgap": 0.28},
        "montage": """      SEQ.forEach((p, k) => {
        const t = k * F;
        tl.set("#mt-" + p, { opacity: 1, clipPath: "inset(0 0 100% 0)" }, t);
        tl.to("#mt-" + p, { clipPath: "inset(0 0 0% 0)", duration: 0.10, ease: "steps(3)" }, t);
      });""",
    },
    "v4_depth": {
        "name": "Depth / 3D",
        "fx_css": """
#fx{position:absolute;inset:0;pointer-events:none;z-index:90;overflow:hidden;perspective:1400px;}
#fx-flip{position:absolute;inset:0;background:#0B5FA3;transform-origin:left center;transform:perspective(1400px) rotateY(-90deg);opacity:1;}
#fx-vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.28) 100%);}
""",
        "fx_html": '<div id="fx"><div id="fx-flip"></div><div id="fx-vig"></div></div>',
        "fx_js": """
  const cuts = %s;
  const cols = ["#0B5FA3", "#141519", "#F09458", "#E4E0DE", "#0B2A5C"];
  cuts.forEach((t, i) => {
    const origin = i %% 2 ? "right center" : "left center";
    const rot = i %% 2 ? 90 : -90;
    tl.set("#fx-flip", { backgroundColor: cols[i %% cols.length], transformOrigin: origin, rotationY: rot, opacity: 1 }, Math.max(0, t - 0.02));
    tl.to("#fx-flip", { rotationY: 0, duration: 0.34, ease: "power3.out" }, Math.max(0, t - 0.02));
    tl.to("#fx-flip", { opacity: 0, duration: 0.14, ease: "power1.out" }, t + 0.30);
  });
""" % CUTS,
        "roles": """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        tl.fromTo("#ro-p" + i, { rotationY: -80, transformPerspective: 1200, x: 260, opacity: 0.4 },
          { rotationY: 0, x: 0, opacity: 1, duration: 0.5, ease: "power3.out" }, t);
        if (i > 1) tl.to("#ro-p" + (i - 1), { rotationY: 60, opacity: 0, duration: 0.4 }, t);""",
        "name": ('{ y: 820, rotationY: -55, transformPerspective: 1200 }', '{ y: 0, rotationY: 0, duration: 0.7, ease: "power3.out" }'),
        "wheel_draw": None,
        "wheel_cfg": {"R": 380, "STEP": 19, "spin": 1.5, "stepdur": 0.34, "stepgap": 0.46},
        "montage": """      SEQ.forEach((p, k) => {
        const t = k * F;
        tl.set("#mt-" + p, { opacity: 1 }, t);
        if (k > 0) tl.fromTo("#mt-" + p, { rotationY: -35, x: 700, transformPerspective: 1600 },
          { rotationY: 0, x: 0, duration: 0.12, ease: "power3.out" }, t);
      });""",
    },
    "v5_grid": {
        "name": "Blueprint / Grid",
        "fx_css": """
#fx{position:absolute;inset:0;pointer-events:none;z-index:90;overflow:hidden;}
#fx-grid{position:absolute;inset:0;opacity:0;clip-path:inset(0 0 100% 0);
  background-image:linear-gradient(rgba(20,21,25,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(20,21,25,.28) 1px,transparent 1px);
  background-size:60px 60px;background-color:#E4E0DE;}
#fx-sweep{position:absolute;left:0;width:1080px;height:3px;background:#F09458;opacity:0;}
""",
        "fx_html": '<div id="fx"><div id="fx-grid"></div><div id="fx-sweep"></div></div>',
        "fx_js": """
  const cuts = %s;
  cuts.forEach((t) => {
    tl.set("#fx-grid", { opacity: 1, clipPath: "inset(0 0 100%% 0)" }, Math.max(0, t - 0.06));
    tl.to("#fx-grid", { clipPath: "inset(0 0 0%% 0)", duration: 0.30, ease: "power2.inOut" }, Math.max(0, t - 0.06));
    tl.set("#fx-sweep", { opacity: 1, y: 0 }, Math.max(0, t - 0.06));
    tl.to("#fx-sweep", { y: 1920, duration: 0.30, ease: "power2.inOut" }, Math.max(0, t - 0.06));
    tl.to("#fx-grid", { opacity: 0, duration: 0.22, ease: "power1.out" }, t + 0.28);
    tl.to("#fx-sweep", { opacity: 0, duration: 0.08 }, t + 0.26);
  });
""" % CUTS,
        "roles": """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        tl.fromTo("#ro-p" + i, { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.42, ease: "power3.inOut" }, t);
        if (i > 1) tl.set("#ro-p" + (i - 1), { opacity: 0 }, t);""",
        "name": ('{ y: 820, clipPath: "inset(0 0 100% 0)" }', '{ y: 0, clipPath: "inset(0% 0 0% 0)", duration: 0.6, ease: "power3.inOut" }'),
        "wheel_draw": """      function draw() {
        items.forEach((el, i) => {
          let d = i - st.pos;
          d = ((d % N) + N + N / 2) % N - N / 2;
          if (Math.abs(d) > 5.5) { el.style.opacity = 0; return; }
          const y = d * 97;
          const near = Math.max(0, 1 - Math.abs(d));
          el.style.transform = `translateY(${y.toFixed(2)}px)`;
          el.style.opacity = (0.30 + 0.70 * near).toFixed(3);
          const hot = st.hot * near;
          el.style.color = hot > 0.5 ? "#F09458" : "#F1EEEC";
        });
      }""",
        "wheel_cfg": {"R": 330, "STEP": 17, "spin": 1.1, "stepdur": 0.3, "stepgap": 0.44},
        "montage": """      SEQ.forEach((p, k) => {
        const t = k * F;
        tl.set("#mt-" + p, { opacity: 1, clipPath: "inset(100% 0 0 0)" }, t);
        tl.to("#mt-" + p, { clipPath: "inset(0% 0 0 0)", duration: 0.12, ease: "power2.out" }, t);
      });""",
    },
}


def patch_index(html, v):
    # style before </head>
    html = html.replace("</head>", "<style>\n%s\n</style>\n  </head>" % v["fx_css"], 1)
    # overlay before the #root close (last host is #end)
    marker = """      <div id="end" data-composition-id="end" data-composition-src="compositions/s9-end.html" data-start="30" data-duration="4" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
    </div>"""
    assert marker in html, "index host marker missing"
    html = html.replace(marker, """      <div id="end" data-composition-id="end" data-composition-src="compositions/s9-end.html" data-start="30" data-duration="4" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      %s
    </div>""" % v["fx_html"], 1)
    # fx timeline after the main timeline creation
    marker2 = """      window.__timelines["main"] = gsap.timeline({ paused: true });"""
    assert marker2 in html
    html = html.replace(marker2, marker2 + """
      (function () {
        const tl = window.__timelines["main"];%s
      })();""" % v["fx_js"], 1)
    return html


def patch_roles(html, v):
    old = """        tl.set("#ro-p" + i, { opacity: 1 }, t);
        if (i > 1) tl.set("#ro-p" + (i - 1), { opacity: 0 }, t);"""
    assert old in html, "roles loop missing"
    return html.replace(old, v["roles"], 1)


def patch_name(html, v):
    frm, to = v["name"]
    old = 'tl.fromTo("#nm-sil", { y: 820 }, { y: 0, duration: 0.6, ease: "power3.out" }, 1.85);'
    assert old in html, "silhouette tween missing"
    return html.replace(old, 'tl.fromTo("#nm-sil", %s, %s, 1.85);' % (frm, to), 1)


def patch_wheel(html, v):
    cfg = v["wheel_cfg"]
    html = html.replace("const N = 11, R = 330, STEP = 17;",
                        "const N = 11, R = %d, STEP = %d;" % (cfg["R"], cfg["STEP"]), 1)
    if v["wheel_draw"]:
        start = html.index("      function draw() {")
        end = html.index("      draw();", start)
        html = html[:start] + v["wheel_draw"] + "\n" + html[end:]
    # step timing
    html = html.replace('tl.to(st, { pos: p, duration: 0.32, ease: "power3.inOut", onUpdate: draw }, t); t += 0.48;',
                        'tl.to(st, { pos: p, duration: %.2f, ease: "power3.inOut", onUpdate: draw }, t); t += %.2f;'
                        % (cfg["stepdur"], cfg["stepgap"]), 1)
    html = html.replace('tl.to(st, { pos: 13, duration: 1.15, ease: "power2.inOut", onUpdate: draw }, 3.9);',
                        'tl.to(st, { pos: 13, duration: %.2f, ease: "power2.inOut", onUpdate: draw }, 3.9);' % cfg["spin"], 1)
    return html


def patch_montage(html, v):
    old_start = html.index("      SEQ.forEach((p, k) => {")
    old_end = html.index("      window.__timelines[\"montage\"] = tl;")
    return html[:old_start] + v["montage"] + "\n" + html[old_end:]


def main():
    for key, v in VARIANTS.items():
        d = ROOT / key
        assert d.exists(), d
        # index
        p = d / "index.html"
        p.write_text(patch_index(p.read_text(), v))
        # roles
        p = d / "src/scenes/s3-roles.html"
        p.write_text(patch_roles(p.read_text(), v))
        # name silhouette
        p = d / "src/scenes/s2-name.html"
        p.write_text(patch_name(p.read_text(), v))
        # wheel
        p = d / "src/scenes/s6-wheel.html"
        p.write_text(patch_wheel(p.read_text(), v))
        # montage
        p = d / "src/scenes/s7-montage.html"
        p.write_text(patch_montage(p.read_text(), v))
        # variant metadata
        (d / "variant.json").write_text('{\n  "id": "%s",\n  "name": "%s",\n  "anim": "%s",\n  "audio": "score-%s.wav"\n}\n'
                                        % (key, v["name"], v["name"], key))
        print("patched", key)


if __name__ == "__main__":
    main()
