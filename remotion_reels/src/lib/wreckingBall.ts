/**
 * Geometry + motion for the "wrecking ball" reel, ported 1:1 from
 * reels/wrecking_ball/build/index.html so the Remotion version can be
 * diffed against the original frame by frame.
 *
 * Everything is a pure function of time in seconds. No randomness at
 * render time: the brick layout is generated once from a fixed seed.
 */

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const DURATION_IN_SECONDS = 10;
export const FULL_DURATION_IN_SECONDS = 29.7667;
export const FULL_DURATION_IN_FRAMES = 893;

export const COLORS = {
  paper: "#EDEAE3",
  ink: "#17170F",
  grey: "#7C7970",
  hair: "#B7B3A8",
  accent: "#C2462A",
} as const;

/* ---------------- geometry ---------------- */
export const PIVOT = { x: 700, y: -260 };
export const R = 1180;
export const BALLR = 120;
export const WALL = { x: 585, y: 690, w: 264, h: 578 };

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/* ---------------- bricks ---------------- */
export type Brick = {
  x: number;
  y: number;
  w: number;
  h: number;
  l: number;
  hue: number;
  s: number;
  dots: { cx: number; cy: number; r: number; o: number }[];
};

let seed = 7;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const buildBricks = (): Brick[] => {
  const rows = 9;
  const mortar = 4;
  const bh = WALL.h / rows;
  const bw = 98;
  const out: Brick[] = [];

  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? -bw / 2 : 0;
    for (let x = WALL.x + off; x < WALL.x + WALL.w + bw; x += bw) {
      const x0 = Math.max(x + mortar / 2, WALL.x + mortar / 2);
      const x1 = Math.min(x + bw - mortar / 2, WALL.x + WALL.w - mortar / 2);
      if (x1 - x0 < 14) continue;
      const y0 = WALL.y + r * bh + mortar / 2;
      const y1 = y0 + bh - mortar;
      out.push({
        x: x0,
        y: y0,
        w: x1 - x0,
        h: y1 - y0,
        l: 38 + rnd() * 14,
        hue: 12 + rnd() * 10,
        s: 46 + rnd() * 14,
        dots: [],
      });
    }
  }

  // speckles are generated in the same order as the original page,
  // so every brick grain lands in the same place.
  for (const b of out) {
    for (let k = 0; k < 4; k++) {
      const cx = b.x + 4 + rnd() * (b.w - 8);
      const cy = b.y + 4 + rnd() * (b.h - 8);
      const r = 0.6 + rnd() * 1.4;
      const o = 0.1 + rnd() * 0.12;
      b.dots.push({ cx, cy, r, o });
    }
  }

  return out;
};

export const BRICKS = buildBricks();

/* ---------------- debris ----------------
 * Generated from the same brick list and the same RNG stream as the page,
 * so every shard starts life as the brick it used to be.
 */
export type DebrisItem = {
  x: number;
  y: number;
  w: number;
  h: number;
  l: number;
  hue: number;
  vx: number;
  vy: number;
  spin: number;
  stack: number;
  delay: number;
};

export const DEBRIS: DebrisItem[] = (() => {
  const HITX = WALL.x;
  const HITY = 900;
  return BRICKS.map((b) => {
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const dist = Math.hypot(cx - HITX, cy - HITY);
    const near = clamp(1 - dist / 620);
    return {
      x: b.x,
      y: b.y,
      w: b.w,
      h: b.h,
      l: b.l,
      hue: b.hue,
      vx: 30 + near * 150 + rnd() * 120,
      vy: -120 - near * 170 - rnd() * 220,
      spin: (rnd() - 0.5) * 5.5,
      stack: (BRICKS.indexOf(b) % 4) * 16 + rnd() * 26,
      delay: 0.008 + (1 - near) * 0.055 + rnd() * 0.012,
    };
  });
})();

/* ---------------- target spiral ---------------- */
export const spiralPath = (
  cx: number,
  cy: number,
  rmax: number,
  turns: number,
  jit: number,
) => {
  const N = 460;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const p = i / N;
    const th = p * turns * Math.PI * 2;
    const r = 3 + p * rmax;
    const j = jit * (0.5 + 0.5 * Math.sin(p * 21.7)) * Math.sin(p * 40.3);
    pts.push(
      `${(cx + Math.cos(th) * (r + j * 3)).toFixed(1)} ${(
        cy +
        Math.sin(th) * (r + j * 3)
      ).toFixed(1)}`,
    );
  }
  return `M${pts.join(" L")}`;
};

export const SPIRAL = {
  x: WALL.x + WALL.w * 0.5,
  y: WALL.y + WALL.h * 0.5,
};

/* ---------------- chain ---------------- */
export const CHAIN_LINKS = (() => {
  const links: { y: number; vertical: boolean }[] = [];
  let i = 0;
  for (let y = 24; y < R - BALLR + 26; y += 42, i++) {
    links.push({ y, vertical: i % 2 === 1 });
  }
  return links;
})();

export const STREAKS = [0, 1, 2].map((k) => ({
  y: R - 62 + k * 44,
  x0: -96 - k * 6,
  len: 74 + k * 26,
  dy: 6 + k * 9,
  width: 2.6 - k * 0.5,
  opacity: 0.42 - k * 0.09,
}));

/* ---------------- motion ----------------
 * One quantity drives everything: the gap between ball and wall.
 * The ball position and the counter are both read off it, so the count
 * can only tick when the ball actually closes 3px of distance.
 */
export const GAP0 = 360;
const VD = 242.4;
const VF = 4;
const TAU = 1;

export const gapAt = (t: number) => {
  if (t >= 21.95) return 0;
  return GAP0 - (VF * t + VD * (1 - Math.exp(-t / TAU)));
};

const KCOUNT = 162 / Math.pow(GAP0, 1.35);

export const counterAt = (t: number): number | null => {
  if (t > 6.5) return null;
  return Math.round(KCOUNT * Math.pow(gapAt(t), 1.35));
};

export const angleAt = (t: number) => {
  if (t < 21.95) {
    return Math.asin(Math.max(-0.97, Math.min(0.97, (-235 - gapAt(t)) / 1180)));
  }
  return -0.199;
};

export const ballPos = (a: number) => ({
  x: PIVOT.x + R * Math.sin(a),
  y: PIVOT.y + R * Math.cos(a),
});

/** Where the chain meets the ball: 42% of the way from the crown to the
 *  radial contact point, so the lug sits on the shoulder. */
export const chainAngleAt = (t: number) => {
  const a = angleAt(t);
  const bp = ballPos(a);
  const apex = { x: bp.x, y: bp.y - BALLR };
  const rdx = PIVOT.x - bp.x;
  const rdy = PIVOT.y - bp.y;
  const rl = Math.hypot(rdx, rdy);
  const radial = {
    x: bp.x + (rdx / rl) * BALLR,
    y: bp.y + (rdy / rl) * BALLR,
  };
  const attach = {
    x: lerp(apex.x, radial.x, 0.42),
    y: lerp(apex.y, radial.y, 0.42),
  };
  const cdx = attach.x - PIVOT.x;
  const cdy = attach.y - PIVOT.y;
  return (Math.atan2(-cdx, cdy) * 180) / Math.PI;
};

export const streakOpacityAt = (t: number) => {
  const spd = Math.abs(angleAt(t + 0.08) - angleAt(Math.max(0, t - 0.08))) / 0.16;
  return clamp(spd * 16, 0.05, 0.85);
};

/* ---------------- HUD ---------------- */
export const timecodeAt = (t: number) => {
  const tc = 0.47 + (t < 4 ? t : 4 + 2 * (t - 4));
  const s = Math.floor(tc);
  const f = Math.floor((tc - s) * 30);
  return `REC 00:00:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`;
};

/* ---------------- copy beats ---------------- */
/** [in, out] in seconds, same windows as the original T table. */
export const BEATS = {
  c1: [7.0, 9.9],
  c2: [8.0, 10.0],
  c3: [8.05, 10.0],
  d1: [10.4, 13.0],
  d2: [11.05, 13.0],
  e1: [13.55, 15.7],
  e2: [14.3, 15.7],
  f1: [16.55, 20.02],
  f2: [17.1, 20.02],
  g1: [20.15, 21.7],
  g2: [20.45, 21.7],
  z1: [26.1, 29.8],
  z2: [26.45, 29.8],
} as const;

/** Scene beats, one-to-one with the source's T object. */
export const SCENE = {
  blueIn: 10.25,
  blueFull: 10.75,
  blueOut: 12.85,
  blueGone: 13.25,
  frameIn: 15.5,
  sceneOut: 15.72,
  phoneIn: 16.35,
  phoneUp: 16.95,
  scroll1: 17.85,
  scroll2: 19.15,
  phoneOut: 21.7,
  impact: 22.4,
  debrisOut: 24.95,
  logoIn: 25.05,
  wordIn: 25.2,
} as const;

export const CAPTION_WORDS = {
  c2: [
    { text: "You", t: 8.0 },
    { text: "just", t: 8.1 },
    { text: "watched", t: 8.22 },
    { text: "a", t: 8.34 },
    { text: "wrecking", t: 8.46 },
    { text: "ball", t: 8.9 },
  ],
  c3: [
    { text: "for", t: 8.05 },
    { text: "7", t: 8.18 },
    { text: "seconds.", t: 8.98 },
  ],
  d2: [
    { text: "that", t: 11.05 },
    { text: "was", t: 11.25 },
    { text: "never", t: 11.45 },
    { text: "there.", t: 11.65 },
  ],
} as const;
