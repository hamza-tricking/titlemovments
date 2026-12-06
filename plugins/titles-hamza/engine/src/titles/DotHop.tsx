import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp, Dot, lerp, Line1, springy, TitleProps, useTitleLayout, WordUnits } from "./shared";

// A dot hops onto each letter; every landing drops the letter in. It ends as a full stop.
export const DotHop: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const HOP = 5;
  const T0 = 6;
  const d = L.size * 0.19;
  const letters = L.units.filter((u) => !u.space);
  const topY = L.wordTop + L.baseline - L.size * 0.78;

  // landing points: each letter, then the full stop after the word
  const pts = letters.map((u) => ({ x: L.wordLeft + u.x + u.w / 2, y: topY - d * 0.4 }));
  const stopX = L.rtl ? L.wordLeft - d * 0.9 : L.wordLeft + L.wordW + d * 0.9;
  pts.push({ x: stopX, y: L.wordTop + L.baseline - d / 2 });
  const start = { x: L.rtl ? L.cx + L.line1W / 2 : L.cx - L.line1W / 2, y: L.line1Top + L.lineH * 0.15 };
  const landAt = (k: number) => T0 + (k + 1) * HOP;

  // where is the dot now
  let x = start.x;
  let y = start.y;
  let sx = 1;
  let sy = 1;
  const k = Math.floor((f - T0) / HOP);
  if (f >= T0) {
    if (k >= pts.length) {
      x = pts[pts.length - 1].x;
      y = pts[pts.length - 1].y;
    } else {
      const a = k === 0 ? start : pts[k - 1];
      const b = pts[k];
      const t = clamp((f - T0 - k * HOP) / HOP);
      x = lerp(a.x, b.x, t);
      const arc = L.size * (k === pts.length - 1 ? 0.35 : 0.55);
      y = lerp(a.y, b.y, t) - arc * 4 * t * (1 - t);
      sx = 1 - 0.18 * Math.sin(t * Math.PI);
      sy = 1 + 0.22 * Math.sin(t * Math.PI);
    }
  }
  // squash right after each landing
  const since = (f - T0) % HOP;
  if (f >= T0 + HOP && since < 2 && k <= pts.length) {
    sx = 1.35;
    sy = 0.7;
  }
  const appear = springy(f - 1, 6);

  const landed = new Map<number, number>();
  letters.forEach((u, i) => landed.set(u.i, landAt(i)));

  return (
    <>
      <Line1 L={L} p={p} />
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          if (u.space) return {};
          const t = f - (landed.get(u.i) ?? 0);
          if (t < 0) return null;
          const s = 0.35 + 0.65 * springy(t, 7, 0.5);
          return { transform: `translateY(${(1 - s) * L.size * 0.3}px) scale(${s})`, opacity: Math.min(1, t / 2 + 0.4) };
        }}
      />
      <Dot x={x} y={y} d={d * appear} color={p.accent} sx={sx} sy={sy} />
    </>
  );
};
