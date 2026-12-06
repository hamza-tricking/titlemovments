import React from "react";
import { useCurrentFrame } from "remotion";
import { ip, INOUT, Line1, OUT, TitleProps, useTitleLayout, WordRun } from "./shared";

// An editing timeline draws under the word; a playhead scrubs across and reveals it.
export const TimelineScrub: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const pad = L.size * 0.12;
  const x0 = L.wordLeft - pad;
  const x1 = L.wordLeft + L.wordW + pad;
  const W = x1 - x0;
  const ry = L.wordTop + L.baseline + L.size * 0.16;
  const draw = ip(f, 2, 10, 0, 1, OUT);
  const head = ip(f, 9, 28, 0, 1, INOUT);
  const fadeHead = ip(f, 32, 38, 1, 0);
  const fadeRuler = ip(f, 34, 42, 1, 0);
  const lw = Math.max(2, L.size * 0.016);
  const ticks = Math.max(8, Math.round(W / (L.size * 0.22)));
  const keys = Math.max(3, Math.round(W / (L.size * 0.6)));
  const hx = L.rtl ? x1 - W * head : x0 + W * head;
  const reveal = (hx - L.wordLeft) / Math.max(1, L.wordW); // 0..1 from the left
  const clip = L.rtl
    ? `inset(-20% 0 -20% ${Math.max(0, Math.min(100, reveal * 100))}%)`
    : `inset(-20% ${Math.max(0, Math.min(100, 100 - reveal * 100))}% -20% 0)`;
  const handle = L.size * 0.09;
  const topY = L.wordTop + L.size * 0.08;

  return (
    <>
      <Line1 L={L} p={p} />
      {f >= 9 ? <WordRun L={L} p={p} style={{ clipPath: clip }} /> : null}
      {/* ruler */}
      <div style={{ position: "absolute", left: L.rtl ? x1 - W * draw : x0, top: ry, width: W * draw, height: L.size * 0.1, opacity: fadeRuler, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: L.rtl ? -(W - W * draw) : 0, width: W, top: 0, height: "100%" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: L.size * 0.05 - lw / 2, height: lw, background: p.ink, boxShadow: "0 2px 6px rgba(0,0,0,0.4)" }} />
          {Array.from({ length: ticks + 1 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: (i / ticks) * W - lw / 2, top: 0, width: lw, height: L.size * 0.05, background: p.ink }} />
          ))}
          {Array.from({ length: keys }).map((_, i) => {
            const kx = ((i + 0.5) / keys) * W;
            const s = L.size * 0.07;
            return (
              <div
                key={i}
                style={{ position: "absolute", left: kx - s / 2, top: L.size * 0.05 - s / 2, width: s, height: s, background: p.accent, transform: "rotate(45deg)", boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }}
              />
            );
          })}
        </div>
      </div>
      {/* playhead */}
      {f >= 7 ? (
        <div style={{ position: "absolute", left: hx - lw / 2, top: topY, width: lw, height: ry + L.size * 0.08 - topY, background: p.ink, opacity: fadeHead * ip(f, 7, 9, 0, 1), boxShadow: "0 0 8px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "absolute", left: lw / 2 - handle / 2, top: -handle * 0.8, width: handle, height: handle, borderRadius: handle * 0.18, background: p.ink }} />
        </div>
      ) : null}
    </>
  );
};
