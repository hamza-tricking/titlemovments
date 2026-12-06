import React from "react";
import { TitleProps } from "./shared";
import { Typewriter } from "./Typewriter";
import { DotHop } from "./DotHop";
import { Rollout } from "./Rollout";
import { Slingshot } from "./Slingshot";
import { Splits } from "./Splits";
import { TimelineScrub } from "./TimelineScrub";
import { TracedOutline } from "./TracedOutline";
import { OrbitRing } from "./OrbitRing";
import { PluckedString } from "./PluckedString";
import { StickerStack } from "./StickerStack";
import { OneBigSlam } from "./OneBigSlam";
import { TumblingLetters } from "./TumblingLetters";
import { HeavyLanding } from "./HeavyLanding";
import { PixelSwarm } from "./PixelSwarm";
import { PixelRain } from "./PixelRain";
import { MosaicResolve } from "./MosaicResolve";
import { LedScoreboard } from "./LedScoreboard";

export type TitleDef = {
  id: string;
  name: string;
  file: string;
  component: React.FC<TitleProps>;
  demo: { line1: string; word: string };
};

// id -> component. The id is what you type: /title <id> <video>
export const TITLES: TitleDef[] = [
  { id: "typewriter", name: "Typewriter", file: "Typewriter.tsx", component: Typewriter, demo: { line1: "really good", word: "titles" } },
  { id: "dot-hop", name: "Dot Hop", file: "DotHop.tsx", component: DotHop, demo: { line1: "try this", word: "dot hop" } },
  { id: "rollout", name: "Rollout", file: "Rollout.tsx", component: Rollout, demo: { line1: "try this", word: "rollout" } },
  { id: "slingshot", name: "Slingshot", file: "Slingshot.tsx", component: Slingshot, demo: { line1: "try this", word: "slingshot" } },
  { id: "splits", name: "Splits", file: "Splits.tsx", component: Splits, demo: { line1: "try this", word: "splits" } },
  { id: "timeline-scrub", name: "Timeline Scrub", file: "TimelineScrub.tsx", component: TimelineScrub, demo: { line1: "try this", word: "timeline" } },
  { id: "traced-outline", name: "Traced Outline", file: "TracedOutline.tsx", component: TracedOutline, demo: { line1: "try this", word: "traced" } },
  { id: "orbit-ring", name: "Orbit Ring", file: "OrbitRing.tsx", component: OrbitRing, demo: { line1: "try this", word: "orbit" } },
  { id: "plucked-string", name: "Plucked String", file: "PluckedString.tsx", component: PluckedString, demo: { line1: "try this", word: "plucked" } },
  { id: "sticker-stack", name: "Sticker Stack", file: "StickerStack.tsx", component: StickerStack, demo: { line1: "try this", word: "sticker drop." } },
  { id: "one-big-slam", name: "One Big Slam", file: "OneBigSlam.tsx", component: OneBigSlam, demo: { line1: "try this", word: "slam." } },
  { id: "tumbling-letters", name: "Tumbling Letters", file: "TumblingLetters.tsx", component: TumblingLetters, demo: { line1: "try this", word: "tumble" } },
  { id: "heavy-landing", name: "Heavy Landing", file: "HeavyLanding.tsx", component: HeavyLanding, demo: { line1: "try this", word: "heavy" } },
  { id: "pixel-swarm", name: "Pixel Swarm", file: "PixelSwarm.tsx", component: PixelSwarm, demo: { line1: "try this", word: "pixels" } },
  { id: "pixel-rain", name: "Pixel Rain", file: "PixelRain.tsx", component: PixelRain, demo: { line1: "try this", word: "rain" } },
  { id: "mosaic-resolve", name: "Mosaic Resolve", file: "MosaicResolve.tsx", component: MosaicResolve, demo: { line1: "try this", word: "resolve" } },
  { id: "led-scoreboard", name: "LED Scoreboard", file: "LedScoreboard.tsx", component: LedScoreboard, demo: { line1: "try this", word: "score" } },
];
