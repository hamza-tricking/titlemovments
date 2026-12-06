---
description: Put one of the 17 titles-hamza title motions on your video (example - /title dot-hop C:\videos\me.mp4 "try this" "dot hop")
argument-hint: <motion-id> <video path> [start second] [small line] [big word]
---

Apply a title motion with the `title` skill of the titles-hamza plugin.

Arguments: $ARGUMENTS

- First word: the motion id (for example `dot-hop`). If it is missing or unknown, show the list from the skill's `titles.md` and ask which one.
- Then the video path (it may contain spaces or quotes). If it is missing, ask for it. The user may instead ask for a transparent overlay or for the component inside their own Remotion project: then no video is needed.
- Optional number: the second where the title starts in the video (default 0).
- Anything else is the text: the small top line and the big word, plus wishes (colour, position, size, Arabic...). If there is no text, ask ONE short question for it.

Follow the `title` skill step by step.
