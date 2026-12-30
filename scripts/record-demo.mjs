// Usage (deps outside the repo): npm i playwright-core@1.49.1 ffmpeg-static@5.2.0 && npx playwright-core install ffmpeg
// then: npm run build && npm start, and: node scripts/record-demo.mjs http://localhost:3000/demo?scale=3 public/video
// Records /demo?scale=3 at 1080x1920 with the installed Edge, then encodes an H.264 mp4 + poster.
import { chromium } from "playwright-core";
import ffmpegPath from "ffmpeg-static";
import { execFileSync } from "node:child_process";
import { readdirSync, renameSync, mkdirSync } from "node:fs";
import path from "node:path";

const [url, outDir] = process.argv.slice(2);
const tmp = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "raw");
mkdirSync(tmp, { recursive: true });

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({
  viewport: { width: 1080, height: 1920 },
  recordVideo: { dir: tmp, size: { width: 1080, height: 1920 } },
});
// Keep recording sessions out of analytics.
await context.route("**/ingest/**", (r) => r.abort());
const t0 = Date.now();
const page = await context.newPage();
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForSelector("[data-scene=intro]");
const reelStart = await page.evaluate(() => window.__reelStart);
const startSec = (reelStart - t0) / 1000;
await page.waitForTimeout(34_000); // all scenes once (loop disabled at scale>1)
await context.close();
await browser.close();

const raw = readdirSync(tmp).filter((f) => f.endsWith(".webm")).map((f) => path.join(tmp, f)).pop();
const mp4 = path.join(outDir, "demo.mp4");
const poster = path.join(outDir, "demo-poster.jpg");
execFileSync(ffmpegPath, ["-y", "-ss", String(startSec), "-i", raw, "-t", "33.6",
  "-vf", "scale=720:1280:flags=lanczos,fps=30", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
  "-crf", "24", "-preset", "slow", "-movflags", "+faststart", "-an", mp4], { stdio: "inherit" });
execFileSync(ffmpegPath, ["-y", "-ss", "14", "-i", mp4, "-frames:v", "1", "-q:v", "4", poster], { stdio: "inherit" });
// Full-resolution master for ads (1080x1920).
execFileSync(ffmpegPath, ["-y", "-ss", String(startSec), "-i", raw, "-t", "33.6", "-vf", "fps=30",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", "-an",
  path.join(path.dirname(tmp), "levelup-demo-1080x1920.mp4")], { stdio: "inherit" });
renameSync(raw, raw + ".done");
console.log("trim start", startSec.toFixed(2), "s ->", mp4);
