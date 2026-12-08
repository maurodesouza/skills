// Frame-by-frame recorder of a product's live examples, with a drawn cursor and drag ghost.
// Usage: import { open } from "$SKILL/scripts/record.mjs"; const r = await open("name"); await r.go(url, readySelector); ...; await r.done();
// Playwright is imported from $PLAYWRIGHT_MODULE (a path to playwright's index.mjs) or the "playwright" package.
// Writes frames/<name>/%05d.jpg and footage/<name>.mp4 under the current directory.
// Every frame is a screenshot taken after a scripted step, so motion is deterministic.
import { copyFileSync, mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");

export const VW = 1600, VH = 900, DSF = 1.2; // → 1920x1080 frames

const CURSOR = `
(() => {
  const install = () => {
    if (document.getElementById("__cur")) return;
    const c = document.createElement("div");
    c.id = "__cur";
    c.style.cssText = "position:fixed;left:-100px;top:-100px;z-index:2147483647;pointer-events:none;transition:none;";
    c.innerHTML = '<svg width="26" height="32" viewBox="0 0 26 32"><path d="M2 2 L2 26 L8.5 20 L13 30 L17 28 L12.5 18.5 L21 18.5 Z" fill="#fff" stroke="#111" stroke-width="2" stroke-linejoin="round"/></svg>';
    const g = document.createElement("div");
    g.id = "__ghost";
    g.style.cssText = "position:fixed;z-index:2147483646;pointer-events:none;display:none;padding:6px 14px;border-radius:6px;font:600 14px Inter,system-ui,sans-serif;background:rgba(134,74,210,.92);color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);";
    document.documentElement.append(c, g);
    const at = (x, y) => { c.style.left = x - 2 + "px"; c.style.top = y - 2 + "px"; g.style.left = x + 16 + "px"; g.style.top = y + 18 + "px"; };
    for (const t of ["mousemove", "pointermove", "dragover", "drag"]) addEventListener(t, (e) => { if (e.clientX || e.clientY) at(e.clientX, e.clientY); }, true);
    addEventListener("dragstart", (e) => { const t = e.target.closest?.('[role="tab"]'); g.textContent = (t?.textContent || "").trim(); g.style.display = g.textContent ? "block" : "none"; }, true);
    for (const t of ["dragend", "drop"]) addEventListener(t, () => { g.style.display = "none"; }, true);
    addEventListener("mousedown", () => { c.style.transform = "scale(.85)"; }, true);
    addEventListener("mouseup", () => { c.style.transform = ""; }, true);
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", install); else install();
})();`;

export async function open(name) {
  const dir = `frames/${name}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  mkdirSync("footage", { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DSF });
  await context.addInitScript(CURSOR);
  const page = await context.newPage();
  let n = 0;
  let mx = VW / 2, my = VH / 2;
  const file = (i) => `${dir}/${String(i).padStart(5, "0")}.jpg`;
  const r = {
    page, context, browser,
    /** Opens a URL and waits for the selector that means the example is ready. */
    async go(url, ready = "body") {
      await page.goto(url, { waitUntil: "networkidle" });
      await page.locator(ready).first().waitFor();
      await page.waitForTimeout(500);
      await page.mouse.move(mx, my);
    },
    async snap(p = page) {
      n += 1;
      await p.screenshot({ path: file(n), type: "jpeg", quality: 92 });
    },
    async hold(frames) {
      for (let i = 0; i < frames; i++) { n += 1; copyFileSync(file(n - 1), file(n)); }
    },
    /** Moves the mouse along an eased path, one frame per step. */
    async glide(x, y, frames = 18) {
      const sx = mx, sy = my;
      for (let i = 1; i <= frames; i++) {
        const t = i / frames, e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        await page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e);
        await r.snap();
      }
      // a 1px nudge so a native drag reports the final point
      await page.mouse.move(x + 1, y); await page.mouse.move(x, y);
      mx = x; my = y;
    },
    async down() { await page.mouse.down(); await page.waitForTimeout(60); await r.snap(); },
    async up() { await page.mouse.up(); await page.waitForTimeout(120); await r.snap(); },
    /** Starts a native HTML5 drag at the current point (the 10px nudge fires dragstart). */
    async dragStart() {
      await page.mouse.down(); await page.waitForTimeout(60);
      await page.mouse.move(mx + 6, my + 6); await page.mouse.move(mx + 10, my + 10);
      mx += 10; my += 10;
      await page.waitForTimeout(60);
      await r.snap();
    },
    async center(locator) {
      const b = await locator.boundingBox();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2, b };
    },
    async done(fps = 30) {
      await browser.close();
      execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(fps), "-i", `${dir}/%05d.jpg`,
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", `footage/${name}.mp4`]);
      console.log(`footage/${name}.mp4: ${n} frames, ${(n / fps).toFixed(2)} s`);
    },
  };
  return r;
}
