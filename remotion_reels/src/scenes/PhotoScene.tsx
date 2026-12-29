import React from "react";
import {
  BALLR,
  BRICKS,
  CHAIN_LINKS,
  DEBRIS,
  PIVOT,
  SCENE,
  SPIRAL,
  STREAKS,
  WALL,
  angleAt,
  ballPos,
  chainAngleAt,
  clamp,
  ramp,
  spiralPath,
  streakOpacityAt,
  type Brick,
} from "../lib/wreckingBall";

const BrickFace: React.FC<{ brick: Brick; index: number }> = ({
  brick: b,
  index,
}) => {
  const id = `brick-${index}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.1" y2="1">
          <stop
            offset="0%"
            stopColor={`hsl(${b.hue} ${b.s}% ${b.l + 10}%)`}
          />
          <stop offset="52%" stopColor={`hsl(${b.hue} ${b.s}% ${b.l}%)`} />
          <stop
            offset="100%"
            stopColor={`hsl(${b.hue} ${b.s - 4}% ${b.l - 9}%)`}
          />
        </linearGradient>
      </defs>
      <rect
        x={b.x}
        y={b.y}
        width={b.w}
        height={b.h}
        fill={`url(#${id})`}
      />
      <rect x={b.x} y={b.y} width={b.w} height={2.2} fill="#F0C3A8" opacity={0.38} />
      <rect
        x={b.x}
        y={b.y + b.h - 3}
        width={b.w}
        height={3}
        fill="#48220F"
        opacity={0.28}
      />
      {b.dots.map((d, k) => (
        <circle
          key={k}
          cx={d.cx}
          cy={d.cy}
          r={d.r}
          fill="#3E1B0C"
          opacity={d.o}
        />
      ))}
    </g>
  );
};

const DUST_PUFFS: [number, number, number][] = [
  [0.4, 0.55, 1.0],
  [0.62, 0.42, 0.8],
  [0.55, 0.7, 0.65],
  [0.3, 0.6, 0.5],
];

const G = 2500;
const FLOOR_Y = WALL.y + WALL.h - 22;

/**
 * The physical scene: floor shadow, brick wall with its painted spiral
 * target, chain, and the ball. After 22.40s the wall is replaced by its
 * own bricks, thrown by the impact and settling into a rubble line.
 */
export const PhotoScene: React.FC<{ t: number }> = ({ t }) => {
  const bp = ballPos(angleAt(t));
  const chainAngle = chainAngleAt(t);
  const streakOpacity = streakOpacityAt(t);

  // The set is hidden during the blueprint and the phone feed, comes back
  // for the impact, then clears for the logo.
  const sceneVis =
    clamp(
      (1 - ramp(t, SCENE.sceneOut, SCENE.sceneOut + 0.28)) +
        (t >= 21.7 ? 1 : 0),
    ) *
    (1 - ramp(t, 24.6, 25.02)) *
    (1 -
      ramp(t, SCENE.blueIn, SCENE.blueIn + 0.42) *
        (1 - ramp(t, SCENE.blueOut, SCENE.blueGone)));

  const hit = t >= SCENE.impact;
  const setOpacity = hit ? 0 : 1;
  const dt = t - SCENE.impact;
  const debrisFade = 1 - ramp(t, 24.55, 25.0);

  return (
    <svg
      viewBox="0 0 1080 1920"
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, opacity: sceneVis }}
    >
      <defs>
        <radialGradient id="ballg" cx="36%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#6E6E68" />
          <stop offset="22%" stopColor="#3A3A35" />
          <stop offset="66%" stopColor="#161613" />
          <stop offset="100%" stopColor="#080807" />
        </radialGradient>
        <linearGradient id="linkg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8E8C85" />
          <stop offset="22%" stopColor="#57554F" />
          <stop offset="50%" stopColor="#9B998F" />
          <stop offset="78%" stopColor="#4A4843" />
          <stop offset="100%" stopColor="#7E7C74" />
        </linearGradient>
        <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id="soft2" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="dust" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="28" />
        </filter>
        <filter id="wallgrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".9"
            numOctaves="4"
            stitchTiles="stitch"
            result="n"
          />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="g2">
            <feFuncA type="linear" slope=".5" />
          </feComponentTransfer>
          <feComposite in="g2" in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      {/* floor shadows */}
      <g opacity={setOpacity}>
        <ellipse
          cx={WALL.x + WALL.w * 0.5 - 30}
          cy={WALL.y + WALL.h + 26}
          rx={WALL.w * 1.05}
          ry={46}
          fill="#6B5A44"
          opacity={0.13}
          filter="url(#soft)"
        />
        <ellipse
          cx={WALL.x + WALL.w * 0.5 - 8}
          cy={WALL.y + WALL.h + 2}
          rx={WALL.w * 0.72}
          ry={13}
          fill="#5A4A34"
          opacity={0.3}
          filter="url(#soft2)"
        />
        <path
          d={`M ${WALL.x + 6} ${WALL.y + WALL.h} L ${WALL.x - 210} ${
            WALL.y + WALL.h + 30
          } L ${WALL.x - 176} ${WALL.y + WALL.h + 46} L ${WALL.x + 10} ${
            WALL.y + WALL.h + 20
          } Z`}
          fill="#6B5A44"
          opacity={0.17}
          filter="url(#soft)"
        />
      </g>

      {/* wall */}
      <g opacity={setOpacity}>
        <rect x={WALL.x} y={WALL.y} width={WALL.w} height={WALL.h} fill="#D9D1C0" />
        {BRICKS.map((b, i) => (
          <BrickFace key={i} brick={b} index={i} />
        ))}
        <rect
          x={WALL.x}
          y={WALL.y}
          width={WALL.w}
          height={WALL.h}
          filter="url(#wallgrain)"
          opacity={0.22}
        />
        <rect
          x={WALL.x}
          y={WALL.y}
          width={WALL.w}
          height={WALL.h}
          fill="none"
          stroke="#6B3118"
          strokeOpacity={0.22}
          strokeWidth={2}
        />
      </g>

      {/* shattered wall: every brick keeps its body, gets its own throw */}
      {hit && t < 26 ? (
        <g>
          <g>
            {DEBRIS.map((b, i) => {
              const d = Math.max(0, dt - b.delay);
              const y0 = b.y - FLOOR_Y;
              const disc = Math.max(0, b.vy * b.vy - 2 * G * y0);
              const tLand = Math.max(0.05, (-b.vy + Math.sqrt(disc)) / G);
              const dd = Math.min(d, tLand);
              const x = Math.min(980, b.x + b.vx * dd);
              const y =
                d >= tLand
                  ? FLOOR_Y - b.stack
                  : b.y + b.vy * d + 0.5 * G * d * d;
              const rot = b.spin * dd * 95;

              return (
                <g
                  key={i}
                  transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                  opacity={debrisFade}
                >
                  <rect
                    x={-b.w / 2}
                    y={-b.h / 2}
                    width={b.w}
                    height={b.h}
                    fill={`hsl(${b.hue} 50% ${b.l}%)`}
                  />
                  <rect
                    x={-b.w / 2}
                    y={-b.h / 2}
                    width={b.w}
                    height={2.4}
                    fill="#F0C3A8"
                    opacity={0.33}
                  />
                </g>
              );
            })}
          </g>
          <g>
            {DUST_PUFFS.map((pf, k) => {
              const p = clamp((dt - k * 0.05) / (0.75 + k * 0.12));
              const rr = 80 + p * 340;
              return (
                <ellipse
                  key={k}
                  cx={WALL.x + WALL.w * pf[0]}
                  cy={WALL.y + WALL.h * pf[1]}
                  rx={rr}
                  ry={rr * 0.74}
                  fill="#CFC5B2"
                  opacity={0.55 * pf[2] * (1 - p)}
                  filter="url(#dust)"
                />
              );
            })}
          </g>
        </g>
      ) : null}

      {/* painted target */}
      <g opacity={setOpacity}>
        <path
          d={spiralPath(SPIRAL.x, SPIRAL.y, 54, 2.9, 1)}
          fill="none"
          stroke="#F7F2E6"
          strokeWidth={6.5}
          strokeLinecap="round"
          opacity={0.95}
        />
        <path
          d={spiralPath(SPIRAL.x + 6, SPIRAL.y - 4, 51, 2.75, 1.4)}
          fill="none"
          stroke="#F7F2E6"
          strokeWidth={2}
          strokeLinecap="round"
          opacity={0.5}
        />
      </g>

      {/* chain + speed streaks */}
      <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${chainAngle.toFixed(4)})`}>
        <g>
          {CHAIN_LINKS.map((l, i) =>
            l.vertical ? (
              <g key={i}>
                <rect
                  x={-5.5}
                  y={l.y - 21}
                  width={11}
                  height={42}
                  rx={5.5}
                  fill="#6C6A64"
                />
                <rect
                  x={-3.2}
                  y={l.y - 18}
                  width={3.4}
                  height={36}
                  rx={1.7}
                  fill="#AAA79C"
                  opacity={0.75}
                />
              </g>
            ) : (
              <ellipse
                key={i}
                cx={0}
                cy={l.y}
                rx={14}
                ry={24}
                fill="none"
                stroke="url(#linkg)"
                strokeWidth={7}
              />
            ),
          )}
        </g>
        <g opacity={streakOpacity}>
          {STREAKS.map((s, i) => (
            <path
              key={i}
              d={`M ${s.x0} ${s.y} L ${s.x0 - s.len} ${s.y - s.dy}`}
              stroke="#6E6C63"
              strokeWidth={s.width}
              strokeLinecap="round"
              opacity={s.opacity}
            />
          ))}
        </g>
      </g>

      {/* ball */}
      <g transform={`translate(${bp.x.toFixed(2)} ${bp.y.toFixed(2)})`}>
        <ellipse cx={0} cy={0} rx={BALLR} ry={118} fill="url(#ballg)" />
        <ellipse
          cx={-42}
          cy={-52}
          rx={30}
          ry={16}
          fill="#D8D5C8"
          opacity={0.3}
          transform="rotate(-30)"
          filter="url(#soft2)"
        />
        <ellipse
          cx={52}
          cy={-40}
          rx={10}
          ry={34}
          fill="#8C8A80"
          opacity={0.13}
          transform="rotate(22)"
          filter="url(#soft2)"
        />
        <ellipse
          cx={-14}
          cy={64}
          rx={58}
          ry={30}
          fill="#A8845E"
          opacity={0.07}
          filter="url(#soft2)"
        />
        <ellipse
          cx={0}
          cy={0}
          rx={BALLR}
          ry={118}
          fill="none"
          stroke="#000"
          strokeOpacity={0.4}
          strokeWidth={2}
        />
        <path
          d="M-13 -106 h26 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-26 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8z"
          fill="#3B3B37"
          stroke="#111"
          strokeOpacity={0.5}
          strokeWidth={1.5}
        />
      </g>
    </svg>
  );
};
