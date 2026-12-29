/* ROOFTOP, LIGHT — 270x480 (9:16), 12 fps, 20s.
 *
 * Daytime rebuild of the lofi sunset rooftop: same framing, same two figures
 * on the ridge. High-key sky, but the foreground stays deep so the frame has
 * weight. Four tonal planes do all the work:
 *   sky 5-7 · cloud 6-7 · hill 3-4 · town 2 · roof 0-1 · figures 0
 *
 * slots 0-7  slate -> white     slots 8-11  terracotta -> cream
 */
PX.scene({
  name: 'Rooftop Light',
  w: 270, h: 480, fps: 12, duration: 20,
  palette: [
    '#2a2f3f', '#3b4254', '#4f5872', '#77809a', '#9aa3bd', '#c4cee2', '#e8eef8', '#ffffff',
    '#b5724f', '#d99b74', '#f4c9a0', '#fff0d6',
  ],

  setup() {
    const r = PX.rng(4421);
    const T = 255;
    const HORIZON = 398;
    const SUN = { x: 148, y: 326, r: 23 };
    const clamp = PX.clamp;
    const hash = (x, y) => (((x * 374761393 + y * 668265263) ^ 0x5bf03635) >>> 0) / 4294967295;
    const opq = (d, w, h, x, y) => x >= 0 && y >= 0 && x < w && y < h && d[y * w + x] !== T;

    function halo(src, cols, bias = 0) {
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
        out.px(x, y, cols[Math.min(cols.length - 1, Math.floor(k * cols.length) + (hit > 2 ? bias : 0))]);
      }
      return out;
    }

    // ------------------------------------------------------------------- sky
    // banded, not noisy: shadeAt dithers only where two bands meet
    const bg = new PX.Buf(270, 480);
    const SKYRAMP = [4, 5, 5, 5, 6, 6, 7];
    for (let y = 0; y < 440; y++) {
      const t = clamp(y / 420);
      for (let x = 0; x < 270; x++) {
        const dx = (x - SUN.x) / 150, dy = (y - SUN.y) / 190;
        const glow = Math.exp(-(dx * dx + dy * dy) * 1.9);
        const v = clamp(t * 0.88 + glow * 0.52 + 0.02);
        bg.px(x, y, PX.Buf.shadeAt(SKYRAMP, v, x, y));
        if (glow > 0.72) bg.dither(x, y, 1, 1, 7, clamp((glow - 0.72) * 1.6));
        if (glow > 0.40) bg.dither(x, y, 1, 1, 11, clamp((glow - 0.40) * 0.42));
      }
    }
    // horizon haze band
    for (let y = 340; y < 430; y++) {
      bg.dither(0, y, 270, 1, 7, clamp((y - 340) / 70) * 0.42);
      bg.dither(0, y, 270, 1, 11, clamp((y - 320) / 50) * 0.38);
    }

    // ---------------------------------------------------------------- clouds
    // stacked horizontal runs: solid, rounded ends, lit on top, warm underneath
    const clouds = [];
    const mkCloud = (cx, cy, w, h, seed) => {
      const q = PX.rng(seed);
      const rows = Math.max(4, Math.round(h / 2.2));
      const parts = [];
      for (let i = 0; i < rows; i++) {
        const f = i / (rows - 1);
        const prof = Math.sin(Math.PI * (0.12 + f * 0.76)) ** 0.42;
        parts.push({
          y: cy - h / 2 + f * h,
          w: w * (0.40 + 0.60 * prof) * (0.88 + q() * 0.24),
          off: (q() - 0.5) * w * 0.14,
        });
      }
      return { cx, cy, w, h, parts, sp: 0.4 + q() * 1.6, rowCount: rows };
    };
    for (let i = 0; i < 30; i++) {
      const y = 12 + r() * 320;
      const w = 30 + r() * 130;
      clouds.push(mkCloud(r() * 420 - 75, y, w, 8 + r() * 20, 200 + i));
    }
    // low bank hugging the horizon, and two high wisps
    for (let i = 0; i < 6; i++) clouds.push(mkCloud(r() * 300 - 15, 330 + r() * 40, 90 + r() * 120, 10 + r() * 8, 500 + i));
    clouds.push(mkCloud(80, 20, 240, 6, 900));
    clouds.push(mkCloud(220, 52, 280, 5, 901));

    // ------------------------------------------------------------------ hill
    const ridge = (x) => 262 + 140 * Math.pow(clamp(x / 240), 0.75) + 3 * Math.sin(x * 0.05);
    const hill = new PX.Buf(270, 480);
    for (let x = 0; x < 270; x++) {
      const top = Math.round(ridge(x));
      for (let y = top; y < HORIZON + 6; y++) {
        const k = (y - top) / (HORIZON - top + 1);
        hill.px(x, y, k < 0.5 ? 3 : 2);
        // scrubby texture, denser toward the base
        const n = hash(x, y);
        if (n < (k > 0.5 ? 0.16 : 0.07)) hill.px(x, y, k > 0.5 ? 1 : 2);
      }
      // haze on the crest, then a firm darker line under it
      hill.dither(x, top - 4, 1, 4, 4, 0.55);
      hill.dither(x, top - 1, 1, 2, 4, 0.8);
      hill.px(x, top, 4);
      // scrub texture: short vertical strokes, darker toward the base
      for (let y = top + 6; y < HORIZON; y += 3) {
        if ((x * 7 + y * 13) % 11 < 4) hill.px(x, y, 2);
      }
    }
    // a second, nearer ridge on the left for depth
    const ridge2 = (x) => 330 + 60 * Math.pow(clamp((x + 20) / 220), 1.3) + 4 * Math.sin(x * 0.06 + 2);
    for (let x = 0; x < 200; x++) {
      const top = Math.round(ridge2(x));
      if (top > 460) continue;
      for (let y = top; y < HORIZON + 10; y++) hill.px(x, y, y < top + 3 ? 3 : 2);
      hill.px(x, top, 3);
    }
    // lit windows up the hillside
    for (let i = 0; i < 34; i++) {
      const x = Math.floor(r() * 170), y = Math.round(ridge(x) + 16 + r() * 70);
      if (y >= HORIZON) continue;
      hill.px(x, y, 10); hill.px(x + 1, y, 11);
    }
    const hillBuf = halo(hill, [3, 4, 4, 5, 5]);

    // ------------------------------------------------------------------ town
    const town = [];
    for (let i = 0; i < 20; i++) {
      const x = r() * 290 - 10;
      const w = 8 + r() * 24, h = 6 + r() * 24;
      town.push({ x, y: HORIZON - h + 10, w, h, roof: r() < 0.5, win: r() < 0.55, ch: r() < 0.4, t: r() });
    }

    // ------------------------------------------------------ foreground roof
    const roofTop = (x) => 396 - x * 0.135 + 2.2 * Math.sin(x * 0.03) + 1.4 * Math.sin(x * 0.09);
    const roof = new PX.Buf(270, 480);

    // chimney + aerial first: the roof plane crosses in front of their base
    const CH = { x: 233, w: 28, top: 240 };
    for (let y = CH.top; y < 430; y++) for (let x = CH.x; x < CH.x + CH.w; x++) {
      const ex = x - CH.x;
      let c = 1;
      if (ex === 0) c = 4;                                    // sunlit left edge
      else if (ex === 1) c = 3;
      else if (ex === CH.w - 1) c = 0;
      else if (ex === CH.w - 2) c = 1;
      if (ex > 1 && ex < CH.w - 2) {
        if ((y % 8) < 2) c = 0;                               // mortar
        else if ((y % 8) < 3 && (ex + Math.floor(y / 8) * 4) % 12 < 1) c = 0;
      }
      roof.px(x, y, c);
    }
    roof.rect(CH.x - 4, CH.top - 6, CH.w + 8, 6, 1);
    roof.rect(CH.x - 4, CH.top - 6, CH.w + 8, 1, 4);
    roof.rect(CH.x - 4, CH.top - 6, 4, 6, 3);
    roof.rect(CH.x - 1, CH.top - 11, CH.w + 2, 5, 1);
    roof.rect(CH.x - 1, CH.top - 11, CH.w + 2, 1, 4);
    // TV aerial
    roof.rect(CH.x + 13, CH.top - 64, 2, 54, 0);
    for (let i = 0; i < 5; i++) {
      const yy = CH.top - 60 + i * 7;
      roof.line(CH.x + 14 - 13, yy, CH.x + 14 + 14, yy - 2, 0);
      roof.px(CH.x + 14 - 13, yy - 1, 4);
      roof.px(CH.x + 14 + 14, yy - 3, 4);
    }
    roof.line(CH.x + 14 - 10, CH.top - 64, CH.x + 14 + 11, CH.top - 64, 0);

    // roof plane: tiles, a lit parapet, and a deep shadow below
    for (let x = 0; x < 270; x++) {
      const ty = Math.round(roofTop(x));
      for (let y = ty; y < 480; y++) {
        const k = (y - ty) / 90;
        let c = k < 0.1 ? 2 : k < 0.3 ? 1 : 0;
        roof.px(x, y, c);
      }
    }
    for (let x = 0; x < 270; x++) {
      const ty = Math.round(roofTop(x));
      // tile courses: staggered rows with a lit upper edge
      for (let y = ty + 5; y < 480; y += 7) {
        const off = (Math.floor(y / 7) % 2) * 5;
        if ((x + off) % 10 < 8) roof.px(x, y, 0);
        if ((x + off) % 10 < 8 && (y + 1) < 480) roof.px(x, y + 1, 2);
        if ((x + off) % 10 === 8) roof.px(x, y, 1);
        if ((x + off) % 10 === 9) roof.px(x, y, 0);
      }
      // parapet lip
      roof.px(x, ty, 4);
      roof.px(x, ty + 1, 3);
      roof.px(x, ty + 2, 2);
      roof.rect(x, ty - 3, 1, 3, 1);
      roof.px(x, ty - 3, 5);
    }
    const roofBuf = halo(roof, [4, 5, 6, 7, 7], 1);

    // ------------------------------------------------- the boy and the dog
    function figures(b, t, S) {
      const fig = new PX.Buf(270, 480);
      const breathe = Math.sin(t * 0.8) * 0.9;

      // ---- boy: ~52px, seated, knees up, facing left
      const bx = 204, seatY = Math.round(S.roofTop(bx)) - 1;
      const hipY = seatY - 4, shY = seatY - 34 + Math.round(breathe), headY = shY - 9;
      fig.poly([[bx - 5, hipY], [bx + 5, hipY], [bx + 7, shY + 6], [bx + 4, shY],
        [bx - 4, shY], [bx - 6, shY + 14]], 0);
      fig.ball(bx + 1, shY + 3, 5, 4, [0, 0, 1], { gain: 0.5 });
      fig.ball(bx + 2, headY, 6, 7, [0, 0, 0, 1], { gain: 0.45 });
      fig.ball(bx + 3, headY - 2, 6, 5, [0, 0, 0]);
      for (let i = 0; i < 7; i++) fig.px(bx + 2 + Math.cos(i * 0.9) * 6, headY - 3 + Math.sin(i * 0.9) * 5, 0);
      fig.rect(bx - 2, headY + 4, 5, 2, 0);
      // thigh / knee / shin / foot
      fig.poly([[bx - 5, hipY - 2], [bx - 1, hipY - 10], [bx - 15, seatY - 22],
        [bx - 19, seatY - 16], [bx - 10, hipY - 1]], 0);
      fig.ball(bx - 17, seatY - 20, 5, 5, [0, 0, 0]);
      fig.rect(bx - 18, seatY - 17, 5, 14, 0);
      fig.rect(bx - 21, seatY - 4, 8, 3, 0);
      // arm resting on the knee
      fig.line(bx - 4, shY + 3, bx - 12, seatY - 26, 0);
      fig.line(bx - 3, shY + 4, bx - 11, seatY - 25, 0);
      fig.line(bx - 12, seatY - 24, bx - 18, seatY - 22, 0);
      fig.line(bx - 11, seatY - 26, bx - 17, seatY - 24, 0);
      fig.ball(bx - 18, seatY - 23, 2, 2, [0, 0, 1]);
      fig.line(bx + 5, shY + 4, bx + 3, hipY - 10, 0);
      fig.line(bx + 6, shY + 5, bx + 4, hipY - 10, 0);
      // a mug beside him
      fig.rect(bx + 12, seatY - 7, 5, 6, 1);
      fig.px(bx + 11, seatY - 6, 1); fig.px(bx + 17, seatY - 5, 1);

      // ---- dog: ~30px, seated, facing right
      const dx = 154, dSeat = Math.round(S.roofTop(dx)) - 1;
      const wag = Math.sin(t * 3.1) * 1.6;
      fig.ball(dx - 8, dSeat - 9, 8, 8, [0, 0, 1], { gain: 0.55 });
      fig.ball(dx + 5, dSeat - 11, 8, 8, [0, 0, 1], { gain: 0.55 });
      fig.poly([[dx - 11, dSeat - 15], [dx + 9, dSeat - 18], [dx + 10, dSeat - 7], [dx - 10, dSeat - 5]], 0);
      fig.poly([[dx + 2, dSeat - 18], [dx + 10, dSeat - 17], [dx + 11, dSeat - 26], [dx + 5, dSeat - 26]], 0);
      fig.ball(dx + 8, dSeat - 29, 5, 5, [0, 0, 0, 1], { gain: 0.45 });
      fig.rect(dx + 11, dSeat - 30, 7, 3, 0);
      fig.rect(dx + 11, dSeat - 27, 5, 1, 0);
      fig.px(dx + 6, dSeat - 34, 0); fig.px(dx + 7, dSeat - 33, 0);
      fig.rect(dx + 6, dSeat - 10, 4, 10, 0);
      fig.rect(dx + 12, dSeat - 9, 3, 9, 0);
      fig.rect(dx + 4, dSeat - 1, 12, 2, 0);
      for (let i = 0; i < 10; i++) {
        fig.px(dx - 15 - i * 0.5, dSeat - 13 + Math.sin(i * 0.55 + t * 3.1) * (1 - i / 14) * 3 - i * 0.4 + wag * 0.15, 0);
      }

      b.blit(S.halo(fig, [4, 5, 6, 7, 11], 1), 0, 0);
    }

    const events = [
      { t: 0.5, sfx: 'blip' }, { t: 3.4, sfx: 'blip' },
      { t: 9.0, sfx: 'flip' }, { t: 15.0, sfx: 'blip' },
    ];

    return { HORIZON, SUN, bg, clouds, hill: hillBuf, town, roof: roofBuf, CH, events, halo,
      ridge, roofTop, figures };
  },

  draw(b, t, S) {
    const clamp = PX.clamp;
    const frame = Math.round(t * 12);
    b.d.set(S.bg.d);

    // ---------------------------------------------------------------- sun
    const sx = S.SUN.x, sy = S.SUN.y + Math.round(Math.sin(t * 0.18) * 1.2), sr = S.SUN.r;
    for (let k = 36; k > 0; k--) b.ditherCircle(sx, sy, sr + k, 11, 0.055 * (1 - k / 36) ** 1.5);
    b.ditherCircle(sx, sy, sr + 3, 11, 0.7);
    b.circle(sx, sy, sr, 11);
    b.circle(sx, sy, sr - 3, 7);
    // a thin cloud crossing the face
    const cbx = (t * 2.4 + 20) % 440 - 80;
    for (let i = 12; i < 46; i++) {
      const xx = Math.round(cbx + i), yy = sy - 3 + Math.round(2.4 * Math.sin(i * 0.3 + 1));
      b.px(xx, yy, 11); b.px(xx, yy + 1, 11);
      if (i > 20 && i < 36) b.px(xx, yy + 2, 10);
    }

    // -------------------------------------------------------------- clouds
    const drift = t * 2.0;
    for (const c of S.clouds) {
      const cx = ((c.cx + drift * c.sp) % 440) - 85;
      const n = c.parts.length;
      c.parts.forEach((p, idx) => {
        const x0 = Math.round(cx + p.off - p.w / 2);
        for (let i = 0; i < p.w; i++) {
          const u = (i + 0.5) / p.w * 2 - 1;
          const cap = Math.sqrt(Math.max(0, 1 - u * u));
          const hgt = Math.max(1, Math.round(cap * 2.6));
          const x = x0 + i;
          if (x < 0 || x > 269) continue;
          const yy = Math.round(p.y + (1 - cap) * 2);
          for (let j = 0; j < hgt; j++) {
            const v = idx / (n - 1);
            const low = c.cy > 250;
            b.px(x, yy + j, v < 0.18 ? 7 : v > 0.82 ? (low ? 10 : 5) : (low ? 11 : 6));
          }
          if (idx === 0 && cap > 0.5) b.px(x, yy - 1, 7);
          if (idx === n - 1 && Math.abs(x - sx) < 90 && Math.abs(yy - sy) < 110) b.px(x, yy + hgt, 11);
        }
      });
    }

    // the sun burns through whatever cloud slipped in front of it
    b.ditherCircle(sx, sy, sr + 1, 11, 0.75);
    b.circle(sx, sy, sr - 1, 11);
    b.circle(sx, sy, sr - 4, 7);
    b.ditherCircle(sx, sy, sr - 2, 7, 0.6);

    // ---- the reel warms from cool morning to midday, mirroring the reference
    const warmTurn = PX.clamp((t - 3.5) / 11);
    if (warmTurn > 0) {
      b.dither(0, 296, 270, 150, 11, 0.11 * warmTurn);
      b.dither(0, 336, 270, 110, 10, 0.075 * warmTurn);
      b.dither(0, 358, 270, 90, 11, 0.06 * warmTurn);
    }

    // -------------------------------------------------------- hill and town
    b.blit(S.hill, 0, 0);
    for (const w of S.town) {
      const x = Math.round(w.x), y = Math.round(w.y), ww = Math.round(w.w), hh = Math.round(w.h);
      b.rect(x, y, ww, hh, 2);
      b.px(x, y, 3);
      if (w.roof) {
        for (let i = 0; i < ww; i++) {
          const ry = y - 1 - Math.round(Math.sin((i / ww) * Math.PI) * 2);
          b.px(x + i, ry, 2);
          if (i % 2) b.px(x + i, ry - 1, 2);
        }
      }
      if (w.ch) b.rect(x + Math.floor(ww * 0.6), y - 7, 3, 7, 2);
      if (w.win) { b.rect(x + 2, y + 5, 2, 2, 11); b.px(x + 2, y + 5, 10); }
    }

    // ----------------------------------------------------- roof + landmarks
    b.blit(S.roof, 0, 0);
    S.figures(b, t, S);

    // ---------------------------------------------------------------- birds
    for (let i = 0; i < 3; i++) {
      const bx = ((t * 6 + i * 140) % 440) - 80;
      const by = 74 + i * 30 + Math.sin(t * 0.6 + i) * 3;
      const flap = (frame + i * 3) % 9 < 5 ? 1 : 0;
      b.px(bx, by, 3); b.px(bx + 1, by - 1 - flap, 3); b.px(bx + 2, by, 3);
      b.px(bx + 3, by - 1 - flap, 3); b.px(bx + 4, by, 3);
    }

    // ------------------------------------------------------ the lit window
    const glow = 0.6 + 0.4 * Math.sin(t * 0.7);
    b.rect(166, 430, 42, 32, 1);
    b.dither(166, 430, 42, 32, 10, 0.30 + 0.14 * glow);
    b.rect(169, 433, 16, 12, 11);
    b.rect(189, 433, 16, 12, 10);
    b.rect(169, 447, 16, 12, 10);
    b.rect(189, 447, 16, 12, 11);
    b.rect(186, 432, 2, 28, 0);
    b.rect(168, 445, 38, 2, 0);
    b.frame(165, 429, 44, 34, 0);
    b.ditherCircle(186, 446, 38, 11, 0.07 * glow);
    b.ditherCircle(186, 446, 24, 10, 0.05 * glow);

    if (t < 1.0) { b.dither(0, 0, 270, 480, 7, 1 - t / 1.0); b.dither(0, 0, 270, 480, 6, (1 - t / 1.0) * 0.6); }
    const fo = PX.clamp((t - 18.3) / 1.7);
    if (fo > 0) { b.dither(0, 0, 270, 480, 6, fo * 0.55); b.dither(0, 0, 270, 480, 7, fo); }
    return { scanlines: 0.04 };
  },
});
