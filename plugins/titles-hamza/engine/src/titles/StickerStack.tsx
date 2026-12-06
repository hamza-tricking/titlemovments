import React from "react";
import { random, useCurrentFrame } from "remotion";
import { FONT, IN, ip, measure, TitleProps, useTitleLayout, wobble } from "./shared";

// Every word becomes a sticker. They drop in one by one and stack up: last word at the bottom.
export const StickerStack: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const words = `${p.line1} ${p.word}`.trim().split(/\s+/);
  const accentWords = new Set(p.word.trim().split(/\s+/).map((_, i, a) => words.length - a.length + i));
  const fs = L.size * 0.5;
  const font = `800 ${fs}px ${FONT}`;
  const padX = fs * 0.32;
  const h = fs * 1.32;
  const gap = fs * 0.02;
  const STEP = 8;
  // the stack is centred on the title's centre, so a tall stack does not climb over the face
  const bottom = Math.min(L.cy + (words.length * (h + gap)) / 2 + h * 0.6, L.height * 0.9);
  const stack = [...words].reverse(); // bottom first

  return (
    <>
      {stack.map((w, j) => {
        const idx = words.length - 1 - j;
        const land = 3 + j * STEP;
        const tFall = ip(f, land - 6, land, 0, 1, IN);
        if (f < land - 6) return null;
        const wW = measure(w, font) + padX * 2;
        const jitter = (random(`x${idx}${w}`) - 0.5) * L.size * 0.5;
        const rot = (random(`r${idx}${w}`) - 0.5) * 9;
        const y = bottom - (j + 1) * h - j * gap;
        const fallY = (1 - tFall) * -L.size * 1.6;
        const sq = f >= land ? wobble(f - land, 1.3, 0.35) : 0;
        // the stickers below get bumped when one lands on top
        let bump = 0;
        for (let k = j + 1; k < stack.length; k++) {
          const lk = 3 + k * STEP;
          if (f >= lk) bump += wobble(f - lk, 1.4, 0.45) * L.size * 0.02 * Math.max(0, 1 - (k - j - 1) * 0.5);
        }
        const accent = accentWords.has(idx);
        const s = f < land ? 1.25 - 0.25 * tFall : 1 - 0.06 * sq;
        return (
          <div
            key={j}
            style={{
              position: "absolute",
              left: L.cx - wW / 2 + jitter,
              top: y + fallY + bump,
              width: wW,
              height: h,
              lineHeight: `${h}px`,
              textAlign: "center",
              background: accent ? p.accent : "#FFFFFF",
              color: p.dark,
              borderRadius: fs * 0.14,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: fs,
              whiteSpace: "pre",
              direction: L.rtl ? "rtl" : "ltr",
              transform: `rotate(${rot + (f < land ? 10 * (1 - tFall) : 0)}deg) scale(${s * (1 + 0.08 * sq)}, ${s * (1 - 0.1 * sq)})`,
              boxShadow: "0 10px 26px rgba(0,0,0,0.38), 0 2px 4px rgba(0,0,0,0.25)",
              opacity: ip(f, land - 6, land - 4, 0, 1),
              zIndex: j,
            }}
          >
            {w}
          </div>
        );
      })}
    </>
  );
};
