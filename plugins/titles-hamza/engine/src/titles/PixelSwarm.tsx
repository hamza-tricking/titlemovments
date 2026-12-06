import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import { clamp, INOUT, ip, lerp, Line1, sampleCells, TitleProps, useTitleLayout } from "./shared";

// A cloud of tiny pixels drifts around the frame, then swarms together into the word.
export const PixelSwarm: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  const cell = Math.max(6, Math.round(L.size / 13));
  const grid = useMemo(() => (L.ready ? sampleCells(L, p.word, cell, 0.45) : null), [L, p.word, cell]);
  if (!L.ready || !grid) return null;
  const extra = Math.round(grid.cells.length * 0.5);
  const total = grid.cells.length + extra;
  const sq = cell * 0.8;

  return (
    <>
      <Line1 L={L} p={p} />
      <svg style={{ position: "absolute", left: 0, top: 0, width: L.width, height: L.height, overflow: "visible" }}>
        {Array.from({ length: total }).map((_, i) => {
          const target = grid.cells[i];
          const sx = L.cx + (random(`sx${i}`) - 0.5) * L.width * 1.05;
          const sy = L.cy + (random(`sy${i}`) - 0.5) * L.size * 2.2 + L.size * 0.35;
          const ph = random(`ph${i}`) * 6.28;
          const driftX = Math.sin(f * 0.12 + ph) * L.size * 0.08;
          const driftY = Math.cos(f * 0.1 + ph * 1.3) * L.size * 0.06;
          const appear = ip(f, random(`ap${i}`) * 6, random(`ap${i}`) * 6 + 4, 0, 1);
          const white = random(`c${i}`) > 0.45;
          if (!target) {
            // filler pixels: drift then fade out
            const o = appear * ip(f, 18 + random(`fo${i}`) * 10, 28 + random(`fo${i}`) * 10, 1, 0);
            if (o <= 0) return null;
            const s = cell * (0.35 + random(`sz${i}`) * 0.3);
            return <rect key={i} x={sx + driftX - s / 2} y={sy + driftY - s / 2} width={s} height={s} rx={s * 0.3} fill={white ? p.ink : p.accent} opacity={o * 0.85} />;
          }
          const d0 = 12 + random(`d${i}`) * 12 + (target.col / grid.cols) * 6;
          const t = ip(f, d0, d0 + 13, 0, 1, INOUT);
          const tx = L.wordLeft + target.x;
          const ty = L.wordTop + target.y;
          const x = lerp(sx + driftX, tx, t);
          const y = lerp(sy + driftY, ty, t);
          const s = lerp(cell * (0.35 + random(`sz${i}`) * 0.3), sq, t);
          const col = t >= 1 || !white ? p.accent : p.ink;
          const glow = clamp(t);
          return <rect key={i} x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.3} fill={col} opacity={appear * (0.75 + 0.25 * glow)} />;
        })}
      </svg>
    </>
  );
};
