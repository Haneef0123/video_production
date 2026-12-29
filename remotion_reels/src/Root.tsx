import React from "react";
import { Composition } from "remotion";
import { WreckingBall } from "./WreckingBall";
import { WreckingBallSample } from "./WreckingBallSample";
import { FoodSheet } from "./mcd/FoodSheet";
import { McdIndia } from "./mcd/McdIndia";
import { ContentSkills } from "./cs/ContentSkills";
import { FRAMES as CS_FRAMES } from "./cs/lib";
import { CsoReel } from "./cso/CsoReel";
import { HypitReel } from "./hyp/Hypit";
import { TglPreview } from "./tgl/Preview";
import { ToggleGallery } from "./tgl/Gallery";
import { TglCta } from "./tgl/CtaVariants";
import { FlaPreview } from "./fla/Preview";
import { FreeLlmApi } from "./fla/FreeLlm";
import { FRAMES as FLA_FRAMES } from "./fla/script";
import { FRAMES as TGL_FRAMES } from "./tgl/script";
import { cutFrames } from "./hyp/script";
import { FRAMES as CSO_FRAMES } from "./cso/lib";
import { CshReel } from "./csh/CshReel";
import { FRAMES as CSH_FRAMES } from "./csh/lib";

const HYP_LONG = cutFrames("long");
const HYP_TIGHT = cutFrames("tight");
import { FRAMES as MCD_FRAMES } from "./mcd/lib";
import {
  DURATION_IN_SECONDS,
  FPS,
  FULL_DURATION_IN_FRAMES,
  HEIGHT,
  WIDTH,
} from "./lib/wreckingBall";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="WreckingBall"
        component={WreckingBall}
        durationInFrames={FULL_DURATION_IN_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="WreckingBallSample"
        component={WreckingBallSample}
        durationInFrames={DURATION_IN_SECONDS * FPS}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition id="McdIndia" component={McdIndia} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaM1" component={McdIndia} defaultProps={{ palette: "m1", music: "bed" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaM2" component={McdIndia} defaultProps={{ palette: "m2", music: "bed" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaRef" component={McdIndia} defaultProps={{ palette: "earshot", music: "ref" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaRefM1" component={McdIndia} defaultProps={{ palette: "m1", music: "ref" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaTTB" component={McdIndia} defaultProps={{ palette: "earshot", music: "ttb" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaTTBM1" component={McdIndia} defaultProps={{ palette: "m1", music: "ttb" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      {/* the outro chant runs past the voice-led length: 25.6 s */}
      <Composition id="McdIndiaTTBHook" component={McdIndia} defaultProps={{ palette: "earshot", music: "ttb_hook" }} durationInFrames={768} fps={30} width={1080} height={1920} />
      <Composition id="McdIndiaRef2" component={McdIndia} defaultProps={{ palette: "earshot", music: "ref2" }} durationInFrames={MCD_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ContentSkills" component={ContentSkills} defaultProps={{ music: "bed" }} durationInFrames={CS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ContentSkillsRef" component={ContentSkills} defaultProps={{ music: "ref" }} durationInFrames={CS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="ContentSkillsTTB" component={ContentSkills} defaultProps={{ music: "ttb" }} durationInFrames={CS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FlaBed" component={FreeLlmApi} defaultProps={{ music: "bed" }} durationInFrames={FLA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FlaTTB" component={FreeLlmApi} defaultProps={{ music: "ttb" }} durationInFrames={FLA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FlaClean" component={FreeLlmApi} defaultProps={{ music: "none" }} durationInFrames={FLA_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="FlaPreview" component={FlaPreview} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TglCta" component={TglCta} defaultProps={{ variant: 1 }} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="TglBed" component={ToggleGallery} defaultProps={{ music: "bed" }} durationInFrames={TGL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TglTTB" component={ToggleGallery} defaultProps={{ music: "ttb" }} durationInFrames={TGL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TglClean" component={ToggleGallery} defaultProps={{ music: "none" }} durationInFrames={TGL_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="TglPreview" component={TglPreview} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="HypLong" component={HypitReel} defaultProps={{ cut: "long" }} durationInFrames={HYP_LONG} fps={30} width={1080} height={1920} />
      <Composition id="HypTight" component={HypitReel} defaultProps={{ cut: "tight" }} durationInFrames={HYP_TIGHT} fps={30} width={1080} height={1920} />
      <Composition id="CshReel" component={CshReel} durationInFrames={CSH_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CshReelNoMusic" component={CshReel} defaultProps={{ music: "none" }} durationInFrames={CSH_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CsoReel" component={CsoReel} durationInFrames={CSO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CsoReelNoMusic" component={CsoReel} defaultProps={{ music: "none" }} durationInFrames={CSO_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="McdFoodSheet" component={FoodSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    </>
  );
};
