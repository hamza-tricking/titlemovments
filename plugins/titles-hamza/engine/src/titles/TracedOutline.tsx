import React from "react";
import { useCurrentFrame } from "remotion";
import { ip, INOUT, Line1, OUT, TitleProps, useTitleLayout, WordRun, WordUnits } from "./shared";

// The word is traced as a thin outline, letter by letter, then filled with colour.
export const TracedOutline: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const stroke = Math.max(2, L.size * 0.018);
  const n = L.units.length;
  const order = (i: number) => (L.rtl ? n - 1 - i : i);
  const fill = ip(f, 20, 32, 0, 1, INOUT);
  const fillClip = L.rtl ? `inset(-20% 0 -20% ${100 - fill * 100}%)` : `inset(-20% ${100 - fill * 100}% -20% 0)`;

  return (
    <>
      <Line1 L={L} p={p} />
      <WordUnits
        L={L}
        p={p}
        color="transparent"
        shadow={false}
        styleOf={(u) => {
          const t0 = 3 + order(u.i) * (12 / Math.max(1, n));
          const r = ip(f, t0, t0 + 6, 0, 1, OUT);
          if (r <= 0) return null;
          const c = L.rtl ? `inset(-20% 0 -20% ${100 - r * 100}%)` : `inset(-20% ${100 - r * 100}% -20% 0)`;
          return {
            WebkitTextStroke: `${stroke}px ${p.ink}`,
            clipPath: c,
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.45))",
          };
        }}
      />
      {f >= 20 ? <WordRun L={L} p={p} style={{ clipPath: fillClip }} /> : null}
    </>
  );
};
