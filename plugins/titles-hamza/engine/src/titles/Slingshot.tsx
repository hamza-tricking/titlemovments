import React from "react";
import { useCurrentFrame } from "remotion";
import { clamp, Dot, ip, IN, INOUT, lerp, Line1, OUT, springy, TitleProps, useTitleLayout, WordUnits } from "./shared";

// A dot is pulled back, launched across, and the letters pop out in its wake.
// Then it ricochets up over the first line and vanishes.
export const Slingshot: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const d = L.size * 0.2;
  const dir = L.rtl ? -1 : 1;
  const y0 = L.wordTop + L.baseline - L.size * 0.3;
  const startX = L.rtl ? L.wordLeft + L.wordW + L.size * 0.35 : L.wordLeft - L.size * 0.35;
  const endX = L.rtl ? L.wordLeft - L.size * 0.5 : L.wordLeft + L.wordW + L.size * 0.5;

  const pull = ip(f, 4, 13, 0, 1, OUT); // pulled back
  const fly = ip(f, 14, 22, 0, 1, INOUT); // launched across
  let x = startX - dir * L.size * 0.3 * pull;
  let y = y0;
  let sx = 1 + 0.7 * pull;
  let sy = 1 - 0.3 * pull;
  let o = ip(f, 1, 4, 0, 1);
  if (f >= 14) {
    x = lerp(startX - dir * L.size * 0.3, endX, fly);
    sx = 1 + 1.4 * Math.sin(fly * Math.PI);
    sy = 1 - 0.35 * Math.sin(fly * Math.PI);
  }
  // ricochet: end of word -> over line1 -> gone
  if (f >= 22) {
    const pts = [
      { x: endX, y: y0 },
      { x: L.cx + dir * (L.line1W / 2 + L.size * 0.1), y: L.line1Top + L.lineH * 0.1 },
      { x: L.cx, y: L.line1Top - L.size * 0.05 },
      { x: L.cx - dir * L.line1W * 0.45, y: L.line1Top + L.lineH * 0.05 },
    ];
    const seg = 5;
    const k = Math.min(2, Math.floor((f - 22) / seg));
    const t = clamp((f - 22 - k * seg) / seg);
    x = lerp(pts[k].x, pts[k + 1].x, t);
    y = lerp(pts[k].y, pts[k + 1].y, t) - L.size * 0.4 * 4 * t * (1 - t);
    sx = 1;
    sy = 1;
    o = ip(f, 32, 37, 1, 0, IN);
  }
  const head = lerp(startX - dir * L.size * 0.3, endX, fly);

  return (
    <>
      <Line1 L={L} p={p} />
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          const cxu = L.wordLeft + u.x + u.w / 2;
          // frame when the dot passes this letter
          const passed = L.rtl ? head <= cxu : head >= cxu;
          if (f < 14 || (!passed && f < 22)) return null;
          const tPass = 14 + 8 * clamp((cxu - (startX - dir * L.size * 0.3)) / (endX - (startX - dir * L.size * 0.3)));
          const s = springy(f - tPass, 8, 0.55);
          return {
            transform: `translateX(${-dir * (1 - s) * L.size * 0.35}px) scale(${0.4 + 0.6 * s}, ${0.6 + 0.4 * s})`,
            opacity: clamp(0.3 + s),
          };
        }}
      />
      <Dot x={x} y={y} d={d} color={p.accent} sx={sx} sy={sy} opacity={o} />
    </>
  );
};
