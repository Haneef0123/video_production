import React from "react";
import { C, ToggleProps } from "./lib";

/**
 * B · Boulder Run, Tide, Neon Sign, Arc Reactor.
 * Every toggle draws a full 900x420 stage: scene clipped to the track pill,
 * rim, knob at (160 + p*580, 210) r120, then knob detail.
 */

const PILL = { x: 40, y: 60, w: 820, h: 300, r: 150 };
const knobX = (p: number) => 160 + p * 580;

const Rim: React.FC<{ color?: string }> = ({ color = C.ink }) => (
  <rect
    x={PILL.x}
    y={PILL.y}
    width={PILL.w}
    height={PILL.h}
    rx={PILL.r}
    fill="none"
    stroke={color}
    strokeWidth={7}
  />
);

const uidFor = (prefix: string, raw: string) => `${prefix}${raw.replace(/[^a-zA-Z0-9]/g, "")}`;

/* ------------------------------------------------------------------ */
/* 1 · Boulder Run — cave corridor, stone blocks, rolling boulder      */
/* ------------------------------------------------------------------ */

export const BoulderRun: React.FC<ToggleProps> = ({ p, t }) => {
  const uid = uidFor("br", React.useId());
  const clip = `${uid}clip`;
  const kx = knobX(p);
  const roll = p * 720;
  const runnerX = 362 + p * 88;
  const boulderX = 468 + p * 88;
  const boulderY = 274;
  const ph = t * 9;

  const brickColors = ["#D8AE70", "#CEA161", "#DEB87C"];
  const bricks: { x: number; y: number; w: number; h: number; c: string }[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 12; c++) {
      const w = 64 + ((r * 7 + c * 13) % 24);
      bricks.push({
        x: 24 + c * 76 + (r % 2) * 36,
        y: 100 + r * 50,
        w,
        h: 44,
        c: brickColors[(r + c) % 3],
      });
    }
  }

  const legPath = (off: number) => {
    const s = Math.cos(ph + off);
    const lift = Math.max(0, Math.sin(ph + off));
    const footX = s * 25;
    const footY = -lift * 17 - 3;
    const kneeX = s * 12 + 8;
    const kneeY = -20 - lift * 4;
    return `M 0,-38 L ${kneeX},${kneeY} L ${footX},${footY}`;
  };
  const armPath = (off: number) => {
    const s = Math.cos(ph + off + Math.PI);
    return `M 8,-60 L ${5 + s * 8},-48 L ${11 + s * 18},-38`;
  };
  const limb = (d: string, w: number, col: string) => (
    <g>
      <path d={d} stroke={C.ink} strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

  const torch = (x: number, seed: number) => {
    const s = 1 + 0.1 * Math.sin(t * 9 + seed) + 0.05 * Math.sin(t * 17 + seed * 2);
    const lean = 4 * Math.sin(t * 6 + seed);
    const flame = `M ${x},${196 - 54 * s} C ${x + 16 * s + lean},${196 - 34 * s} ${x + 19 * s},${
      196 - 12 * s
    } ${x},196 C ${x - 19 * s},${196 - 12 * s} ${x - 15 * s + lean},${196 - 34 * s} ${x},${196 - 54 * s} Z`;
    return (
      <g key={`torch${seed}`}>
        <rect x={x - 4} y={212} width={8} height={26} rx={3} fill="#3A2614" />
        <path
          d={`M ${x - 18},194 L ${x + 18},194 L ${x + 12},214 L ${x - 12},214 Z`}
          fill="#8A5730"
          stroke={C.ink}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <path d={flame} fill={C.peach} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path
          d={`M ${x},${208} C ${x + 8},${198} ${x + 8},${186} ${x},${178} C ${x - 8},${186} ${x - 8},${198} ${x},${208} Z`}
          fill={C.peachL}
        />
      </g>
    );
  };

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} />
        </clipPath>
      </defs>

      <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} fill={C.sand} />

      <g clipPath={`url(#${clip})`}>
        {/* stone wall courses */}
        {bricks.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            rx={7}
            fill={b.c}
            stroke={C.ink}
            strokeWidth={3}
            strokeOpacity={0.7}
          />
        ))}

        {/* cave roof */}
        <path
          d="M 40,60 H 860 V 86 C 818,106 792,84 750,102 C 712,118 684,90 642,108 C 602,124 572,92 532,106 C 494,119 470,94 428,106 C 388,118 366,90 324,104 C 284,118 260,90 220,104 C 180,118 156,92 116,106 C 82,118 58,94 40,108 Z"
          fill="#BE8E4B"
          stroke={C.ink}
          strokeWidth={4}
          strokeLinejoin="round"
        />

        {/* corridor mouth */}
        <path
          d="M 318,360 L 318,214 C 318,152 380,128 470,128 C 560,128 622,152 622,214 L 622,360 Z"
          fill="#6E4A2A"
          stroke={C.ink}
          strokeWidth={5}
        />
        <path
          d="M 346,360 L 346,218 C 346,166 398,146 470,146 C 542,146 594,166 594,218 L 594,360 Z"
          fill="#543720"
          stroke="#3E2716"
          strokeWidth={4}
        />

        {/* floor */}
        <rect x={40} y={330} width={820} height={30} fill="#C28C50" />
        <rect x={40} y={330} width={820} height={5} fill={C.ink} />
        {[298, 368, 560, 640, 700].map((x, i) => (
          <ellipse key={x} cx={x} cy={343 + (i % 2) * 5} rx={7 + (i % 3) * 3} ry={3.2} fill="#A9743C" />
        ))}

        {/* leaning ladder on the left wall */}
        {[86, 128].map((x) => (
          <g key={x}>
            <line x1={x} y1={332} x2={x + 34} y2={142} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
            <line x1={x} y1={332} x2={x + 34} y2={142} stroke="#C08B4F" strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
        {Array.from({ length: 6 }, (_, i) => {
          const yy = 306 - i * 31;
          const dx = ((332 - yy) / 190) * 34;
          return (
            <g key={i}>
              <line x1={86 + dx} y1={yy} x2={128 + dx} y2={yy} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
              <line x1={86 + dx} y1={yy} x2={128 + dx} y2={yy} stroke="#C08B4F" strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}

        {/* mine cart on the right */}
        <g>
          <ellipse cx={745} cy={334} rx={64} ry={6} fill={C.ink} opacity={0.16} />
          <path d="M 690,286 L 800,286 L 790,322 L 700,322 Z" fill="#8C6234" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          {[
            [708, 278],
            [732, 270],
            [758, 276],
            [780, 272],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={12} fill={i % 2 ? "#C08B4F" : "#D9AE70"} stroke={C.ink} strokeWidth={3} />
          ))}
          <rect x={682} y={280} width={124} height={13} rx={4} fill="#A9743C" stroke={C.ink} strokeWidth={4} />
          <line x1={804} y1={300} x2={834} y2={290} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <line x1={804} y1={300} x2={834} y2={290} stroke="#C08B4F" strokeWidth={4} strokeLinecap="round" />
          {[712, 778].map((x) => (
            <g key={x}>
              <circle cx={x} cy={322} r={13} fill="#5E4026" stroke={C.ink} strokeWidth={4} />
              <circle cx={x} cy={322} r={4.5} fill="#C08B4F" />
            </g>
          ))}
        </g>

        {torch(338, 0.7)}
        {torch(598, 2.4)}

        {/* stalactites in the corridor mouth */}
        {[
          [392, 158, 406, 194, 420, 158],
          [452, 150, 466, 200, 480, 150],
          [510, 156, 522, 186, 534, 156],
        ].map(([x1, y1, ax, ay, x2, y2], i) => (
          <polygon
            key={i}
            points={`${x1},${y1} ${ax},${ay} ${x2},${y2}`}
            fill="#8A5E31"
            stroke={C.ink}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        ))}

        {/* dust trail */}
        {[0, 1, 2].map((i) => {
          const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 2);
          return (
            <circle
              key={i}
              cx={boulderX - 58 - i * 16}
              cy={316 - i * 9}
              r={5 + i * 3 + a * 2}
              fill="#E6C791"
              opacity={0.55}
            />
          );
        })}

        {/* boulder */}
        <ellipse cx={boulderX} cy={332} rx={52} ry={6} fill={C.ink} opacity={0.16} />
        <g transform={`translate(${boulderX} ${boulderY}) rotate(${roll})`}>
          <polygon
            points="-2,-58 30,-50 52,-30 57,-2 48,30 32,50 4,58 -26,52 -50,34 -58,6 -52,-26 -32,-50"
            fill="#D9AE70"
            stroke={C.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d="M -38,-30 L -12,-46 L 2,-24 L -18,-6 Z" fill="#B9894C" stroke={C.ink} strokeWidth={3} />
          <path d="M 12,-42 L 40,-16 L 28,6 L 10,-4 Z" fill="#C39255" stroke={C.ink} strokeWidth={3} />
          <path d="M -38,16 L -8,10 L 0,40 L -28,44 Z" fill="#B9894C" stroke={C.ink} strokeWidth={3} />
          <circle cx={28} cy={30} r={7} fill="#95612C" />
          <circle cx={-4} cy={-6} r={6} fill="#95612C" />
          <path d="M -42,20 A 48,48 0 0 1 -32,-32" stroke="#F0D6A5" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
        </g>

        {/* runner */}
        <g transform={`translate(${runnerX} 330)`}>
          <ellipse cx={4} cy={2} rx={30} ry={4} fill={C.ink} opacity={0.2} />
          {limb(armPath(0.3), 8.5, "#D07A4A")}
          {limb(legPath(0), 10, "#D07A4A")}
          {limb("M 0,-38 L 7,-63", 18, C.peach)}
          {limb(legPath(Math.PI), 10, C.peach)}
          {limb(armPath(0), 8.5, C.peach)}
          <circle cx={12} cy={-73} r={11} fill={C.peach} stroke={C.ink} strokeWidth={4} />
          <path d="M 3,-82 A 11,11 0 0 1 13,-84" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={17} cy={-73} r={2} fill={C.ink} />
        </g>
      </g>

      <Rim />

      {/* knob: iron valve wheel */}
      <ellipse cx={kx} cy={218} rx={120} ry={118} fill={C.ink} opacity={0.14} />
      <circle cx={kx} cy={210} r={120} fill="#7C5229" stroke={C.ink} strokeWidth={7} />
      <circle cx={kx} cy={210} r={101} fill="#8C6234" stroke={C.ink} strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        return (
          <g key={i}>
            <line
              x1={kx + Math.cos(a) * 32}
              y1={210 + Math.sin(a) * 32}
              x2={kx + Math.cos(a) * 99}
              y2={210 + Math.sin(a) * 99}
              stroke={C.ink}
              strokeWidth={20}
              strokeLinecap="round"
            />
            <line
              x1={kx + Math.cos(a) * 34}
              y1={210 + Math.sin(a) * 34}
              x2={kx + Math.cos(a) * 97}
              y2={210 + Math.sin(a) * 97}
              stroke="#C08B4F"
              strokeWidth={12}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <circle cx={kx} cy={210} r={32} fill="#E3BE7E" stroke={C.ink} strokeWidth={4} />
      <circle cx={kx} cy={210} r={118} fill="none" stroke={C.ink} strokeWidth={7} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i * Math.PI) / 3;
        return (
          <circle key={i} cx={kx + Math.cos(a) * 110} cy={210 + Math.sin(a) * 110} r={4} fill={C.ink} />
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 2 · Tide — glass tank, rising water, fish, bubbles                  */
/* ------------------------------------------------------------------ */

export const Tide: React.FC<ToggleProps> = ({ p, t }) => {
  const uid = uidFor("td", React.useId());
  const clip = `${uid}clip`;
  const knobClip = `${uid}knob`;
  const kx = knobX(p);
  const topY = 300 - p * 190;

  const fishX = 462 + 26 * Math.sin(t * 1.1);
  const fishY = topY + (352 - topY) * 0.45 + 7 * Math.sin(t * 1.9);

  const weed = (x: number, h: number, phase: number, col: string, sw: number) => {
    const d = `M ${x},346 C ${x - 10 + 9 * Math.sin(t * 1.4 + phase)},${346 - h * 0.4} ${
      x + 9 + 9 * Math.sin(t * 1.4 + phase + 0.9)
    },${346 - h * 0.75} ${x + 5 * Math.sin(t * 1.4 + phase + 1.6)},${346 - h}`;
    return (
      <g>
        <path d={d} stroke={C.ink} strokeWidth={sw + 7} fill="none" strokeLinecap="round" />
        <path d={d} stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" />
      </g>
    );
  };

  const bubbles = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const cyc = (t * 0.24 + i * 0.137) % 1;
    const x = 330 + ((i * 53 + 23) % 240) + 6 * Math.sin(t * 2.2 + i);
    const y = 344 - cyc * (344 - (topY + 16));
    return { i, x, y, r: 3 + ((i * 5) % 4), o: 0.85 - cyc * 0.55 };
  });

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} />
        </clipPath>
        <clipPath id={knobClip}>
          <circle cx={kx} cy={210} r={120} />
        </clipPath>
      </defs>

      <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} fill="#DCEFF8" />

      <g clipPath={`url(#${clip})`}>
        {/* water */}
        <rect x={-20} y={topY} width={940} height={440} fill="#2A8F9C" />
        <rect x={-20} y={topY + 110} width={940} height={330} fill="#1F7A87" opacity={0.55} />
        <rect x={-20} y={topY} width={940} height={12} fill="#63C3CC" />
        <path
          d={`M -200,${topY + 1} ${Array.from({ length: 15 })
            .map((_, i) => `q 40,${i % 2 === 0 ? -5 : 5} 80,0`)
            .join(" ")}`}
          stroke="#EAFBFC"
          strokeWidth={4}
          fill="none"
          opacity={0.75}
          transform={`translate(${(t * 26) % 80} 0)`}
        />

        {/* seabed */}
        <path
          d="M 40,344 C 180,336 300,346 470,340 C 620,335 740,346 860,338 L 860,360 L 40,360 Z"
          fill="#D9C39B"
          opacity={0.8}
        />
        <path d="M 40,344 C 180,336 300,346 470,340 C 620,335 740,346 860,338" stroke="#A98F63" strokeWidth={3} fill="none" />
        {[
          [376, 350, 11],
          [512, 352, 8],
          [598, 349, 12],
          [452, 353, 7],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#B99F73" stroke="#8E764F" strokeWidth={2} />
        ))}

        {weed(318, 58, 0, "#2E8B78", 8)}
        {weed(340, 40, 1.4, "#3AA98C", 7)}
        {weed(556, 66, 2.6, "#2E8B78", 9)}
        {weed(580, 36, 4.1, "#3AA98C", 6)}
        {weed(600, 46, 5.3, "#2E8B78", 7)}

        {/* air bubbles */}
        {bubbles.map((b) => (
          <g key={b.i} opacity={b.o}>
            <circle cx={b.x} cy={b.y} r={b.r} fill={C.white} fillOpacity={0.5} stroke={C.white} strokeWidth={2} />
            <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.35} r={b.r * 0.3} fill={C.white} />
          </g>
        ))}

        {/* fish */}
        <g transform={`translate(${fishX} ${fishY}) rotate(${Math.sin(t * 1.1) * 5}) scale(1.2)`}>
          <path d="M -18,0 L -40,-15 L -34,0 L -40,15 Z" fill="#D9673C" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -2,-14 L 3,-26 L 13,-13 Z" fill="#D9673C" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
          <ellipse rx={27} ry={16} fill={C.peach} stroke={C.ink} strokeWidth={4} />
          <path d="M -12,-4 Q 4,-12 20,-2" stroke="#F8C4A4" strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={14} cy={-4} r={3.6} fill={C.white} stroke={C.ink} strokeWidth={1.8} />
          <circle cx={15} cy={-4} r={1.6} fill={C.ink} />
          <path d="M 25,3 q 3,3 0,5" stroke={C.ink} strokeWidth={2} fill="none" strokeLinecap="round" />
        </g>

        {/* glass thickness + sheen */}
        <rect x={52} y={72} width={796} height={276} rx={138} fill="none" stroke={C.white} strokeWidth={5} opacity={0.55} />
        <rect x={326} y={88} width={22} height={250} rx={11} fill={C.white} opacity={0.45} />
        <rect x={580} y={118} width={10} height={158} rx={5} fill={C.white} opacity={0.3} />
        {[318, 344].map((x) => (
          <circle key={x} cx={x} cy={306} r={4} fill={C.white} opacity={0.5} />
        ))}
      </g>

      <Rim />

      {/* knob: glass float with a waterline */}
      <circle cx={kx} cy={210} r={120} fill="#F3FBFD" stroke={C.ink} strokeWidth={7} />
      <g clipPath={`url(#${knobClip})`}>
        <circle cx={kx} cy={210} r={120} fill="#EFFAFD" />
        <path
          d={`M ${kx - 130},252 ${Array.from({ length: 4 })
            .map((_, i) => `q 34,${i % 2 === 0 ? -9 : 9} 68,0`)
            .join(" ")} L ${kx + 140},350 L ${kx - 140},350 Z`}
          fill="#43A9B4"
        />
        <rect x={kx - 130} y={300} width={270} height={70} fill="#2A8F9C" opacity={0.45} />
        <path
          d={`M ${kx - 130},252 ${Array.from({ length: 4 })
            .map((_, i) => `q 34,${i % 2 === 0 ? -9 : 9} 68,0`)
            .join(" ")}`}
          stroke={C.white}
          strokeWidth={3.5}
          fill="none"
          opacity={0.75}
        />
        {[
          [kx - 34, 292, 4],
          [kx + 30, 316, 5.5],
          [kx + 58, 278, 3],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={C.white} opacity={0.5} />
        ))}
        <path
          d={`M ${kx - 80},${210 - 58} A 96,96 0 0 1 ${kx - 24},${210 - 99}`}
          stroke={C.white}
          strokeWidth={10}
          fill="none"
          strokeLinecap="round"
          opacity={0.85}
        />
        <circle cx={kx} cy={210} r={110} fill="none" stroke={C.white} strokeWidth={4} opacity={0.55} />
      </g>
      <circle cx={kx} cy={210} r={120} fill="none" stroke={C.ink} strokeWidth={7} />
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 3 · Neon Sign — night wall, neon tube bolt, buzz + wet reflection   */
/* ------------------------------------------------------------------ */

export const NeonSign: React.FC<ToggleProps> = ({ p, t }) => {
  const uid = uidFor("ne", React.useId());
  const clip = `${uid}clip`;
  const knobClip = `${uid}knob`;
  const glow = `${uid}glow`;
  const soft = `${uid}soft`;
  const halo = `${uid}halo`;
  const floorGlow = `${uid}floor`;
  const kx = knobX(p);

  const bolt = "M 486,124 L 434,220 L 466,220 L 444,292 L 512,196 L 476,196 Z";
  const buzzRaw = Math.sin(t * 41.3) + Math.sin(t * 17.7) * 0.7 + Math.sin(t * 73.1) * 0.4;
  const flick = buzzRaw > 1.55 ? 0.38 : 1;
  const gl = Math.min(1, p * 1.28) * flick * (0.92 + 0.08 * Math.sin(t * 28));
  const warm = "#F0915F";
  const hot = "#FFC88F";

  const tubes = (stroke: string, sw: number) => (
    <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <rect x={350} y={98} width={240} height={208} rx={30} />
      <path d={bolt} />
    </g>
  );

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} />
        </clipPath>
        <clipPath id={knobClip}>
          <circle cx={kx} cy={210} r={120} />
        </clipPath>
        <filter id={glow} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id={soft} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <radialGradient id={halo}>
          <stop offset="0%" stopColor="#F79A66" stopOpacity={0.55} />
          <stop offset="60%" stopColor="#D9663E" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#D9663E" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={floorGlow}>
          <stop offset="0%" stopColor="#FFB47A" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#FFB47A" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} fill={C.night} />

      <g clipPath={`url(#${clip})`}>
        {/* back wall + floor */}
        <rect x={40} y={316} width={820} height={52} fill="#221D27" />
        <rect x={40} y={316} width={820} height={4} fill="#332C39" />
        {[112, 212, 700, 800].map((x) => (
          <rect key={x} x={x} y={92} width={3} height={224} fill="#221E28" />
        ))}
        {[152, 236, 290].map((y) => (
          <rect key={y} x={40} y={y} width={820} height={2} fill="#1F1B25" />
        ))}
        <rect x={40} y={92} width={820} height={3} fill="#201C26" />
        {[64, 244].map((x) => (
          <circle key={x} cx={x} cy={290} r={5} fill="#241F29" stroke="#2D2634" strokeWidth={2} />
        ))}

        {/* warm halo */}
        <ellipse cx={470} cy={200} rx={290} ry={200} fill={`url(#${halo})`} opacity={0.25 + 0.75 * gl} />

        {/* reflection on the wet floor */}
        <g opacity={0.32 * gl} filter={`url(#${soft})`} transform="translate(0 505) scale(1 -0.55)">
          {tubes(hot, 9)}
        </g>
        {[330, 341, 349].map((y, i) => (
          <rect key={y} x={40} y={y} width={820} height={2.5} fill="#FFB47A" opacity={gl * (0.16 - i * 0.04)} />
        ))}

        {/* signboard */}
        <rect x={350} y={98} width={240} height={208} rx={30} fill="#272031" stroke="#3E3247" strokeWidth={5} />
        <rect x={362} y={110} width={216} height={184} rx={22} fill="none" stroke="#38303F" strokeWidth={3} />

        {/* unlit tube ghost */}
        <g opacity={0.9}>{tubes("#564349", 9)}</g>

        {/* lit tube: wide halo, tight bloom, crisp glass, white core */}
        <g opacity={gl * 0.9} filter={`url(#${glow})`}>{tubes(warm, 13)}</g>
        <g opacity={gl} filter={`url(#${soft})`}>{tubes(hot, 10)}</g>
        <g opacity={gl}>{tubes(warm, 9)}</g>
        <g opacity={gl}>{tubes("#FFF2DE", 3)}</g>

        {/* floor spill */}
        <ellipse cx={470} cy={338} rx={230} ry={26} fill={`url(#${floorGlow})`} opacity={gl} />
        <rect x={40} y={352} width={820} height={8} fill="#2A2230" opacity={0.8} />
      </g>

      <Rim />

      {/* knob: dimmer puck with a lit neon ring */}
      <circle cx={kx} cy={210} r={120} fill="#241E29" stroke={C.ink} strokeWidth={7} />
      <circle cx={kx} cy={210} r={104} fill="#2C2433" />
      <g clipPath={`url(#${knobClip})`}>
        <g opacity={0.4 + 0.6 * gl} filter={`url(#${glow})`}>
          <circle cx={kx} cy={210} r={84} fill="none" stroke={warm} strokeWidth={16} opacity={0.55} />
        </g>
        <circle cx={kx} cy={210} r={84} fill="none" stroke="#4A3A42" strokeWidth={8} />
        <circle cx={kx} cy={210} r={84} fill="none" stroke={warm} strokeWidth={8} opacity={gl} />
        <circle cx={kx} cy={210} r={84} fill="none" stroke="#FFE7C8" strokeWidth={2.5} opacity={gl * 0.9} />
        <g transform={`translate(${kx} 210) scale(0.6) translate(-473 -208)`} opacity={0.3 + 0.7 * gl}>
          <path d={bolt} fill="none" stroke={hot} strokeWidth={10} strokeLinejoin="round" />
          <path d={bolt} fill="none" stroke="#FFF4E4" strokeWidth={3.4} strokeLinejoin="round" />
        </g>
        <circle cx={kx} cy={210} r={118} fill="none" stroke="#4B3F4E" strokeWidth={3} opacity={0.8} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* 4 · Arc Reactor — concentric rings, triangular core                 */
/* ------------------------------------------------------------------ */

export const ArcReactor: React.FC<ToggleProps> = ({ p, t }) => {
  const uid = uidFor("ar", React.useId());
  const clip = `${uid}clip`;
  const knobClip = `${uid}knob`;
  const glow = `${uid}glow`;
  const halo = `${uid}halo`;
  const kx = knobX(p);

  const cx = 470;
  const cy = 210;
  const lit = 0.16 + 0.84 * p;
  const pulse = 0.9 + 0.1 * Math.sin(t * 2.2);
  const g = lit * pulse;

  const tri = (r: number) =>
    [0, 1, 2]
      .map((i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        return `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
      })
      .join(" ");

  const miniTri = (ox: number, oy: number, r: number) =>
    [0, 1, 2]
      .map((i) => {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        return `${(ox + Math.cos(a) * r).toFixed(2)},${(oy + Math.sin(a) * r).toFixed(2)}`;
      })
      .join(" ");

  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI * 2) / 12;
    return {
      i,
      x1: cx + Math.cos(a) * 46,
      y1: cy + Math.sin(a) * 46,
      x2: cx + Math.cos(a) * 70,
      y2: cy + Math.sin(a) * 70,
    };
  });

  const notches = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI * 2) / 8;
    return { i, x: cx + Math.cos(a) * 90, y: cy + Math.sin(a) * 90 };
  });

  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} />
        </clipPath>
        <clipPath id={knobClip}>
          <circle cx={kx} cy={210} r={120} />
        </clipPath>
        <filter id={glow} x="-90%" y="-90%" width="280%" height="280%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <radialGradient id={halo}>
          <stop offset="0%" stopColor="#6FE3E6" stopOpacity={0.45} />
          <stop offset="55%" stopColor="#2F9BA2" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#0B1A1D" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x={PILL.x} y={PILL.y} width={PILL.w} height={PILL.h} rx={PILL.r} fill="#0A1518" />

      <g clipPath={`url(#${clip})`}>
        <circle cx={cx} cy={cy} r={178} fill={`url(#${halo})`} opacity={0.18 + 0.7 * g} />
        <circle cx={cx} cy={cy} r={144} fill="none" stroke="#132B2F" strokeWidth={2} />
        <circle cx={cx} cy={cy} r={158} fill="none" stroke="#112529" strokeWidth={2} />

        {/* outer tick ring */}
        <g transform={`rotate(${t * 6} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={120} fill="none" stroke="#2A5359" strokeWidth={3} />
          {Array.from({ length: 24 }, (_, i) => {
            const a = (i * Math.PI * 2) / 24;
            const r1 = 121;
            const r2 = i % 6 === 0 ? 133 : 127;
            return (
              <line
                key={i}
                x1={cx + Math.cos(a) * r1}
                y1={cy + Math.sin(a) * r1}
                x2={cx + Math.cos(a) * r2}
                y2={cy + Math.sin(a) * r2}
                stroke="#4E939A"
                strokeWidth={i % 6 === 0 ? 5 : 3}
                strokeLinecap="round"
                opacity={0.32 + 0.68 * lit}
              />
            );
          })}
        </g>

        {/* lit arc segments */}
        <circle
          cx={cx}
          cy={cy}
          r={111}
          fill="none"
          stroke="#7FE7F0"
          strokeWidth={5}
          strokeDasharray="58 58.24"
          strokeLinecap="round"
          opacity={g}
          transform={`rotate(${t * 26} ${cx} ${cy})`}
        />
        <circle cx={cx} cy={cy} r={103} fill="none" stroke="#2F6469" strokeWidth={8} opacity={0.8} />

        {/* counter-rotating notch ring */}
        <g transform={`rotate(${-t * 34} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={90} fill="none" stroke="#35757B" strokeWidth={4} />
          {notches.map((n) => (
            <rect
              key={n.i}
              x={n.x - 8}
              y={n.y - 4}
              width={16}
              height={8}
              rx={2}
              fill="#9BF0EF"
              opacity={g}
              transform={`rotate(${(n.i * 360) / 8} ${n.x} ${n.y})`}
            />
          ))}
        </g>

        {/* spokes */}
        <g transform={`rotate(${t * 12} ${cx} ${cy})`} opacity={0.16 + 0.84 * lit}>
          {spokes.map((s) => (
            <line
              key={s.i}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke="#6FE3E6"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          ))}
        </g>

        <circle cx={cx} cy={cy} r={70} fill="none" stroke="#4FB6BC" strokeWidth={3} strokeDasharray="10 12" opacity={0.5 + 0.5 * g} />
        <circle cx={cx} cy={cy} r={58} fill="#0D2428" stroke="#2F6469" strokeWidth={7} />

        {/* core */}
        <circle cx={cx} cy={cy} r={54} fill="#8FF7F4" filter={`url(#${glow})`} opacity={0.15 + 0.7 * g} />
        <polygon points={tri(40)} fill="#2C7E84" stroke="#6FE3E6" strokeWidth={4} opacity={0.6 + 0.4 * lit} />
        <polygon points={tri(35)} fill="#8FF3F2" opacity={0.2 + 0.8 * lit} />
        <g transform={`translate(${cx} ${cy}) scale(${0.62}) translate(${-cx} ${-cy})`}>
          <polygon points={tri(34)} fill="#EAFFFE" opacity={0.1 + 0.9 * lit} />
        </g>
        {[0, 1, 2].map((i) => {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
          return (
            <circle
              key={i}
              cx={cx + Math.cos(a) * 40}
              cy={cy + Math.sin(a) * 40}
              r={4}
              fill="#DFFFFD"
              opacity={0.5 + 0.5 * lit}
            />
          );
        })}
      </g>

      <Rim />

      {/* knob: bright reactor puck */}
      <ellipse cx={kx} cy={220} rx={120} ry={116} fill={C.ink} opacity={0.16} />
      <circle cx={kx} cy={210} r={120} fill="#CFEFEA" stroke={C.ink} strokeWidth={7} />
      <g clipPath={`url(#${knobClip})`}>
        <circle cx={kx} cy={210} r={119} fill="#DDFBF7" />
        <circle cx={kx} cy={210} r={112} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.95} />
        <circle cx={kx} cy={210} r={100} fill="#AEEBE6" stroke="#2C7E84" strokeWidth={3} />
        <circle cx={kx} cy={210} r={90} fill="none" stroke="#2C7E84" strokeWidth={9} />
        <g transform={`rotate(${t * 40} ${kx} 210)`} opacity={0.75}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
            return (
              <line
                key={i}
                x1={kx + Math.cos(a) * 103}
                y1={210 + Math.sin(a) * 103}
                x2={kx + Math.cos(a) * 108}
                y2={210 + Math.sin(a) * 108}
                stroke="#2C7E84"
                strokeWidth={4}
                strokeLinecap="round"
              />
            );
          })}
        </g>
        <circle cx={kx} cy={210} r={68} fill="#EAFEFC" stroke="#2C7E84" strokeWidth={3} />
        <circle cx={kx} cy={210} r={54} fill="#8FE5E4" opacity={0.3 + 0.7 * lit} />
        <polygon points={miniTri(kx, 210, 44)} fill="#1C6A70" stroke="#0F4E54" strokeWidth={4} strokeLinejoin="round" />
        <polygon points={miniTri(kx, 210, 27)} fill="#EAFEFD" opacity={0.55 + 0.45 * lit} />
        <circle cx={kx} cy={210} r={118} fill="none" stroke="#2C7E84" strokeWidth={3} opacity={0.5} />
      </g>
      <circle cx={kx} cy={210} r={120} fill="none" stroke={C.ink} strokeWidth={7} />
    </g>
  );
};
