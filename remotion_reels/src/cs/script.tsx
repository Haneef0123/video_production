import { DURATION, ws, we } from "./lib";

/**
 * Content Skills reel: everything tied to the script. The script is the reference's, verbatim (owner instruction).
 * Word indices (0-based, script order): 0 Someone … 10 free. | 11 It's … 14 Skills. | 15 54 16 AI 17 specialists, |
 * 18 open 19 source 20 on 21 GitHub. | 22 You … 26 team, | 27 a 28 strategist … 36 niche, | 37 a 38 hook 39 writer,
 * 40 a 41 scripter, 42 an 43 editor, | 44 even … 46 comment 47 manager … 49 DMs 50 your 51 leads. | 52 Each … 57 job
 * … 61 method. | 62 It 63 plugs … 66 Claude | 67 and 68 with 69 Ootto, 70 it 71 posts … 74 Instagram … 76 you. |
 * 77 You … 81 boss … 85 agency. | 86 Comment 87 AGENCY 88 and 89 I'll 90 send 91 you 92 the 93 link.
 */

/** Scene groups: first word index of each shot (= the headline group the reference shows). */
export const G = [0, 11, 15, 18, 22, 27, 37, 44, 52, 62, 67, 77, 86];
export const T = G.map((i) => ws(i));
export const END = DURATION;

/** Headline words drawn in the italic accent (by word index). */
export const ACCENT = new Set([2, 4, 10, 13, 14, 17, 19, 21, 25, 26, 28, 32, 36, 38, 41, 43, 46, 49, 51, 57, 61, 63, 66, 69, 71, 74, 81, 85, 87]);

/** Scene tags (top chrome), like the reference's "// new agency … PRICE $0". */
export const CHROME: [string, string][] = [
  ["new agency", "PRICE —"],
  ["the name", "NOW OPEN"],
  ["the team", "SPECIALISTS 54"],
  ["the code", "MIT · PUBLIC"],
  ["org chart", "SEATS 5/5"],
  ["org chart", "ROLE 1/5"],
  ["the desks", "ROLES 3/5"],
  ["comments", "DMs SENT"],
  ["playbooks", "METHODS 5/5"],
  ["power", "CLAUDE ON"],
  ["autopilot", "AUTO-POST ON"],
  ["the boss", "YOU"],
  ["comments", "LINK READY"],
];

type Cue = { t: number; sfx: string; vol: number; len?: number };

/** Sound design: every cue sits on a visual event computed from the same word times as the motion. */
export const cues = (): Cue[] => {
  const c: Cue[] = [
    { t: 0.02, sfx: "whoosh_soft", vol: 0.3 },
    ...[0.15, 0.55, 0.95, 1.35, 1.75].map((d) => ({ t: ws(0) + d, sfx: "pop_small", vol: 0.22 })), // floors land
    { t: ws(6), sfx: "impact", vol: 0.35 }, // sign drops
    { t: ws(8), sfx: "swipe", vol: 0.35 }, // price tag swings in
    { t: ws(10), sfx: "impact", vol: 0.5 }, // FREE stamp
    { t: T[1] - 0.3, sfx: "whoosh_fast", vol: 0.5 }, // push into the sign
    ...Array.from({ length: 12 }, (_, i) => ({ t: T[1] + 0.05 + i * 0.055, sfx: "type_tick", vol: 0.16, len: 0.2 })), // split-flap
    { t: ws(13) + 0.3, sfx: "pop", vol: 0.35 }, // NOW OPEN tag
    { t: T[2] - 0.25, sfx: "swipe", vol: 0.45 }, // board flips
    ...Array.from({ length: 10 }, (_, i) => ({ t: T[2] + i * 0.06, sfx: "type_tick", vol: 0.2, len: 0.2 })), // counter ticks
    { t: ws(16), sfx: "pop", vol: 0.35 }, // AI chip
    { t: ws(17), sfx: "whoosh_soft", vol: 0.35 }, // avatars burst
    { t: ws(18), sfx: "whoosh_soft", vol: 0.35 }, // GitHub card rises
    { t: ws(19), sfx: "click", vol: 0.5 }, // lock opens
    { t: ws(19) + 0.12, sfx: "impact", vol: 0.4 }, // OPEN SOURCE stamp
    { t: ws(21), sfx: "pop", vol: 0.35 },
    { t: T[4] - 0.3, sfx: "whoosh_fast", vol: 0.45 }, // collapse into YOU
    { t: ws(25), sfx: "swipe", vol: 0.35 }, // team lines grow
    { t: ws(28), sfx: "pop", vol: 0.35 }, // badge drops
    { t: ws(30), sfx: "swipe", vol: 0.3 }, // trend card
    { t: ws(36), sfx: "pop_small", vol: 0.3 }, // #yourniche
    { t: T[6] - 0.3, sfx: "whoosh_fast", vol: 0.5 }, // whip to the desks
    ...[38, 41, 43].map((i) => ({ t: ws(i) - 0.05, sfx: "swipe", vol: 0.32 })),
    { t: T[7] - 0.3, sfx: "whoosh_fast", vol: 0.45 }, // whip to phone
    ...[0.1, 0.35, 0.6].map((d) => ({ t: T[7] + d, sfx: "pop_small", vol: 0.22 })), // comments
    { t: ws(46), sfx: "pop", vol: 0.35 },
    { t: ws(49), sfx: "ding", vol: 0.3 }, // DM sent
    { t: ws(51), sfx: "pop", vol: 0.4 }, // LEADS
    { t: T[8] - 0.3, sfx: "whoosh_soft", vol: 0.4 },
    ...[0, 1, 2, 3, 4].map((k) => ({ t: ws(53) + k * ((ws(61) - ws(53)) / 4), sfx: "pop_small", vol: 0.28 })), // tags drop
    { t: T[9] - 0.3, sfx: "whoosh_soft", vol: 0.4 },
    { t: ws(63) + 0.15, sfx: "click", vol: 0.6 }, // plug in
    { t: ws(63) + 0.2, sfx: "impact", vol: 0.35 },
    { t: ws(66), sfx: "ding", vol: 0.3 }, // Claude glows
    { t: T[10] - 0.2, sfx: "swipe", vol: 0.4 },
    { t: ws(71), sfx: "click", vol: 0.5 }, // Post
    { t: ws(74), sfx: "ding", vol: 0.35 }, // Posted ✓
    { t: T[11] - 0.3, sfx: "whoosh_fast", vol: 0.45 }, // pull back to tower
    { t: ws(81), sfx: "impact", vol: 0.45 }, // crown lands
    { t: T[12] - 0.3, sfx: "whoosh_fast", vol: 0.5 },
    ...Array.from({ length: 6 }, (_, i) => ({ t: ws(86) + 0.1 + i * 0.07, sfx: "type_tick", vol: 0.22, len: 0.2 })), // typing AGENCY
    // the riser BUILDS to the slam and the impact is kept low: QA found the keyword "AGENCY" masked (heard as "gency")
    { t: ws(87) - 1.3, sfx: "riser", vol: 0.22, len: 1.3 },
    { t: ws(87) - 0.03, sfx: "impact", vol: 0.28 }, // AGENCY slam
    { t: ws(90), sfx: "ding", vol: 0.35 }, // link sent
    { t: we(93) + 0.1, sfx: "sting", vol: 0.45 },
  ];
  return c;
};

/** Generated bed: final hit time inside bed.wav, aligned to the AGENCY slam via offset. */
export const BED_HIT = 0; // set after the bed is (re)built for this reel
export const BED = { sfx: "bed", vol: 0.16, len: DURATION, offset: 0 };
export const SLAM = () => ws(87);
