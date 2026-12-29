import React from "react";
import { C, ToggleProps, clamp, lerp, ramp } from "./lib";

/** C · Origami, Eclipse, Sleepy Blob. */

const INK = C.ink;
const PILL = { x: 40, y: 60, w: 820, h: 300, r: 150 };
const KR = 120;
const KX = (p: number) => 160 + p * 580;

const rad = (d: number) => (d * Math.PI) / 180;
const polar = (cx: number, cy: number, deg: number, r: number): [number, number] => [
  cx + Math.cos(rad(deg)) * r,
  cy + Math.sin(rad(deg)) * r,
];
const poly = (pts: readonly (readonly [number, number])[]) =>
  pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");

/** Pill: the scene is clipped, then the rim, then each toggle draws its knob on top. */
const Frame: React.FC<{ id: string; fill: string; children?: React.ReactNode }> = ({ id, fill, children }) => (
  <>
    <defs>
      <clipPath id={id}>
        <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} />
      </clipPath>
    </defs>
    <g clipPath={`url(#${id})`}>
      <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} fill={fill} />
      {children}
    </g>
    <rect
      x={PILL.x}
      y={PILL.y}
      width={PILL.w}
      height={PILL.h}
      rx={PILL.r}
      fill="none"
      stroke={INK}
      strokeWidth={4}
    />
  </>
);

/* ------------------------------------------------------------------ */
/* 1 · Origami                                                        */
/* ------------------------------------------------------------------ */

const GROUND = "#EFDBBA";
const GROUND_LO = "#E3C9A2";
const GROUND_HI = "#F8E9CF";
const TABLE = "#DDC49C";

const PAPER = "#FCF5E7";
const PAPER_HI = "#FFFDF6";
const PAPER_LO = "#EED6AE";
const PAPER_MID = "#E6CBA2";

const Crane: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  const cx = 448;
  const cy = 250;
  const s = 1 + 0.02 * p;
  const lift = 10 * p + Math.sin(t * 1.25) * 2.2;
  // wing tip: lying along the back when off, swept up and back when on
  const tipX = lerp(40, 96, p);
  const tipY = lerp(-70, -136, p);
  const tX = lerp(96, 132, p);
  const tY = lerp(-22, -52, p);

  return (
    <g transform={`translate(${cx} ${cy.toFixed(1)}) scale(${s.toFixed(3)}) translate(0 ${(-lift).toFixed(1)})`}>
      {/* far wing */}
      <path
        d={`M -34 -17 L 26 -15 L ${(tipX - 14).toFixed(1)} ${(tipY - 12).toFixed(1)} L ${(tX - 8).toFixed(1)} ${(tY - 12).toFixed(1)} Z`}
        fill={PAPER_MID}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* near wing, folded in two facets */}
      <path
        d={`M -26 -17 L 8 -16 L ${tipX.toFixed(1)} ${tipY.toFixed(1)} Z`}
        fill={PAPER_HI}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d={`M 8 -16 L 44 -15 L ${tX.toFixed(1)} ${tY.toFixed(1)} L ${tipX.toFixed(1)} ${tipY.toFixed(1)} Z`}
        fill="#F5E2C4"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* tail */}
      <path
        d="M 42 -8 L 120 -46 L 114 -26 L 30 4 Z"
        fill={PAPER_MID}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* neck + folded head */}
      <path
        d="M -44 -8 L -96 -88 L -84 -98 L -28 -22 Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path
        d="M -84 -98 L -124 -90 L -94 -76 L -98 -90 Z"
        fill={PAPER_HI}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <circle cx={-92} cy={-91} r={4.4} fill={INK} />
      {/* body */}
      <path
        d="M -72 6 L -38 -16 L 18 -18 L 52 0 L 24 22 L -30 24 Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M 18 -18 L 52 0 L 24 22 Z" fill={PAPER_LO} stroke={INK} strokeWidth={3} strokeLinejoin="round" opacity={0.95} />
      {/* shadowed underside of the folded body */}
      <path d="M -30 24 L -72 6 L 24 22 Z" fill="#E4CB9F" opacity={0.55} />
      <path d="M -38 -16 L -30 24" stroke={INK} strokeWidth={3} opacity={0.38} strokeLinecap="round" />
      <path d="M 24 22 L 48 12" stroke={INK} strokeWidth={3} opacity={0.34} strokeLinecap="round" />
      <path d="M -72 6 L 24 22" stroke={INK} strokeWidth={3} opacity={0.22} strokeLinecap="round" />
    </g>
  );
};

const Scrap: React.FC<{ x: number; y: number; r: number; ph: number; t: number; flip?: boolean }> = ({
  x,
  y,
  r,
  ph,
  t,
  flip,
}) => {
  const dy = Math.sin(t * 0.8 + ph) * 6;
  const rot = Math.sin(t * 0.55 + ph) * 10 + (flip ? 30 : -14);
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y + dy).toFixed(1)}) rotate(${rot.toFixed(1)})`}>
      <path
        d={`M ${-r} ${r * 0.5} L ${r} ${-r * 0.4} L ${r * 0.5} ${r * 0.85} Z`}
        fill={PAPER_HI}
        stroke={INK}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </g>
  );
};

export const Origami: React.FC<ToggleProps> = ({ p, t }) => {
  const kid = "tglc-orig-knob";
  return (
    <g>
      <Frame id="tglc-orig" fill={GROUND}>
        {/* folded-paper world: two huge facets + creases */}
        <path d="M 430 40 L 250 380 L 40 380 L 40 40 Z" fill={GROUND_LO} opacity={0.55} />
        <path d="M 620 40 L 780 380 L 900 380 L 900 40 Z" fill={GROUND_HI} opacity={0.8} />
        <path d="M 430 40 L 250 380" stroke={INK} strokeWidth={3} opacity={0.16} />
        <path d="M 620 40 L 780 380" stroke={INK} strokeWidth={3} opacity={0.14} />
        {/* paper sun on the right */}
        <circle cx={690} cy={166} r={62} fill={GROUND_HI} />
        <circle cx={690} cy={166} r={62} fill="none" stroke={INK} strokeWidth={3} opacity={0.3} />
        <path d="M 628 166 A 62 62 0 0 0 752 166" fill="#E7CEA6" opacity={0.85} />
        <path d="M 628 166 L 752 166" stroke={INK} strokeWidth={3} opacity={0.22} />
        {/* paper table */}
        <path d="M 40 380 L 40 334 Q 200 312 392 330 Q 570 346 706 316 Q 790 298 860 314 L 860 380 Z" fill={TABLE} />
        <path
          d="M 40 334 Q 200 312 392 330 Q 570 346 706 316 Q 790 298 860 314"
          fill="none"
          stroke={INK}
          strokeWidth={3}
          opacity={0.3}
        />
        {/* soft shadow the crane hovers over */}
        <ellipse cx={452} cy={332} rx={112} ry={12} fill={INK} opacity={0.13} />
        <Scrap x={556} y={116} r={15} ph={0.4} t={t} />
        <Scrap x={604} y={304} r={12} ph={2.1} t={t} flip />
        <Scrap x={334} y={128} r={11} ph={3.6} t={t} flip />
        <Crane p={p} t={t} />
      </Frame>

      {/* folded-paper knob */}
      <g transform={`translate(${KX(p).toFixed(2)} 210)`}>
        <defs>
          <clipPath id={kid}>
            <circle cx={0} cy={0} r={KR} />
          </clipPath>
        </defs>
        <circle cx={0} cy={0} r={KR} fill={PAPER_HI} stroke={INK} strokeWidth={4} />
        <g clipPath={`url(#${kid})`}>
          <path d="M 0 0 L 0 -126 A 126 126 0 0 1 109 63 Z" fill={PAPER_LO} />
          <path d="M 0 0 L -109 63 A 126 126 0 0 1 -109 -63 Z" fill="#F9EDDC" />
          <path d="M 0 0 L -109 -63 A 126 126 0 0 1 0 -126 Z" fill={PAPER_HI} />
          <path d="M 0 0 L 109 63 L 40 104 Z" fill={C.peachL} />
          <path d="M 0 0 L 0 -126" stroke={INK} strokeWidth={3} opacity={0.32} />
          <path d="M 0 0 L 109 63" stroke={INK} strokeWidth={3} opacity={0.32} />
          <path d="M 0 0 L -109 63" stroke={INK} strokeWidth={3} opacity={0.32} />
          <path d="M 0 0 L -109 -63" stroke={INK} strokeWidth={3} opacity={0.3} />
          <path d="M 40 104 L 109 63" stroke={INK} strokeWidth={3} opacity={0.3} />
          <circle cx={-54} cy={-56} r={8} fill={C.peach} opacity={0.8} />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 2 · Eclipse                                                        */
/* ------------------------------------------------------------------ */

const PLUM = "#1D1327";
const PLUM_2 = "#2C1D3E";
const GOLD = "#F2C46B";

const starPath = (x: number, y: number, r: number) => {
  const k = r * 0.26;
  return `M ${x} ${y - r} Q ${x + k} ${y - k} ${x + r} ${y} Q ${x + k} ${y + k} ${x} ${y + r} Q ${x - k} ${y + k} ${x - r} ${y} Q ${x - k} ${y - k} ${x} ${y - r} Z`;
};

const STARS: [number, number, number, number][] = [
  [548, 306, 9, 0.2],
  [604, 334, 6, 2.2],
  [486, 288, 5, 3.9],
  [462, 338, 4.5, 5.3],
];

export const Eclipse: React.FC<ToggleProps> = ({ p, t }) => {
  const flare = ramp(p, 0.55, 1);
  const sx = 345;
  const sy = 208;
  const sunR = 92;
  const mx = lerp(602, sx, p);
  const my = lerp(162, sy, p);
  const moonR = 96;

  const rays = Array.from({ length: 28 }, (_, i) => {
    const a = i * 12.857 + t * 2.2;
    const big = i % 4 === 0;
    const len = 16 + (big ? 30 : 6) + Math.sin(i * 2.1) * 6 + flare * (big ? 58 : 30);
    return { a, len, op: (big ? 0.6 : 0.3) + flare * 0.36 };
  });

  return (
    <g>
      <Frame id="tglc-ecl" fill={PLUM}>
        <ellipse cx={sx} cy={300} rx={420} ry={150} fill={PLUM_2} opacity={0.45} />
        {STARS.map(([x, y, r, ph], i) => {
          const dy = Math.sin(t * 0.8 + ph) * 5;
          const dx = Math.sin(t * 0.45 + ph * 1.7) * 3;
          const op = 0.3 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + ph * 2.1));
          return (
            <path key={i} d={starPath(x + dx, y + dy, r)} fill={i === 0 ? "#FFF6E2" : GOLD} opacity={op} />
          );
        })}

        {/* corona */}
        {rays.map(({ a, len, op }, i) => (
          <path
            key={i}
            d={`M ${poly([
              polar(sx, sy, a - 3.4, sunR - 2),
              polar(sx, sy, a, sunR + len),
              polar(sx, sy, a + 3.4, sunR - 2),
            ])} Z`}
            fill={GOLD}
            opacity={op}
          />
        ))}
        <circle cx={sx} cy={sy} r={sunR - 1} fill="none" stroke={GOLD} strokeWidth={6} opacity={0.55 + flare * 0.4} />
        <circle cx={sx} cy={sy} r={sunR + 20} fill="none" stroke={GOLD} strokeWidth={2.5} opacity={0.16 + flare * 0.22} />

        {/* black sun */}
        <circle cx={sx} cy={sy} r={sunR} fill="#08050D" />

        {/* moon */}
        <circle cx={mx} cy={my} r={moonR} fill="#261939" stroke="#4C3769" strokeWidth={4} />
        <circle cx={mx - 28} cy={my - 30} r={15} fill="#31224A" opacity={0.75} />
        <circle cx={mx + 26} cy={my + 22} r={11} fill="#31224A" opacity={0.65} />
        <circle cx={mx - 12} cy={my + 34} r={7} fill="#31224A" opacity={0.5} />

        {/* totality rim */}
        <circle cx={sx} cy={sy} r={moonR + 7} fill="none" stroke={GOLD} strokeWidth={5} opacity={ramp(p, 0.84, 1)} />
        <circle cx={sx} cy={sy} r={moonR + 11} fill="none" stroke="#FFF1CE" strokeWidth={1.8} opacity={ramp(p, 0.93, 1) * 0.85} />
      </Frame>

      {/* gold knob with a small eclipse on it */}
      <g transform={`translate(${KX(p).toFixed(2)} 210)`}>
        <defs>
          <clipPath id="tglc-ecl-knob">
            <circle cx={0} cy={0} r={KR} />
          </clipPath>
        </defs>
        <circle cx={0} cy={0} r={KR} fill={GOLD} stroke={INK} strokeWidth={4} />
        <g clipPath="url(#tglc-ecl-knob)">
          <circle cx={30} cy={40} r={130} fill="#E9B551" />
          <circle cx={30} cy={40} r={130} fill="none" stroke="#D9A33F" strokeWidth={3} opacity={0.6} />
          <circle cx={-26} cy={-22} r={58} fill={PLUM} />
          <circle cx={-26} cy={-22} r={58} fill="none" stroke="#4A3663" strokeWidth={3} />
          <path d={starPath(42, 48, 19)} fill="#FFF4DA" opacity={0.45 + clamp(p) * 0.5} />
          <path d={starPath(38, 42, 10)} fill="#FFFFFF" opacity={0.5 + clamp(p) * 0.45} />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 3 · Sleepy Blob                                                    */
/* ------------------------------------------------------------------ */

const BLOB = "#A6E3BF";
const BLOB_HI = "#CDF2DB";
const BLOB_LO = "#8FD9A8";

const zD = (x: number, y: number, s: number) => `M ${x} ${y} h ${17 * s} l ${-17 * s} ${19 * s} h ${17 * s}`;

const Blob: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  const k = ramp(p, 0.12, 0.88);
  const breath = 1 + 0.022 * Math.sin(t * 1.75);
  const er = 2.6 + 13 * k;

  return (
    <g>
      <g transform={`translate(390 334) scale(${breath.toFixed(4)} ${(2 - breath).toFixed(4)}) translate(-390 -334)`}>
        {/* ground shadow */}
        <ellipse cx={388} cy={330} rx={104} ry={15} fill="#E7B79C" opacity={0.45} />
        {/* body */}
        <path
          d="M 262 330 C 258 300 262 258 280 224 C 300 186 334 158 376 152 C 420 146 458 172 478 210 C 496 244 506 292 502 330 Z"
          fill={BLOB}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path
          d="M 366 158 C 404 150 434 170 452 204 C 466 232 474 282 470 330"
          fill="none"
          stroke={BLOB_LO}
          strokeWidth={12}
          opacity={0.45}
          strokeLinecap="round"
        />
        <path
          d="M 330 172 C 344 160 356 154 370 152"
          fill="none"
          stroke={BLOB_HI}
          strokeWidth={12}
          opacity={0.9}
          strokeLinecap="round"
        />
        {/* blush */}
        <ellipse cx={308} cy={272} rx={22} ry={13} fill={C.peach} opacity={0.5 * k} />
        <ellipse cx={456} cy={272} rx={22} ry={13} fill={C.peach} opacity={0.5 * k} />
        {/* eyes */}
        <ellipse cx={344} cy={238} rx={16} ry={er} fill={INK} />
        <ellipse cx={422} cy={238} rx={16} ry={er} fill={INK} />
        <circle cx={339} cy={233} r={4.6} fill={C.white} opacity={k} />
        <circle cx={417} cy={233} r={4.6} fill={C.white} opacity={k} />
        {/* closed lashes */}
        {/* smile */}
        <path
          d="M 366 274 q 17 16 34 0"
          fill="none"
          stroke={INK}
          strokeWidth={7}
          strokeLinecap="round"
          opacity={ramp(p, 0.5, 0.88)}
        />
      </g>
      {/* z's, fading out as it wakes */}
      {[0, 1].map((i) => {
        const prog = (t * 0.3 + i * 0.5) % 1;
        const op = Math.min(1, Math.sin(prog * Math.PI) * 2.2) * (1 - ramp(p, 0.08, 0.62));
        const s = 0.85 + prog * 0.55;
        return (
          <path
            key={i}
            d={zD(534 + prog * 20, 200 - prog * 80, s)}
            fill="none"
            stroke={INK}
            strokeWidth={8 * s}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={op * 0.92}
          />
        );
      })}
      {/* drifting pastel bubbles */}
      {[
        [604, 128, 16, 0.6],
        [646, 190, 11, 2.4],
        [580, 244, 8, 4.1],
      ].map(([x, y, r, ph], i) => (
        <g key={i} opacity={0.55 - i * 0.1}>
          <circle
            cx={x + Math.sin(t * 0.6 + ph) * 5}
            cy={y + Math.sin(t * 0.9 + ph) * 7}
            r={r}
            fill={i === 1 ? C.violet : C.mint}
            opacity={1 - ramp(p, 0.3, 0.95)}
          />
          <circle
            cx={x + Math.sin(t * 0.6 + ph) * 5 - r * 0.3}
            cy={y + Math.sin(t * 0.9 + ph) * 7 - r * 0.35}
            r={r * 0.28}
            fill={C.white}
            opacity={0.7 * (1 - ramp(p, 0.3, 0.95))}
          />
        </g>
      ))}
    </g>
  );
};

export const SleepyBlob: React.FC<ToggleProps> = ({ p, t }) => {
  const kk = ramp(p, 0.15, 0.8);
  return (
    <g>
      <Frame id="tglc-blob" fill={C.peachL}>
        <path d={starPath(306, 118, 20)} fill={C.peach} opacity={0.8} />
        <path d={starPath(348, 152, 9)} fill={C.peach} opacity={0.55} />
        <circle cx={288} cy={182} r={6} fill={C.mint} opacity={0.7} />
        <Blob p={p} t={t} />
      </Frame>

      {/* mint knob, a tiny relative of the blob */}
      <g transform={`translate(${KX(p).toFixed(2)} 210)`}>
        <defs>
          <clipPath id="tglc-blob-knob">
            <circle cx={0} cy={0} r={KR} />
          </clipPath>
        </defs>
        <circle cx={0} cy={0} r={KR} fill={C.mint} stroke={INK} strokeWidth={4} />
        <g clipPath="url(#tglc-blob-knob)">
          <circle cx={-34} cy={-40} r={70} fill={BLOB_HI} opacity={0.6} />
          <circle cx={58} cy={66} r={86} fill={BLOB_LO} opacity={0.55} />
        </g>
        <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={1 - kk}>
          <path d="M -44 -10 q 13 -13 26 0" />
          <path d="M 18 -10 q 13 -13 26 0" />
          <path d="M -10 18 q 10 8 20 0" />
        </g>
        <g opacity={kk}>
          <circle cx={-31} cy={-6} r={7} fill={INK} />
          <circle cx={31} cy={-6} r={7} fill={INK} />
          <path d="M -12 16 q 12 13 24 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
        <ellipse cx={-42} cy={20} rx={15} ry={9} fill={C.peach} opacity={0.2 + 0.4 * kk} />
        <ellipse cx={42} cy={20} rx={15} ry={9} fill={C.peach} opacity={0.2 + 0.4 * kk} />
      </g>
    </g>
  );
};
