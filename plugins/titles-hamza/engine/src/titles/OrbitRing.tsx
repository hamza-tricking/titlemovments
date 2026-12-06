import React from "react";
import { useCurrentFrame } from "remotion";
import { Dot, FONT, ip, INOUT, lerp, Line1, OUT, SHADOW, TitleProps, useTitleLayout, WordUnits } from "./shared";

// A ring draws around the title; the letters ride the ring, then drop into place. The ring expands away.
export const OrbitRing: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const C = { x: L.cx, y: (L.line1Top + L.blockBottom) / 2 };
  const R = Math.max(L.wordW, L.line1W) / 2 + L.size * 0.22;
  // flat ellipse: wide like the title, low enough to stay under the face
  const RY = (L.blockBottom - L.line1Top) / 2 + L.size * 0.3;
  const flat = RY / R;
  const draw = ip(f, 1, 12, 0, 1, OUT);
  const grow = ip(f, 28, 40, 0, 1, INOUT);
  const ringR = R * (1 + 0.3 * grow);
  const ringO = 1 - grow;
  const lw = Math.max(2, L.size * 0.014);
  const circ = 1000;
  const headA = 180 + 360 * draw + (f > 12 ? (f - 12) * 10 : 0);
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const letters = L.units.filter((u) => !u.space);
  const n = letters.length;
  const order = (k: number) => (L.rtl ? n - 1 - k : k);

  const pad = ringR + lw * 4;
  return (
    <>
      <Line1 L={L} p={p} />
      <svg style={{ position: "absolute", left: C.x - pad, top: C.y - pad, width: pad * 2, height: pad * 2, overflow: "visible", opacity: ringO }}>
        <ellipse
          cx={pad}
          cy={pad}
          rx={ringR}
          ry={ringR * flat}
          fill="none"
          stroke={p.ink}
          strokeWidth={lw}
          strokeDasharray={`${circ * draw} ${circ}`}
          pathLength={circ}
          transform={`rotate(180 ${pad} ${pad})`}
          style={{ filter: "drop-shadow(0 1px 4px rgba(0,0,0,0.45))" }}
        />
      </svg>
      {f < 30 ? (
        <Dot x={C.x + ringR * Math.cos(rad(headA))} y={C.y + ringR * flat * Math.sin(rad(headA))} d={L.size * 0.09} color={p.accent} opacity={ringO * ip(f, 1, 3, 0, 1)} />
      ) : null}
      {/* letters riding the ring */}
      {letters.map((u, k) => {
        const t0 = 7 + order(k) * 2;
        const ride = ip(f, t0, t0 + 8, 0, 1, OUT);
        const land = ip(f, t0 + 8, t0 + 15, 0, 1, INOUT);
        if (f < t0 || land >= 1) return null;
        const ang = -70 + 120 * ride;
        const rx = C.x + R * Math.cos(rad(ang));
        const ry = C.y + R * flat * Math.sin(rad(ang));
        const fx = L.wordLeft + u.x + u.w / 2;
        const fy = L.wordTop + L.wordH / 2;
        const x = lerp(rx, fx, land);
        const y = lerp(ry, fy, land);
        const rot = lerp(ang + 90, 0, land);
        const s = 0.55 + 0.45 * land;
        return (
          <div
            key={u.i}
            style={{
              position: "absolute",
              left: x - u.w / 2,
              top: y - L.wordH / 2,
              width: u.w,
              height: L.wordH,
              lineHeight: `${L.wordH}px`,
              textAlign: "center",
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: L.size,
              color: p.accent,
              whiteSpace: "pre",
              textShadow: SHADOW,
              transform: `rotate(${rot}deg) scale(${s})`,
              opacity: ip(f, t0, t0 + 2, 0, 1),
            }}
          >
            {u.t}
          </div>
        );
      })}
      <WordUnits
        L={L}
        p={p}
        styleOf={(u) => {
          if (u.space) return {};
          const k = letters.indexOf(u);
          const t0 = 7 + order(k) * 2;
          if (f < t0 + 15) return null;
          return {};
        }}
      />
    </>
  );
};
