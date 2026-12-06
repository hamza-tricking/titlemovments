// Cut a window of your video into public/clip.mp4 (vertical 1080x1920, 30 fps) for the title to sit on.
// Usage: node scripts/prepare.mjs "<video>" [--start 0] [--duration 3] [--out public/clip.mp4] [--mute]
import { spawnSync } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);
const video = args.find((a) => !a.startsWith("--") && !/^[\d.]+$/.test(a));
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
if (!video || !existsSync(video)) {
  console.error(`Video not found: ${video ?? "(none)"}`);
  process.exit(1);
}
const start = Number(opt("start", "0"));
const duration = Number(opt("duration", "3"));
const out = resolve(opt("out", "public/clip.mp4"));
const mute = args.includes("--mute");
mkdirSync(dirname(out), { recursive: true });

const vf = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,format=yuv420p";
const ff = [
  "-y", "-v", "error",
  "-ss", String(start), "-i", video, "-t", String(duration),
  "-vf", vf,
  "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-g", "15",
  ...(mute ? ["-an"] : ["-c:a", "aac", "-b:a", "192k", "-ar", "48000"]),
  "-movflags", "+faststart",
  out,
];
const r = spawnSync("ffmpeg", ff, { stdio: "inherit" });
if (r.status !== 0) {
  console.error("ffmpeg failed");
  process.exit(r.status ?? 1);
}
console.log(`PREPARED ${out} (${duration}s from ${start}s)`);
