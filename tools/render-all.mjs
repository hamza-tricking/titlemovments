// Dev tool: bundle the engine once and render titles to MP4.
// node tools/render-all.mjs <outDir> [--scale 0.5] [--only id1,id2] [--props '{"word":"..."}'] [--clips dir]
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { createRequire } from "node:module";

const engine = resolve("plugins/titles-hamza/engine");
const args = process.argv.slice(2);
const outDir = resolve(args[0] ?? "out");
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : d;
};
const scale = Number(opt("scale", "1"));
const only = opt("only", "")?.split(",").filter(Boolean);
const pf = opt("propsfile", "");
const extra = pf ? JSON.parse((await import("node:fs")).readFileSync(pf, "utf8")) : JSON.parse(opt("props", "{}"));
const cm = opt("clipmap", "{}"); // id -> clip file in public/ (JSON or a .json file)
const clipMap = JSON.parse(cm.endsWith(".json") ? (await import("node:fs")).readFileSync(cm, "utf8") : cm);
mkdirSync(outDir, { recursive: true });

const req = createRequire(join(engine, "package.json"));
void req;
const serveUrl = await bundle({ entryPoint: join(engine, "src/index.ts"), publicDir: join(engine, "public") });
const ids = ["typewriter", "dot-hop", "rollout", "slingshot", "splits", "timeline-scrub", "traced-outline", "orbit-ring", "plucked-string", "sticker-stack", "one-big-slam", "tumbling-letters", "heavy-landing", "pixel-swarm", "pixel-rain", "mosaic-resolve", "led-scoreboard"];
const browserExecutable = "C:/Program Files/Google/Chrome/Application/chrome.exe";
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const inputProps = { ...extra, ...(clipMap[id] ? { clip: clipMap[id] } : {}) };
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
  const out = join(outDir, `${id}.mp4`);
  const t = Date.now();
  await renderMedia({
    serveUrl, composition, codec: "h264", outputLocation: out, inputProps, scale, crf: 18,
    browserExecutable, concurrency: 6, timeoutInMilliseconds: 120000, muted: true,
  });
  console.log(`rendered ${id} in ${((Date.now() - t) / 1000).toFixed(1)}s`);
}
