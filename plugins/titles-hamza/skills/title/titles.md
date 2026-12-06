# The 17 title motions

Each title has a small first line (`line1`, white) and a big word (`word`, accent colour).
Latin text animates letter by letter; Arabic animates word by word (letters stay joined).
Preview all of them: https://titles-hamza.vercel.app

| id | name | what it does | entrance |
|---|---|---|---|
| typewriter | Typewriter | Both lines type in letter by letter with a blinking caret. | ~1.2 s |
| dot-hop | Dot Hop | A dot hops onto each letter, every landing drops the letter in; it ends as a full stop. | ~1.4 s |
| rollout | Rollout | A dot grows into a ball, rolls out into a pill that reveals the word, then the pill melts away. | ~1.3 s |
| slingshot | Slingshot | A dot is pulled back and launched; the letters pop out in its wake; it ricochets away. | ~1.2 s |
| splits | Splits | One dot splits into one dot per letter, they spread, then each turns into its letter. | ~1.1 s |
| timeline-scrub | Timeline Scrub | An editing timeline draws under the word; a playhead scrubs across and reveals it. | ~1.3 s |
| traced-outline | Traced Outline | The word is traced as a thin outline, then filled with colour. | ~1.1 s |
| orbit-ring | Orbit Ring | A ring draws around the title; the letters ride it, then drop into place. | ~1.3 s |
| plucked-string | Plucked String | A string is pulled down and released; the word springs out of it. | ~1.4 s |
| sticker-stack | Sticker Stack | Every word becomes a sticker; they drop in and stack up (last word at the bottom). | ~0.3 s per word |
| one-big-slam | One Big Slam | The word flies in huge and slams down; the title shakes. | ~0.8 s |
| tumbling-letters | Tumbling Letters | Letters fall from above, spinning, and land with a bounce. | ~1.2 s |
| heavy-landing | Heavy Landing | The word hangs above, drops hard; the first line gets knocked and settles. | ~1.2 s |
| pixel-swarm | Pixel Swarm | A cloud of pixels drifts around, then swarms into the word. | ~1.4 s |
| pixel-rain | Pixel Rain | Pixels rain down and pile up into the word. | ~1.0 s |
| mosaic-resolve | Mosaic Resolve | Big blocks sharpen step by step into crisp text. | ~1.1 s |
| led-scoreboard | LED Scoreboard | A dark LED panel opens; the word scrolls in as dot-matrix lights. | ~0.8 s |

## Props (all titles)

| prop | default | meaning |
|---|---|---|
| line1 | "try this" | small top line, "" for none |
| word | (demo word) | big word or words |
| accent | "#FFD84D" | colour of the big word |
| ink | "#FFFFFF" | colour of line1 and helper lines |
| dark | "#16181D" | text on pills and stickers |
| position | "bottom" | "top", "center" or "bottom" (y = 20%, 50%, 75% of the height) |
| x, y | null | exact centre in px (overrides position) |
| size | 150 | big word font size in px at 1080 wide (auto-shrinks to fit) |
| start | 4 | frame where the title starts |
| duration | 90 | length in frames (30 fps) |
| exit | true | fade out over the last 8 frames |
| background | "clip" | "clip" = on public/clip.mp4, "none" = transparent |
| clip | "clip.mp4" | background file inside public/ |
