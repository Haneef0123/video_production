import React from "react";
import { C, ToggleProps, clamp, lerp } from "./lib";

/**
 * A · Symbiote, Snow Globe, Mercury, Dot Matrix.
 *
 * Every toggle draws inside the same 900x420 frame: a pill track (x 40..860,
 * y 60..360) and a r=120 knob whose centre travels (160,210) -> (740,210).
 * Order: scene (clipped) -> rim -> knob -> knob detail.
 */

const PX = 40;
const PY = 60;
const PW = 820;
const PH = 300;
const PR = 150;

/** Knob centre for a given progress. */
const kx = (p: number) => 160 + p * 580;

const fract = (v: number) => v - Math.floor(v);
/** Deterministic hash-noise, 0..1. No Math.random anywhere. */
const rnd = (i: number, s: number) => fract(Math.abs(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453));
/** Eye openness 0..1 for a blink that lasts `dur` every `period` seconds. */
const lid = (t: number, period: number, dur: number, phase = 0) => {
  const m = (t + phase) % period;
  return m < dur ? Math.abs(Math.cos((Math.PI * m) / dur)) : 1;
};

const Rim: React.FC<{ stroke?: string; width?: number; opacity?: number }> = ({
  stroke = C.ink,
  width = 4,
  opacity = 1,
}) => (
  <rect
    x={PX}
    y={PY}
    width={PW}
    height={PH}
    rx={PR}
    fill="none"
    stroke={stroke}
    strokeWidth={width}
    opacity={opacity}
  />
);

/* ------------------------------------------------------------------ */
/* 1 · Symbiote — a black goo mass rides the knob, tendrils trailing.  */
/* ------------------------------------------------------------------ */

export const Symbiote: React.FC<ToggleProps> = ({ p, t }) => {
  const x = kx(p);
  /** The tail streams out only once the knob travels: coiled at rest, trailing when on. */
  const s0 = Math.sin(t * 1.25) * 10;
  const s1 = Math.sin(t * 1.05 + 1.9) * 12;
  const s2 = Math.sin(t * 1.45 + 3.4) * 8;
  const breathe = Math.sin(t * 1.15) * 3;
  const eL = lid(t, 3.7, 0.19, 0.4);
  const eR = lid(t, 4.4, 0.15, 2.1);

  const tailTip = { x: Math.max(80, x - 150 - 92 * p), y: 306 + s1 };
  const tailD = `M ${x - 148} 246 C ${x - 172 - 32 * p} ${266 + s0} ${x - 166 - 68 * p} ${
    310 + s2
  } ${tailTip.x} ${tailTip.y}`;

  return (
    <g>
      <defs>
        <radialGradient id="sym-card" cx="50%" cy="40%" r="76%">
          <stop offset="0" stopColor="#272230" />
          <stop offset="1" stopColor="#121016" />
        </radialGradient>
        <radialGradient id="sym-knob" cx="30%" cy="24%" r="84%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.55" stopColor="#F6F2E9" />
          <stop offset="1" stopColor="#DED7C8" />
        </radialGradient>
        <radialGradient id="sym-shade" cx="64%" cy="74%" r="66%">
          <stop offset="0.45" stopColor="#BFB6A4" stopOpacity={0} />
          <stop offset="1" stopColor="#BFB6A4" stopOpacity={0.6} />
        </radialGradient>
        <clipPath id="sym-clip">
          <rect x={PX} y={PY} width={PW} height={PH} rx={PR} />
        </clipPath>
      </defs>

      {/* near-black card */}
      <rect x={0} y={0} width={900} height={420} fill="url(#sym-card)" />
      <rect x={PX} y={PY} width={PW} height={PH} rx={PR} fill="#F4F1EA" />

      <g clipPath="url(#sym-clip)">
        {/* the goo mass: a crescent clinging to the knob, thinning into a tail */}
        <g fill="#121014">
          <ellipse cx={x - 118} cy={214} rx={82} ry={100 - breathe} />
          <ellipse cx={x - 114} cy={132} rx={58} ry={48} />
          <ellipse cx={x - 106} cy={296} rx={54} ry={44 + breathe} />
          <ellipse cx={x - 30} cy={210} rx={86} ry={104} />
        </g>

        {/* one strand of goo is being pulled off the mass */}
        <path d={tailD} fill="none" stroke="#121014" strokeWidth={17} strokeLinecap="round" />
        <circle cx={tailTip.x} cy={tailTip.y} r={13} fill="#121014" />

        {/* goo that drips past the knob */}
        <ellipse cx={x + 40} cy={342} rx={14} ry={15} fill="#121014" />
        <circle cx={x + 40} cy={330} r={11} fill="#121014" />
        <circle cx={x - 34} cy={352} r={9} fill="#121014" />

        {/* wet gloss on the mass */}
        <ellipse cx={x - 136} cy={124} rx={28} ry={11} fill="#FFFFFF" opacity={0.24} transform={`rotate(-24 ${x - 136} 124)`} />
        <ellipse cx={x - 156} cy={218} rx={11} ry={27} fill="#FFFFFF" opacity={0.14} />
        <circle cx={x - 122} cy={272} r={6} fill="#FFFFFF" opacity={0.2} />
      </g>

      <Rim />

      {/* knob: a clean light ball the goo is stuck to */}
      <circle cx={x} cy={210} r={120} fill="url(#sym-knob)" stroke={C.ink} strokeWidth={4} />
      <circle cx={x} cy={210} r={118} fill="url(#sym-shade)" />
      <ellipse cx={x - 112} cy={212} rx={26} ry={88} fill="#121014" opacity={0.12} />
      <path
        d={`M ${x - 100} ${250} A 106 106 0 0 1 ${x - 34} ${108}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={9}
        opacity={0.55}
        strokeLinecap="round"
      />
      <circle cx={x - 12} cy={116} r={13} fill="#FFFFFF" opacity={0.9} />
      <circle cx={x + 16} cy={132} r={5} fill="#FFFFFF" opacity={0.6} />

      {/* goo bridges that break the knob's outline so the two read as one body */}
      <g fill="#121014">
        <circle cx={x - 116} cy={110} r={25} />
        <circle cx={x - 124} cy={304} r={21} />
        <circle cx={x - 62} cy={100} r={20} />
        <circle cx={x - 150} cy={206} r={28} />
      </g>

      {/* eyes */}
      <ellipse cx={x + 14} cy={198} rx={15} ry={Math.max(1.4, 14 * eL)} fill={C.ink} />
      <ellipse cx={x + 62} cy={192} rx={13} ry={Math.max(1.4, 12 * eR)} fill={C.ink} />
      {eL > 0.55 && <circle cx={x + 10} cy={193} r={3.4} fill="#FBFAF6" />}
      {eR > 0.55 && <circle cx={x + 59} cy={187} r={3} fill="#FBFAF6" />}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 2 · Snow Globe — the track is the glass globe, lying on its side.   */
/* ------------------------------------------------------------------ */

const Pine: React.FC<{ x: number; base: number; h: number; w: number }> = ({ x, base, h, w }) => (
  <g stroke={C.ink} strokeWidth={3.4} strokeLinejoin="round">
    <rect x={x - 4} y={base - h * 0.16} width={8} height={h * 0.18} fill="#6A4A38" />
    <path d={`M ${x} ${base - h} L ${x + w * 0.56} ${base - h * 0.6} L ${x - w * 0.56} ${base - h * 0.6} Z`} fill="#2F6757" />
    <path d={`M ${x} ${base - h * 0.76} L ${x + w * 0.84} ${base - h * 0.28} L ${x - w * 0.84} ${base - h * 0.28} Z`} fill="#2F6757" />
    <path d={`M ${x} ${base - h * 0.5} L ${x + w} ${base} L ${x - w} ${base} Z`} fill="#2A5D4E" />
    <path d={`M ${x} ${base - h} L ${x + w * 0.26} ${base - h * 0.82} L ${x - w * 0.26} ${base - h * 0.82} Z`} fill="#FBF7EE" stroke="none" />
    <circle cx={x - w * 0.44} cy={base - h * 0.36} r={3.4} fill="#FBF7EE" stroke="none" />
    <circle cx={x + w * 0.4} cy={base - h * 0.32} r={3} fill="#FBF7EE" stroke="none" />
    <circle cx={x - w * 0.5} cy={base - h * 0.66} r={2.6} fill="#FBF7EE" stroke="none" />
  </g>
);

export const SnowGlobe: React.FC<ToggleProps> = ({ p, t }) => {
  const x = kx(p);

  return (
    <g>
      <defs>
        <linearGradient id="sg-sky" x1="0" y1={PY} x2="0" y2={PY + PH}>
          <stop offset="0" stopColor="#8A83C0" />
          <stop offset="0.3" stopColor="#C98BA0" />
          <stop offset="0.56" stopColor="#F0915F" />
          <stop offset="0.8" stopColor="#F6C98C" />
          <stop offset="1" stopColor="#FBE7C6" />
        </linearGradient>
        <radialGradient id="sg-glass" cx="36%" cy="24%" r="82%">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.34} />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0.1} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.04} />
        </radialGradient>
        <radialGradient id="sg-edge" cx="50%" cy="50%" r="50%">
          <stop offset="0.7" stopColor="#4A3A52" stopOpacity={0} />
          <stop offset="0.94" stopColor="#4A3A52" stopOpacity={0.28} />
          <stop offset="1" stopColor="#4A3A52" stopOpacity={0.4} />
        </radialGradient>
        <radialGradient id="sg-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFC46B" stopOpacity={0.55} />
          <stop offset="1" stopColor="#FFC46B" stopOpacity={0} />
        </radialGradient>
        <clipPath id="sg-clip">
          <rect x={PX} y={PY} width={PW} height={PH} rx={PR} />
        </clipPath>
      </defs>

      {/* grounding shadow on the card */}
      <ellipse cx={450} cy={374} rx={296} ry={11} fill="#2B2926" opacity={0.09} />

      <rect x={PX} y={PY} width={PW} height={PH} rx={PR} fill="url(#sg-sky)" />

      <g clipPath="url(#sg-clip)">
        {/* sun */}
        <circle cx={640} cy={196} r={86} fill="url(#sg-glow)" />
        <circle cx={640} cy={196} r={38} fill="#FFEFC4" opacity={0.92} />
        <circle cx={640} cy={196} r={38} fill="none" stroke="#FFD79A" strokeWidth={2} opacity={0.8} />

        {/* clouds */}
        <g fill="#FFFFFF" opacity={0.22}>
          <rect x={200} y={128} width={220} height={9} rx={4.5} />
          <rect x={420} y={158} width={150} height={7} rx={3.5} />
          <rect x={96} y={186} width={130} height={7} rx={3.5} />
        </g>

        {/* far hills */}
        <path
          d="M 40 288 C 140 258 210 292 300 278 C 390 264 430 290 520 280 C 610 270 700 292 860 274 L 860 360 L 40 360 Z"
          fill="#D79EA6"
          opacity={0.5}
        />

        {/* snow ground */}
        <path
          d="M 40 306 C 130 292 200 308 288 302 C 372 296 420 308 505 302 C 596 296 668 308 760 301 C 810 297 840 302 860 300 L 860 360 L 40 360 Z"
          fill="#FBF6EA"
        />
        <path
          d="M 40 330 C 120 318 190 332 270 328 C 360 324 430 334 520 330 C 620 325 700 336 800 330 C 830 328 848 330 860 329 L 860 360 L 40 360 Z"
          fill="#FFFDF7"
        />

        <Pine x={560} base={304} h={96} w={33} />
        <Pine x={700} base={300} h={72} w={25} />
        <Pine x={486} base={300} h={54} w={19} />

        {/* the house */}
        <g stroke={C.ink} strokeWidth={3.4} strokeLinejoin="round">
          <rect x={316} y={230} width={14} height={24} fill="#B0563F" />
          <rect x={252} y={256} width={76} height={46} fill="#F7EFE1" />
          <path d="M 240 258 L 290 220 L 340 258 Z" fill="#C6604B" />
          <path d="M 240 258 L 290 220 L 340 258" fill="none" strokeWidth={7} stroke="#FBF7EE" />
          <rect x={262} y={280} width={15} height={22} fill="#C6604B" strokeWidth={3} />
          <circle cx={277} cy={292} r={1.8} fill={C.ink} stroke="none" />
          {/* warm windows */}
          <rect x={288} y={268} width={14} height={14} fill="#FFD489" strokeWidth={3} />
          <rect x={310} y={268} width={14} height={14} fill="#FFD489" strokeWidth={3} />
          <path d="M 295 268 L 295 282 M 288 275 L 302 275" stroke={C.ink} strokeWidth={2} />
          <path d="M 317 268 L 317 282 M 310 275 L 324 275" stroke={C.ink} strokeWidth={2} />
        </g>
        <circle cx={295} cy={275} r={26} fill="url(#sg-glow)" opacity={0.75} />
        <circle cx={317} cy={275} r={26} fill="url(#sg-glow)" opacity={0.75} />
        <ellipse cx={290} cy={302} rx={54} ry={8} fill="#FFFDF7" />

        {/* falling snow */}
        <g fill="#FFFFFF">
          {Array.from({ length: 34 }).map((_, i) => {
            const sx = 58 + rnd(i, 1) * 786;
            const sp = 11 + rnd(i, 2) * 24;
            const y = 66 + ((rnd(i, 3) * 240 + t * sp) % 244);
            const sw = Math.sin(t * 1.15 + i * 1.7) * (5 + rnd(i, 4) * 9);
            const r = 2.4 + rnd(i, 5) * 3.6;
            return <circle key={i} cx={sx + sw} cy={y} r={r} opacity={0.5 + rnd(i, 6) * 0.5} />;
          })}
        </g>

        {/* glass shine across the globe */}
        <g stroke="#FFFFFF" fill="none" strokeLinecap="round">
          <path d="M 96 148 C 240 84 520 68 764 100" strokeWidth={22} opacity={0.16} />
          <path d="M 128 176 C 268 122 470 108 660 128" strokeWidth={6} opacity={0.24} />
          <path d="M 700 322 C 780 306 826 286 850 262" strokeWidth={7} opacity={0.18} />
        </g>
      </g>

      <Rim />
      <rect
        x={PX + 7}
        y={PY + 7}
        width={PW - 14}
        height={PH - 14}
        rx={PR - 7}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2.5}
        opacity={0.4}
      />

      {/* the glass ball knob */}
      <circle cx={x} cy={210} r={120} fill="url(#sg-glass)" />
      <circle cx={x} cy={210} r={120} fill="url(#sg-edge)" />
      <circle cx={x} cy={210} r={120} fill="none" stroke={C.ink} strokeWidth={4} />
      <circle cx={x} cy={210} r={109} fill="none" stroke="#FFFFFF" strokeWidth={3.4} opacity={0.6} />
      <ellipse cx={x - 42} cy={146} rx={44} ry={25} fill="#FFFFFF" opacity={0.8} transform={`rotate(-34 ${x - 42} 146)`} />
      <circle cx={x - 8} cy={112} r={9} fill="#FFFFFF" opacity={0.95} />
      <path
        d={`M ${x - 84} ${288} A 106 106 0 0 0 ${x + 40} ${312}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={7}
        opacity={0.34}
        strokeLinecap="round"
      />
      <path
        d={`M ${x - 112} ${236} A 116 116 0 0 1 ${x - 62} ${104}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={3.4}
        opacity={0.45}
        strokeLinecap="round"
      />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 3 · Mercury — chrome droplet necks out and merges with the far one. */
/* ------------------------------------------------------------------ */

const DROP = { x: 734, y: 268, r: 54 };
const f1 = (n: number) => n.toFixed(1);

/** Metaball neck between the knob and the far droplet; null when far apart. */
const neckPath = (x: number): { d: string; a: number } | null => {
  const cx = x;
  const cy = 210;
  const dx = DROP.x - cx;
  const dy = DROP.y - cy;
  const d = Math.hypot(dx, dy);
  const g = clamp((302 - d) / 104);
  if (g < 0.16) return null;

  const ux = dx / d;
  const uy = dy / d;
  const nx = -uy;
  const ny = ux;
  const a = { x: cx + ux * 88, y: cy + uy * 88 };
  const b = { x: DROP.x - ux * 26, y: DROP.y - uy * 26 };
  const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 18 };

  const w0 = lerp(34, 78, g);
  const w1 = lerp(26, 50, g);
  const N = 14;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const px = (1 - s) * (1 - s) * a.x + 2 * (1 - s) * s * c.x + s * s * b.x;
    const py = (1 - s) * (1 - s) * a.y + 2 * (1 - s) * s * c.y + s * s * b.y;
    const w = (w0 * (1 - s) + w1 * s) * (1 - 0.55 * Math.sin(Math.PI * s));
    left.push(`${f1(px + nx * w)} ${f1(py + ny * w)}`);
    right.push(`${f1(px - nx * w)} ${f1(py - ny * w)}`);
  }
  return { d: `M ${left[0]} L ${left.slice(1).join(" L ")} L ${right.reverse().join(" L ")} Z`, a: clamp((g - 0.12) / 0.3) };
};

/** Chrome ball: hard environment bands plus crisp studio reflections. */
const ChromeBall: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  const bands = [
    { a: -1.04, b: -0.5, fill: "#E8F1F8" },
    { a: -0.5, b: -0.15, fill: "#B9CCDA" },
    { a: -0.15, b: 0.13, fill: "#8296A8" },
    { a: 0.13, b: 0.42, fill: "#2B3945" },
    { a: 0.42, b: 0.64, fill: "#1D2833" },
    { a: 0.64, b: 0.88, fill: "#46596B" },
    { a: 0.88, b: 1.04, fill: "#CBDCE8" },
  ];
  const bow = r * 0.12;
  const curve = (fr: number) => `M ${x - r} ${y + fr * r} Q ${x} ${y + fr * r + bow} ${x + r} ${y + fr * r}`;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#93A9BA" />
      {bands.map((bnd, i) => (
        <path
          key={i}
          d={`${curve(bnd.a)} L ${x + r} ${y + bnd.b * r} Q ${x} ${y + bnd.b * r + bow} ${x - r} ${y + bnd.b * r} Z`}
          fill={bnd.fill}
        />
      ))}
      {/* key light, upper left */}
      <path
        d={`M ${x - r * 0.8} ${y - r * 0.02} A ${r * 0.82} ${r * 0.82} 0 0 1 ${x - r * 0.1} ${y - r * 0.8} L ${x - r * 0.19} ${y - r * 0.58} A ${r * 0.6} ${r * 0.6} 0 0 0 ${x - r * 0.57} ${y + r * 0.02} Z`}
        fill="#FFFFFF"
        opacity={0.95 * k}
      />
      {/* softbox strip + spark */}
      <ellipse
        cx={x + r * 0.12}
        cy={y - r * 0.74}
        rx={r * 0.22}
        ry={r * 0.07}
        fill="#FFFFFF"
        opacity={0.9 * k}
        transform={`rotate(-16 ${x + r * 0.12} ${y - r * 0.74})`}
      />
      <ellipse
        cx={x - r * 0.52}
        cy={y - r * 0.34}
        rx={r * 0.06}
        ry={r * 0.19}
        fill="#FFFFFF"
        opacity={0.5 * k}
        transform={`rotate(30 ${x - r * 0.52} ${y - r * 0.34})`}
      />
      <circle cx={x - r * 0.26} cy={y - r * 0.56} r={r * 0.045} fill="#FFFFFF" opacity={0.95 * k} />
      {/* bounce along the bottom rim */}
      <path
        d={`M ${x - r * 0.62} ${y + r * 0.7} A ${r * 0.92} ${r * 0.92} 0 0 0 ${x + r * 0.62} ${y + r * 0.68}`}
        fill="none"
        stroke="#F2FAFF"
        strokeWidth={r * 0.06}
        opacity={0.55 * k}
        strokeLinecap="round"
      />
    </g>
  );
};

export const Mercury: React.FC<ToggleProps> = ({ p, t }) => {
  const x = kx(p);
  const neck = neckPath(x);
  const shimmer = 0.5 + 0.5 * Math.sin(t * 2.1);
  const bob = Math.sin(t * 1.3) * 2;
  const uid = `mc-${Math.round(p * 1000)}`;

  return (
    <g>
      <defs>
        <linearGradient id="mc-track" x1="0" y1={PY} x2="0" y2={PY + PH}>
          <stop offset="0" stopColor="#273A4A" />
          <stop offset="0.32" stopColor="#426079" />
          <stop offset="0.66" stopColor="#6F8CA4" />
          <stop offset="1" stopColor="#AFC5D3" />
        </linearGradient>
        <linearGradient id="mc-neck" gradientUnits="userSpaceOnUse" x1="450" y1="58" x2="450" y2="368">
          <stop offset="0" stopColor="#B9CCDA" />
          <stop offset="0.4" stopColor="#8296A8" />
          <stop offset="0.55" stopColor="#2B3945" />
          <stop offset="0.8" stopColor="#31424F" />
          <stop offset="1" stopColor="#7B90A2" />
        </linearGradient>
        <radialGradient id="mc-amb" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#CFE2F0" stopOpacity={0.25} />
          <stop offset="1" stopColor="#CFE2F0" stopOpacity={0} />
        </radialGradient>
        <clipPath id="mc-clip">
          <rect x={PX} y={PY} width={PW} height={PH} rx={PR} />
        </clipPath>
        <clipPath id={`${uid}-knob`}>
          <circle cx={x} cy={210} r={120} />
        </clipPath>
        <clipPath id={`${uid}-drop`}>
          <circle cx={DROP.x} cy={DROP.y} r={DROP.r} />
        </clipPath>
      </defs>

      <rect x={PX} y={PY} width={PW} height={PH} rx={PR} fill="url(#mc-track)" />

      <g clipPath="url(#mc-clip)">
        <circle cx={760} cy={230} r={250} fill="url(#mc-amb)" />
        {/* brushed steel sheen */}
        <g stroke="#E6EFF6" fill="none" strokeLinecap="round">
          <path d="M 70 122 C 300 108 620 118 830 108" strokeWidth={3} opacity={0.12} />
          <path d="M 70 296 C 320 306 600 292 830 300" strokeWidth={4} opacity={0.1} />
          <path d="M 70 210 C 240 200 300 202 380 208" strokeWidth={2} opacity={0.08} />
        </g>

        {/* wet floor + beads */}
        <path d="M 40 344 C 240 336 520 348 860 340 L 860 360 L 40 360 Z" fill="#A9BECD" opacity={0.26} />
        <ellipse cx={736} cy={344} rx={66} ry={9} fill="#C8D8E4" opacity={0.32} />
        <circle cx={702} cy={346} r={12} fill="#93A9BA" stroke={C.ink} strokeWidth={3} />
        <circle cx={656} cy={350} r={7} fill="#93A9BA" stroke={C.ink} strokeWidth={3} />
        <circle cx={806} cy={344} r={9} fill="#93A9BA" stroke={C.ink} strokeWidth={3} />

        {/* far droplet + neck + knob: ink silhouette pass, then chrome pass */}
        {neck && (
          <g opacity={neck.a}>
            <path d={neck.d} fill={C.ink} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          </g>
        )}
        <circle cx={DROP.x} cy={DROP.y} r={DROP.r - 2} fill={C.ink} stroke={C.ink} strokeWidth={8} />
        <circle cx={x} cy={210} r={118} fill={C.ink} stroke={C.ink} strokeWidth={8} />

        {neck && <path d={neck.d} fill="url(#mc-neck)" opacity={neck.a} />}
        <g clipPath={`url(#${uid}-drop)`}>
          <ChromeBall x={DROP.x} y={DROP.y + bob * 0.5} r={DROP.r} k={0.92} />
        </g>
        <g clipPath={`url(#${uid}-knob)`}>
          <ChromeBall x={x} y={210 + bob} r={120} k={1} />
        </g>

        {/* thin sheen travelling along the neck */}
        {neck && (
          <path
            d={`M ${x + 74} ${192} Q ${(x + DROP.x) / 2} ${206} ${DROP.x - 26} ${252}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={4}
            opacity={0.3 * neck.a}
            strokeLinecap="round"
          />
        )}

        {/* reflections of both on the floor */}
        <ellipse cx={x} cy={344} rx={86} ry={7} fill="#DCE9F3" opacity={0.26} />
        <ellipse cx={DROP.x} cy={330} rx={30} ry={5} fill="#DCE9F3" opacity={0.26} />

        {/* sparkle that drifts across the knob */}
        <circle cx={x - 26 + shimmer * 12} cy={104 + bob} r={5} fill="#FFFFFF" opacity={0.5 + shimmer * 0.4} />
      </g>

      <Rim />
      {/* steel bezel so the track reads as a pill on any card colour */}
      <rect
        x={PX + 5}
        y={PY + 5}
        width={PW - 10}
        height={PH - 10}
        rx={PR - 5}
        fill="none"
        stroke="#D7E5EF"
        strokeWidth={3}
        opacity={0.85}
      />
      <rect
        x={PX + 10}
        y={PY + 10}
        width={PW - 20}
        height={PH - 20}
        rx={PR - 10}
        fill="none"
        stroke={C.ink}
        strokeWidth={1.6}
        opacity={0.35}
      />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 4 · Dot Matrix — a sphere of 60 violet dots, rings counter-rotating. */
/* ------------------------------------------------------------------ */

/** Latitude bands of the dot sphere: y offset, half-width and dot count. */
const BANDS = [
  { dy: -84, hw: 54, n: 5 },
  { dy: -60, hw: 80, n: 7 },
  { dy: -36, hw: 93, n: 8 },
  { dy: -12, hw: 99, n: 9 },
  { dy: 12, hw: 99, n: 9 },
  { dy: 36, hw: 93, n: 8 },
  { dy: 60, hw: 80, n: 7 },
  { dy: 84, hw: 54, n: 5 },
];

export const DotMatrix: React.FC<ToggleProps> = ({ p, t }) => {
  const x = kx(p);
  const spin = p * 2.6 + t * 0.8;
  const uid = `dm-${Math.round(p * 1000)}`;
  const dots: React.ReactNode[] = [];
  let i = 0;
  BANDS.forEach((band, j) => {
    for (let k = 0; k < band.n; k++) {
      const u = band.n === 1 ? 0 : (k / (band.n - 1)) * 2 - 1;
      const th = Math.asin(clamp(u * 0.96, -1, 1));
      // a phase wave runs through the lattice: dots slide along their row and swell
      const wave = Math.sin(spin + th * 1.7 + j * 0.44);
      const th2 = th + 0.15 * wave;
      const depth = Math.cos(th2) - 0.16 * (band.dy / 84);
      const d01 = clamp(0.5 + 0.5 * depth, 0, 1);
      dots.push(
        <circle
          key={i++}
          cx={x + band.hw * Math.sin(th2)}
          cy={210 + band.dy}
          r={4.2 + 4.9 * d01 + 1.5 * wave}
          fill={depth > 0.05 + 0.35 * wave ? "#D3C8FF" : "#6E5AC6"}
          opacity={0.42 + 0.58 * d01}
        />,
      );
    }
  });

  return (
    <g>
      <defs>
        <radialGradient id="dm-track" cx="50%" cy="42%" r="70%">
          <stop offset="0" stopColor="#241C3A" />
          <stop offset="1" stopColor="#0F0B18" />
        </radialGradient>
        <radialGradient id="dm-sphere" cx="34%" cy="26%" r="82%">
          <stop offset="0" stopColor="#54447F" />
          <stop offset="0.5" stopColor="#2C2248" />
          <stop offset="1" stopColor="#150F26" />
        </radialGradient>
        <clipPath id="dm-clip">
          <rect x={PX} y={PY} width={PW} height={PH} rx={PR} />
        </clipPath>
        <clipPath id={`${uid}-ball`}>
          <circle cx={x} cy={210} r={119} />
        </clipPath>
      </defs>

      <rect x={PX} y={PY} width={PW} height={PH} rx={PR} fill="url(#dm-track)" />

      <g clipPath="url(#dm-clip)">
        {/* faint orbit rings left in the track */}
        <g fill="none" stroke="#8E7BF0" opacity={0.14}>
          <circle cx={238} cy={210} r={112} strokeWidth={1.5} />
          <circle cx={662} cy={210} r={112} strokeWidth={1.5} />
        </g>
        <g fill="#8E7BF0" opacity={0.4}>
          {Array.from({ length: 16 }).map((_, n) => {
            const a = (n / 16) * Math.PI * 2 + t * 0.12;
            return <circle key={n} cx={450 + Math.cos(a) * 352} cy={210 + Math.sin(a) * 128} r={2.6} />;
          })}
        </g>
      </g>

      <Rim />
      <rect
        x={PX + 5}
        y={PY + 5}
        width={PW - 10}
        height={PH - 10}
        rx={PR - 5}
        fill="none"
        stroke="#BCACFF"
        strokeWidth={2.4}
        opacity={0.5}
      />

      {/* knob sphere */}
      <circle cx={x} cy={210} r={120} fill="url(#dm-sphere)" stroke={C.ink} strokeWidth={4} />
      <g clipPath={`url(#${uid}-ball)`}>
        <ellipse cx={x + 54} cy={286} rx={84} ry={62} fill="#0D0818" opacity={0.55} />
        <ellipse cx={x - 40} cy={148} rx={70} ry={50} fill="#8E7BF0" opacity={0.12} />
      </g>
      <circle cx={x} cy={210} r={116} fill="none" stroke="#8E7BF0" strokeWidth={1.8} opacity={0.4} />

      <g>{dots}</g>

      {/* rim light, lower right */}
      <path
        d={`M ${x + 96} ${272} A 112 112 0 0 1 ${x + 34} ${318}`}
        fill="none"
        stroke="#A594FF"
        strokeWidth={4}
        opacity={0.5}
        strokeLinecap="round"
      />
      <path
        d={`M ${x - 102} ${152} A 114 114 0 0 1 ${x - 10} ${96}`}
        fill="none"
        stroke="#D6CCFF"
        strokeWidth={2.6}
        opacity={0.5}
        strokeLinecap="round"
      />
    </g>
  );
};
