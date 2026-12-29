import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER_TIGHT } from "../lib/fonts";
import {
  BEATS,
  CAPTION_WORDS,
  COLORS,
  eInOut,
  eOut,
  ramp,
} from "../lib/wreckingBall";

const sub: React.CSSProperties = {
  position: "absolute",
  left: 0,
  right: 0,
  textAlign: "center",
  fontFamily: INTER_TIGHT,
  fontWeight: 400,
  fontSize: 33,
  letterSpacing: "-.004em",
  lineHeight: 1.35,
  color: COLORS.grey,
};

const stmt: React.CSSProperties = {
  ...sub,
  fontWeight: 600,
  fontSize: 62,
  letterSpacing: "-.024em",
  lineHeight: 1.1,
  color: COLORS.ink,
};

const inRange = (t: number, a: readonly [number, number]) =>
  t >= a[0] && t <= a[1];

/**
 * Words land on their spoken time. The entrance is Remotion's own
 * frame-based interpolation with an easeOutCubic, matching the page
 * engine's 0.28s rise, so captions can be scrubbed in Studio.
 */
const Word: React.FC<{ children: React.ReactNode; start: number }> = ({
  children,
  start,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(
    frame,
    [start * fps, (start + 0.28) * fps],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  return (
    <span
      style={{
        display: "inline-block",
        opacity: progress,
        translate: `0px ${(1 - progress) * 7}px`,
      }}
    >
      {children}
    </span>
  );
};

const Block: React.FC<{
  t: number;
  beat: readonly [number, number];
  style: React.CSSProperties;
  rise?: boolean;
  fadeOutAt?: number;
  children: React.ReactNode;
}> = ({ t, beat, style, rise = false, fadeOutAt, children }) => {
  const visible = inRange(t, beat);
  const settle = rise ? eOut(ramp(t, beat[0], beat[0] + 0.5)) : 1;
  const fade = fadeOutAt
    ? 1 - ramp(t, fadeOutAt, fadeOutAt + 0.35)
    : 1;

  return (
    <div
      style={{
        ...style,
        opacity: visible ? fade : 0,
        translate: `0px ${(1 - settle) * 10}px`,
      }}
    >
      {children}
    </div>
  );
};

const WordLine: React.FC<{
  words: readonly { readonly text: string; readonly t: number }[];
}> = ({ words }) => (
  <>
    {words.map((w, i) => (
      <React.Fragment key={w.text}>
        {i > 0 ? " " : null}
        <Word start={w.t}>{w.text}</Word>
      </React.Fragment>
    ))}
  </>
);

/**
 * Every spoken beat in the reel. Lead-in lines rise as a block; key
 * lines are word-timed where the source was word-timed.
 */
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c1Opacity = inRange(t, BEATS.c1) ? 1 - ramp(t, 7.85, 8.05) : 0;
  const rule1In = inRange(t, BEATS.d2);
  const rule2In = inRange(t, BEATS.z2);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        textAlign: "center",
      }}
    >
      {/* 7.0 — "You just" */}
      <div
        style={{
          ...sub,
          top: 1400,
          opacity: c1Opacity,
          translate: `0px ${(1 - eOut(ramp(t, 7.0, 7.5))) * 10}px`,
        }}
      >
        You just
      </div>

      <Block t={t} beat={BEATS.c2} style={{ ...sub, top: 1372 }}>
        <WordLine words={CAPTION_WORDS.c2} />
      </Block>

      <Block t={t} beat={BEATS.c3} style={{ ...stmt, top: 1424 }}>
        <WordLine words={CAPTION_WORDS.c3} />
      </Block>

      {/* 10.4 — blueprint */}
      <Block t={t} beat={BEATS.d1} rise fadeOutAt={12.65} style={{ ...sub, top: 1400 }}>
        A wrecking ball
      </Block>
      <Block t={t} beat={BEATS.d2} fadeOutAt={12.65} style={{ ...stmt, top: 1444 }}>
        <WordLine words={CAPTION_WORDS.d2} />
      </Block>

      {/* 13.55 — still watching */}
      <Block t={t} beat={BEATS.e1} rise fadeOutAt={15.4} style={{ ...sub, top: 1318 }}>
        And you&apos;re still watching,
      </Block>
      <Block t={t} beat={BEATS.e2} fadeOutAt={15.4} style={{ ...stmt, top: 1372 }}>
        waiting for
      </Block>

      {/* 16.55 — the phone feed */}
      <Block t={t} beat={BEATS.f1} rise fadeOutAt={19.62} style={{ ...sub, top: 322 }}>
        Now imagine
      </Block>
      <Block
        t={t}
        beat={BEATS.f2}
        fadeOutAt={19.62}
        style={{ ...stmt, top: 372, fontSize: 56 }}
      >
        that was your business.
      </Block>

      <Block t={t} beat={BEATS.g1} rise fadeOutAt={21.35} style={{ ...sub, top: 314 }}>
        That&apos;s what we make.
      </Block>
      <Block
        t={t}
        beat={BEATS.g2}
        fadeOutAt={21.35}
        style={{ ...stmt, top: 358 }}
      >
        Videos people don&apos;t scroll past.
      </Block>

      {/* 26.1 — end card CTA */}
      <Block
        t={t}
        beat={BEATS.z1}
        rise
        style={{ ...sub, top: 1178, fontSize: 29 }}
      >
        Video for businesses, in any style.
      </Block>
      <Block
        t={t}
        beat={BEATS.z2}
        rise
        style={{ ...stmt, top: 1238, fontSize: 52 }}
      >
        DM &ldquo;VIDEO&rdquo;
      </Block>

      {/* the two rules that underline the payoff lines */}
      <div
        style={{
          position: "absolute",
          left: 430,
          top: 1526,
          height: 2.5,
          borderRadius: 2,
          background: COLORS.accent,
          width: rule1In ? eInOut(ramp(t, 11.55, 12.1)) * 392 : 0,
          opacity: rule1In ? 1 - ramp(t, 12.65, 13.0) : 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1318,
          marginLeft: -150,
          height: 2.5,
          borderRadius: 2,
          background: COLORS.accent,
          width: rule2In
            ? eInOut(ramp(t, BEATS.z2[0] + 0.3, BEATS.z2[0] + 0.8)) * 300
            : 0,
          opacity: rule2In ? 1 : 0,
        }}
      />
    </div>
  );
};
