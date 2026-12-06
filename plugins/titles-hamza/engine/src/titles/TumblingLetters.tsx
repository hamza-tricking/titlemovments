import React from "react";
import { random, useCurrentFrame } from "remotion";
import { ip, IN, Line1, TitleProps, useTitleLayout, wobble, WordUnits } from "./shared";

// Letters fall from above one by one, spinning, and land in place with a bounce.
export const TumblingLetters: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const n = L.units.length;
  const order = (i: number) => (L.rtl ? n - 1 - i : i);
  const dir = L.rtl ? -1 : 1;

  return (
    <>
      <Line1 L={L} p={p} />
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          if (u.space) return {};
          const t0 = 3 + order(u.i) * 3;
          const DUR = 12;
          // letters wait in a loose cloud above the title, then fall
          const wait = f < t0;
          const fall = ip(f, t0, t0 + DUR, 0, 1, IN);
          const rx = (random(`tx${u.i}`) * 0.8 + 0.9) * L.size * dir;
          const ry = -L.size * (0.55 + random(`ty${u.i}`) * 0.45);
          const r0 = (random(`tr${u.i}`) * 200 + 160) * (random(`ts${u.i}`) > 0.5 ? 1 : -1);
          const drift = Math.sin(f * 0.35 + u.i) * L.size * 0.05;
          if (f < 1) return null;
          if (wait || fall < 1) {
            return {
              transform: `translate(${rx * (1 - fall) + (wait ? drift : 0)}px, ${ry * (1 - fall)}px) rotate(${r0 * (1 - fall) + (wait ? drift : 0)}deg) scale(${0.8 + 0.2 * fall})`,
              filter: `blur(${(1 - fall) * 3}px)`,
              opacity: ip(f, 1, 5, 0, 1),
            };
          }
          const b = wobble(f - t0 - DUR, 1.5, 0.4);
          return { transform: `translateY(${-Math.abs(b) * L.size * 0.08}px) scale(${1 + 0.08 * b}, ${1 - 0.12 * b})` };
        }}
      />
    </>
  );
};
