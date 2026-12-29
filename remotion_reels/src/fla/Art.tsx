import React from "react";
import { C, DISPLAY, MONO, clamp, eBack, eOut, lerp, ramp } from "./lib";

/**
 * Free LLM API reel — custom diagram art. Two pieces:
 *   ProviderTray({ p, t })  viewBox 900x300   — a rack of free provider chips (a sample of 34, labelled 87)
 *   RouteDiagram({ p })     viewBox 900x520   — claude code -> local proxy -> free model
 * Pure functions of their props: no randomness, no clock, no assets.
 */

const O = {
  stroke: C.ink,
  strokeWidth: 4,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};
const o = (w: number) => ({ ...O, strokeWidth: w });

/* ================================================================ provider tray */

const NAMED = ["Gemini", "Qwen", "DeepSeek", "Groq", "Mistral", "Cerebras"];
const MARKS = [
  "AI", "LX", "ML", "OR", "HF", "TG", "FH",
  "GR", "NV", "CF", "PT", "QB", "MS", "OL",
  "TP", "SM", "AB", "NF", "FX", "K2", "VL",
  "ZP", "MN", "RD", "AT", "LN", "OG", "KX",
];

const CARD = { x: 16, y: 10, w: 868, h: 280, r: 26 };
const NAMED_W = 125;
const NAMED_H = 44;
const NAMED_Y = 58;
const GEN_W = (820 - 6 * 12) / 7; // 7 per row inside 40..860
const GEN_H = 34;
const GEN_Y = 114;
const GEN_GAP_X = 12;
const GEN_GAP_Y = 9;

export const ProviderTray: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  // pulse on the header dot (uses t, stays deterministic)
  const pulse = (t * 0.8) % 1;

  const chip = (order: number, cx: number, cy: number, w: number, h: number, fill: string, label: string, named: boolean) => {
    const d = order * 0.0172;
    const q = ramp(p, d, d + 0.15);
    if (q <= 0) return null;
    const s = lerp(0.6, 1, eBack(clamp(q), 1.5));
    return (
      <g key={`c${order}`} transform={`translate(${cx} ${cy + (1 - eOut(q)) * 8}) scale(${s})`} opacity={clamp(q * 3)}>
        <rect
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          rx={named ? 11 : 8}
          fill={fill}
          {...o(named ? 3.4 : 2.6)}
        />
        <text
          x={0}
          y={named ? 6.4 : 5.2}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={named ? 18 : 14.5}
          fontWeight={named ? 500 : 400}
          letterSpacing={named ? "0.005em" : "0.07em"}
          fill={named ? C.ink : C.grey}
        >
          {label}
        </text>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 900 300" width="100%" height="100%">
      {/* card */}
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={CARD.r} fill={C.white} {...O} />

      {/* header */}
      <text x={40} y={41} fontFamily={MONO} fontSize={14} letterSpacing="0.07em" fill={C.muted}>
        // provider tray
      </text>
      <g>
        <rect x={716} y={22} width={144} height={27} rx={13.5} fill={C.white} {...o(2.4)} />
        <circle cx={733} cy={35.5} r={4} fill={C.green} />
        <circle cx={733} cy={35.5} r={4 + 5 * pulse} fill="none" stroke={C.green} strokeWidth={1.6} opacity={0.5 * (1 - pulse)} />
        <text x={745} y={40} fontFamily={MONO} fontSize={12.5} fill={C.grey}>
          87 providers
        </text>
      </g>

      {/* named six */}
      {NAMED.map((name, i) =>
        chip(i, 40 + NAMED_W / 2 + i * (NAMED_W + 14), NAMED_Y + NAMED_H / 2, NAMED_W, NAMED_H, C.peachL, name, true)
      )}

      {/* the rest of the stack */}
      {MARKS.map((mark, j) => {
        const row = Math.floor(j / 7);
        const col = j % 7;
        const cx = 40 + GEN_W / 2 + col * (GEN_W + GEN_GAP_X);
        const cy = GEN_Y + GEN_H / 2 + row * (GEN_H + GEN_GAP_Y);
        const fill = j % 11 === 1 || j % 11 === 7 ? C.peachL : (row + col) % 2 === 0 ? "#F8F5F0" : C.white;
        return chip(6 + j, cx, cy, GEN_W, GEN_H, fill, mark, false);
      })}
    </svg>
  );
};

/* ================================================================ route diagram */

const L = { x: 36, y: 160, w: 236, h: 230 };
const M = { x: 366, y: 221, w: 168, h: 100 };
const R = { x: 628, y: 160, w: 236, h: 230 };
const AY = 271;

const pop = (q: number) => ({
  opacity: clamp(q * 2),
  transform: `translateY(${(1 - eOut(clamp(q))) * 12}px)`,
});

const Arrow: React.FC<{ x1: number; x2: number; y: number; q: number }> = ({ x1, x2, y, q }) => {
  const reveal = eOut(clamp(q * 1.1));
  const shaft = x2 - x1 - 15;
  const shown = clamp(ramp(reveal, 0.85, 1));
  return (
    <g>
      <line
        x1={x1}
        y1={y}
        x2={x1 + shaft}
        y2={y}
        stroke={C.ink}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={shaft}
        strokeDashoffset={shaft * (1 - reveal)}
      />
      <path
        d={`M${x2} ${y} L${x2 - 16} ${y - 8} L${x2 - 16} ${y + 8} Z`}
        fill={C.ink}
        opacity={shown}
        transform={`translate(${(1 - shown) * -5} 0)`}
      />
    </g>
  );
};

const Sparkle: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <path
    d={`M${cx} ${cy - 13} L${cx + 3.6} ${cy - 3.6} L${cx + 13} ${cy} L${cx + 3.6} ${cy + 3.6} L${cx} ${cy + 13} L${cx - 3.6} ${cy + 3.6} L${cx - 13} ${cy} L${cx - 3.6} ${cy - 3.6} Z`}
    fill={C.white}
  />
);

const Caption: React.FC<{ cx: number; title: string; sub: string; q: number }> = ({ cx, title, sub, q }) => (
  <g opacity={clamp(q * 2)} transform={`translate(0 ${(1 - eOut(clamp(q))) * 8})`}>
    <text x={cx} y={420} textAnchor="middle" fontFamily={DISPLAY} fontWeight={600} fontSize={22} fill={C.ink}>
      {title}
    </text>
    <text x={cx} y={443} textAnchor="middle" fontFamily={MONO} fontSize={11.5} letterSpacing="0.09em" fill={C.muted}>
      {sub}
    </text>
  </g>
);

export const RouteDiagram: React.FC<{ p: number }> = ({ p }) => {
  const qL = ramp(p, 0, 0.14);
  const qR = ramp(p, 0.05, 0.19);
  const qM = ramp(p, 0.14, 0.28);
  const qA1 = ramp(p, 0.28, 0.42);
  const qA2 = ramp(p, 0.36, 0.5);
  const qTag = ramp(p, 0.44, 0.56);
  const qClaudeTag = ramp(p, 0.46, 0.58);
  const qStrike = ramp(p, 0.56, 0.64);
  const qPill = ramp(p, 0.6, 0.72);
  const strikeDim = 1 - 0.42 * qPill;

  return (
    <svg viewBox="0 0 900 520" width="100%" height="100%">
      {/* ---------------------------------------------------------- claude code terminal */}
      <g style={pop(qL)}>
        <rect x={L.x} y={L.y} width={L.w} height={L.h} rx={18} fill={C.white} {...O} />
        <circle cx={58} cy={184} r={5} fill={C.line} {...o(2.2)} />
        <circle cx={76} cy={184} r={5} fill={C.line} {...o(2.2)} />
        <circle cx={94} cy={184} r={5} fill={C.peach} {...o(2.2)} />
        <text x={110} y={188} fontFamily={MONO} fontSize={12} letterSpacing="0.06em" fill={C.grey}>
          claude code
        </text>

        <rect x={50} y={204} width={208} height={174} rx={10} fill={C.night} />
        <text x={64} y={244} fontFamily={MONO} fontSize={12.5}>
          <tspan fill={C.peach}>$</tspan>
          <tspan fill="#EDE9E2"> claude</tspan>
        </text>
        <text x={64} y={274} fontFamily={MONO} fontSize={12.5} fill="#EDE9E2">
          {"> build the diagrams"}
        </text>
        <rect x={220} y={263} width={7} height={13} fill={C.peach} opacity={clamp(ramp(p, 0.16, 0.24))} />
        <text x={64} y={304} fontFamily={MONO} fontSize={12} fill="#8F8A93">
          · reading files
        </text>
        <text x={64} y={334} fontFamily={MONO} fontSize={12}>
          <tspan fill={C.green}>●</tspan>
          <tspan fill="#8F8A93"> connected</tspan>
        </text>
      </g>

      {/* ---------------------------------------------------------- local proxy */}
      <g style={pop(qM)}>
        <rect x={M.x} y={M.y} width={M.w} height={M.h} rx={15} fill={C.white} {...O} />
        {[238, 256, 274].map((y, i) => (
          <g key={y}>
            <rect x={386} y={y} width={128} height={13} rx={4} fill={i === 0 ? C.peachL : C.paper} stroke={C.ink} strokeWidth={2.2} />
            <circle cx={504} cy={y + 6.5} r={3} fill={i === 0 ? C.green : C.muted} />
          </g>
        ))}
        <text x={450} y={307} textAnchor="middle" fontFamily={MONO} fontSize={13} fill={C.grey}>
          localhost:4242
        </text>
      </g>

      {/* ---------------------------------------------------------- free model card */}
      <g style={pop(qR)}>
        <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={18} fill={C.white} {...O} />

        <rect x={648} y={180} width={40} height={40} rx={11} fill={C.peach} {...o(2.6)} />
        <Sparkle cx={668} cy={200} />
        <text x={700} y={195} fontFamily={MONO} fontSize={11.5} letterSpacing="0.05em" fill={C.grey}>
          response
        </text>
        <g>
          <circle cx={704} cy={211} r={3.4} fill={C.green} />
          <text x={714} y={215} fontFamily={MONO} fontSize={11.5} fill={C.muted}>
            200 ok
          </text>
        </g>

        <rect x={648} y={242} width={196} height={9} rx={4.5} fill={C.peachL} />
        <rect x={648} y={242} width={30} height={9} rx={4.5} fill={C.peach} />
        <rect x={648} y={262} width={164} height={9} rx={4.5} fill={C.line} />
        <rect x={648} y={282} width={180} height={9} rx={4.5} fill={C.line} />
        <rect x={648} y={302} width={96} height={9} rx={4.5} fill={C.line} />

        <text x={648} y={356} fontFamily={MONO} fontSize={11.5} letterSpacing="0.05em" fill={C.muted}>
          streaming tokens
        </text>
      </g>

      {/* ---------------------------------------------------------- arrows */}
      <Arrow x1={276} x2={362} y={AY} q={qA1} />
      <Arrow x1={538} x2={624} y={AY} q={qA2} />

      {/* ---------------------------------------------------------- "speaks Claude's language" */}
      <g opacity={clamp(qTag * 1.6)} transform={`translate(0 ${(1 - eOut(clamp(qTag))) * 6})`}>
        <rect x={212} y={104} width={214} height={34} rx={9} fill={C.white} {...o(2.4)} />
        <text x={319} y={126} textAnchor="middle" fontFamily={MONO} fontSize={12.5} fill={C.ink}>
          speaks Claude&apos;s language
        </text>
      </g>

      {/* ---------------------------------------------------------- Claude tag -> free model pill */}
      <g opacity={clamp(qClaudeTag * 1.6) * strikeDim}>
        <rect x={632} y={104} width={92} height={34} rx={9} fill={C.white} {...o(2.4)} />
        <text x={678} y={127} textAnchor="middle" fontFamily={DISPLAY} fontWeight={600} fontSize={18} fill={C.ink}>
          Claude
        </text>
        <line
          x1={648}
          y1={120}
          x2={708}
          y2={120}
          stroke={C.peachD}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={60}
          strokeDashoffset={60 * (1 - clamp(qStrike))}
        />
      </g>

      <g opacity={clamp(qPill * 1.6)} transform={`translate(0 ${(1 - eOut(clamp(qPill))) * 10})`}>
        <rect x={740} y={104} width={120} height={34} rx={17} fill={C.peach} {...o(2.4)} />
        <text x={800} y={126} textAnchor="middle" fontFamily={MONO} fontSize={14} fill={C.ink}>
          free model
        </text>
      </g>

      {/* ---------------------------------------------------------- captions */}
      <Caption cx={154} title="Claude Code" sub="on your machine" q={ramp(p, 0.14, 0.3)} />
      <Caption cx={450} title="local proxy" sub="swaps the endpoint" q={ramp(p, 0.2, 0.36)} />
      <Caption cx={746} title="free model" sub="answers instead" q={ramp(p, 0.26, 0.42)} />
    </svg>
  );
};
