import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ip, Line1, sampleCells, TitleProps, useTitleLayout, WordRun } from "./shared";

// The word appears as big blocks and sharpens step by step until it is crisp text.
export const MosaicResolve: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  const steps = [4.2, 7, 11, 17].map((k) => Math.max(5, Math.round(L.size / k)));
  const grids = useMemo(() => (L.ready ? steps.map((c, i) => ({ cell: c, ...sampleCells(L, p.word, c, i === 0 ? 0.3 : 0.4) })) : null), [L, p.word]); // eslint-disable-line
  if (!L.ready || !grids) return null;
  const STEP = 5;
  const T0 = 3;
  const k = Math.min(steps.length - 1, Math.floor((f - T0) / STEP));
  const solid = ip(f, T0 + STEP * 4 + 4, T0 + STEP * 4 + 12, 0, 1);
  const pop = ip(f, T0, T0 + 3, 0.85, 1);
  const g = grids[Math.max(0, k)];
  const fill = k < 2 ? 1 : 0.8;

  return (
    <>
      <Line1 L={L} p={p} />
      {f >= T0 && solid < 1 ? (
        <svg
          style={{
            position: "absolute",
            left: L.wordLeft,
            top: L.wordTop,
            width: L.wordW,
            height: L.wordH,
            overflow: "visible",
            opacity: 1 - solid,
            transform: `scale(${pop})`,
            filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.35))",
          }}
        >
          {g.cells.map((c, i) => {
            const s = g.cell * fill;
            return <rect key={i} x={c.x - s / 2} y={c.y - s / 2} width={s} height={s} rx={k < 2 ? 0 : s * 0.25} fill={p.accent} />;
          })}
        </svg>
      ) : null}
      {solid > 0 ? <WordRun L={L} p={p} style={{ opacity: solid }} /> : null}
    </>
  );
};
