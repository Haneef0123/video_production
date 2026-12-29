import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * The reel's typography, loaded from local TTFs so rendering is offline
 * and byte-identical every run. Inter Tight 300–700 is the reel's
 * headline/body face; Geist Mono is the HUD face.
 */
export const INTER_TIGHT = "Inter Tight";
export const GEIST_MONO = "Geist Mono";

const interWeights: { weight: string; file: string }[] = [
  { weight: "300", file: "InterTight-300.ttf" },
  { weight: "400", file: "InterTight-400.ttf" },
  { weight: "500", file: "InterTight-500.ttf" },
  { weight: "600", file: "InterTight-600.ttf" },
  { weight: "700", file: "InterTight-700.ttf" },
];

await Promise.all([
  ...interWeights.map(({ weight, file }) =>
    loadFont({
      family: INTER_TIGHT,
      url: staticFile(`fonts/${file}`),
      weight,
      format: "truetype",
    }),
  ),
  loadFont({
    family: GEIST_MONO,
    url: staticFile("fonts/GeistMono.ttf"),
    weight: "400",
    format: "truetype",
  }),
]);
