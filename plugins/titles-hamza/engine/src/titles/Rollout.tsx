import React from "react";
import { useCurrentFrame } from "remotion";
import { Dot, ip, Line1, OUT, INOUT, springy, TitleProps, useTitleLayout, WordRun } from "./shared";

// A dot grows into a ball, the ball rolls out into a pill that reveals the word, then the pill melts away.
export const Rollout: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const H = L.size * 0.98; // pill height
  const pad = L.size * 0.2;
  const cy = L.wordTop + L.baseline - L.size * 0.34;
  const fullW = L.wordW + pad * 2;
  const leftEdge = L.wordLeft - pad;
  const rightEdge = L.wordLeft + L.wordW + pad;

  const grow = springy(f - 5, 7, 0.4); // small dot -> ball
  const small = ip(f, 1, 5, 0, 1, OUT);
  const roll = ip(f, 12, 24, 0, 1, INOUT); // ball -> pill
  const melt = ip(f, 30, 38, 0, 1, INOUT); // pill fades, text turns accent
  const w = H + (fullW - H) * roll;
  const d = f < 5 ? H * 0.22 * small : H * (0.22 + 0.78 * grow);
  // ball rolls in from its own side
  const pillLeft = L.rtl ? rightEdge - w : leftEdge;
  const ballCx = L.rtl ? rightEdge - H / 2 : leftEdge + H / 2;

  const stopD = L.size * 0.18;
  const stopIn = springy(f - 36, 7, 0.5);
  const stopX = L.rtl ? leftEdge + pad - stopD * 0.9 : rightEdge - pad + stopD * 0.9;

  const dark = p.dark;
  return (
    <>
      <Line1 L={L} p={p} />
      {f < 12 ? (
        <Dot x={ballCx} y={cy} d={d} color={p.accent} />
      ) : (
        <div
          style={{
            position: "absolute",
            left: pillLeft,
            top: cy - H / 2,
            width: w,
            height: H,
            borderRadius: H / 2,
            background: p.accent,
            overflow: "hidden",
            opacity: 1 - melt,
            transform: `scaleY(${1 - 0.25 * melt})`,
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          }}
        >
          <WordRun
            L={L}
            p={p}
            style={{ left: L.wordLeft - pillLeft, top: L.wordTop - (cy - H / 2), color: dark, textShadow: "none" }}
          />
        </div>
      )}
      {f >= 30 ? <WordRun L={L} p={p} style={{ opacity: melt }} /> : null}
      {f >= 36 ? <Dot x={stopX} y={L.wordTop + L.baseline - stopD / 2} d={stopD * stopIn} color={p.accent} /> : null}
    </>
  );
};
