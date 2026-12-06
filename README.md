# titles-hamza

17 animated title motions for vertical videos (Reels, TikTok, Shorts), applied by Claude with one command.
See them all on your screen: **https://titles-hamza.vercel.app**

Typewriter · Dot Hop · Rollout · Slingshot · Splits · Timeline Scrub · Traced Outline · Orbit Ring · Plucked String · Sticker Stack · One Big Slam · Tumbling Letters · Heavy Landing · Pixel Swarm · Pixel Rain · Mosaic Resolve · LED Scoreboard

## Install

**Claude app:** download `titles-hamza.zip` from the website, then Customize > Plugins > Add > Upload plugin, and drop the file.

**Claude Code:**

```
/plugin marketplace add hamza-tricking/titlemovments
/plugin install titles-hamza@titles-hamza
```

## Use

```
/title <motion-id> <your video> [start second] "small line" "big word"
```

Examples:

```
/title dot-hop C:\videos\me.mp4 "try this" "dot hop"
/title sticker-stack "D:\clips\intro.mov" 4 "جرّب هذا" "عنوان قوي"
/title pixel-rain  -> transparent overlay for Premiere / CapCut
```

Claude can give you the title three ways:

1. **On your video**: an MP4 of the chosen moment with the title burned in.
2. **Transparent overlay** (ProRes 4444 or WebM with alpha) to drop on the timeline of any editor.
3. **Inside your Remotion project**: the component copied in, driven by props (`line1`, `word`, colours, position, size).

Latin text animates letter by letter. Arabic animates word by word, so the letters always stay joined.
The full list of ids and props is in [titles.md](plugins/titles-hamza/skills/title/titles.md).

## What it needs

Node.js 18+ and ffmpeg (Claude checks and offers to install them). First run: `npm install` of the Remotion engine (about 300 MB) into `~/titles-hamza`. Internet while rendering (fonts load from Google Fonts).

## How it works

`plugins/titles-hamza/engine` is a Remotion project with one composition per motion. `engine/scripts/prepare.mjs` cuts the window of your video; Remotion renders the title on it.

## Licenses

Code: MIT. Fonts: Figtree and Cairo (SIL Open Font License, loaded from Google Fonts). Remotion has its own license (free for individuals and small teams, see remotion.dev/license).
