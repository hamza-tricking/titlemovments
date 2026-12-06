import React from "react";
import { useCurrentFrame } from "remotion";
import { ip, IN, Line1, OUT, TitleProps, useTitleLayout, wobble, WordRun } from "./shared";

// The word hangs above, then drops through and lands hard; the first line gets knocked and settles.
export const HeavyLanding: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const HIT = 20;
  const above = -(L.wordTop - L.line1Top) - L.wordH * 0.45;
  const hang = ip(f, 3, 15, 0, 1, OUT);
  const drop = ip(f, 15, HIT, 0, 1, IN);
  const y = f < 15 ? above - L.size * 0.25 * (1 - hang) : above * (1 - drop);
  const blur = f < HIT ? (f < 15 ? 3 + 3 * (1 - hang) : 6) : 0;
  const w = f >= HIT ? wobble(f - HIT, 1.25, 0.32) : 0;
  const knock = f >= HIT ? wobble(f - HIT, 0.75, 0.2) : 0;

  return (
    <>
      <Line1
        L={L}
        p={p}
        style={{
          transform: `translateY(${Math.abs(knock) * L.size * 0.08}px) rotate(${knock * -5}deg)`,
          transformOrigin: "40% 100%",
          zIndex: 2,
        }}
      />
      {f >= 3 ? (
        <WordRun
          L={L}
          p={p}
          style={{
            transform: `translateY(${y + Math.abs(w) * L.size * -0.04}px) scale(${1 + 0.1 * w}, ${1 - 0.16 * w})`,
            transformOrigin: "50% 85%",
            filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
            opacity: ip(f, 3, 7, 0, 1),
          }}
        />
      ) : null}
    </>
  );
};
