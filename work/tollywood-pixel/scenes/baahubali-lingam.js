/* BAAHUBALI · THE LINGAM — 180x320 (9:16), 12 fps, 12s.
 *
 * The first-look pose: Shivudu carrying the Shivalingam on his shoulders
 * beneath the Athirapally fall. Backlit silhouette, wet stone, one warm accent.
 *
 * slots 0-7  cool wet stone (0 near-black .. 7 foam white)
 *       8-11 warm accent (temple fire, embers, sash, divine rim)
 */
PX.scene({
  name: 'Baahubali The Lingam',
  w: 180, h: 320, fps: 12, duration: 13,
  palette: [
    '#04060a', '#0a1018', '#121c28', '#1d2b3b', '#2d4457', '#48647a', '#7d9aac', '#e9f3f8',
    '#3a1507', '#8f3f13', '#df8a2c', '#ffd98a',
  ],

  setup() {
    const r = PX.rng(1207);
    const T = 255;
    const GROUND = 240, HX = 90, HEADY = 99, SHY = 116;

    // ---------------------------------------------------------------- helpers
    const clamp = PX.clamp;
    const opq = (d, w, h, x, y) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] !== T;

    // 1px light lip where the form turns away from the waterfall
    function rim(src, cols) {
      const { w, h, d } = src, out = new PX.Buf(w, h);
      out.d.set(d);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (d[y * w + x] !== T) continue;
        const hit = opq(d, w, h, x + 1, y) || opq(d, w, h, x, y + 1) || opq(d, w, h, x + 1, y + 1);
        if (!hit) continue;
        const k = ((x * 5 + y * 11) % 9) / 9;
        out.px(x, y, cols[Math.min(cols.length - 1, Math.floor(k * cols.length))]);
      }
      return out;
    }

    // full 1px halo: everything is backlit by the fall
    function halo(src, cols, topBias = 1) {
      const { w, h, d } = src, out = new PX.Buf(w, h);
      out.d.set(d);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (d[y * w + x] !== T) continue;
        let hit = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          if (!i && !j) continue;
          if (opq(d, w, h, x + i, y + j)) hit++;
        }
        if (!hit) continue;
        const k = ((x * 5 + y * 11) % 9) / 9;
        let c = cols[Math.min(cols.length - 1, Math.floor(k * cols.length))];
        if (hit >= 3 && topBias > 1) c = Math.min(7, c + 1);
        out.px(x, y, c);
      }
      return out;
    }

    // dithered warm bloom cast outward from a silhouette
    function bloomFrom(src, b, c, amt, box) {
      const { w, d } = src;
      const [x0, y0, x1, y1] = box;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        if (d[y * w + x] !== T) continue;
        let dist = 0;
        for (const k of [1, 2, 4, 6, 9]) {
          let hit = false;
          for (let a = 0; a < 8; a++) {
            const X = x + Math.round(Math.cos(a * 0.785) * k), Y = y + Math.round(Math.sin(a * 0.785) * k);
            if (X >= 0 && Y >= 0 && X < 180 && Y < 320 && d[Y * w + X] !== T) { hit = true; break; }
          }
          if (hit) { dist = k; break; }
        }
        if (!dist) continue;
        const a2 = amt * (1 - dist / 10);
        if (a2 > 0.03) b.dither(x, y, 1, 1, c, a2);
      }
    }

    // lit capsule: limbs, the shaft
    function bar(b, x0, y0, x1, y1, r0, r1, ramp, light = -0.25, capEnd = true) {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L, px = -uy, py = ux;
      for (let q = 0; q <= L; q += 0.6) {
        const rad = r0 + (r1 - r0) * (q / L);
        for (let s = -rad; s <= rad; s += 0.6) {
          const u = s / rad;
          const v = Math.sqrt(Math.max(0, 1 - u * u)) * 0.60 - (u - light) * 0.20 + 0.09;
          const X = x0 + ux * q + px * s, Y = y0 + uy * q + py * s;
          b.px(X, Y, PX.Buf.shadeAt(ramp, v, Math.round(X), Math.round(Y)));
        }
      }
      b.ball(x0, y0, Math.round(r0), Math.round(r0), ramp, { gain: 0.7 });
      if (capEnd) b.ball(x1, y1, Math.round(r1), Math.round(r1), ramp, { gain: 0.7 });
    }

    // ---------------------------------------------------- waterfall backdrop
    // luminous curtain, brightest in a soft column behind the lingam
    const bg = new PX.Buf(180, 320);
    for (let y = 0; y < 320; y++) {
      for (let x = 0; x < 180; x++) {
        const dx = (x - 92) / 78;
        const bloom = Math.exp(-dx * dx * 1.9);
        const top = clamp((y - 0) / 26);
        const bot = clamp((252 - y) / 40);
        const v = clamp(bloom * 0.95 + 0.10) * Math.min(1, top) * bot;
        let c = 2;
        if (v > 0.22) c = 3;
        if (v > 0.38) c = 4;
        if (v > 0.54) c = 5;
        if (v > 0.72) c = 6;
        bg.px(x, y, c);
      }
    }
    // a dark cliff on the left and a soft falloff on the right bound the light
    const face = (x) => 20 + Math.round(7 * Math.sin(x * 0.09) + 5 * Math.sin(x * 0.03 + 2));
    for (let y = 0; y < 250; y++) {
      const wl = face(y * 0.02) + (y < 30 ? 6 : 0);
      for (let x = 0; x < wl; x++) bg.px(x, y, x < wl - 6 ? 0 : x < wl - 3 ? 1 : 2);
      bg.px(wl + 1, y, 3);
      bg.dither(150, y, 30, 1, 3, 0.42);
      bg.dither(166, y, 14, 1, 2, 0.5);
    }
    // vertical water sheets: pale runs, scrolling
    const sheets = [];
    for (let i = 0; i < 150; i++) {
      const x = Math.floor(r() * 186) - 3;
      const d = Math.abs(x - 92) / 80;
      const c = d < 0.45 ? (r() < 0.5 ? 7 : 6) : (r() < 0.6 ? 6 : 5);
      sheets.push({ x, y: Math.floor(r() * 340), len: 14 + Math.floor(r() * 70), c, sp: 30 + r() * 78, wob: r() * 6.28 });
    }
    // spray: horizontal wisps breaking the verticals
    const wisps = [];
    for (let i = 0; i < 40; i++) wisps.push({ x: r() * 180, y: 120 + r() * 130, w: 6 + r() * 22, sp: 4 + r() * 10, ph: r() * 6.28 });

    // ------------------------------------------------------------- the rock
    const ledge = new PX.Buf(180, 320);
    const rockTop = (x) => 236 + Math.round(6 * Math.sin(x * 0.038 + 1.1) + 3 * Math.sin(x * 0.11 + 0.6));
    for (let x = 0; x < 180; x++) {
      const ty = rockTop(x);
      for (let y = ty; y < 320; y++) {
        const k = clamp((y - ty) / 90);
        let c = k < 0.12 ? 3 : 2;
        if (y > ty + 8) c = k > 0.45 ? 0 : 1;
        if (r() < 0.04) c = Math.min(3, c + 1);
        ledge.px(x, y, c);
      }
      ledge.px(x, ty, 5);
      ledge.px(x, ty + 1, 4);
      if (x % 5 === 0) ledge.px(x, ty + 2, 3);
    }
    // a low shelf the hero stands on, darker than the fall behind it
    for (let x = 34; x < 152; x++) {
      const ty = 242 + Math.round(1.5 * Math.sin(x * 0.16));
      const hh = 40 - Math.max(0, Math.abs(x - 94) - 40) * 0.5;
      for (let y = ty; y < ty + hh && y < 320; y++) ledge.px(x, y, y < ty + 2 ? 2 : y < ty + 6 ? 1 : 0);
    }
    // foreground: wet slabs, a step down toward camera
    for (let x = 0; x < 180; x++) {
      const ty = 294 + Math.round(6 * Math.sin(x * 0.045 + 2) + 3 * Math.sin(x * 0.11));
      for (let y = ty; y < 320; y++) ledge.px(x, y, 0);
      ledge.px(x, ty, 1);
      if (x % 3 === 0) ledge.px(x, ty - 1, 2);
    }
    // standing water: a dark mirror with a sheen where the fall reflects
    for (let y = 246; y < 262; y++) {
      const amt = clamp((y - 246) / 16) * 0.4;
      ledge.dither(56, y, 76, 1, 3, amt);
      ledge.dither(78, y, 32, 1, 5, amt * 0.45);
    }
    // boulders framing the platform edge
    for (const [bx, bw, bh] of [[10, 30, 20], [140, 34, 22], [48, 18, 10]]) {
      const by = 240 - bh + 8;
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const nx = (x - bw / 2) / (bw / 2), ny = (y - bh / 2) / (bh / 2);
        if (nx * nx + ny * ny > 1.05) continue;
        ledge.px(bx + x, by + y, ny < -0.45 && nx < 0.1 ? 3 : ny < 0 ? 2 : 0);
      }
    }
    const rock = rim(ledge, [3, 4, 5, 6]);

    // ---------------------------------------------------------------- lingam
    // shaft first, then the yoni disc drawn over its base: reads as a column
    // standing in a plinth instead of one continuous blob.
    const lx = new PX.Buf(180, 320);
    bar(lx, 54, 100, 124, 28, 17, 13, [1, 2, 2, 3, 3, 4], -0.1);
    // wet highlight along the lit edge of the shaft
    bar(lx, 60, 94, 120, 32, 5, 4, [3, 4, 4, 5, 5], -0.55);

    lx.ball(124, 28, 13, 12, [1, 2, 2, 3, 3], { gain: 0.95 });
    const BX = 44, BY = 106, BRX = 41, BRY = 15;
    // thickness: a band under the top face
    for (let y = -BRY; y <= BRY; y++) for (let x = -BRX; x <= BRX; x++) {
      const u = x / BRX, v = y / BRY;
      if (u * u + v * v > 1) continue;
      const lit = clamp(0.10 - v * 0.20 + (-u) * 0.08);
      lx.px(BX + x, BY + 8 + y, PX.Buf.shadeAt([0, 1, 1, 1, 1, 2], lit, BX + x, BY + 8 + y));
    }
    // top face: a shallow dish, catching the fall
    for (let y = -BRY; y <= BRY; y++) for (let x = -BRX; x <= BRX; x++) {
      const u = x / BRX, v = y / BRY;
      if (u * u + v * v > 1) continue;
      const lit = clamp(0.46 - v * 0.34 + (-u) * 0.16);
      lx.px(BX + x, BY + y, PX.Buf.shadeAt([1, 2, 3, 3, 4, 4, 5], lit, BX + x, BY + y));
    }
    // inner hollow of the dish
    for (let y = -BRY + 5; y <= BRY - 4; y++) for (let x = -BRX + 9; x <= BRX - 7; x++) {
      const u = x / (BRX - 8), v = (y - 1) / (BRY - 4);
      if (u * u + v * v > 1) continue;
      if ((x * 3 + y * 5) % 13 === 0) lx.px(BX + x, BY + y, 1);
    }
    // the lip: bright on the upper-left arc, dark underneath
    for (let a = 0; a < 6.283; a += 0.006) {
      const x = BX + Math.cos(a) * BRX, y = BY + Math.sin(a) * BRY;
      const up = Math.sin(a) < -0.05;
      lx.px(x, y, up ? 5 : 2);
      lx.px(x, y + 1, up ? 3 : 1);
      if (up && Math.sin(a) < -0.55) lx.px(x, y - 1, 6);
    }
    // the spout (somus) on the left of the yoni: the detail that names the object
    for (let i = 0; i < 22; i++) {
      const y0 = BY - 4 - Math.round(i * 0.30), hgt = 10 - Math.round(i * 0.30);
      for (let j = 0; j < hgt; j++) lx.px(BX - BRX + 2 - i, y0 + j, j < 2 ? 4 : j > hgt - 3 ? 1 : 2);
    }
    lx.px(BX - BRX - 19, BY - 9, 4);
    const lingamRaw = lx;
    const lingam = halo(lx, [3, 4, 5, 5, 6, 7]);

    // ------------------------------------------------------------------ hero
    // cx=90, feet=240, head centre=99, shoulders=116  (~150px tall)
    const CX = HX;
    function hero(b, t, S) {
      const step = S.stepPhase(t);
      const lp = S.legPhase(t);
      const cx = CX + Math.round(step * 2);
      const hy = GROUND + S.bob(t);
      const hd = hy - 141;                    // head centre
      const sh = hy - 124;                    // shoulder line

      // ---- legs, planted wide
      for (const side of [-1, 1]) {
        const sw = Math.round(lp * side * 7);
        bar(b, cx + side * 9, hy - 46, cx + side * 12 + sw, hy - 5, 7, 6, [0, 0, 1, 1, 2]);
        b.ellipse(cx + side * 12 + sw, hy - 4, 8, 3, 1);
        b.line(cx + side * 12 + sw - 6, hy - 4, cx + side * 12 + sw + 5, hy - 4, 3);
      }
      // ---- dhoti: heavy cloth, pleated, one hem lifting
      const hem = Math.round(Math.sin(t * 1.4) * 2);
      b.poly([[cx - 23, hy - 60], [cx + 23, hy - 60], [cx + 27, hy - 26 + hem],
        [cx + 10, hy - 32], [cx + 2, hy - 24 + hem], [cx - 8, hy - 31], [cx - 28, hy - 26 + hem]], 1);
      b.poly([[cx - 22, hy - 58], [cx - 3, hy - 58], [cx - 6, hy - 30], [cx - 19, hy - 28 + hem]], 2);
      b.poly([[cx + 8, hy - 58], [cx + 21, hy - 58], [cx + 23, hy - 29 + hem], [cx + 10, hy - 32]], 2);
      for (let y = hy - 54; y < hy - 28; y += 5) b.line(cx - 21, y, cx + 22, y + 1, 2, 3);
      b.line(cx - 2, hy - 58, cx - 6, hy - 28, 0);
      // ---- sash
      b.rect(cx - 21, hy - 68, 42, 9, 8);
      b.rect(cx - 21, hy - 68, 42, 1, 9);
      b.rect(cx - 21, hy - 60, 42, 1, 8);
      b.line(cx - 4, hy - 62, cx - 13, hy - 38, 9, 3);
      b.line(cx + 5, hy - 62, cx + 11, hy - 42, 8, 2);

      // ---- torso: broad shoulders, tapering waist
      b.poly([[cx - 26, sh - 3], [cx + 26, sh - 3], [cx + 20, sh + 30], [cx + 17, hy - 66],
        [cx - 17, hy - 66], [cx - 20, sh + 30]], 1);
      b.poly([[cx - 24, sh], [cx - 5, sh], [cx - 7, hy - 68], [cx - 16, hy - 68]], 2);
      b.line(cx - 4, sh + 4, cx - 4, hy - 68, 0);
      b.line(cx - 15, sh + 12, cx - 4, sh + 13, 0);
      b.line(cx - 16, sh + 21, cx - 5, sh + 21, 0);
      b.line(cx - 13, sh + 30, cx - 4, sh + 30, 0);
      b.line(cx - 12, sh + 40, cx - 5, sh + 40, 0);
      b.ball(cx - 24, sh + 1, 9, 10, [0, 0, 1, 1, 2]);
      b.ball(cx + 24, sh + 1, 9, 10, [0, 0, 1, 1, 2]);
      // neck
      b.rect(cx - 5, hd + 8, 10, sh - hd - 6, 1);

      // ---- head: hair mass, jaw, curls
      b.ball(cx, hd, 11, 13, [0, 0, 1, 1, 2]);
      b.ball(cx, hd - 3, 12, 11, [0, 0, 1]);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        b.px(cx + Math.cos(a) * 12, hd - 4 + Math.sin(a) * 10, 0);
        b.px(cx + Math.cos(a) * 13, hd - 4 + Math.sin(a) * 11, 0);
      }
      b.rect(cx - 4, hd + 7, 8, 4, 2);
      b.px(cx - 2, hd + 9, 1); b.px(cx + 2, hd + 9, 1);
      for (let i = -4; i <= 4; i++) b.px(cx + i, sh - 6 + Math.abs(i) * 0.55, 10);
      // ---- arms: right hand up on the shaft, left braced under the base
      bar(b, cx + 22, sh + 2, cx + 30, hd - 8, 8, 6, [0, 0, 1, 1, 2]);
      bar(b, cx + 30, hd - 8, cx + 30, hd - 39, 6, 5, [0, 0, 1, 1, 2]);
      b.ball(cx + 30, hd - 39, 4, 4, [0, 0, 1, 1]);
      bar(b, cx - 22, sh + 3, cx - 25, hd + 3, 8, 4, [0, 0, 1, 1, 2], -0.25, false);
      // arm bands (warm), the one colour note above the sash
      b.rect(cx + 27, hd + 0, 7, 2, 9);
      b.rect(cx - 32, hd + 16, 6, 2, 9);
    }

    // ------------------------------------------------------------ ambience
    const lamps = [{ x: 12, y: 228 }, { x: 169, y: 220 }];
    const crowd = [];
    for (let i = 0; i < 2; i++) crowd.push({ x: [158, 172][i], ph: r() * 6.28, h: 20 + Math.floor(r() * 4) });

    const STEPS = [3.0, 5.6, 8.2];
    const stepPhase = (t) => {
      let s = 0;
      for (const st of STEPS) {
        const d = t - st;
        if (d > -0.5 && d < 0.5) s += Math.sin((d / 0.5) * Math.PI * 0.5) * (d < 0 ? -1 : 1) * 0.85;
      }
      return clamp(s, -1, 1);
    };
    const bob = (t) => {
      let v = 0;
      for (const st of STEPS) { const d = t - st; if (d > 0 && d < 0.95) v += Math.round(5 * Math.sin(clamp(d / 0.95) * Math.PI)); }
      v += Math.round(1.6 * Math.sin(t * 1.9) * (1 - Math.min(1, v / 3)));   // breathing between steps
      return -v;
    };
    const legPhase = (t) => {
      let v = 0;
      for (const st of STEPS) { const d = t - st; if (d > -0.45 && d < 0.45) v += Math.sin((d / 0.45) * Math.PI * 0.5) * 0.9; }
      return clamp(v, -1, 1);
    };

    const rain = [];
    for (let i = 0; i < 170; i++) {
      const near = i < 52;
      rain.push({ x: r() * 230 - 25, y: r() * 360, near,
        sp: near ? 250 + r() * 130 : 120 + r() * 80,
        len: near ? 10 + r() * 9 : 4 + r() * 5,
        c: near ? (r() < 0.55 ? 7 : 6) : 5 });
    }
    const embers = [];
    for (let i = 0; i < 30; i++) embers.push({ x: r() * 180, y: 250 + r() * 60, sp: 7 + r() * 15, ph: r() * 6.28, s: r() });

    const flashes = [4.6, 8.2];
    const events = [
      { t: 0.1, sfx: 'rumble' }, { t: 0.9, sfx: 'rumble' }, { t: 1.7, sfx: 'rumble' }, { t: 2.4, sfx: 'rumble' },
      ...STEPS.map((s) => ({ t: s, sfx: 'thud' })),
      { t: 4.4, sfx: 'crack' }, { t: 4.6, sfx: 'boom' },
      { t: 8.0, sfx: 'crack' }, { t: 8.2, sfx: 'boom' },
      ...PX.titleEvents(['BAAHUBALI'], 9.6, 0.1),
    ];

    return { GROUND, HX, bg, rock, lingam, sheets, wisps, rain, embers, crowd, lamps, flashes, STEPS,
      stepPhase, bob, legPhase, events, hero, rim, halo, bloomFrom, lingamRaw };
  },

  draw(b, t, S) {
    const clamp = PX.clamp;
    const frame = Math.round(t * 12);
    const rr = PX.rng(frame * 977 + 13);
    const fx = {};
    b.d.set(S.bg.d);

    // ---- falling water
    for (const s of S.sheets) {
      const y0 = (s.y + t * s.sp) % 340 - 22;
      const xw = Math.round(s.x + Math.sin(t * 0.7 + s.wob) * 1.3);
      for (let j = 0; j < s.len; j++) {
        const y = Math.round(y0 + j);
        if (y < 0 || y > 250) continue;
        b.px(xw, y, j > s.len * 0.6 ? Math.min(7, s.c + 1) : s.c);
      }
    }
    // ---- spray wisps drifting sideways
    for (const w of S.wisps) {
      const x = Math.round((w.x + t * w.sp) % 200 - 10);
      const y = Math.round(w.y + Math.sin(t * 0.6 + w.ph) * 3);
      b.dither(x, y, w.w, 2, 6, 0.35);
      b.dither(x + 2, y + 1, w.w - 4, 1, 7, 0.14);
    }
    // ---- mist at the base of the fall
    for (let i = 0; i < 5; i++) {
      const yy = 198 + i * 10 + Math.round(Math.sin(t * 0.8 + i) * 2);
      b.dither(0, yy, 180, 7, 6, 0.13 + i * 0.055);
      b.dither(28, yy + 3, 130, 3, 7, 0.045);
    }

    // ---- the icon
    b.blit(S.lingam, 0, 0);
    const hb = new PX.Buf(180, 320);
    S.hero(hb, t, S);
    b.blit(S.halo(hb, [3, 4, 5, 5, 6], 2), 0, 0);
    b.blit(S.rock, 0, 0);

    // ---- distant onlookers: scale anchors, tiny and bowed
    for (const c of S.crowd) {
      const bow = Math.round((Math.sin(t * 0.8 + c.ph) * 0.5 + 0.5) * 2);
      const x = c.x, y = 240 - c.h + bow;
      b.rect(x - 2, y + 5, 6, c.h - 5, 0);
      b.rect(x - 1, y + 6, 1, c.h - 8, 1);
      b.ball(x, y + 3, 2, 3, [0, 0]);
      b.px(x - 2, y + 9, 10); b.px(x + 2, y + 9, 10);
    }

    // ---- temple lamps
    for (const L of S.lamps) {
      const fl = 0.55 + 0.45 * Math.sin(t * 9 + L.x);
      b.ditherCircle(L.x, L.y, 10, 10, 0.09 * fl);
      b.rect(L.x - 1, L.y - 2, 2, 5, 11);
      b.px(L.x, L.y - 4, 11);
      b.rect(L.x - 2, L.y + 3, 4, 5, 9);
      b.px(L.x - 1, L.y + 3, 10);
    }

    // ---- splash rings on each footfall
    for (const st of S.STEPS) {
      const age = t - st - 0.1;
      if (age < 0 || age > 0.8) continue;
      const k = age / 0.8, rad = 4 + k * 20, px = S.HX + (st === 5.6 ? 6 : st === 8.2 ? -4 : -9), py = S.GROUND - 1;
      b.ditherCircle(px, py, Math.round(rad * 0.8), 6, (1 - k) * 0.46);
      b.ditherCircle(px, py - 1, Math.round(rad * 0.5), 7, (1 - k) * 0.30);
      for (let i = 0; i < 18; i++) {
        const a = rr() * 6.28, d2 = rad * (0.35 + rr() * 0.75);
        const sx = px + Math.cos(a) * d2, sy = py - 2 - k * 14 - rr() * 9;
        b.px(sx, sy, 7); b.px(sx, sy + 1, 6);
      }
    }

    // ---- embers
    for (const e of S.embers) {
      const y = e.y - ((t * e.sp) % 95);
      const x = e.x + Math.sin(t * 1.1 + e.ph) * 5;
      if (y < 140) continue;
      if ((frame + Math.floor(e.ph * 10)) % 7 < 5) {
        b.px(x, y, e.s < 0.6 ? 10 : 11);
        if (e.s > 0.78) b.px(x, y - 1, 11);
      }
    }

    // ---- wet foreground: faint streaks so the bottom of frame is not dead
    for (let i = 0; i < 26; i++) {
      const q = PX.rng(i * 37 + 3);
      const x = Math.round(q() * 180), y = Math.round(300 + q() * 20), len = 3 + Math.round(q() * 7);
      b.dither(x, y, len, 1, 2, 0.30);
      b.dither(x + 2, y + 1, Math.max(1, len - 4), 1, 1, 0.35);
    }

    // ---- rain (with slow gusts bending the fall)
    const gust = Math.sin(t * 0.55) * 0.06 + Math.sin(t * 1.7) * 0.015;
    for (const d of S.rain) {
      const yy = (d.y + t * d.sp) % 360;
      const x0 = d.x + yy * -(0.13 + gust), y0 = yy - 22;
      for (let j = 0; j < d.len; j++) b.px(x0 + j * -(0.13 + gust), y0 + j, d.c);
    }

    // ---- lightning
    let flash = 0;
    for (const f of S.flashes) {
      const d = t - f;
      if (d > -0.02 && d < 0.28) {
        flash = Math.max(flash, d < 0.033 ? 0.17 : 0.17 * (1 - (d - 0.033) / 0.14));
        if (d < 0.1) {
          let x = 26 + rr() * 34, y = 0;
          while (y < 140) { const nx = x + (rr() - 0.5) * 15, ny = y + 9 + rr() * 11; b.line(x, y, nx, ny, 7); b.line(x + 1, y, nx + 1, ny, 6); x = nx; y = ny; }
        }
      }
    }
    fx.flash = flash;

    // ---- footfall shake
    for (const st of S.STEPS) {
      const d = t - st;
      if (d > 0 && d < 0.32) {
        const q = PX.rng(frame * 31);
        fx.shakeX = Math.round((q() - 0.5) * (d < 0.14 ? 3 : 1.4));
        fx.shakeY = Math.round((q() - 0.5) * 2);
      }
    }

    // ---- the divine turn: warm bloom climbs the stone after the second strike
    const warm = PX.clamp((t - 8.35) / 1.8);
    if (warm > 0) {
      S.bloomFrom(S.lingamRaw, b, 10, 0.30 * warm, [0, 0, 156, 136]);
      S.bloomFrom(S.lingamRaw, b, 11, 0.16 * warm, [0, 0, 156, 136]);
      // rays fanning out behind the plinth
      const rr2 = PX.rng(41);
      for (let i = 0; i < 7; i++) {
        const a = -1.9 + i * 0.16, len = 40 + rr2() * 40;
        for (let q = 14; q < len; q += 1) {
          const x = 60 + Math.cos(a) * q, y = 96 + Math.sin(a) * q;
          if (y < 0 || y > 300) continue;
          b.dither(Math.round(x), Math.round(y), 1, 1, 11, 0.20 * warm * (1 - q / len));
        }
      }
    }

    // ---- the wet slab catches the warm light
    if (warm > 0) {
      const rr3 = PX.rng(7);
      for (let i = 0; i < 44; i++) {
        const x = 20 + rr3() * 140, y = 246 + rr3() * 60, w = 2 + rr3() * 9;
        b.dither(Math.round(x), Math.round(y), Math.round(w), 1, 10, 0.22 * warm * (1 - (y - 246) / 60));
      }
    }

    // ---- title
    PX.title(b, ['BAAHUBALI'], t, 9.6, { x: 10, y: 18, c: 7, shadow: 0, scale: 3, rate: 0.1 });
    if (t > 10.6) { b.text('THE LINGAM', 50, 298, 0, { scale: 2 }); b.text('THE LINGAM', 49, 297, 11, { scale: 2 }); }

    if (t < 0.7) b.dither(0, 0, 180, 320, 0, 1 - t / 0.7);
    PX.fadeOut(b, t, 13, 1.4);
    return fx;
  },
});
