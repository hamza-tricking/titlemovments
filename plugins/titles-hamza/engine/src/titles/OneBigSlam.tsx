import React from "react";
import { useCurrentFrame } from "remotion";
import { ip, IN, Line1, TitleProps, useTitleLayout, wobble, WordRun } from "./shared";

// The word flies in huge from the camera and slams down; the whole title shakes from the impact.
export const OneBigSlam: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const HIT = 13;
  const inT = ip(f, 8, HIT, 0, 1, IN);
  const scale = f < HIT ? 2.4 - 1.4 * inT : 1 + 0.12 * wobble(f - HIT, 1.2, 0.4);
  const blur = f < HIT ? 22 * (1 - inT) : 0;
  const sx = f < HIT ? 1 : 1 + 0.1 * wobble(f - HIT, 1.5, 0.45);
  const sy = f < HIT ? 1 : 1 - 0.14 * wobble(f - HIT, 1.5, 0.45);
  const shake = f >= HIT ? wobble(f - HIT, 2.3, 0.3) : 0;
  const shx = shake * L.size * 0.06;
  const shy = Math.abs(shake) * L.size * 0.03;
  const kick = f >= HIT ? -Math.max(0, wobble(f - HIT, 1.1, 0.35)) * L.size * 0.12 : 0;
  const rot = f >= HIT ? wobble(f - HIT, 1.4, 0.4) * -2 : 0;

  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${shx}px, ${shy}px)` }}>
      <Line1 L={L} p={p} style={{ transform: `translateY(${kick}px) rotate(${rot}deg)` }} />
      {f >= 8 ? (
        <WordRun
          L={L}
          p={p}
          style={{
            opacity: ip(f, 8, 10, 0, 1),
            transform: `scale(${scale * sx}, ${scale * sy})`,
            transformOrigin: "50% 15%",
            filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
          }}
        />
      ) : null}
    </div>
  );
};
