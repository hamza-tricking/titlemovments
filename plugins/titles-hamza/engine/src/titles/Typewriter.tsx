import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT, SHADOW, splitUnits, TitleProps, useTitleLayout } from "./shared";

// Both lines type in letter by letter with a blinking caret.
export const Typewriter: React.FC<TitleProps> = (p) => {
  const f = useCurrentFrame();
  const L = useTitleLayout(p);
  if (!L.ready) return null;
  const PER = 2; // frames per letter
  const l1 = splitUnits(p.line1);
  const w = splitUnits(p.word);
  const n1 = Math.min(l1.length, Math.max(0, Math.floor(f / PER)));
  const startWord = l1.length * PER + 5;
  const n2 = Math.min(w.length, Math.max(0, Math.floor((f - startWord) / PER) + 1));
  const typing1 = n1 < l1.length;
  const typing2 = !typing1 && n2 < w.length;
  const blink = Math.floor(f / 8) % 2 === 0;
  const caretOn1 = typing1 || (f < startWord && blink);
  const caretOn2 = !typing1 && (typing2 || blink) && f < startWord + w.length * PER + 40;

  const caret = (h: number, color: string, on: boolean) => (
    <span
      style={{
        display: "inline-block",
        width: Math.max(4, h * 0.05),
        height: h * 0.78,
        marginLeft: L.rtl ? 0 : h * 0.04,
        marginRight: L.rtl ? h * 0.04 : 0,
        background: color,
        verticalAlign: "middle",
        opacity: on ? 1 : 0,
        boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
      }}
    />
  );

  const box = (top: number, width: number, h: number): React.CSSProperties => ({
    position: "absolute",
    top,
    left: L.cx - width / 2,
    width: width + h,
    height: h,
    lineHeight: `${h}px`,
    whiteSpace: "pre",
    direction: L.rtl ? "rtl" : "ltr",
    textAlign: L.rtl ? "right" : "left",
    fontFamily: FONT,
    textShadow: SHADOW,
  });

  return (
    <>
      {p.line1 ? (
        <div style={{ ...box(L.line1Top, L.line1W, L.lineH), left: L.rtl ? L.cx - L.line1W / 2 - L.lineH : L.cx - L.line1W / 2, fontWeight: 500, fontSize: L.s1, color: p.ink }}>
          {l1.slice(0, n1).join("")}
          {caretOn1 && caret(L.s1, p.ink, true)}
        </div>
      ) : null}
      <div style={{ ...box(L.wordTop, L.wordW, L.wordH), left: L.rtl ? L.wordLeft - L.wordH : L.wordLeft, fontWeight: 800, fontSize: L.size, color: p.accent }}>
        {w.slice(0, n2).join("")}
        {!typing1 && caret(L.size, p.accent, caretOn2)}
      </div>
    </>
  );
};
