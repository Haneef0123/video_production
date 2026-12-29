import { DURATION, ws, we } from "./lib";

/**
 * Content Skills × Ootto — the reference's script, verbatim (owner instruction: word for word, do not change).
 * Word indices (0-based, script order) live next to the meta comment below; scenes address words by index so the
 * take can be swapped without touching a single scene.
 *
 *  0 Someone  1 just  2 built  3 a  4 complete  5 Instagram  6 agency  7 and  8 made  9 it  10 free.
 * 11 It's 12 called 13 Content 14 Skills.
 * 15 54 16 AI 17 specialists 18 open 19 source 20 on 21 GitHub.
 * 22 You 23 get 24 a 25 whole 26 team.
 * 27 a 28 strategist 29 who 30 finds 31 what's 32 blowing 33 up 34 in 35 your 36 niche.
 * 37 a 38 hook 39 writer 40 a 41 scripter 42 an 43 editor 44 even 45 a 46 comment 47 manager 48 who 49 DMs 50 your 51 leads.
 * 52 Each 53 one 54 with 55 its 56 own 57 job 58 and 59 its 60 own 61 method.
 * 62 It 63 plugs 64 straight 65 into 66 Claude.
 * 67 and 68 with 69 Ootto 70 it 71 posts 72 to 73 your 74 Instagram 75 for 76 you.
 * 77 You 78 just 79 became 80 the 81 boss 82 of 83 an 84 Instagram 85 agency.
 * 86 Comment 87 AGENCY 88 and 89 I'll 90 send 91 you 92 the 93 link.
 */

/** One entry per shot: the first spoken word index of the beat (13 beats, like the reference). */
export const G = [0, 11, 15, 18, 22, 27, 37, 44, 52, 62, 67, 77, 86];
export const T = G.map((i) => ws(i));
export const END = DURATION;

/** Headline voice: bold ink for the load-bearing words, light italic for the connective tissue (reference mix). */
export const SOFT = new Set([1, 3, 4, 7, 9, 11, 12, 16, 17, 20, 23, 24, 29, 31, 34, 35, 37, 40, 42, 44, 45, 48, 50, 53, 54, 55, 58, 59, 62, 65, 67, 68, 70, 72, 73, 75, 78, 79, 80, 82, 83, 88, 89, 91, 92]);
export const ACCENT = new Set([10, 14, 15, 19, 21, 26, 28, 32, 36, 39, 41, 43, 47, 51, 57, 61, 66, 69, 71, 76, 81, 85, 87, 93]);
/** Whitespace-only line break before these words (the reference breaks the CTA into two lines). */
export const BREAK = new Set([88]);

/** Scene chrome: "// tag — right meta", as in the reference. */
export const CHROME: [string, string][] = [
  ["new agency", "PRICE —"],
  ["the name", "NOW OPEN"],
  ["the team", "SPECIALISTS 54"],
  ["the code", "MIT · PUBLIC"],
  ["org chart", "SEATS 5/5"],
  ["org chart", "ROLE 1/5"],
  ["the desks", "ROLES 3/5"],
  ["comments", "DMS 3"],
  ["playbooks", "METHODS 5/5"],
  ["power", "CLAUDE ON"],
  ["autopilot", "AUTO-POST ON"],
  ["your office", "TITLE: BOSS"],
  ["comments", "KEYWORD: AGENCY"],
];

type Cue = { t: number; sfx: string; vol: number; len?: number };

/**
 * Sound design. Every cue is placed on a picture event, and the picture is placed on these same word times, so the
 * two can never drift apart. Levels follow the skill's mix (whoosh .4-.55, UI .25-.35, click .6, pops .25-.45).
 */
export const cues = (): Cue[] => {
  const c: Cue[] = [
    { t: 0.02, sfx: "whoosh_soft", vol: 0.3 },
    ...[0.18, 0.42, 0.66, 0.9, 1.14, 1.38].map((d) => ({ t: d, sfx: "pop_small", vol: 0.2 })), // rooms land
    { t: ws(6) - 0.02, sfx: "impact", vol: 0.36 }, // the sign drops
    { t: ws(8) - 0.02, sfx: "swipe", vol: 0.34 }, // price tag swings in
    { t: ws(10) - 0.03, sfx: "impact", vol: 0.5 }, // FREE stamp
    { t: T[1] - 0.34, sfx: "whoosh_fast", vol: 0.5 }, // camera pushes into the sign
    ...Array.from({ length: 12 }, (_, i) => ({ t: T[1] - 0.02 + i * 0.062, sfx: "type_tick", vol: 0.16, len: 0.2 })), // split-flap
    { t: ws(13) + 0.22, sfx: "pop", vol: 0.32 }, // NOW OPEN tag
    { t: T[2] - 0.16, sfx: "swipe", vol: 0.42 }, // board flips down
    ...Array.from({ length: 8 }, (_, i) => ({ t: T[2] + i * 0.05, sfx: "type_tick", vol: 0.18, len: 0.2 })), // counter
    { t: ws(16) - 0.02, sfx: "pop", vol: 0.32 }, // AI chip
    { t: ws(17) - 0.03, sfx: "whoosh_soft", vol: 0.34 }, // 54 avatars burst
    { t: ws(18) - 0.05, sfx: "whoosh_soft", vol: 0.34 }, // repo card rises
    { t: ws(19) + 0.02, sfx: "click", vol: 0.5 }, // lock opens
    { t: ws(19) + 0.1, sfx: "impact", vol: 0.38 }, // OPEN SOURCE stamp
    { t: ws(21) - 0.02, sfx: "pop", vol: 0.34 }, // on GitHub pill
    { t: T[4] - 0.32, sfx: "whoosh_fast", vol: 0.46 }, // grid collapses into YOU
    { t: T[4], sfx: "pop", vol: 0.36 }, // YOU node lands
    ...[ws(25), ws(26)].map((t) => ({ t: t - 0.02, sfx: "swipe", vol: 0.28 })), // team lines + seats
    ...[0, 1, 2, 3, 4].map((k) => ({ t: ws(24) + 0.12 + k * 0.06, sfx: "pop_small", vol: 0.24 })), // team avatars
    { t: ws(28) - 0.04, sfx: "swipe", vol: 0.32 }, // strategist picked
    { t: ws(28) + 0.08, sfx: "impact", vol: 0.32 }, // lanyard badge swings in
    { t: ws(30) - 0.05, sfx: "whoosh_soft", vol: 0.3 }, // trends card slides in
    { t: ws(36) - 0.02, sfx: "pop_small", vol: 0.3 }, // #yourniche
    { t: T[6] - 0.32, sfx: "whoosh_fast", vol: 0.5 }, // whip to the desks
    ...[ws(38), ws(41), ws(43)].map((t) => ({ t: t - 0.05, sfx: "swipe", vol: 0.32 })), // cards hang in
    { t: T[7] - 0.26, sfx: "whoosh_soft", vol: 0.4 }, // phone rises
    ...[0.04, 0.26, 0.48].map((d) => ({ t: T[7] + d, sfx: "pop_small", vol: 0.22 })), // comments
    { t: ws(46) - 0.02, sfx: "pop", vol: 0.34 }, // comment manager
    { t: ws(49) - 0.02, sfx: "click", vol: 0.5 }, // DMs
    { t: ws(49) + 0.06, sfx: "ding", vol: 0.3 },
    { t: ws(51) - 0.02, sfx: "pop", vol: 0.4 }, // LEADS
    { t: T[8] - 0.26, sfx: "whoosh_soft", vol: 0.38 }, // tilt up to the method board
    ...[0, 1, 2, 3, 4].map((k) => ({ t: ws(53) + k * ((ws(61) - ws(53)) / 5), sfx: "pop_small", vol: 0.26 })),
    { t: ws(61) - 0.02, sfx: "impact", vol: 0.34 }, // METHODS 5/5 stamp
    { t: T[9] - 0.22, sfx: "swipe", vol: 0.4 }, // checker dissolve
    { t: ws(63) - 0.02, sfx: "click", vol: 0.6 }, // plug in
    { t: ws(63) + 0.06, sfx: "impact", vol: 0.32 },
    { t: ws(66) - 0.03, sfx: "ding", vol: 0.32 }, // Claude lights up
    { t: T[10] - 0.18, sfx: "swipe", vol: 0.4 }, // tile flips to Ootto
    { t: ws(69) - 0.02, sfx: "pop", vol: 0.34 }, // robot
    { t: ws(71) - 0.02, sfx: "click", vol: 0.52 }, // Post pressed
    { t: ws(74) - 0.02, sfx: "ding", vol: 0.36 }, // Posted
    { t: ws(76) - 0.04, sfx: "whoosh_soft", vol: 0.3 }, // desaturate into the office
    { t: T[11], sfx: "impact", vol: 0.42 }, // night lands
    { t: ws(81) - 0.05, sfx: "impact", vol: 0.46 }, // crown lands
    { t: ws(83) - 0.02, sfx: "pop_small", vol: 0.3 }, // tower rises
    { t: ws(87) - 1.3, sfx: "riser", vol: 0.22, len: 1.3 }, // builds TO the slam, never on it
    { t: T[12] - 0.22, sfx: "whoosh_fast", vol: 0.5 }, // peach wave
    ...Array.from({ length: 5 }, (_, i) => ({ t: 25.99 + i * 0.05, sfx: "type_tick", vol: 0.2, len: 0.2 })), // AGENCY typed
    { t: ws(87) - 0.02, sfx: "impact", vol: 0.28 }, // slam kept low: the keyword must stay audible
    { t: ws(90) - 0.02, sfx: "ding", vol: 0.34 }, // link sent
    { t: we(93) + 0.06, sfx: "sting", vol: 0.4 },
  ];
  return c;
};

/** Owner-supplied song (Tick Tick Boom) — instrumental stem cut so its beat return slams on "AGENCY" (26.20 s). */
export const BED = { sfx: "bed_ttb", vol: 0.38, len: DURATION, offset: 0 };
export const SLAM = () => ws(87);
