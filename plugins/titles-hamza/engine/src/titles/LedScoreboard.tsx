import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { ip, Line1, OUT, sampleCells, TitleProps, useTitleLayout } from "./shared";

// A dark LED panel opens and the word scrolls in as glowing dot-matrix lights.
export const LedScoreboard: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  const cell = Math.max(5, Math.round(L.size / 12));
  const grid = useMemo(() => (L.ready ? sampleCells(L, p.word, cell, 0.42) : null), [L, p.word, cell]);
  if (!L.ready || !grid) return null;
  const padX = L.size * 0.3;
  const panelW = L.wordW + padX * 2;
  const panelH = L.size * 0.98;
  const panelL = L.cx - panelW / 2;
  const panelT = L.wordTop + L.baseline - L.size * 0.36 - panelH / 2;
  const open = ip(f, 0, 5, 0, 1, OUT);
  const scroll = ip(f, 5, 24, 0, 1, OUT);
  const dir = L.rtl ? -1 : 1;
  // snap the scroll to whole cells so it moves like a real LED sign
  const offset = Math.round(((1 - scroll) * panelW * dir) / cell) * cell;
  const cols = Math.floor(panelW / cell);
  const rows = Math.floor(panelH / cell);
  const ox = (panelW - cols * cell) / 2;
  const oy = (panelH - rows * cell) / 2;
  const dotR = cell * 0.36;
  // text cells in panel coordinates
  const tx = L.wordLeft - panelL;
  const ty = L.wordTop - panelT;
  const lit = new Set<string>();
  grid.cells.forEach((c) => {
    const col = Math.round((c.x + tx + offset - ox - cell / 2) / cell);
    const row = Math.round((c.y + ty - oy - cell / 2) / cell);
    if (col >= 0 && col < cols && row >= 0 && row < rows) lit.add(`${col},${row}`);
  });

  return (
    <>
      <Line1 L={L} p={p} />
      <div
        style={{
          position: "absolute",
          left: panelL,
          top: panelT,
          width: panelW,
          height: panelH,
          borderRadius: L.size * 0.08,
          background: "rgba(10,10,12,0.88)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.45), inset 0 0 0 2px rgba(255,255,255,0.06)",
          opacity: open,
          transform: `scaleX(${0.85 + 0.15 * open})`,
          overflow: "hidden",
        }}
      >
        <svg width={panelW} height={panelH} style={{ position: "absolute", left: 0, top: 0 }}>
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const on = lit.has(`${c},${r}`);
              return (
                <circle
                  key={`${c}-${r}`}
                  cx={ox + c * cell + cell / 2}
                  cy={oy + r * cell + cell / 2}
                  r={dotR}
                  fill={on ? p.accent : "rgba(255,216,77,0.07)"}
                  style={on ? { filter: `drop-shadow(0 0 ${cell * 0.35}px ${p.accent})` } : undefined}
                />
              );
            }),
          )}
        </svg>
      </div>
    </>
  );
};
