---
name: title
description: Put one of the 17 titles-hamza animated title motions (typewriter, dot hop, rollout, slingshot, splits, timeline scrub, traced outline, orbit ring, plucked string, sticker stack, one big slam, tumbling letters, heavy landing, pixel swarm, pixel rain, mosaic resolve, LED scoreboard) on the user's video with their own words, as an MP4, as a transparent overlay for any editor, or as a component inside their own Remotion project. Use when the user types /title, names one of these motions, or asks for an animated title / text animation / hook title from this set.
---

# title: put a titles-hamza title motion on a video

The plugin folder holds a Remotion project in `engine/` (two levels above this skill: `<this skill dir>/../../engine`).
One composition per motion, vertical **1080x1920, 30 fps**. `titles.md` (next to this file) lists the 17 ids and every prop.
Every title is driven by props only (`line1`, `word`, colours, position, size, timing). Do not edit the motion files to change text.

Work step by step. Check before installing; skip what already works. Talk to the user in their language.

## 1. Inputs

- Motion id: must be in `titles.md`. If missing or unknown, show the closest ids (and the preview page https://titles-hamza.vercel.app) and ask.
- Text: `line1` (small top line, can be empty) and `word` (the big word). If the user gave none, ask ONE short question.
  Keep the user's language. Arabic works (letters stay joined, the motion goes word by word).
- Output, one of three (ask only if it is not clear; default **A** when a video is given):
  - **A. On the video**: the title is burned onto a window of the user's video (MP4).
  - **B. Transparent overlay**: only the title, with alpha, to drop on the timeline of any editor (Premiere, DaVinci, Final Cut, CapCut).
  - **C. Inside a Remotion project**: copy the component into the user's own Remotion project.
- For A: the video path (must exist) and the second where the title appears (default 0). Duration of the window: default 3 s (90 frames); longer if the user wants the title to stay.

## 2. Workspace (A and B)

Use `~/titles-hamza` (Windows: `%USERPROFILE%\titles-hamza`) as the workspace, never the plugin folder itself.

- If `~/titles-hamza/engine/package.json` is missing, or its `src/titles/registry.ts` differs from the plugin's, copy the plugin's `engine/` folder there (keep an existing `node_modules`).
- Check tools: `node --version` (18 or newer), `ffmpeg -version`.
  Missing on Windows: `winget install --id OpenJS.NodeJS.LTS -e`, `winget install --id Gyan.FFmpeg -e`. Ask before installing.
- If `~/titles-hamza/engine/node_modules` is missing: `npm install` in `~/titles-hamza/engine` (about 300 MB, once).
- Rendering needs internet once per render: the fonts (Figtree + Cairo) load from Google Fonts.

## 3. Props file

Write `~/titles-hamza/engine/work/props.json` with only what changes, for example:

```json
{ "line1": "try this", "word": "dot hop", "position": "bottom", "duration": 90 }
```

- Long words shrink automatically to fit 86% of the width; use `size` to change the base size (150 by default).
- Look at the video before choosing `position`: extract one frame (`ffmpeg -ss <s> -i "<video>" -frames:v 1 work/frame.png`) and look at it.
  The title must not cover the face. `bottom` = 75% of the height, `center` = 50%, `top` = 20%; or give exact `x` / `y` in px.
- Colours only if asked (`accent`, `ink`, `dark`), or if the text does not read on this background.

## 4. A: render on the video

From `~/titles-hamza/engine`:

1. Cut the window: `node scripts/prepare.mjs "<video>" --start <s> --duration <seconds>` (writes `public/clip.mp4` with the sound).
   Set `"duration"` in props.json to the same length in frames (seconds x 30).
2. Check one still before the full render (the strongest moment is around frame 45):
   `npx remotion still src/index.ts <id> work/check.png --frame=45 --props=work/props.json` and look at it. Fix position, size or text if needed.
3. Render:
   `npx remotion render src/index.ts <id> "<output>" --props=work/props.json --codec=h264 --crf=16 --pixel-format=yuv420p --timeout=180000`
   Output: next to the user's video, named `<video name>_<id>.mp4`, unless the user names another place.
   If the user wants it put back into the full video, use ffmpeg to replace that window (re-encode the whole video once, keep the sound).

## 5. B: transparent overlay

Add `"background": "none"` to props.json, then:

- ProRes 4444 with alpha (Premiere, DaVinci, Final Cut):
  `npx remotion render src/index.ts <id> "<name>_<id>.mov" --props=work/props.json --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png`
- WebM with alpha (browsers, CapCut desktop):
  `npx remotion render src/index.ts <id> "<name>_<id>.webm" --props=work/props.json --codec=vp9 --pixel-format=yuva420p --image-format=png`

No video is needed. Tell the user to put the overlay on a track above their video at the moment the title should appear.

## 6. C: inside the user's own Remotion project

1. Copy `engine/src/titles/shared.tsx` and the motion's file (see `registry.ts` for the file name) into the project, for example `src/titles/`.
2. Install the font package matching their Remotion version: `npm i @remotion/google-fonts@<their remotion version>`.
3. Use it inside a `<Sequence>` so the animation starts where they want:

```tsx
import { DEFAULTS } from "./titles/shared";
import { DotHop } from "./titles/DotHop";

<Sequence from={120} durationInFrames={90} layout="none">
  <DotHop {...DEFAULTS} line1="try this" word="dot hop" position="bottom" />
</Sequence>
```

The component draws only the title (transparent), sized from the composition's width and height. Run their typecheck and render one still to check.

## 7. Check and report

- `ffprobe` the output: right size, length and codec.
- Grab one frame at the strongest moment (`ffmpeg -ss 1.5 -i <out> -frames:v 1 work/check2.png`) and look at it: the title is readable and does not cover the face.
- Tell the user the output path. They can ask for changes (text, colour, position, size, timing) and you only edit props.json and render again.
- On Windows, if the render times out while "setting up the headless browser", add `--browser-executable="C:/Program Files/Google/Chrome/Application/chrome.exe"` (if Chrome is installed) or run it again in the user's own terminal.
- To preview or tweak by hand: `npm run studio` in `~/titles-hamza/engine`.
