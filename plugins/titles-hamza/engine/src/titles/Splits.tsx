import React from "react";
import { useCurrentFrame } from "remotion";
import { Dot, ip, lerp, Line1, OUT, springy, TitleProps, useTitleLayout, WordUnits } from "./shared";

// One dot splits into one dot per letter, the dots spread out, then each one turns into its letter.
export const Splits: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const d = L.size * 0.17;
  const letters = L.units.filter((u) => !u.space);
  const cy = L.wordTop + L.baseline - L.size * 0.3;
  const order = L.rtl ? [...letters].reverse() : letters;
  const morphAt = (i: number) => 17 + i * 2;
  const pop = springy(f - 2, 6, 0.5);
  const morph = new Map<number, number>();
  order.forEach((u, i) => morph.set(u.i, morphAt(i)));

  return (
    <>
      <Line1 L={L} p={p} />
      {letters.map((u, i) => {
        const tx = L.wordLeft + u.x + u.w / 2;
        // spread with a little stagger by distance from the centre
        const dist = Math.abs(tx - L.cx) / Math.max(1, L.wordW / 2);
        const spread = ip(f, 7 + dist * 3, 14 + dist * 3, 0, 1, OUT);
        const x = lerp(L.cx, tx, spread);
        const wob = Math.sin(f * 0.9 + i) * L.size * 0.03 * (1 - spread) * (f > 7 ? 1 : 0);
        const tm = f - (morph.get(u.i) ?? 0);
        const dotScale = tm < 0 ? 1 : Math.max(0, 1 - tm / 4);
        if (dotScale <= 0) return null;
        return <Dot key={u.i} x={x} y={cy + wob} d={d * pop * dotScale} color={p.accent} />;
      })}
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          if (u.space) return {};
          const t = f - (morph.get(u.i) ?? 0);
          if (t < 0) return null;
          const s = springy(t, 8, 0.6);
          return { transform: `scale(${0.25 + 0.75 * s})`, opacity: Math.min(1, t / 3 + 0.2) };
        }}
      />
    </>
  );
};
