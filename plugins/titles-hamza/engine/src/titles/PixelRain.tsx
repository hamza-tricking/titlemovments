import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { IN, ip, Line1, sampleCells, TitleProps, useTitleLayout, wobble } from "./shared";

// Pixels rain down from above and pile up into the word.
export const PixelRain: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  const cell = Math.max(6, Math.round(L.size / 12));
  const grid = useMemo(() => (L.ready ? sampleCells(L, p.word, cell, 0.45) : null), [L, p.word, cell]);
  if (!L.ready || !grid) return null;
  const sq = cell * 0.82;

  return (
    <>
      <Line1 L={L} p={p} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: L.width, height: L.height, overflow: "visible" }}>
        {grid.cells.map((c, i) => {
          // lower rows land first so the word piles up
          const d0 = 3 + random(`r${i}`) * 16 + (1 - c.row / grid.rows) * 6;
          const DUR = 9 + random(`v${i}`) * 4;
          const t = ip(f, d0, d0 + DUR, 0, 1, IN);
          if (f < d0) return null;
          const ty = L.wordTop + c.y;
          const fallFrom = ty - L.size * (0.6 + random(`h${i}`) * 0.7);
          const y = fallFrom + (ty - fallFrom) * t;
          const x = L.wordLeft + c.x;
          const landed = t >= 1;
          const b = landed ? wobble(f - d0 - DUR, 1.6, 0.5) : 0;
          const h = landed ? sq * (1 - 0.3 * b) : sq * 1.5;
          const w = landed ? sq * (1 + 0.2 * b) : sq * 0.7;
          return <rect key={i} x={x - w / 2} y={y - h / 2} width={w} height={h} rx={sq * 0.22} fill={p.accent} opacity={landed ? 1 : 0.85} />;
        })}
      </svg>
    </>
  );
};
