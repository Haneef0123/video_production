import { DURATION, ramp, we, ws } from "./lib";

/**
 * Content Skills × haneefbuilds — the Otto script verbatim, except line 3 is now "50+" (owner, 2026-11-21).
 * Word indices (0-based, script order); every picture and sound event is keyed to one of these.
 *
 *  0 Someone  1 just  2 built  3 a  4 complete  5 Instagram  6 agency  7 and  8 made  9 it  10 free.
 * 11 It's 12 called 13 Content 14 Skills.
 * 15 50+ 16 AI 17 specialists, 18 open 19 source 20 on 21 GitHub.
 * 22 You 23 get 24 a 25 whole 26 team,
 * 27 a 28 strategist 29 who 30 finds 31 what's 32 blowing 33 up 34 in 35 your 36 niche,
 * 37 a 38 hook 39 writer, 40 a 41 scripter, 42 an 43 editor, 44 even 45 a 46 comment 47 manager 48 who 49 DMs 50 your 51 leads.
 * 52 Each 53 one 54 with 55 its 56 own 57 job 58 and 59 its 60 own 61 method.
 * 62 It 63 plugs 64 straight 65 into 66 Claude
 * 67 and 68 with 69 Ootto, 70 it 71 posts 72 to 73 your 74 Instagram 75 for 76 you.
 * 77 You 78 just 79 became 80 the 81 boss 82 of 83 an 84 Instagram 85 agency.
 * 86 Comment 87 AGENCY 88 and 89 I'll 90 send 91 you 92 the 93 link.
 */

/** Headline blocks: first word index of each on-screen phrase (short phrases so the type can stay big). */
export const HB = [0, 7, 11, 15, 18, 22, 27, 31, 37, 44, 48, 52, 58, 62, 67, 72, 77, 82, 86];

/** Marks: a salmon chip behind, or a thin salmon selection box around, a run of words. */
export const MARKS: { a: number; b: number; k: "chip" | "box" }[] = [
  { a: 5, b: 6, k: "chip" },
  { a: 10, b: 10, k: "chip" },
  { a: 13, b: 14, k: "box" },
  { a: 15, b: 15, k: "chip" },
  { a: 18, b: 19, k: "box" },
  { a: 25, b: 26, k: "chip" },
  { a: 28, b: 28, k: "box" },
  { a: 32, b: 33, k: "chip" },
  { a: 38, b: 39, k: "box" },
  { a: 46, b: 47, k: "chip" },
  { a: 51, b: 51, k: "box" },
  { a: 61, b: 61, k: "chip" },
  { a: 66, b: 66, k: "box" },
  { a: 69, b: 69, k: "chip" },
  { a: 74, b: 74, k: "box" },
  { a: 81, b: 81, k: "chip" },
  { a: 87, b: 87, k: "chip" },
  { a: 93, b: 93, k: "box" },
];
/** Ink (emphasis) words outside the marks; everything else is the grey lead-in. */
export const KEY = new Set([2, 4, 21, 30, 41, 43, 49, 57, 63, 71, 79, 84, 85, 90]);

/** Scene anchors (seconds). */
export const A = {
  free: ws(10),
  called: ws(11),
  content: ws(13),
  skills: ws(14),
  fifty: ws(15),
  ai: ws(16),
  spec: ws(17),
  open: ws(18),
  github: ws(21),
  you: ws(22),
  whole: ws(25),
  strat: ws(28),
  finds: ws(30),
  blowing: ws(32),
  niche: ws(36),
  hook: ws(38),
  scripter: ws(41),
  editor: ws(43),
  even: ws(44),
  comment: ws(46),
  dms: ws(49),
  leads: ws(51),
  each: ws(52),
  job: ws(57),
  method: ws(61),
  it: ws(62),
  plugs: ws(63),
  claude: ws(66),
  andWith: ws(67),
  ootto: ws(69),
  posts: ws(71),
  insta: ws(74),
  youEnd: ws(76),
  boss0: ws(77),
  boss: ws(81),
  of: ws(82),
  agency: ws(85),
  cta: ws(86),
  slam: ws(87),
  send: ws(90),
  last: we(93),
  end: DURATION,
};

/** Background theme weights: 0 = paper; salmon for the name beat, dark for the boss beat. */
export const salmonW = (t: number) => ramp(t, A.called - 0.08, A.called + 0.18) * (1 - ramp(t, A.fifty - 0.22, A.fifty - 0.02));
export const darkW = (t: number) => ramp(t, A.boss0 - 0.16, A.boss0 + 0.06) * (1 - ramp(t, A.cta - 0.16, A.cta + 0.04));

/** Scene chrome: [mono tag, status pill, pill dot is green?] switching at these times. */
export const CHROME: [number, string, string, boolean][] = [
  [0, "GITHUB · REPO", "free", true],
  [A.called - 0.05, "THE NAME", "now open", false],
  [A.fifty - 0.05, "THE TEAM", "50+ skills", false],
  [A.you - 0.05, "THE ORG CHART", "seats 5/5", false],
  [A.strat, "THE ORG CHART", "role 1/5", false],
  [A.hook - 0.12, "THE DESKS", "drafting", false],
  [A.even - 0.05, "COMMENTS", "replying", false],
  [A.dms, "COMMENTS", "DMs sent", true],
  [A.each - 0.05, "PLAYBOOKS", "methods 5/5", false],
  [A.it - 0.05, "SETUP", "installing", false],
  [A.claude + 0.1, "SETUP", "installed", true],
  [A.andWith - 0.05, "AUTOPILOT", "posting", false],
  [A.insta, "AUTOPILOT", "posted", true],
  [A.boss0 - 0.05, "THE BOSS", "promoted", false],
  [A.cta - 0.05, "COMMENT", "link ready", true],
];

type Cue = { t: number; sfx: string; vol: number; len?: number };

/**
 * Sound design: every cue sits on a picture event, and the picture sits on the same word times.
 * Levels follow the skill's mix (whoosh .4-.55, UI .25-.35, click .5-.6, pops .2-.45).
 */
export const cues = (): Cue[] => [
  { t: 0.02, sfx: "whoosh_soft", vol: 0.28 },
  ...[0.3, 0.62, 0.94].map((d) => ({ t: d, sfx: "type_tick", vol: 0.14, len: 0.2 })), // star counter ticks
  { t: ws(5) - 0.02, sfx: "pop_small", vol: 0.26 }, // tags
  { t: ws(6) - 0.02, sfx: "pop_small", vol: 0.26 },
  { t: A.free - 0.03, sfx: "impact", vol: 0.42 }, // MIT · free stamp
  { t: A.called - 0.36, sfx: "whoosh_fast", vol: 0.48 }, // push into the title
  { t: A.content - 0.02, sfx: "swipe", vol: 0.3 }, // Content smears in
  { t: A.skills - 0.02, sfx: "swipe", vol: 0.3 }, // Skills smears in
  { t: A.skills + 0.14, sfx: "pop", vol: 0.3 }, // selection box ticks
  { t: A.skills + 0.3, sfx: "pop_small", vol: 0.24 }, // install pill
  { t: A.fifty - 0.34, sfx: "whoosh_fast", vol: 0.46 }, // frame collapses into a tile
  ...Array.from({ length: 8 }, (_, i) => ({ t: A.fifty + i * 0.06, sfx: "type_tick", vol: 0.16, len: 0.2 })), // counter
  { t: A.fifty + 0.46, sfx: "pop", vol: 0.34 }, // "+"
  ...Array.from({ length: 9 }, (_, i) => ({ t: A.ai + i * ((A.open - A.ai) / 9), sfx: "pop_small", vol: 0.16 })), // tiles, a row at a time
  { t: A.open - 0.02, sfx: "impact", vol: 0.36 }, // open source stamp
  { t: A.github - 0.02, sfx: "pop", vol: 0.32 }, // on GitHub pill
  { t: A.you - 0.34, sfx: "whoosh_fast", vol: 0.44 }, // tiles collapse into YOU
  { t: A.you - 0.02, sfx: "pop", vol: 0.36 },
  { t: A.whole - 0.02, sfx: "swipe", vol: 0.3 }, // lines draw
  ...[0, 1, 2, 3, 4].map((k) => ({ t: A.whole + 0.08 + k * 0.07, sfx: "pop_small", vol: 0.22 })), // role pills
  { t: A.strat - 0.03, sfx: "click", vol: 0.5 }, // strategist picked
  { t: A.strat + 0.05, sfx: "whoosh_soft", vol: 0.34 }, // card rises
  { t: A.niche - 0.02, sfx: "pop", vol: 0.3 }, // #yourniche
  { t: A.hook - 0.36, sfx: "whoosh_fast", vol: 0.5 }, // whip to the desks
  { t: A.scripter - 0.27, sfx: "whoosh_soft", vol: 0.36 }, // pan desk to desk
  { t: A.editor - 0.27, sfx: "whoosh_soft", vol: 0.36 },
  ...Array.from({ length: 6 }, (_, i) => ({ t: A.hook + 0.1 + i * 0.07, sfx: "type_tick", vol: 0.14, len: 0.2 })), // hook typing
  { t: A.even - 0.32, sfx: "whoosh_soft", vol: 0.4 }, // fly-up to comments
  ...[0.06, 0.22, 0.38].map((d) => ({ t: A.even + d, sfx: "pop_small", vol: 0.22 })), // comments land
  { t: A.comment - 0.02, sfx: "pop", vol: 0.34 }, // comment manager sticker
  ...[0, 1, 2].map((k) => ({ t: A.dms + k * 0.09, sfx: "click", vol: 0.34 })), // DMs sent
  { t: A.dms + 0.24, sfx: "ding", vol: 0.28 },
  { t: A.leads - 0.02, sfx: "pop", vol: 0.38 }, // leads logged
  { t: A.each - 0.3, sfx: "whoosh_soft", vol: 0.38 }, // methods card rises
  ...[0, 1, 2, 3, 4].map((k) => ({ t: ws(53) + k * 0.16, sfx: "pop_small", vol: 0.22 })), // skill rows
  { t: A.job - 0.02, sfx: "swipe", vol: 0.28 },
  ...[0, 1, 2, 3, 4].map((k) => ({ t: A.method + k * 0.06, sfx: "pop_small", vol: 0.24 })), // method ✓
  { t: A.it - 0.3, sfx: "swipe", vol: 0.38 }, // window morphs into Claude
  ...Array.from({ length: 10 }, (_, i) => ({ t: A.plugs + i * 0.085, sfx: "type_tick", vol: 0.15, len: 0.2 })), // typing
  { t: A.claude - 0.03, sfx: "click", vol: 0.56 }, // enter
  { t: A.claude + 0.1, sfx: "ding", vol: 0.32 }, // installed
  { t: A.andWith - 0.2, sfx: "whoosh_soft", vol: 0.36 }, // tilt down to Ootto
  { t: A.ootto - 0.02, sfx: "pop", vol: 0.36 }, // Ootto node
  { t: A.ootto + 0.1, sfx: "whoosh_soft", vol: 0.3 }, // phone slides in
  { t: A.posts - 0.02, sfx: "click", vol: 0.52 }, // Post pressed
  { t: A.insta - 0.02, sfx: "ding", vol: 0.36 }, // posted
  { t: A.boss0 - 0.4, sfx: "whoosh_fast", vol: 0.46 }, // push into the phone, lights out
  { t: A.boss - 0.03, sfx: "impact", vol: 0.5 }, // Boss. slams
  { t: A.boss + 0.24, sfx: "pop_small", vol: 0.3 }, // salmon full stop
  { t: ws(84) - 0.02, sfx: "pop_small", vol: 0.24 }, // eyebrow
  { t: A.agency - 0.02, sfx: "pop", vol: 0.3 }, // specialists pill
  { t: A.slam - 1.3, sfx: "riser", vol: 0.2, len: 1.3 }, // builds TO the slam, never on it
  { t: A.cta - 0.46, sfx: "whoosh_fast", vol: 0.48 }, // salmon wipe
  ...Array.from({ length: 6 }, (_, i) => ({ t: A.cta + i * 0.04, sfx: "type_tick", vol: 0.2, len: 0.2 })), // AGENCY typed
  { t: A.slam - 0.02, sfx: "impact", vol: 0.28 }, // slam kept low: the keyword must stay audible
  { t: A.send - 0.02, sfx: "ding", vol: 0.34 }, // link sent
  { t: 27.5, sfx: "pop_small", vol: 0.18 }, // another AGENCY comment
  { t: A.last + 0.06, sfx: "sting", vol: 0.4 },
];

/** Owner-supplied Tick Tick Boom bed from the Otto reel: its beat return lands on "AGENCY" (26.22 s, unchanged). */
export const BED = { file: "cso/music/bed_ttb.wav", vol: 0.38 };
