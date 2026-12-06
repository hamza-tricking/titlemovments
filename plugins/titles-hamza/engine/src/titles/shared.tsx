import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadFigtree } from "@remotion/google-fonts/Figtree";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";

// ---------------------------------------------------------------------------
// Fonts: Figtree for Latin, Cairo for Arabic (the browser falls back per glyph).
// Both are loaded from Google Fonts at render time, so the result is the same
// on every computer.
// ---------------------------------------------------------------------------
const fig = loadFigtree("normal", { weights: ["500", "800"], subsets: ["latin", "latin-ext"] });
const cairo = loadCairo("normal", { weights: ["500", "800"], subsets: ["latin", "arabic"] });
export const FONT = `${fig.fontFamily}, ${cairo.fontFamily}, sans-serif`;

// ---------------------------------------------------------------------------
// Props every title takes. Change them with --props or in your own <Sequence>.
// ---------------------------------------------------------------------------
export type TitleProps = {
  line1: string; // small white line on top ("" = none)
  word: string; // the big accent word(s)
  accent: string; // colour of the big word
  ink: string; // colour of line1 and helper lines
  dark: string; // text colour on accent pills and stickers
  position: "top" | "center" | "bottom";
  x: number | null; // centre x in px (null = middle)
  y: number | null; // centre y in px (null = from position)
  size: number; // font size of the big word in px (auto-shrinks to fit)
  // Only used by the Stage wrapper in Root.tsx:
  start: number; // frame where the title starts
  duration: number; // composition length in frames
  exit: boolean; // fade out over the last 8 frames
  background: "clip" | "none"; // "none" = transparent overlay render
  clip: string; // file in public/ used as background
};

export const DEFAULTS: TitleProps = {
  line1: "try this",
  word: "title",
  accent: "#FFD84D",
  ink: "#FFFFFF",
  dark: "#16181D",
  position: "bottom",
  x: null,
  y: null,
  size: 150,
  start: 4,
  duration: 90,
  exit: true,
  background: "clip",
  clip: "clip.mp4",
};

export const SHADOW = "0 6px 28px rgba(0,0,0,0.42), 0 2px 6px rgba(0,0,0,0.35)";
export const DROP = "drop-shadow(0 6px 18px rgba(0,0,0,0.38)) drop-shadow(0 2px 4px rgba(0,0,0,0.3))";

// ---------------------------------------------------------------------------
// Small animation helpers
// ---------------------------------------------------------------------------
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const OUT = Easing.bezier(0.22, 1, 0.36, 1);
export const IN = Easing.bezier(0.55, 0, 1, 0.45);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const ip = (f: number, a: number, b: number, from: number, to: number, easing?: (t: number) => number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
// Damped spring 0 -> 1 with overshoot, frame-driven (no state).
export const springy = (t: number, dur = 12, bounce = 0.45) => {
  if (t <= 0) return 0;
  if (t >= dur * 2) return 1;
  const x = t / dur;
  return 1 - Math.exp(-5 * x) * Math.cos(x * Math.PI * (1 + bounce * 2.2));
};
// Damped oscillation that starts at 1 and dies out (for shakes and wobbles).
export const wobble = (t: number, freq = 0.9, decay = 0.18) => (t < 0 ? 0 : Math.exp(-decay * t) * Math.cos(t * freq));

// ---------------------------------------------------------------------------
// Text units. Latin text animates letter by letter. Arabic (and other RTL
// scripts) animates word by word, so letters always stay joined.
// ---------------------------------------------------------------------------
export const isRTL = (s: string) => /[֐-ࣿיִ-ﻼ]/.test(s);
export const splitUnits = (s: string): string[] => (isRTL(s) ? s.split(/(\s+)/).filter(Boolean) : Array.from(s));

let mctx: CanvasRenderingContext2D | null = null;
const ctx2d = () => {
  if (!mctx) mctx = document.createElement("canvas").getContext("2d");
  return mctx!;
};
export const measure = (text: string, font: string) => {
  const g = ctx2d();
  g.font = font;
  return g.measureText(text).width;
};
const metrics = (font: string) => {
  const g = ctx2d();
  g.font = font;
  const m = g.measureText("Hxgأ");
  return { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent };
};

// Wait for the fonts before measuring or drawing anything.
export const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("titles-hamza fonts"));
  useEffect(() => {
    Promise.all([fig.waitUntilDone(), cairo.waitUntilDone()])
      .then(() => document.fonts.ready)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};

export type Unit = { t: string; x: number; w: number; i: number; space: boolean };

export type Layout = ReturnType<typeof useTitleLayout>;

// Where everything goes: line1 on top, the big word under it, centred on (cx, cy).
export const useTitleLayout = (p: TitleProps) => {
  const { width, height } = useVideoConfig();
  const ready = useFontsReady();
  return useMemo(() => {
    const rtl = isRTL(p.word) || isRTL(p.line1);
    let size = p.size;
    const wf = (s: number) => `800 ${s}px ${FONT}`;
    if (ready) {
      const w = measure(p.word, wf(size));
      const w1 = measure(p.line1, `500 ${size * 0.56}px ${FONT}`);
      const fit = Math.min(1, (width * 0.86) / Math.max(w, w1, 1));
      size = Math.floor(size * fit);
    }
    const s1 = Math.round(size * 0.56);
    const wordFont = wf(size);
    const lineFont = `500 ${s1}px ${FONT}`;
    const lineH = p.line1 ? s1 * 1.2 : 0;
    const wordH = size * 1.2;
    const totalH = lineH + wordH;
    const cx = p.x ?? width / 2;
    const cy = p.y ?? (p.position === "top" ? height * 0.2 : p.position === "center" ? height * 0.5 : height * 0.79);
    const line1Top = cy - totalH / 2;
    const wordTop = line1Top + lineH - size * 0.06;

    let units: Unit[] = [];
    let wordW = 0;
    let line1W = 0;
    let baseline = wordH * 0.8;
    if (ready) {
      const parts = splitUnits(p.word);
      wordW = measure(p.word, wordFont);
      line1W = measure(p.line1, lineFont);
      const m = metrics(wordFont);
      baseline = (wordH - (m.asc + m.desc)) / 2 + m.asc;
      if (rtl) {
        let right = wordW;
        units = parts.map((t, i) => {
          const w = measure(t, wordFont);
          right -= w;
          return { t, x: right, w, i, space: /^\s+$/.test(t) };
        });
      } else {
        let acc = "";
        units = parts.map((t, i) => {
          const x = measure(acc, wordFont);
          acc += t;
          const w = measure(acc, wordFont) - x;
          return { t, x, w, i, space: /^\s+$/.test(t) };
        });
      }
    }
    return {
      ready, rtl, width, height, size, s1, wordFont, lineFont, lineH, wordH,
      cx, cy, line1Top, wordTop, wordW, line1W, wordLeft: cx - wordW / 2, baseline, units,
      // handy points
      wordCy: wordTop + wordH * 0.54,
      xHeightTop: wordTop + baseline - size * 0.52,
      blockTop: line1Top,
      blockBottom: wordTop + wordH,
    };
  }, [ready, p.word, p.line1, p.size, p.x, p.y, p.position, width, height]);
};

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------
export const Line1: React.FC<{ L: Layout; p: TitleProps; style?: React.CSSProperties; text?: string; plain?: boolean; appear?: number }> = ({
  L, p, style, text, plain, appear = 0,
}) => {
  const f = useCurrentFrame();
  if (!p.line1) return null;
  const o = plain ? 1 : ip(f, appear, appear + 6, 0, 1);
  const blur = plain ? 0 : ip(f, appear, appear + 6, 8, 0);
  const dy = plain ? 0 : ip(f, appear, appear + 8, L.s1 * 0.25, 0, OUT);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: L.width,
        top: L.line1Top,
        height: L.lineH,
        lineHeight: `${L.lineH}px`,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 500,
        fontSize: L.s1,
        color: p.ink,
        whiteSpace: "pre",
        textShadow: SHADOW,
        direction: L.rtl ? "rtl" : "ltr",
        opacity: o,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        transform: `translateY(${dy}px)`,
        ...style,
      }}
    >
      {text ?? p.line1}
    </div>
  );
};

// The big word as absolutely placed units. styleOf returns extra style per unit.
export const WordUnits: React.FC<{
  L: Layout;
  p: TitleProps;
  styleOf?: (u: Unit) => React.CSSProperties | null;
  color?: string;
  box?: React.CSSProperties;
  shadow?: boolean;
}> = ({ L, p, styleOf, color, box, shadow = true }) => (
  <div style={{ position: "absolute", left: L.wordLeft, top: L.wordTop, width: L.wordW, height: L.wordH, ...box }}>
    {L.units.map((u) => {
      const s = styleOf ? styleOf(u) : {};
      if (s === null) return null;
      return (
        <span
          key={u.i}
          style={{
            position: "absolute",
            left: u.x,
            top: 0,
            width: u.w,
            height: L.wordH,
            lineHeight: `${L.wordH}px`,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: L.size,
            color: color ?? p.accent,
            whiteSpace: "pre",
            direction: L.rtl ? "rtl" : "ltr",
            textShadow: shadow ? SHADOW : undefined,
            transformOrigin: "50% 70%",
            ...s,
          }}
        >
          {u.t}
        </span>
      );
    })}
  </div>
);

// The whole word as one text run (for sweeps, masks and slams).
export const WordRun: React.FC<{ L: Layout; p: TitleProps; style?: React.CSSProperties; text?: string }> = ({ L, p, style, text }) => (
  <div
    style={{
      position: "absolute",
      left: L.wordLeft,
      top: L.wordTop,
      width: L.wordW,
      height: L.wordH,
      lineHeight: `${L.wordH}px`,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: L.size,
      color: p.accent,
      whiteSpace: "pre",
      direction: L.rtl ? "rtl" : "ltr",
      textAlign: L.rtl ? "right" : "left",
      textShadow: SHADOW,
      ...style,
    }}
  >
    {text ?? p.word}
  </div>
);

export const Dot: React.FC<{ x: number; y: number; d: number; color: string; sx?: number; sy?: number; rot?: number; opacity?: number }> = ({
  x, y, d, color, sx = 1, sy = 1, rot = 0, opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - d / 2,
      top: y - d / 2,
      width: d,
      height: d,
      borderRadius: "50%",
      background: color,
      opacity,
      transform: `rotate(${rot}deg) scale(${sx}, ${sy})`,
      boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
    }}
  />
);

// ---------------------------------------------------------------------------
// Pixel grid of the word: which cells of a grid are inside the letters.
// Coordinates are relative to the word box (same box WordUnits uses).
// ---------------------------------------------------------------------------
export type Cell = { x: number; y: number; col: number; row: number };
export const sampleCells = (L: Layout, text: string, cell: number, threshold = 0.4): { cells: Cell[]; cols: number; rows: number } => {
  const w = Math.ceil(L.wordW + cell * 2);
  const h = Math.ceil(L.wordH);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.font = L.wordFont;
  g.fillStyle = "#fff";
  g.textBaseline = "alphabetic";
  if (L.rtl) {
    g.direction = "rtl";
    g.textAlign = "right";
    g.fillText(text, cell + L.wordW, L.baseline);
  } else {
    g.textAlign = "left";
    g.fillText(text, cell, L.baseline);
  }
  const data = g.getImageData(0, 0, w, h).data;
  const cols = Math.ceil(w / cell);
  const rows = Math.ceil(h / cell);
  const cells: Cell[] = [];
  const S = 4;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let hit = 0;
      for (let a = 0; a < S; a++) {
        for (let b = 0; b < S; b++) {
          const px = Math.floor(col * cell + ((a + 0.5) / S) * cell);
          const py = Math.floor(row * cell + ((b + 0.5) / S) * cell);
          if (px < w && py < h && data[(py * w + px) * 4 + 3] > 120) hit++;
        }
      }
      if (hit / (S * S) >= threshold) cells.push({ x: col * cell + cell / 2 - cell, y: row * cell + cell / 2, col, row });
    }
  }
  return { cells, cols, rows };
};
