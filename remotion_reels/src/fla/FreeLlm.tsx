import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Card, Chip, FooterNote, GridBg, TopChrome } from "../hyp/art";
import { ProviderTray, RouteDiagram } from "./Art";
import { C, FPS, clamp, eBack, eIn, eOut, lerp, ramp } from "./lib";
import { COPY, DURATION, P, SCENES, at, cues, lineEnd, lines } from "./script";

/**
 * "You can run Claude Code for free" — 16 spoken lines, one scene each, in the house paper/UI theme.
 * The headline is one line at a time in a fixed band; only one card is ever on screen.
 */

const fill: React.CSSProperties = { position: "absolute", inset: 0 };

const Headline: React.FC<{ t: number }> = ({ t }) => {
  const idx = Math.max(0, P.filter((p) => t >= p - 0.001).length - 1);
  const line = lines[idx] ?? [];
  if (!line.length) return null;
  const MAXW = 948; // 1080 - 2*56 margin, minus a hair
  const build = (fs: number) => {
    const wpx = (s: string) => s.length * fs * 0.485;
    const total = line.reduce((n, w, i) => n + wpx(w.w) + (i ? 26 : 0), 0);
    const nRows = Math.max(1, Math.ceil(total / MAXW));
    const target = Math.min(MAXW, total / nRows);
    const rows: typeof line[] = [];
    let cur: typeof line = [];
    let w = 0;
    for (const word of line) {
      const add = (cur.length ? 26 : 0) + wpx(word.w);
      // break on the frame limit as well as on the balance target, so a row can never run past the margin
      if (cur.length && (w + add > MAXW || w + add > target * 1.06)) {
        rows.push(cur);
        cur = [];
        w = 0;
      }
      w += (cur.length ? 26 : 0) + wpx(word.w);
      cur.push(word);
    }
    if (cur.length) rows.push(cur);
    const widest = Math.max(...rows.map((r) => r.reduce((n, x, i) => n + wpx(x.w) + (i ? 26 : 0), 0)));
    return { rows, w: widest, h: rows.length * fs * 1.07 + (rows.length - 1) * 14 };
  };
  let fs = 76;
  let built = build(fs);
  for (const cand of [76, 72, 68, 64, 60, 56, 52]) {
    const b = build(cand);
    if (b.h <= 330 && b.w <= MAXW) {
      fs = cand;
      built = b;
      break;
    }
  }
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top: 176, height: 344, overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {built.rows.map((row, ri) => (
          <div key={ri} style={{ display: "flex", justifyContent: "center", columnGap: 26, fontFamily: "Inter Tight", fontWeight: 600, fontSize: fs, lineHeight: 1.07, letterSpacing: "-0.018em", color: C.head }}>
            {row.map((word, i) => {
              const p = ri === 0 && i === 0 && word.start < 0.1 ? 1 : ramp(t, word.start - 0.05, word.start + 0.16);
              const boxed = COPY.headlineHL.has(word.w.replace(/[^a-zA-Z0-9]/g, ""));
              return (
                <span key={`${word.w}-${i}`} style={{ display: "inline-block", position: "relative", opacity: clamp(p * 2.6), transform: `translateY(${(1 - eOut(p)) * 22}px)` }}>
                  {boxed ? <span style={{ position: "absolute", left: -13, right: -13, top: 4, bottom: 8, background: C.peach, borderRadius: 8, zIndex: 0, opacity: clamp(p * 3) }} /> : null}
                  <span style={{ position: "relative", zIndex: 1, color: boxed ? C.ink : C.head }}>{word.w}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

const Stage: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a - 0.001 || t > b + 0.001) return null;
  const dur = Math.max(0.15, b - a);
  const f = Math.min(0.18, dur * 0.34);
  const enter = eOut(ramp(t, a, a + f));
  const exit = eIn(ramp(t, b - f, b));
  if (1 - exit <= 0.001) return null;
  return <div style={{ ...fill, opacity: clamp(enter) * (1 - exit), transform: `translateY(${(1 - enter) * 40}px)` }}>{children}</div>;
};

const Scene: React.FC<{ t: number; i: number; children: React.ReactNode }> = ({ t, i, children }) => (
  <Stage t={t} a={P[i]} b={i + 1 < P.length ? P[i + 1] : DURATION}>
    <div style={{ position: "absolute", left: 62, top: 540, fontFamily: "Geist Mono", fontSize: 21, letterSpacing: "0.22em", color: C.grey, display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 13, height: 13, borderRadius: 3, background: SCENES[i].accent, display: "inline-block" }} />
      {SCENES[i].label.toUpperCase()}
    </div>
    <div style={{ position: "absolute", right: 62, top: 528 }}>
      <Chip>{String(i + 1).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")}</Chip>
    </div>
    {children}
  </Stage>
);

const BigCard: React.FC<{ t: number; i: number; title: string; accent: string; children: React.ReactNode; h?: number }> = ({ i, title, accent, children, h = 700 }) => (
  <Card x={70} y={620} w={940} h={h} title={title} icon={<span style={{ width: 16, height: 16, borderRadius: 8, background: accent, display: "inline-block" }} />}>
    {children}
  </Card>
);

const Picture: React.FC<{ cut: string }> = ({ cut }) => {
  const raw = useCurrentFrame();
  const t = raw / FPS;
  // the counter is sampled per output frame: a value that changes inside the 16 blur samples smears the digits
  const tf = Math.floor(raw) / FPS;
  const TOKENS = Math.round(10_100_000_000 * eOut(ramp(tf, at("add"), at("billion") + 0.3)));
  const priceFree = t >= at("free") - 0.05;
  const cmdTyped = ramp(t, at("runs") - 0.1, at("runs") + 0.9);
  const fail = ramp(t, at("runs", 2) - 0.1, at("runs", 2) + 0.5);
  const swap = ramp(t, at("swaps") - 0.05, at("swaps") + 0.4);
  const ig = ramp(t, DURATION - 0.55, DURATION - 0.05);

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <GridBg t={t} />
      <div style={{ ...fill }}>
        {/* 0 · the price */}
        <Scene t={t} i={0}>
          <BigCard t={t} i={0} title="claude code" accent={C.peach} h={680}>
            <div style={{ padding: "34px 40px" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
                <span style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 168, letterSpacing: "-0.05em", color: priceFree ? C.peachD : C.ink, lineHeight: 1 }}>
                  {priceFree ? "$0" : "$24.89"}
                </span>
                <span style={{ fontFamily: "Inter Tight", fontSize: 40, color: C.grey, marginBottom: 18 }}>/ month</span>
              </div>
              <div style={{ marginTop: 16 }}><Chip tone={priceFree ? "peach" : "ghost"}>{priceFree ? "the free way" : "the paid way"}</Chip></div>
              <div style={{ marginTop: 26, fontFamily: "Inter Tight", fontSize: 30, color: C.grey, maxWidth: 760 }}>I don&apos;t recommend this — but it works.</div>
            </div>
          </BigCard>
        </Scene>

        {/* 1 · agent */}
        <Scene t={t} i={1}>
          <BigCard t={t} i={1} title="what it is" accent={C.peach} h={560}>
            <div style={{ padding: "40px 44px" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 92, color: C.ink, lineHeight: 1 }}>Claude Code</div>
              <div style={{ marginTop: 12, fontFamily: "Inter Tight", fontSize: 34, color: C.grey }}>is the agent — the thing you talk to.</div>
              <div style={{ marginTop: 26, display: "flex", gap: 12 }}><Chip tone="peach">agent</Chip><Chip>terminal</Chip></div>
            </div>
          </BigCard>
        </Scene>

        {/* 2 · brain */}
        <Scene t={t} i={2}>
          <BigCard t={t} i={2} title="what you pay for" accent={C.peach} h={600}>
            <div style={{ padding: "40px 44px" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 96, color: C.ink, lineHeight: 1 }}>Claude</div>
              <div style={{ marginTop: 10, fontFamily: "Inter Tight", fontSize: 34, color: C.grey }}>is the brain. Per token, every time.</div>
              <div style={{ marginTop: 26, display: "flex", gap: 12 }}><Chip tone="solid">$20 / month</Chip><Chip>input + output</Chip></div>
            </div>
          </BigCard>
        </Scene>

        {/* 3 · swap */}
        <Scene t={t} i={3}>
          <BigCard t={t} i={3} title="the swap" accent={C.peach} h={640}>
            <div style={{ padding: "36px 40px", display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 330, height: 180, borderRadius: 20, background: "#EFEDE8", border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 700, fontSize: 40, color: C.grey, opacity: 1 - swap * 0.35 }}>
                Claude
              </div>
              <div style={{ fontFamily: "Inter Tight", fontSize: 60, color: C.peach }}>→</div>
              <div style={{ width: 330, height: 180, borderRadius: 20, background: C.peachL, border: `3px solid ${C.ink}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `scale(${lerp(0.9, 1, eBack(clamp(swap)))})` }}>
                <span style={{ fontFamily: "Geist Mono", fontSize: 20, color: C.peachD }}>github.com/tashfeenahmed</span>
                <span style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 34, color: C.ink }}>freellmapi</span>
              </div>
            </div>
          </BigCard>
        </Scene>

        {/* 4 · name */}
        <Scene t={t} i={4}>
          <BigCard t={t} i={4} title="repo" accent={C.peach} h={620}>
            <div style={{ padding: "40px 44px" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 110, letterSpacing: "-0.045em", color: C.ink, lineHeight: 0.96 }}>Free LLM API</div>
              <div style={{ marginTop: 12, fontFamily: "Geist Mono", fontSize: 24, color: C.grey }}>github.com/tashfeenahmed/freellmapi</div>
              <div style={{ marginTop: 22, display: "flex", gap: 12 }}><Chip tone="peach">public</Chip><Chip>MIT</Chip><Chip>as of Nov 2026</Chip></div>
            </div>
          </BigCard>
        </Scene>

        {/* 5 · 34 providers */}
        <Scene t={t} i={5}>
          <BigCard t={t} i={5} title="the stack" accent={C.peach} h={470}>
            <div style={{ margin: "10px 16px 0", height: 330 }}>
              <ProviderTray p={eOut(ramp(t, P[5] + 0.1, P[5] + 0.7))} t={t} />
            </div>
          </BigCard>
        </Scene>

        {/* 6 · tokens */}
        <Scene t={t} i={6}>
          <BigCard t={t} i={6} title="free tier" accent={C.green} h={520}>
            <div style={{ padding: "30px 40px" }}>
              <div style={{ fontFamily: "Geist Mono", fontWeight: 700, fontSize: 78, letterSpacing: "-0.03em", color: C.ink, lineHeight: 1.1 }}>{TOKENS.toLocaleString("en-US")}</div>
              <div style={{ fontFamily: "Geist Mono", fontSize: 22, letterSpacing: "0.18em", color: C.grey, marginTop: 6 }}>FREE TOKENS / MONTH</div>
              <div style={{ marginTop: 22, height: 14, borderRadius: 7, background: C.line, overflow: "hidden" }}>
                <div style={{ width: `${clamp(ramp(t, at("add"), at("billion") + 0.3)) * 100}%`, height: "100%", background: C.green }} />
              </div>
            </div>
          </BigCard>
        </Scene>

        {/* 7 · three chips, one key */}
        <Scene t={t} i={7}>
          <BigCard t={t} i={7} title="one key for all of them" accent={C.peach} h={560}>
            <div style={{ padding: "34px 40px", display: "flex", gap: 14, flexWrap: "wrap" }}>
              {["Gemini", "Qwen", "DeepSeek"].map((n, i) => (
                <Chip key={n} tone="peach" style={{ fontSize: 30, padding: "12px 22px", transform: `scale(${eBack(clamp(ramp(t, P[7] + 0.1 + i * 0.12, P[7] + 0.35 + i * 0.12)))})` }}>{n}</Chip>
              ))}
              <div style={{ width: "100%", height: 1, background: C.line, margin: "18px 0" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ fontFamily: "Inter Tight", fontSize: 40, color: C.peach }}>→</span>
                <Chip tone="solid" style={{ fontSize: 30, padding: "12px 22px" }}>one key</Chip>
                <span style={{ fontFamily: "Inter Tight", fontSize: 26, color: C.grey }}>in your .env</span>
              </div>
            </div>
          </BigCard>
        </Scene>

        {/* 8 · the trick */}
        <Scene t={t} i={8}>
          <BigCard t={t} i={8} title="the trick" accent={C.peach} h={520}>
            <div style={{ padding: "40px 44px" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 96, color: C.ink, lineHeight: 1 }}>A tiny server</div>
              <div style={{ marginTop: 10, fontFamily: "Inter Tight", fontSize: 34, color: C.grey }}>sits between them and lies politely.</div>
            </div>
          </BigCard>
        </Scene>

        {/* 9 · server */}
        <Scene t={t} i={9}>
          <BigCard t={t} i={9} title="localhost" accent={C.peach} h={620}>
            <div style={{ margin: "24px 30px 0", background: "#26241F", borderRadius: 18, padding: "24px 26px", fontFamily: "Geist Mono", fontSize: 26, lineHeight: 1.7, color: "#F2EDE6", minHeight: 230 }}>
              <div><span style={{ color: C.peach }}>$</span> {COPY.repo.cmd.slice(0, Math.floor(cmdTyped * COPY.repo.cmd.length))}<span style={{ opacity: Math.floor(t * 4) % 2 ? 0.2 : 1 }}>▌</span></div>
              <div style={{ color: "#9BD8B4", opacity: clamp(ramp(t, at("runs") + 0.8, at("runs") + 1.05)) }}>listening on localhost:4141</div>
            </div>
            <div style={{ padding: "20px 30px 0" }}><Chip tone="green">speaks Claude&apos;s API</Chip></div>
          </BigCard>
        </Scene>

        {/* 10 · routing */}
        <Scene t={t} i={10}>
          <BigCard t={t} i={10} title="what actually happens" accent={C.peach} h={640}>
            <div style={{ margin: "16px 20px 0", height: 540 }}>
              <RouteDiagram p={eOut(ramp(t, P[10] + 0.05, P[10] + 0.8))} />
            </div>
          </BigCard>
        </Scene>

        {/* 11 · failover */}
        <Scene t={t} i={11}>
          <BigCard t={t} i={11} title="when one runs out" accent={C.green} h={560}>
            <div style={{ padding: "40px 40px", display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 300, height: 96, borderRadius: 16, border: `3px solid ${fail > 0.3 ? C.red : C.ink}`, background: fail > 0.3 ? "#FBE4E3" : C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 30, color: fail > 0.3 ? C.red : C.ink }}>Gemini</div>
                <span style={{ fontFamily: "Geist Mono", fontSize: 22, color: fail > 0.3 ? C.red : C.muted }}>{fail > 0.3 ? "limit reached" : "active"}</span>
              </div>
              <div style={{ fontFamily: "Inter Tight", fontSize: 40, color: C.peach, paddingLeft: 20 }}>↓</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 300, height: 96, borderRadius: 16, border: `3px solid ${C.ink}`, background: C.peachL, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 30, color: C.ink, transform: `scale(${lerp(0.95, 1, eBack(clamp(ramp(t, at("runs", 2) + 0.2, at("runs", 2) + 0.5))))})` }}>Qwen</div>
                <span style={{ fontFamily: "Geist Mono", fontSize: 22, color: C.green }}>next</span>
              </div>
            </div>
          </BigCard>
        </Scene>

        {/* 12 · the catch */}
        <Scene t={t} i={12}>
          <BigCard t={t} i={12} title="the catch" accent={C.red} h={480}>
            <div style={{ padding: "40px 44px" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 96, color: C.ink, lineHeight: 1 }}>The catch?</div>
              <div style={{ marginTop: 10, fontFamily: "Inter Tight", fontSize: 34, color: C.grey }}>There is one.</div>
            </div>
          </BigCard>
        </Scene>

        {/* 13 · not real claude */}
        <Scene t={t} i={13}>
          <BigCard t={t} i={13} title="truth" accent={C.red} h={520}>
            <div style={{ padding: "36px 44px", position: "relative" }}>
              <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 108, color: C.ink, lineHeight: 1, textDecoration: "line-through", textDecorationColor: C.red, textDecorationThickness: 10 }}>Claude</div>
              <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 12, background: C.red, color: C.white, borderRadius: 22, padding: "8px 20px", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 30 }}>not real Claude</div>
            </div>
          </BigCard>
        </Scene>

        {/* 14 · fit */}
        <Scene t={t} i={14}>
          <BigCard t={t} i={14} title="use it here" accent={C.peach} h={600}>
            <div style={{ padding: "30px 34px", display: "flex", gap: 20 }}>
              <div style={{ flex: 1, borderRadius: 18, background: "#EAF6EE", border: `3px solid ${C.green}`, padding: "24px 22px" }}>
                <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 34, color: "#2E7D53" }}>✓ Side projects</div>
                <div style={{ fontFamily: "Inter Tight", fontSize: 24, color: C.grey, marginTop: 8 }}>experiments, drafts, glue code</div>
              </div>
              <div style={{ flex: 1, borderRadius: 18, background: "#FBEAE9", border: `3px solid ${C.red}`, padding: "24px 22px" }}>
                <div style={{ fontFamily: "Inter Tight", fontWeight: 700, fontSize: 34, color: C.red }}>✗ Client work</div>
                <div style={{ fontFamily: "Inter Tight", fontSize: 24, color: C.grey, marginTop: 8 }}>not for anything you ship</div>
              </div>
            </div>
          </BigCard>
        </Scene>

        {/* 15 · cta */}
        <Scene t={t} i={15}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center" }}>
            <span style={{ display: "inline-block", background: C.peach, color: C.ink, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 190, letterSpacing: "-0.05em", lineHeight: 1, padding: "4px 30px 16px", borderRadius: 14, transform: `scale(${lerp(0.9, 1, eBack(clamp(ramp(t, P[15], P[15] + 0.35))))})` }}>FREE</span>
          </div>
          <Card x={110} y={880} w={860} h={300} title="Comments">
            <div style={{ padding: "24px 34px", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 66, height: 66, borderRadius: 33, background: C.peach, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter Tight", fontWeight: 600, fontSize: 20 }}>you</div>
              <div style={{ flex: 1, height: 86, borderRadius: 43, border: `2px solid ${C.peach}`, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: "Geist Mono", fontSize: 28, color: C.ink }}>
                free<span style={{ opacity: Math.floor(t * 4) % 2 ? 0.25 : 1 }}>|</span>
              </div>
            </div>
          </Card>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1220, textAlign: "center", fontFamily: "Inter Tight", fontSize: 30, color: C.grey }}>I&apos;ll send you the repo</div>
        </Scene>
      </div>

      <TopChrome p={1} />
      <Headline t={t} />
      <FooterNote p={1} />
      <div style={{ ...fill, background: "#0B0908", opacity: ig }} />
    </AbsoluteFill>
  );
};

export type FlaProps = { music?: "bed" | "ttb" | "none" };

export const FreeLlmApi: React.FC<FlaProps> = ({ music = "bed" }) => {
  const bedSrc = music === "none" ? null : staticFile(`fla/music/${music === "ttb" ? "ttb" : "bed"}.wav`);
  const sfxGain = music === "none" ? 2.0 : 1;
  const duck = (t: number) => {
    let d = 1;
    for (const l of lines) {
      const a = l[0].start - 0.08;
      const b = l[l.length - 1].end + 0.14;
      d = Math.min(d, 1 - clamp(Math.min((t - a + 0.12) / 0.12, (b + 0.12 - t) / 0.12)));
    }
    return d;
  };
  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <CameraMotionBlur shutterAngle={180} samples={16}>
        <Picture cut="long" />
      </CameraMotionBlur>
      <Audio src={staticFile("fla/voiceover.mp3")} />
      {bedSrc ? <Audio src={bedSrc} volume={(f) => 0.42 * lerp(0.42, 1, duck(f / FPS)) * Math.min(1, f / 8) * Math.min(1, ((DURATION - f / FPS) * FPS) / 24)} /> : null}
      {cues().map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={Math.round((c.len ?? 2) * FPS)}>
          <Audio src={staticFile(`fla/sfx/${c.sfx}.wav`)} volume={Math.min(1, c.vol * sfxGain)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export { DURATION, lineEnd };
