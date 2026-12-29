import React from "react";
import { INTER_TIGHT } from "../lib/fonts";
import {
  BALLR,
  BRICKS,
  PIVOT,
  SCENE,
  SPIRAL,
  WALL,
  angleAt,
  ballPos,
  chainAngleAt,
  ramp,
  spiralPath,
} from "../lib/wreckingBall";

/**
 * The graph-paper blueprint: the same ball, chain and wall as measured
 * line work, with the three annotations that make the joke.
 */
export const BlueprintScene: React.FC<{ t: number }> = ({ t }) => {
  const bIn =
    ramp(t, SCENE.blueIn + 0.08, SCENE.blueFull) *
    (1 - ramp(t, SCENE.blueOut, SCENE.blueGone));

  if (bIn <= 0.002) return null;

  const wb = ballPos(angleAt(t));
  const chainAngle = chainAngleAt(t);
  const chainLength = Math.hypot(PIVOT.x - wb.x, PIVOT.y - wb.y) - BALLR - 4;

  const gapL = wb.x + BALLR;
  const gapR = WALL.x;
  const dimY = 1062;

  const latLines: React.ReactNode[] = [];
  for (let i = -3; i <= 3; i++) {
    const y = (i * BALLR) / 3.6;
    const rx = Math.sqrt(Math.max(0, BALLR * BALLR - y * y));
    latLines.push(
      <line
        key={`lat${i}`}
        x1={-rx}
        y1={y}
        x2={rx}
        y2={y}
        stroke="#2B2925"
        strokeWidth={1.05}
        opacity={0.55}
      />,
    );
  }
  const longLines: React.ReactNode[] = [];
  for (let i = -2; i <= 2; i++) {
    longLines.push(
      <ellipse
        key={`long${i}`}
        cx={0}
        cy={0}
        rx={Math.abs(i) * (BALLR / 2.6) || 1.5}
        ry={BALLR}
        fill="none"
        stroke="#2B2925"
        strokeWidth={1.05}
        opacity={0.45}
      />,
    );
  }

  const note: React.CSSProperties = {
    fontFamily: INTER_TIGHT,
    fontWeight: 400,
    fontSize: 21,
    letterSpacing: ".002em",
    fill: "#615F58",
  };

  return (
    <svg
      viewBox="0 0 1080 1920"
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, opacity: bIn }}
    >
      <defs>
        <pattern
          id="blueprintGrid"
          width={40}
          height={40}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M40 0H0V40"
            fill="none"
            stroke="#B5B1A5"
            strokeWidth={0.7}
            opacity={0.55}
          />
        </pattern>
      </defs>

      <rect width={1080} height={1920} fill="#EFECE5" />
      <rect width={1080} height={1920} fill="url(#blueprintGrid)" opacity={0.85} />

      {/* wire chain */}
      <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${chainAngle.toFixed(3)})`}>
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={chainLength}
          stroke="#2B2925"
          strokeWidth={1.7}
        />
        {Array.from({ length: Math.ceil((chainLength - 18) / 58) }, (_, i) => (
          <ellipse
            key={i}
            cx={0}
            cy={40 + i * 58}
            rx={11}
            ry={19}
            fill="none"
            stroke="#2B2925"
            strokeWidth={1.35}
          />
        ))}
      </g>

      {/* wire ball */}
      <g transform={`translate(${wb.x.toFixed(1)} ${wb.y.toFixed(1)})`}>
        <circle
          cx={0}
          cy={0}
          r={BALLR}
          fill="none"
          stroke="#2B2925"
          strokeWidth={1.9}
        />
        {latLines}
        {longLines}
      </g>

      {/* outlined wall */}
      <g>
        {BRICKS.map((b, i) => (
          <rect
            key={i}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
            fill="none"
            stroke="#2B2925"
            strokeWidth={1.55}
          />
        ))}
        <rect
          x={WALL.x}
          y={WALL.y}
          width={WALL.w}
          height={WALL.h}
          fill="none"
          stroke="#2B2925"
          strokeWidth={2.1}
        />
        <path
          d={spiralPath(SPIRAL.x, SPIRAL.y, 50, 2.8, 1)}
          fill="none"
          stroke="#2B2925"
          strokeWidth={2.1}
        />
      </g>

      {/* ground line */}
      <line
        x1={150}
        y1={WALL.y + WALL.h}
        x2={1000}
        y2={WALL.y + WALL.h}
        stroke="#2B2925"
        strokeWidth={1.7}
      />
      <line
        x1={WALL.x - 60}
        y1={WALL.y + WALL.h + 3}
        x2={WALL.x - 60}
        y2={WALL.y + WALL.h + 15}
        stroke="#2B2925"
        strokeWidth={1.25}
      />

      {/* annotations */}
      <g opacity={0.9}>
        <line
          x1={gapL}
          y1={dimY}
          x2={gapR}
          y2={dimY}
          stroke="#6E6C66"
          strokeWidth={1.2}
        />
        <line x1={gapL} y1={dimY - 9} x2={gapL} y2={dimY + 9} stroke="#6E6C66" strokeWidth={1.4} />
        <line x1={gapR} y1={dimY - 9} x2={gapR} y2={dimY + 9} stroke="#6E6C66" strokeWidth={1.4} />
        <text x={gapL - 16} y={dimY + 7} textAnchor="end" style={note}>
          distance to impact = 3 mm
        </text>
      </g>
      <g opacity={0.9}>
        <line
          x1={572}
          y1={726}
          x2={wb.x + BALLR + 6}
          y2={872}
          stroke="#9C9890"
          strokeWidth={1}
          strokeDasharray="3 4"
        />
        <text x={566} y={720} textAnchor="end" style={note}>
          time to impact = never
        </text>
      </g>
      <g opacity={0.9}>
        <line x1={748} y1={630} x2={706} y2={688} stroke="#9C9890" strokeWidth={1} />
        <text x={754} y={626} style={note}>
          attention = held
        </text>
      </g>
    </svg>
  );
};
