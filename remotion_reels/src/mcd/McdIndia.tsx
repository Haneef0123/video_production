import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { BURGERS, Burger, Coffee, Drink, Fries, SoftServe } from "./Food";
import { C, DISPLAY, FPS, clamp, eBack, eIn, eInOut, eOut, lerp, phrase, ramp } from "./lib";
import { A, BED, CRAVE_TEXT, EXTRA, MENU, SEARCH_TEXT, SIDES, cues } from "./script";
import PALETTES from "./palettes.json";
import { Arches, Cursor, Kinetic, Tile, keyed } from "./ui";

/**
 * McDonald's India spec ad, re-cut after the Domino's reference: the camera never stops, and every scene change is a
 * motion (whip-pan, collapse-into-logo, push-in, push-pan, morph, wipe, squash) rather than a hard cut. Motion blur
 * comes from CameraMotionBlur around the picture. All times come from the spoken words (script.tsx → A).
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };
const W2 = 540;
const H2 = 960;
const ws = (i: number) => phrase(i).map((w) => ({ w: w.w, start: w.start }));

/* ===================================================== 1. hook → whip to emoji → collapse into the app tile */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  if (t > A.brand + 0.3) return null;
  const whip = eInOut(ramp(t, A.spot - 0.05, A.spot + 0.3)); // text out left, emoji in from right
  const dolly = lerp(1.32, 1, eOut(ramp(t, 0, A.spot)));
  const grow = eOut(ramp(t, A.crave - 0.1, A.crave + 0.35)); // emoji fills the frame under the typed line
  const c = ramp(t, A.brand - 0.3, A.brand + 0.0); // whole frame collapses into the tile
  const ce = eInOut(c);
  const sw = lerp(1, 240 / 1080, ce);
  const sh = lerp(1, 240 / 1920, ce);
  const typed = Math.floor(ramp(t, A.crave + 0.02, A.brand - 0.32) * CRAVE_TEXT.length);
  return (
    <>
      <div style={{ ...fill, background: "#fff", opacity: c > 0 ? 1 : 0 }} />
      <div
        style={{
          position: "absolute",
          left: W2 - 540 * sw,
          top: H2 - 960 * sh,
          width: 1080 * sw,
          height: 1920 * sh,
          borderRadius: lerp(0, 56, ce),
          overflow: "hidden",
          transform: `rotate(${Math.sin(c * Math.PI) * -24}deg)`,
          background: `radial-gradient(110% 70% at ${50 + Math.sin(t * 1.3) * 10}% 40%, #6B130B 0%, ${C.night} 72%)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: (1080 * sw - 1080 * sw) / 2,
            top: (1920 * sh - 1920 * sw) / 2,
            width: 1080,
            height: 1920,
            transform: `scale(${sw})`,
            transformOrigin: "0 0",
            opacity: 1 - eIn(clamp(c * 1.6)),
          }}
        >
          <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${-1400 * eIn(whip)}px) scale(${dolly})` }}>
            <Kinetic t={t} words={ws(0)} size={128} accentWords={["spot"]} width={960} />
          </div>
          <div
            style={{
              position: "absolute",
              left: W2 - 200,
              top: H2 - 200,
              width: 400,
              height: 400,
              fontSize: 340,
              lineHeight: "400px",
              textAlign: "center",
              transform: `translateX(${1400 * (1 - eOut(whip))}px) scale(${1 + grow * 1.9}) rotate(${Math.sin(t * 6) * 5}deg)`,
              filter: `brightness(${1 - grow * 0.35})`,
            }}
          >
            🤤
          </div>
          {t > A.crave - 0.05 && (
            <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontWeight: 800, fontSize: 100, letterSpacing: "-0.04em", color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,.5)" }}>
              <span>
                {CRAVE_TEXT.slice(0, typed)}
                <span style={{ color: C.yellow, opacity: Math.floor(t * 4) % 2 ? 1 : 0.2 }}>|</span>
              </span>
            </div>
          )}
        </div>
        <div style={{ ...fill, display: "flex", alignItems: "center", justifyContent: "center", opacity: ramp(c, 0.55, 1), background: `rgba(218,41,28,${ramp(c, 0.4, 0.9)})` }}>
          <Arches size={160} />
        </div>
      </div>
    </>
  );
};

/* ===================================================== 2. tile → lockup → whip → burger + fries roll in → push-in */
const Logo: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.brand - 0.02 || t > A.serving + 0.45) return null;
  const lock = eInOut(ramp(t, A.brand + 0.0, A.brand + 0.3));
  const whip = eIn(ramp(t, A.serving - 0.4, A.serving - 0.16));
  const roll = eOut(ramp(t, A.serving - 0.42, A.serving - 0.04));
  const push = eIn(ramp(t, A.serving - 0.02, A.serving + 0.4));
  const tileX = lerp(W2 - 120, 80, lock) - 1500 * whip;
  const drift = (t - A.brand) * 18;
  return (
    <div style={{ ...fill, background: "#fff" }}>
      <div style={{ ...fill, transformOrigin: "360px 980px", transform: `translate(${push * 180}px, ${-push * 20}px) scale(${1 + push * 2.6})` }}>
        <div style={{ position: "absolute", left: tileX + 270 - drift, top: H2 - 85, width: 780, height: 170, overflow: "hidden" }}>
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 132, letterSpacing: "-0.05em", color: C.red, transform: `translateX(${(1 - lock) * -800}px)`, lineHeight: "170px", whiteSpace: "nowrap" }}>
            McDonald's
          </div>
        </div>
        <Tile size={240} style={{ position: "absolute", left: tileX - drift, top: H2 - 120 }} />
        <div style={{ position: "absolute", left: lerp(1500, 170, roll), top: 790, transform: `rotate(${(1 - roll) * -540}deg)` }}>
          <Burger id="lb" {...BURGERS.maharaja} size={380} />
        </div>
        <div style={{ position: "absolute", left: lerp(1900, 600, roll), top: 820, transform: `rotate(${(1 - roll) * -540}deg)` }}>
          <Fries size={330} />
        </div>
      </div>
    </div>
  );
};

/* ===================================================== 3. close-up burger + search bar tracking the caret → push-pan out */
const Search: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.serving + 0.3 || t > A.open + 0.1) return null;
  const pan = eInOut(ramp(t, A.open - 0.34, A.open + 0.02));
  const spin = eIn(ramp(t, A.open - 0.4, A.open));
  const bar = eOut(ramp(t, A.serving + 0.3, A.serving + 0.55));
  const n = Math.floor(ramp(t, A.serving + 0.35, A.open - 0.55) * SEARCH_TEXT.length);
  const typedW = n * 46;
  const track = Math.max(0, typedW - 640);
  const k = t - A.serving;
  return (
    <div style={{ ...fill, background: C.cream, opacity: ramp(t, A.serving + 0.3, A.serving + 0.38), transform: `translateX(${-1080 * pan}px)` }}>
      <div style={{ position: "absolute", left: W2 - 650 + spin * 500, top: 330, transform: `scale(${1.04 + k * 0.05 + spin * 0.6}) rotate(${-8 + k * 5 + spin * 300}deg)` }}>
        <Burger id="sb" {...BURGERS.maharaja} size={1300} />
      </div>
      <div style={{ ...fill, background: "radial-gradient(80% 50% at 50% 50%, rgba(255,248,236,0) 40%, rgba(255,248,236,.5) 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: 50 - track,
          top: 860,
          height: 170,
          width: Math.max(980, typedW + 220) * bar,
          borderRadius: 85,
          background: "rgba(255,255,255,.94)",
          boxShadow: "0 40px 90px rgba(60,20,0,.3)",
          display: "flex",
          alignItems: "center",
          padding: "0 50px",
          gap: 30,
          overflow: "hidden",
          transform: `translateX(${-1500 * spin}px)`,
        }}
      >
        <svg width={66} height={66} viewBox="0 0 24 24" style={{ flex: "none" }}>
          <circle cx={10} cy={10} r={6.5} fill="none" stroke={C.red} strokeWidth={2.6} />
          <path d="M15 15 L21 21" stroke={C.red} strokeWidth={2.8} strokeLinecap="round" />
        </svg>
        <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 80, color: C.ink, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>
          {SEARCH_TEXT.slice(0, n)}
          <span style={{ color: C.red, opacity: Math.floor(t * 4) % 2 ? 1 : 0.15 }}>|</span>
        </div>
      </div>
    </div>
  );
};

/* ===================================================== 4+5. header bar → phone → banner dive → menu, camera flies card to card */
const PH = { x: 110, y: 130, w: 860, h: 1700, bez: 16 };
const CARD = { w: 365, h: 480, gx: 30, gy: 28, pad: 34, top: 264 };
const cardCenter = (i: number) => ({
  x: CARD.pad + CARD.w / 2 + (i % 2) * (CARD.w + CARD.gx),
  y: CARD.top + CARD.h / 2 + Math.floor(i / 2) * (CARD.h + CARD.gy),
});
/** camera = [tx, ty, k], scale about the phone's top-left, framing screen point (sx, sy) at frame (540, 980). */
const frameOn = (sx: number, sy: number, k: number) => [W2 - PH.x - k * (PH.bez + sx), 980 - PH.y - k * (PH.bez + sy), k];
const NEUTRAL = [0, 0, 1];

type Item = { name: string; tag: string; time: number; click: number; art: (i: number) => React.ReactNode };

const MenuCard: React.FC<{ item: Item; t: number; idx: number; appear: number }> = ({ item, t, idx, appear }) => {
  const lit = t >= item.time - 0.1 && t < item.time + 1;
  const added = t >= item.click;
  const p = ramp(t, appear, appear + 0.3);
  return (
    <div
      style={{
        width: CARD.w,
        height: CARD.h,
        borderRadius: 38,
        background: "#fff",
        boxShadow: lit ? `0 0 0 7px ${C.yellow}, 0 30px 60px rgba(0,0,0,.18)` : "0 12px 30px rgba(0,0,0,.08)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "14px 20px",
        position: "relative",
        opacity: clamp(p * 3),
        transform: `scale(${0.6 + 0.4 * eBack(p)})`,
      }}
    >
      <div style={{ height: 270, display: "flex", alignItems: "center", transform: `rotate(${lit ? Math.sin((t - item.time) * 9) * 3 : 0}deg)` }}>{item.art(idx)}</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: "-0.03em", textAlign: "center", lineHeight: 1.02 }}>{item.name}</div>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 28, color: C.grey, marginTop: 6 }}>{item.tag}</div>
      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: 24,
          right: 24,
          height: 66,
          borderRadius: 33,
          background: added ? C.yellow : C.red,
          color: added ? C.ink : "#fff",
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          letterSpacing: "0.04em",
          transform: `scale(${added ? 1 + 0.12 * (1 - ramp(t, item.click, item.click + 0.2)) : 1})`,
        }}
      >
        {added ? "ADDED ✓" : "ADD +"}
      </div>
    </div>
  );
};

const App: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.open - 0.36 || t > A.flavours + 0.05) return null;
  const pan = eInOut(ramp(t, A.open - 0.34, A.open + 0.02));
  const grow = eInOut(ramp(t, A.open + 0.12, A.open + 0.5));
  const scroll = eInOut(ramp(t, A.fav - 0.28, A.fav + 0.22));
  const clicks = MENU.map((m) => m.click);
  const count = clicks.filter((c) => t >= c).length;

  const keys: [number, number[], number][] = [
    [A.open + 0.55, frameOn(414, 560, 1.16), 0.6],
    [A.fav - 0.28, NEUTRAL, 0.5],
    ...MENU.map((m, i): [number, number[], number] => [m.time - 0.2, frameOn(cardCenter(i).x, cardCenter(i).y + 40, 1.42), 0.4]),
    [MENU[MENU.length - 1].click + 0.3, frameOn(414, 760, 0.96), 0.5],
  ];
  const [tx, ty, k] = keyed(t, NEUTRAL, keys);

  const btn = (i: number) => ({ x: cardCenter(i).x + 20, y: cardCenter(i).y + CARD.h / 2 - 55 });
  let cx = 700;
  let cy = 1700;
  let press = 0;
  MENU.forEach((m, i) => {
    const from = i === 0 ? { x: 700, y: 1700 } : btn(i - 1);
    const mv = eInOut(ramp(t, m.time - 0.12, m.click - 0.04));
    if (t >= m.time - 0.12) {
      cx = lerp(from.x, btn(i).x, mv);
      cy = lerp(from.y, btn(i).y, mv);
    }
    const pr = ramp(t, m.click, m.click + 0.28);
    if (pr > 0 && pr < 1) press = Math.sin(pr * Math.PI);
  });

  const y = lerp(H2 - 131, PH.y, grow);
  const h = lerp(262, PH.h, grow);
  return (
    <div style={{ ...fill, transform: `translateX(${1080 * (1 - pan)}px)`, background: `linear-gradient(160deg, ${C.red} 0%, ${C.redDeep} 100%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -260 + (t - A.open) * 40, top: -60, opacity: 0.13 }}>
        <Arches size={1500} color="#fff" />
      </div>
      <div style={{ ...fill, transformOrigin: `${PH.x}px ${PH.y}px`, transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
        <div
          style={{
            position: "absolute",
            left: PH.x,
            top: y,
            width: PH.w,
            height: h,
            borderRadius: 90,
            background: `rgba(17,17,17,${grow})`,
            padding: PH.bez * grow,
            boxShadow: `0 60px 120px rgba(0,0,0,${0.2 + 0.25 * grow})`,
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 76, background: "#F6F1EA", overflow: "hidden", position: "relative" }}>
            <div style={{ position: "absolute", top: 230 - scroll * 760, left: 0, right: 0, padding: 34, opacity: grow }}>
              <div
                style={{
                  height: 580,
                  borderRadius: 46,
                  background: `linear-gradient(135deg, ${C.yellow} 0%, #FFB300 100%)`,
                  position: "relative",
                  overflow: "hidden",
                  padding: 46,
                  fontFamily: DISPLAY,
                  color: C.ink,
                  transform: `scale(${0.85 + 0.15 * eBack(ramp(t, A.open + 0.4, A.open + 0.75))})`,
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: "0.12em", color: C.red }}>McSAVER MEALS</div>
                <div style={{ fontWeight: 800, fontSize: 92, lineHeight: 0.92, letterSpacing: "-0.05em", marginTop: 14, width: 440 }}>Meals from ₹119</div>
                <div style={{ position: "absolute", right: -50, bottom: -20, transform: `rotate(${(t - A.open) * 6}deg)` }}>
                  <Burger id="hb" {...BURGERS.spicy} size={440} />
                </div>
                <div style={{ position: "absolute", right: 280, bottom: 0 }}>
                  <Fries size={220} />
                </div>
              </div>
            </div>
            <div style={{ position: "absolute", top: CARD.top + (1 - scroll) * 640, left: CARD.pad, right: CARD.pad, display: "flex", flexWrap: "wrap", columnGap: CARD.gx, rowGap: CARD.gy }}>
              {[...MENU, ...EXTRA].map((m, i) => (
                <MenuCard key={m.name} item={m} t={t} idx={i} appear={i < 2 ? A.open + 0.6 + i * 0.06 : A.fav - 0.05 + i * 0.05} />
              ))}
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 230, background: C.red, padding: `${lerp(56, 70, grow)}px 44px 0`, color: "#fff", fontFamily: DISPLAY }}>
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <Arches size={74} />
                <div style={{ fontWeight: 800, fontSize: 50, letterSpacing: "-0.03em" }}>McDelivery</div>
                <div style={{ marginLeft: "auto", position: "relative" }}>
                  <svg width={64} height={64} viewBox="0 0 24 24">
                    <path d="M3 4h2l2.4 11h11L21 7H7" fill="none" stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
                    <circle cx={9} cy={19} r={1.6} fill="#fff" />
                    <circle cx={17} cy={19} r={1.6} fill="#fff" />
                  </svg>
                  {count > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        right: -12,
                        top: -12,
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        background: C.yellow,
                        color: C.ink,
                        fontWeight: 800,
                        fontSize: 27,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: `scale(${1 + 0.5 * (1 - ramp(t, clicks[count - 1], clicks[count - 1] + 0.25))})`,
                      }}
                    >
                      {count}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
                {["Menu", "McSaver", "Track"].map((tab, i) => (
                  <div
                    key={tab}
                    style={{
                      padding: "10px 28px",
                      borderRadius: 30,
                      background: i === 0 ? C.yellow : "rgba(255,255,255,.18)",
                      color: i === 0 ? C.ink : "#fff",
                      fontWeight: 700,
                      fontSize: 29,
                      opacity: ramp(t, A.open + 0.05 + i * 0.06, A.open + 0.2 + i * 0.06),
                      transform: `translateY(${(1 - eOut(ramp(t, A.open + 0.05 + i * 0.06, A.open + 0.25 + i * 0.06))) * 30}px)`,
                    }}
                  >
                    {tab}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, opacity: ramp(t, MENU[0].time - 0.3, MENU[0].time - 0.1) }}>
              <Cursor x={cx} y={cy} press={press} size={100} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ===================================================== diagonal wipe to dark (app → flavours) */
const Wipe: React.FC<{ t: number }> = ({ t }) => {
  const p = ramp(t, A.flavours - 0.34, A.flavours + 0.02);
  if (p <= 0 || p >= 1) return null;
  const x = lerp(1700, -2300, eInOut(p));
  return (
    <div style={{ ...fill, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -400, left: x, width: 140, height: 2800, background: C.yellow, transform: "rotate(22deg)" }} />
      <div style={{ position: "absolute", top: -400, left: x + 140, width: 3400, height: 2800, background: C.night, transform: "rotate(22deg)", transformOrigin: "0 50%" }} />
    </div>
  );
};

/* ===================================================== 6. "Flavours that hit just right." + burger assembles one layer per word */
const Flavours: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.flavours - 0.02 || t > A.add + 0.15) return null;
  const words = phrase(5);
  const out = eIn(ramp(t, A.add - 0.34, A.add + 0.1));
  const dolly = lerp(1.18, 1, eOut(ramp(t, A.flavours, A.add)));
  const drops = words.map((w) => ramp(t, w.start - 0.05, w.start + 0.2));
  return (
    <div style={{ ...fill, background: `radial-gradient(110% 70% at 50% 62%, #4A0D07 0%, ${C.night} 70%)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: `translateY(${-800 * out}px) scale(${dolly})` }}>
        <Kinetic t={t} words={words.map((w) => ({ w: w.w, start: w.start }))} size={124} accentWords={["hit", "right"]} width={960} />
      </div>
      <div style={{ position: "absolute", left: W2 - 430, top: 720, transform: `translateY(${-1600 * out}px) scale(${dolly})` }}>
        <Burger id="asm" patties={["chicken"]} cheese lettuce size={860} drops={drops} />
      </div>
    </div>
  );
};

/* ===================================================== 7. sides card rises over raining fries → fades to white */
const FRIES = Array.from({ length: 18 }, (_, i) => ({ x: (i * 397) % 1080, d: (i * 0.071) % 0.6, r: (i * 53) % 360, s: 0.8 + ((i * 7) % 5) / 10 }));

const Sides: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.add - 0.34 || t > A.every + 0.05) return null;
  const rise = eOut(ramp(t, A.add - 0.32, A.add + 0.2));
  const white = eInOut(ramp(t, A.every - 0.34, A.every));
  const fries0 = SIDES[0].time;
  return (
    <div style={{ ...fill, background: `radial-gradient(110% 70% at 50% 40%, #3A0B07 0%, ${C.night} 75%)`, opacity: ramp(t, A.add - 0.34, A.add - 0.2) }}>
      {FRIES.map((f, i) => {
        const tt = t - fries0 - f.d;
        if (tt < 0) return null;
        return (
          <div key={i} style={{ position: "absolute", left: f.x, top: -260 + tt * 2300, transform: `rotate(${f.r + tt * 260}deg) scale(${f.s})` }}>
            <div style={{ width: 30, height: 190, borderRadius: 6, background: i % 2 ? "#FFD34E" : "#F5BC2A", boxShadow: "inset -6px 0 0 rgba(200,120,0,.35)" }} />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: lerp(2000, 470, rise) - (t - A.add) * 45,
          borderRadius: 60,
          background: "rgba(30,18,15,.92)",
          border: "2px solid rgba(255,255,255,.1)",
          padding: 40,
          boxShadow: "0 50px 120px rgba(0,0,0,.6)",
          transform: `scale(${1 - white * 0.1})`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 30 }}>
          <Tile size={70} />
          <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 36, letterSpacing: "0.14em", color: "#fff" }}>ON THE SIDE</div>
        </div>
        {SIDES.map((s) => {
          const p = ramp(t, s.time - 0.06, s.time + 0.24);
          return (
            <div
              key={s.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                height: 230,
                marginBottom: 24,
                borderRadius: 40,
                background: "#fff",
                padding: "0 36px",
                opacity: clamp(p * 3),
                transform: `translateX(${(1 - eOut(p)) * 500}px) scale(${0.85 + 0.15 * eBack(p)})`,
              }}
            >
              <div style={{ width: 200, display: "flex", justifyContent: "center" }}>{s.art}</div>
              <div style={{ fontFamily: DISPLAY, color: C.ink }}>
                <div style={{ fontWeight: 800, fontSize: 58, letterSpacing: "-0.04em" }}>{s.name}</div>
                <div style={{ fontWeight: 700, fontSize: 30, color: C.grey }}>{s.tag}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...fill, background: "#fff", opacity: white }} />
    </div>
  );
};

/* ===================================================== 8. "every craving covered." with a continuous pan → whip into the end line */
const Covered: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.every - 0.05 || t > A.you + 0.05) return null;
  const words = phrase(6).filter((w) => w.start >= A.every - 0.01);
  const out = eIn(ramp(t, A.you - 0.34, A.you));
  const pan = 90 - (t - A.every) * 70 - 1500 * out;
  return (
    <div style={{ ...fill, background: "#fff" }}>
      <div style={{ position: "absolute", left: pan, top: 600 }}>
        <Kinetic t={t} words={words.map((w) => ({ w: w.w, start: w.start }))} size={150} color={C.ink} accent={C.red} accentWords={["covered"]} width={940} align="left" />
      </div>
      <div style={{ position: "absolute", left: pan * 1.4 + 40, top: 1180, display: "flex", gap: 40 }}>
        {[<SoftServe key="a" size={230} />, <Burger key="b" id="cv" {...BURGERS.aloo} size={260} />, <Drink key="d" size={230} />, <Coffee key="c" size={230} />].map((el, i) => {
          const p = ramp(t, A.covered - 0.05 + i * 0.07, A.covered + 0.3 + i * 0.07);
          return (
            <div key={i} style={{ opacity: clamp(p * 3), transform: `translateY(${(1 - eBack(p)) * 140}px)` }}>
              {el}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ===================================================== 9. "You can't say [tile] without saying," → squash to a line → red → tagline */
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < A.you - 0.36) return null;
  const words = phrase(7);
  const enter = eOut(ramp(t, A.you - 0.34, A.you + 0.02));
  const spin = ramp(t, A.brand2 - 0.08, A.brand2 + 0.3);
  const q = eIn(ramp(t, A.im - 0.42, A.im - 0.14));
  const burst = eOut(ramp(t, A.im - 0.14, A.im + 0.2));
  const tag = words.filter((w) => w.start >= A.im - 0.01);
  const line1 = words.filter((w) => w.start < A.brand2 - 0.01);
  const line3 = words.filter((w) => w.start > A.brand2 + 0.01 && w.start < A.im - 0.01);
  const push = 1 + 0.07 * ramp(t, A.im, A.end);
  return (
    <div style={{ ...fill, background: "#fff" }}>
      {q < 1 && (
        <div style={{ ...fill, transform: `translateX(${1500 * (1 - enter)}px) scaleY(${1 - 0.988 * q}) scaleX(${1 + 0.25 * q})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center" }}>
            <Kinetic t={t} words={line1.map((w) => ({ w: w.w, start: w.start }))} size={118} color={C.ink} />
          </div>
          <div style={{ position: "absolute", left: W2 - 140, top: 780, transform: `scale(${eBack(spin)}) rotate(${(1 - eOut(spin)) * -400}deg)`, opacity: spin > 0 ? 1 : 0 }}>
            <Tile size={280} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1150, display: "flex", justifyContent: "center" }}>
            <Kinetic t={t} words={line3.map((w) => ({ w: w.w, start: w.start }))} size={118} color={C.ink} />
          </div>
          {q > 0 && <div style={{ ...fill, background: C.red, opacity: q }} />}
        </div>
      )}
      {q >= 1 && <div style={{ position: "absolute", left: lerp(-90, -200, burst), right: lerp(-90, -200, burst), top: H2 - lerp(12, 1100, burst), height: lerp(24, 2200, burst), background: C.red }} />}
      {t >= A.im - 0.14 && (
        <div style={{ ...fill, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${push})` }}>
          <div style={{ marginTop: -150, transform: `scale(${0.6 + 0.4 * eBack(ramp(t, A.im - 0.05, A.im + 0.35))})` }}>
            <Arches size={470} p={eOut(ramp(t, A.im - 0.08, A.im + 0.45))} />
          </div>
          <div style={{ marginTop: 50 }}>
            <Kinetic t={t} words={tag.map((w) => ({ w: w.w.replace(/[.,]$/, "").toLowerCase(), start: w.start }))} size={140} width={1000} />
          </div>
        </div>
      )}
      <div style={{ position: "absolute", bottom: 110, left: 0, right: 0, textAlign: "center", fontFamily: DISPLAY, color: "rgba(255,255,255,.88)", opacity: ramp(t, A.im + 0.7, A.im + 1.0) }}>
        <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: "0.14em" }}>@HANEEFBUILDS.AI</div>
        <div style={{ fontWeight: 500, fontSize: 24, marginTop: 8 }}>spec ad · not affiliated with McDonald's</div>
      </div>
    </div>
  );
};

/* ===================================================== picture + sound */
const Picture: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: "#fff", overflow: "hidden" }}>
      <Logo t={t} />
      <Hook t={t} />
      <Search t={t} />
      <App t={t} />
      <Wipe t={t} />
      <Flavours t={t} />
      <Sides t={t} />
      <Covered t={t} />
      <EndCard t={t} />
    </AbsoluteFill>
  );
};

type Palette = "earshot" | keyof typeof PALETTES;
export type McdProps = { palette?: Palette; music?: "bed" | "ref" | "ref2" | "ttb" | "ttb_hook" };

/** Speech intervals (one per spoken phrase) so a music track can duck under the voice. */
const SPEECH = Array.from({ length: 8 }, (_, i) => phrase(i))
  .filter((ws) => ws.length)
  .map((ws) => [ws[0].start - 0.08, ws[ws.length - 1].end + 0.15] as const);
const duck = (t: number) => {
  // 0 = speaking, 1 = gap; 120 ms ramps either side
  let d = 1;
  for (const [a, b] of SPEECH) d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
  return d;
};

export const McdIndia: React.FC<McdProps> = ({ palette = "earshot", music = "bed" }) => {
  const pal = palette === "earshot" ? null : (PALETTES[palette] as Record<string, number>);
  const sfx = (name: string) => (pal && name in pal ? { src: `mcd/sfx_${palette}/${name}.wav`, shift: pal[name] } : { src: `mcd/sfx/${name}.wav`, shift: 0 });
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <CameraMotionBlur shutterAngle={180} samples={16}>
        <Picture />
      </CameraMotionBlur>
      <Audio src={staticFile("mcd/voiceover.mp3")} />
      {music === "bed" ? (
        <Sequence from={Math.round(BED.offset * FPS)}>
          <Audio src={staticFile(`mcd/sfx/${BED.sfx}.wav`)} volume={(f) => BED.vol * Math.min(1, f / 10) * Math.min(1, ((BED.len - BED.offset) * FPS - f) / 30)} />
        </Sequence>
      ) : (
        // licensed Mixkit track cut by the music agent; ducks about -8 dB under speech
        // ttb = owner-supplied Tick Tick Boom instrumental (denser, so a little lower than the Mixkit beds)
        <Audio src={staticFile(`mcd/music/bed_${music}.wav`)} volume={(f) => (music.startsWith("ttb") ? 0.36 : 0.42) * lerp(0.4, 1, duck(f / FPS))} />
      )}
      {cues().map((c, i) => {
        const s = sfx(c.sfx);
        return (
          <Sequence key={i} from={Math.max(0, Math.round((c.t - s.shift) * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
            <Audio src={staticFile(s.src)} volume={c.vol} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
