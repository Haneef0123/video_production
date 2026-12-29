import React from "react";

/**
 * Flat vector food for the McDonald's India spec ad. Every item is drawn in a
 * 200×200 box so cards and fly-ins can size them the same way. No photos, no
 * official artwork: these are original illustrations.
 */

export const RED = "#DA291C";
export const YELLOW = "#FFC72C";

type P = { size?: number; style?: React.CSSProperties };

const Svg: React.FC<P & { children: React.ReactNode; id: string }> = ({
  size = 200,
  style,
  children,
}) => (
  <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible", ...style }}>
    {children}
  </svg>
);

const Shadow = () => <ellipse cx={100} cy={176} rx={74} ry={10} fill="rgba(0,0,0,.16)" />;

const Seeds = () => (
  <g fill="#FFF3D6">
    {[
      [70, 62, -20], [92, 52, 10], [116, 56, 30], [134, 70, -15], [82, 78, 40],
      [104, 72, -30], [124, 84, 15], [60, 80, 5], [146, 86, 25],
    ].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={4.2} ry={2.2} transform={`rotate(${r} ${x} ${y})`} />
    ))}
  </g>
);

export type PattyKind = "aloo" | "paneer" | "chicken" | "beefless" | "spicy";

const pattyFill: Record<PattyKind, [string, string]> = {
  aloo: ["#E7A646", "#B8701F"],
  paneer: ["#F08A2C", "#B44C14"],
  chicken: ["#E9B04F", "#A9651B"],
  beefless: ["#7A3F1E", "#4A220E"],
  spicy: ["#E2632B", "#9B2E10"],
};

const Patty: React.FC<{ y: number; kind: PattyKind; id: string }> = ({ y, kind, id }) => {
  const [a, b] = pattyFill[kind];
  const crumb = kind !== "beefless";
  return (
    <g>
      <defs>
        <linearGradient id={`pt${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect x={30} y={y} width={140} height={22} rx={11} fill={`url(#pt${id})`} />
      {crumb &&
        [38, 52, 66, 80, 94, 108, 122, 136, 150, 160].map((x, i) => (
          <circle key={i} cx={x} cy={y + 6 + (i % 3) * 5} r={2.2} fill="rgba(255,240,200,.55)" />
        ))}
      {kind === "spicy" &&
        [48, 76, 104, 132, 156].map((x, i) => <circle key={i} cx={x} cy={y + 12} r={1.8} fill="#5A1405" />)}
    </g>
  );
};

const Lettuce: React.FC<{ y: number }> = ({ y }) => (
  <path
    d={`M24 ${y} q10 10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 v8 H24 Z`}
    fill="#5DB943"
    stroke="#3E8F2A"
    strokeWidth={2}
  />
);

const Cheese: React.FC<{ y: number }> = ({ y }) => (
  <path d={`M30 ${y} H170 L160 ${y + 6} L150 ${y + 18} L140 ${y + 6} H70 L58 ${y + 16} L48 ${y + 6} Z`} fill="#FFC531" />
);

const Tomato: React.FC<{ y: number }> = ({ y }) => (
  <g>
    <rect x={40} y={y} width={56} height={9} rx={4.5} fill="#E2382A" />
    <rect x={104} y={y} width={56} height={9} rx={4.5} fill="#E2382A" />
  </g>
);

const Onion: React.FC<{ y: number }> = ({ y }) => (
  <g fill="none" stroke="#F4E9F7" strokeWidth={3}>
    <path d={`M44 ${y} q12 -5 24 0`} />
    <path d={`M88 ${y + 1} q12 -5 24 0`} />
    <path d={`M130 ${y} q12 -5 24 0`} />
  </g>
);

export type BurgerSpec = {
  patties: PattyKind[];
  cheese?: boolean;
  lettuce?: boolean;
  tomato?: boolean;
  onion?: boolean;
  bun?: "plain" | "sesame";
};

/** Builds a burger bottom-up so stacks of any height stay centred on the plate shadow. */
export const Burger: React.FC<P & BurgerSpec & { id: string; drops?: number[] }> = ({
  id,
  drops,
  patties,
  cheese,
  lettuce,
  tomato,
  onion,
  bun = "sesame",
  ...p
}) => {
  const layers: React.ReactNode[] = [];
  let y = 150; // top of bottom bun
  layers.push(<rect key="bb" x={32} y={y} width={136} height={24} rx={12} fill={`url(#bb${id})`} />);
  patties.forEach((k, i) => {
    y -= 22;
    layers.push(<Patty key={`p${i}`} y={y} kind={k} id={`${id}${i}`} />);
    if (cheese && i === patties.length - 1) {
      layers.push(<Cheese key={`c${i}`} y={y - 2} />);
    }
    if (i < patties.length - 1) {
      y -= 8;
      layers.push(<rect key={`m${i}`} x={34} y={y + 2} width={132} height={7} rx={3.5} fill="#E9C27A" />);
    }
  });
  if (onion) {
    y -= 4;
    layers.push(<Onion key="on" y={y} />);
  }
  if (tomato) {
    y -= 9;
    layers.push(<Tomato key="to" y={y} />);
  }
  if (lettuce) {
    y -= 8;
    layers.push(<Lettuce key="le" y={y} />);
  }
  const top = y - 50;
  // drops[i] = 0..1 landing progress of layer i (bottom bun first, top bun last); used for the assembly b-roll
  const drop = (i: number, el: React.ReactNode) => {
    const p = drops ? Math.min(1, Math.max(0, drops[i] ?? 1)) : 1;
    if (p <= 0) return null;
    const e = 1 - Math.pow(1 - p, 3);
    return <g key={`d${i}`} transform={`translate(0 ${-(1 - e) * 260})`}>{el}</g>;
  };
  return (
    <Svg id={id} {...p}>
      <defs>
        <linearGradient id={`tb${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2B04E" />
          <stop offset="1" stopColor="#C97A22" />
        </linearGradient>
        <linearGradient id={`bb${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9A646" />
          <stop offset="1" stopColor="#B96E1E" />
        </linearGradient>
      </defs>
      <Shadow />
      {layers.map((l, i) => drop(i, l))}
      {drop(layers.length, <g transform={`translate(0 ${top - 34})`}>
        <path d="M26 82 C26 30 174 30 174 82 Q174 86 168 86 H32 Q26 86 26 82 Z" fill={`url(#tb${id})`} />
        <path d="M52 50 C70 36 104 34 124 40" stroke="rgba(255,255,255,.45)" strokeWidth={6} strokeLinecap="round" fill="none" />
        {bun === "sesame" && <Seeds />}
      </g>)}
    </Svg>
  );
};

/** The red fries carton with an arch mark and fanned golden fries. */
export const Fries: React.FC<P> = (p) => (
  <Svg id="fries" {...p}>
    <Shadow />
    {[
      [62, 30, -10], [76, 18, -5], [90, 12, -2], [104, 10, 2], [118, 16, 5], [132, 26, 9],
      [70, 40, -7], [97, 26, 0], [124, 36, 6],
    ].map(([x, y, r], i) => (
      <rect key={i} x={x} y={y} width={13} height={110} rx={3} fill={i % 2 ? "#FFD34E" : "#F8C232"} stroke="#E0A21A" strokeWidth={1.5} transform={`rotate(${r} ${x + 6} 130)`} />
    ))}
    <path d="M46 78 L154 78 L140 174 Q100 182 60 174 Z" fill={RED} />
    <path d="M46 78 Q100 104 154 78" fill="#B81F14" />
    <path d="M78 150 C78 112 90 112 100 140 C110 112 122 112 122 150" stroke={YELLOW} strokeWidth={8} fill="none" strokeLinecap="round" />
  </Svg>
);

export const Nuggets: React.FC<P> = (p) => (
  <Svg id="nug" {...p}>
    <Shadow />
    <path d="M30 104 H170 L160 172 Q100 180 40 172 Z" fill={RED} />
    {[
      [64, 92, 0], [104, 84, 20], [142, 94, -15], [84, 108, -10], [124, 110, 12],
    ].map(([x, y, r], i) => (
      <g key={i} transform={`rotate(${r} ${x} ${y})`}>
        <path d={`M${x - 24} ${y} q2 -18 22 -20 q24 -2 26 16 q2 18 -22 20 q-26 2 -26 -16 z`} fill="#E3A23E" />
        <path d={`M${x - 14} ${y - 8} q10 -8 22 -2`} stroke="rgba(255,240,200,.7)" strokeWidth={3} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <rect x={30} y={120} width={140} height={8} fill="#B81F14" />
  </Svg>
);

export const McFlurry: React.FC<P> = (p) => (
  <Svg id="flurry" {...p}>
    <Shadow />
    <path d="M52 66 H148 L136 174 Q100 182 64 174 Z" fill="#FFFFFF" stroke="#E4E0D8" strokeWidth={2} />
    <path d="M56 100 H144 L140 134 H60 Z" fill="#2B5DA8" />
    <path d="M50 70 C56 30 144 30 150 70 Z" fill="#FBF5EA" />
    {[[78, 50], [100, 42], [122, 52], [90, 60], [112, 62], [134, 64], [68, 64]].map(([x, y], i) => (
      <rect key={i} x={x} y={y} width={9} height={7} rx={2} fill="#2A1A14" transform={`rotate(${i * 23} ${x} ${y})`} />
    ))}
    <rect x={120} y={4} width={9} height={60} rx={4} fill="#D9D4CB" transform="rotate(14 124 34)" />
  </Svg>
);

export const SoftServe: React.FC<P> = (p) => (
  <Svg id="cone" {...p}>
    <Shadow />
    <path d="M72 96 L100 178 L128 96 Z" fill="#E1A85A" />
    <path d="M78 110 L122 110 M84 128 L116 128 M90 146 L110 146" stroke="#B9813A" strokeWidth={3} />
    <path d="M64 98 Q60 72 82 70 Q78 46 100 44 Q96 22 112 18 Q112 34 122 42 Q140 52 124 70 Q144 76 136 98 Z" fill="#FFFBF2" stroke="#EDE3CF" strokeWidth={2} />
  </Svg>
);

export const Drink: React.FC<P & { color?: string }> = ({ color = RED, ...p }) => (
  <Svg id="drink" {...p}>
    <Shadow />
    <rect x={112} y={0} width={10} height={70} rx={4} fill="#F2F2F2" stroke="#D0D0D0" strokeWidth={1.5} transform="rotate(10 117 40)" />
    <path d="M56 46 H144 L134 176 Q100 182 66 176 Z" fill={color} />
    <rect x={50} y={38} width={100} height={14} rx={7} fill="#F4F1EA" />
    <path d="M84 120 C84 92 94 92 100 112 C106 92 116 92 116 120" stroke={YELLOW} strokeWidth={7} fill="none" strokeLinecap="round" />
  </Svg>
);

export const Wrap: React.FC<P> = (p) => (
  <Svg id="wrap" {...p}>
    <Shadow />
    <g transform="rotate(-18 100 110)">
      <rect x={40} y={70} width={120} height={70} rx={34} fill="#F3DDA8" stroke="#D9B56E" strokeWidth={2} />
      <path d="M150 74 q22 34 0 62" fill="#5DB943" />
      <path d="M146 82 q14 26 0 46" fill="#F08A2C" />
      <rect x={40} y={70} width={70} height={70} rx={30} fill="#FFFFFF" />
      <path d="M58 70 V140 M76 70 V140" stroke={RED} strokeWidth={6} />
    </g>
  </Svg>
);

export const Coffee: React.FC<P> = (p) => (
  <Svg id="coffee" {...p}>
    <Shadow />
    <path d="M58 52 H142 L132 176 Q100 182 68 176 Z" fill="#FFFFFF" stroke="#E2DED6" strokeWidth={2} />
    <path d="M62 96 H138 L134 136 H66 Z" fill="#6B3B21" />
    <rect x={52} y={40} width={96} height={16} rx={6} fill="#4A2A18" />
    <path d="M86 28 q-8 -10 2 -20 M104 28 q-8 -10 2 -20" stroke="#CFC6B8" strokeWidth={4} fill="none" strokeLinecap="round" />
  </Svg>
);

export const Pie: React.FC<P> = (p) => (
  <Svg id="pie" {...p}>
    <Shadow />
    <g transform="rotate(-12 100 110)">
      <rect x={38} y={80} width={124} height={56} rx={14} fill="#E3A23E" />
      {[56, 80, 104, 128].map((x) => (
        <path key={x} d={`M${x} 94 l10 14 l-10 14`} stroke="#B8701F" strokeWidth={4} fill="none" strokeLinecap="round" />
      ))}
    </g>
  </Svg>
);

/** The menu shown in the app grid and the sides list. Names come from research.md. */
export const BURGERS = {
  aloo: { patties: ["aloo"], lettuce: true, tomato: true, bun: "sesame" },
  veggie: { patties: ["aloo"], lettuce: true, cheese: true, bun: "sesame" },
  paneer: { patties: ["paneer"], lettuce: true, bun: "sesame" },
  chicken: { patties: ["chicken"], lettuce: true, bun: "sesame" },
  spicy: { patties: ["spicy"], lettuce: true, onion: true, bun: "sesame" },
  maharaja: { patties: ["chicken", "chicken"], cheese: true, lettuce: true, tomato: true, onion: true },
} satisfies Record<string, BurgerSpec>;
