import React from "react";
import { GEIST_MONO, INTER_TIGHT } from "../lib/fonts";
import { SCENE, clamp, eInOut, eOut, lerp, ramp, spiralPath } from "../lib/wreckingBall";

const CARD = 996;

/* ---------------- card 1: the reel itself ---------------- */
const MiniReel: React.FC = () => {
  const bx = 292;
  const by = 300;
  const bw = 132;
  const bh = 272;
  const rows = 8;

  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? -34 : 0;
    for (let x = bx + off; x < bx + bw; x += 68) {
      const x0 = Math.max(x + 1.5, bx + 1.5);
      const x1 = Math.min(x + 68 - 1.5, bx + bw - 1.5);
      if (x1 - x0 < 8) continue;
      bricks.push(
        <rect
          key={`${r}-${x}`}
          x={x0}
          y={by + r * (bh / rows) + 1.5}
          width={x1 - x0}
          height={bh / rows - 3}
          fill={`hsl(${15 + ((x * 7 + r * 13) % 10)} ${
            50 + ((x + r) % 10)
          }% ${45 + ((x * 3 + r * 5) % 9)}%)`}
        />,
      );
    }
  }

  const bcx = bx - 118;
  const bcy = by + bh * 0.56;

  return (
    <svg width={486} height={996} viewBox="0 0 486 996">
      <defs>
        <radialGradient id="miniball" cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#6A6A64" />
          <stop offset="26%" stopColor="#34342F" />
          <stop offset="70%" stopColor="#161613" />
          <stop offset="100%" stopColor="#090908" />
        </radialGradient>
      </defs>
      <rect width={486} height={996} fill="#EDEAE3" />
      <ellipse
        cx={bx + bw * 0.45}
        cy={by + bh + 7}
        rx={bw * 0.62}
        ry={7}
        fill="#6B5A44"
        opacity={0.1}
      />
      <rect x={bx} y={by} width={bw} height={bh} fill="#D9D1C0" />
      {bricks}
      <path
        d={spiralPath(bx + bw * 0.5, by + bh * 0.5, 26, 2.9, 1)}
        fill="none"
        stroke="#F7F2E6"
        strokeWidth={3.6}
        opacity={0.95}
      />
      <g transform={`translate(${bcx} ${bcy}) rotate(11)`}>
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse
            key={i}
            cx={0}
            cy={-(26 + i * 26)}
            rx={5}
            ry={9}
            fill="none"
            stroke="#6E6C63"
            strokeWidth={2.6}
          />
        ))}
        <circle cx={0} cy={0} r={46} fill="url(#miniball)" />
        <ellipse
          cx={-16}
          cy={-19}
          rx={10}
          ry={5}
          fill="#D8D5C8"
          opacity={0.38}
          transform="rotate(-30)"
        />
        <rect x={-6} y={-52} width={12} height={8} rx={3} fill="#3B3B37" />
      </g>
      <path
        d={`M ${bcx - 54} ${bcy + 4} L ${bcx - 94} ${bcy + 12}`}
        stroke="#8B887E"
        strokeWidth={2}
        opacity={0.32}
      />
      <path
        d={`M ${bcx - 54} ${bcy + 26} L ${bcx - 102} ${bcy + 36}`}
        stroke="#8B887E"
        strokeWidth={1.6}
        opacity={0.22}
      />
    </svg>
  );
};

/* ---------------- card 2: the chart ---------------- */
const MiniChart: React.FC = () => {
  const pts: [number, number][] = [];
  let v = 0.06;
  for (let i = 0; i < 60; i++) {
    const p = i / 59;
    v = clamp(
      Math.pow(p, 0.82) * 0.9 +
        Math.sin(p * 37) * 0.055 +
        Math.sin(p * 61) * 0.03 -
        Math.exp(-Math.pow((p - 0.13) / 0.05, 2)) * 0.1,
      0.02,
      0.99,
    );
    pts.push([22 + p * 300, 420 - v * 250]);
  }
  const d = `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")}`;

  return (
    <svg width={486} height={996} viewBox="0 0 486 996">
      <rect width={486} height={996} fill="#0C0C0E" />
      <rect x={20} y={210} width={446} height={520} rx={22} fill="#151517" />
      <text
        x={46}
        y={246}
        fill="#7E7E82"
        fontFamily={GEIST_MONO}
        fontSize={14}
        letterSpacing={3}
      >
        TODAY
      </text>
      <text
        x={46}
        y={300}
        fill="#fff"
        fontFamily={INTER_TIGHT}
        fontWeight={640}
        fontSize={44}
      >
        $179
      </text>
      <text
        x={46}
        y={330}
        fill="#C2462A"
        fontFamily={INTER_TIGHT}
        fontWeight={560}
        fontSize={16}
      >
        ▼ 80.4%
      </text>
      <path d={d} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" />
      <text
        x={420}
        y={556}
        fill="#75757A"
        fontFamily={GEIST_MONO}
        fontSize={13}
        letterSpacing={2}
      >
        NOW
      </text>
      <text
        x={420}
        y={596}
        fill="#fff"
        fontFamily={INTER_TIGHT}
        fontWeight={640}
        fontSize={34}
      >
        $35
      </text>
    </svg>
  );
};

/* ---------------- card 3: the can ---------------- */
const MiniCan: React.FC = () => {
  const bubbles = Array.from({ length: 26 }, (_, i) => ({
    cx: (i * 71) % 486,
    cy: (i * 113) % 996,
    r: 2 + ((i * 37) % 9),
    o: 0.08 + (i % 5) * 0.03,
  }));

  return (
    <svg width={486} height={996} viewBox="0 0 486 996">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5E9AC8" />
          <stop offset="100%" stopColor="#7FB2D6" />
        </linearGradient>
        <linearGradient id="can" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E85C33" />
          <stop offset="55%" stopColor="#D8451F" />
          <stop offset="100%" stopColor="#B23514" />
        </linearGradient>
      </defs>
      <rect width={486} height={996} fill="url(#sky)" />
      {bubbles.map((b, i) => (
        <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="#fff" opacity={b.o} />
      ))}
      <g transform="translate(243 470) rotate(-13)">
        <rect x={-112} y={-236} width={224} height={472} rx={26} fill="url(#can)" />
        <rect x={-112} y={-236} width={42} height={472} rx={22} fill="#fff" opacity={0.14} />
        <ellipse cx={0} cy={-236} rx={112} ry={20} fill="#D8D4C8" />
        <ellipse cx={0} cy={-236} rx={96} ry={14} fill="#BFBAB0" />
        <ellipse cx={0} cy={236} rx={112} ry={18} fill="#8E2A10" />
        <circle cx={0} cy={26} r={62} fill="#F2B21E" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={Math.cos(a) * 74}
              y1={26 + Math.sin(a) * 74}
              x2={Math.cos(a) * 94}
              y2={26 + Math.sin(a) * 94}
              stroke="#F2B21E"
              strokeWidth={8}
              strokeLinecap="round"
            />
          );
        })}
        <text
          x={0}
          y={-130}
          fill="#F7F2E6"
          fontFamily={INTER_TIGHT}
          fontWeight={700}
          fontSize={58}
          textAnchor="middle"
          transform="scale(1 .92)"
        >
          SUNHAUS
        </text>
        <text
          x={0}
          y={150}
          fill="#F7F2E6"
          fontFamily={INTER_TIGHT}
          fontWeight={600}
          fontSize={21}
          textAnchor="middle"
          letterSpacing={1}
        >
          BLOOD ORANGE
        </text>
        <text
          x={0}
          y={176}
          fill="#F7F2E6"
          fontFamily={INTER_TIGHT}
          fontWeight={600}
          fontSize={21}
          textAnchor="middle"
          letterSpacing={1}
        >
          &amp; LEMON
        </text>
      </g>
    </svg>
  );
};

/* ---------------- UI chrome over each card ---------------- */
const Icons: React.FC<{ color: string }> = ({ color }) => (
  <div
    style={{
      position: "absolute",
      right: 20,
      bottom: 190,
      display: "flex",
      flexDirection: "column",
      gap: 26,
      alignItems: "center",
    }}
  >
    <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
    <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.8-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z" />
    </svg>
    <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 11 13" />
      <path d="M22 2l-7 20-4-9-9-4z" />
    </svg>
  </div>
);

const Who: React.FC<{ dark: boolean; name: string; meta: string }> = ({
  dark,
  name,
  meta,
}) => (
  <div
    style={{
      position: "absolute",
      left: 24,
      bottom: 34,
      display: "flex",
      alignItems: "center",
      gap: 11,
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        borderRadius: "50%",
        background: "radial-gradient(circle at 34% 30%, #5b5b58, #1d1d1c)",
      }}
    />
    <div
      style={{
        fontSize: 14,
        fontWeight: 560,
        lineHeight: 1.3,
        color: dark ? "#fff" : "#17170F",
        fontFamily: INTER_TIGHT,
      }}
    >
      {name}
      <span
        style={{
          display: "block",
          fontSize: 12.5,
          fontWeight: 400,
          color: dark ? "#D8D6D0" : "#5E5C55",
        }}
      >
        {meta}
      </span>
    </div>
  </div>
);

const Bar: React.FC<{ dark: boolean; width: string }> = ({ dark, width }) => (
  <div
    style={{
      position: "absolute",
      left: 24,
      right: 24,
      bottom: 18,
      height: 2.5,
      borderRadius: 2,
      background: dark ? "rgba(255,255,255,.30)" : "rgba(23,23,15,.18)",
    }}
  >
    <div
      style={{
        height: "100%",
        width,
        borderRadius: 2,
        background: dark ? "#fff" : "#17170F",
      }}
    />
  </div>
);

const Header: React.FC<{ dark: boolean; text: string }> = ({ dark, text }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: 44,
      textAlign: "center",
      fontSize: 17,
      fontWeight: 520,
      color: dark ? "#fff" : "#17170F",
      fontFamily: INTER_TIGHT,
    }}
  >
    {text}
  </div>
);

/**
 * A 512×1022 phone with a three-card feed. The feed scrolls a full card
 * per beat on the same easeInOutCubic as the source.
 */
export const PhoneScene: React.FC<{ t: number }> = ({ t }) => {
  const phIn = ramp(t, SCENE.phoneIn, SCENE.phoneUp);
  const pv = phIn * (t < SCENE.phoneOut ? 1 : 0);
  const y1 = eInOut(ramp(t, SCENE.scroll1, SCENE.scroll1 + 0.62));
  const y2 = eInOut(ramp(t, SCENE.scroll2, SCENE.scroll2 + 0.62));

  return (
    <div
      style={{
        position: "absolute",
        left: 284,
        top: 554,
        width: 512,
        height: 1022,
        opacity: pv,
        translate: `0px ${(1 - eOut(phIn)) * 44}px`,
        scale: lerp(0.965, 1, eOut(phIn)),
      }}
    >
      {/* shell */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 64,
          background: "#111110",
          boxShadow:
            "0 46px 90px rgba(45,38,26,.30), 0 6px 14px rgba(45,38,26,.18), inset 0 0 0 2px #23231F",
        }}
      />
      {/* screen */}
      <div
        style={{
          position: "absolute",
          inset: 13,
          borderRadius: 52,
          overflow: "hidden",
          background: "#EDEAE3",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: "100%",
            translate: `0px ${-(y1 + y2) * CARD}px`,
          }}
        >
          <div
            style={{
              position: "relative",
              width: 486,
              height: CARD,
              overflow: "hidden",
              background: "#EDEAE3",
            }}
          >
            <MiniReel />
            <div
              style={{
                position: "absolute",
                left: 34,
                top: 16,
                fontSize: 16,
                fontWeight: 560,
                color: "#17170F",
                fontFamily: INTER_TIGHT,
              }}
            >
              9:41
            </div>
            <Header dark={false} text="For you" />
            <Icons color="#17170F" />
            <Who dark={false} name="your.business" meta="Just now · 28s" />
            <Bar dark={false} width="64%" />
          </div>

          <div
            style={{
              position: "relative",
              width: 486,
              height: CARD,
              overflow: "hidden",
              background: "#0C0C0E",
            }}
          >
            <MiniChart />
            <Header dark text="For you" />
            <Icons color="#fff" />
            <Who dark name="haneefbuilds.ai" meta="Explainer · 28s" />
            <Bar dark width="100%" />
          </div>

          <div
            style={{
              position: "relative",
              width: 486,
              height: CARD,
              overflow: "hidden",
              background: "#5E9AC8",
            }}
          >
            <MiniCan />
            <Header dark text="For you" />
            <Icons color="#fff" />
            <Who dark name="haneefbuilds.ai" meta="Product ad · 15s" />
            <Bar dark width="100%" />
          </div>
        </div>
      </div>
    </div>
  );
};
