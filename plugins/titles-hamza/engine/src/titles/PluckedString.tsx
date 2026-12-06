import React from "react";
import { useCurrentFrame } from "remotion";
import { Dot, ip, IN, INOUT, Line1, OUT, springy, TitleProps, useTitleLayout, WordUnits } from "./shared";

// A string stretches under the line; a dot pulls it down, lets go, and the word springs out of the vibrating string.
export const PluckedString: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const pad = L.size * 0.4;
  const x0 = L.wordLeft - pad;
  const x1 = L.wordLeft + L.wordW + pad;
  const W = x1 - x0;
  const y0 = L.wordTop + L.baseline + L.size * 0.12;
  const draw = ip(f, 1, 8, 0, 1, OUT);
  const slide = ip(f, 5, 13, 0, 1, INOUT);
  const pull = ip(f, 12, 18, 0, 1, OUT);
  const REL = 19;
  const fade = ip(f, 42, 50, 1, 0);
  const lw = Math.max(2, L.size * 0.016);
  const dotX = L.rtl ? x1 - W * 0.5 * slide - W * 0.02 : x0 + W * 0.5 * slide + W * 0.02;
  // displacement at the middle of the string (px, + is down)
  const mid = f < REL ? L.size * 0.22 * pull : L.size * 0.22 * Math.exp(-(f - REL) * 0.16) * Math.cos((f - REL) * 1.05);
  // string shape: a sine arch through the pluck point
  const shapeAt = (x: number) => {
    const u = (x - x0) / W;
    return Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
  };
  const N = 40;
  const pts = Array.from({ length: N + 1 }).map((_, i) => {
    const x = x0 + (W * i) / N;
    return `${(x - x0).toFixed(1)},${(mid * shapeAt(x) + L.size * 0.3).toFixed(1)}`;
  });

  return (
    <>
      <Line1 L={L} p={p} />
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          if (u.space) return {};
          const cx = L.wordLeft + u.x + u.w / 2;
          const delay = Math.abs(cx - L.cx) / Math.max(1, L.wordW) * 6;
          const t = f - REL - delay;
          if (t < 0) return null;
          const s = springy(t, 9, 0.55);
          const ride = Math.min(0, mid) * shapeAt(cx) * 0.6; // ride the string up when it swings up
          return {
            transform: `translateY(${(1 - s) * L.size * 0.45 + ride}px) scaleY(${0.3 + 0.7 * s})`,
            opacity: Math.min(1, t / 2),
          };
        }}
      />
      <svg style={{ position: "absolute", left: x0, top: y0 - L.size * 0.3, width: W, height: L.size * 0.8, overflow: "visible", opacity: fade }}>
        <defs>
          <clipPath id="pluck-draw">
            <rect x={L.rtl ? W * (1 - draw) : 0} y={-L.size} width={W * draw} height={L.size * 3} />
          </clipPath>
        </defs>
        <polyline
          points={pts.join(" ")}
          fill="none"
          stroke={p.ink}
          strokeWidth={lw}
          strokeLinecap="round"
          clipPath="url(#pluck-draw)"
          style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.45))" }}
        />
      </svg>
      {f >= 5 && f < REL + 2 ? (
        <Dot x={dotX} y={y0 + (f < REL ? mid * shapeAt(dotX) : 0)} d={L.size * 0.13} color={p.accent} opacity={ip(f, REL, REL + 2, 1, 0, IN)} />
      ) : null}
    </>
  );
};
