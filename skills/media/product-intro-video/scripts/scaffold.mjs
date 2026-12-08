#!/usr/bin/env node
// Creates the composition of an intro video, timed to its narration.
//
//   node scaffold.mjs <work-dir> [--music none] [--title "Acme intro"]
//
// <work-dir> must hold voice.wav and voice.json (from tts.mjs). Writes
// <work-dir>/composition/ with:
//   assets/fonts/   Inter + JetBrains Mono (SIL OFL 1.1)
//   assets/music/   the music bed (CC BY 4.0, attribution optional), unless --music none
//   assets/voice.wav
//   index.html      1920×1080, 30 fps, one <section class="clip"> per narration
//                   line, starting on that line; the palette variables to
//                   replace with the product's colors; a paused GSAP timeline
//                   with one entrance per scene for the `.a` elements.
// Refuses to overwrite an existing index.html.

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = join(dirname(fileURLToPath(import.meta.url)), '../assets');
const MUSIC = 'happy-beats-business-moves-vol-1-by-ende-dot-app.mp3';
const END_HOLD = 2.5;

const args = process.argv.slice(2);
const work = args[0] && !args[0].startsWith('--') ? resolve(args[0]) : null;
const flag = (name) => {
    const i = args.indexOf(`--${name}`);
    return i > -1 ? args[i + 1] : null;
};
if (!work) {
    console.error('usage: scaffold.mjs <work-dir> [--music none] [--title "..."]');
    process.exit(1);
}
const voicePath = join(work, 'voice.json');
if (!existsSync(voicePath) || !existsSync(join(work, 'voice.wav'))) {
    console.error(`${work} has no voice.wav + voice.json: run tts.mjs first`);
    process.exit(1);
}
const dir = join(work, 'composition');
if (existsSync(join(dir, 'index.html'))) {
    console.error(`${dir}/index.html exists: edit it, or delete it to scaffold again`);
    process.exit(1);
}

const voice = JSON.parse(readFileSync(voicePath, 'utf8'));
const withMusic = flag('music') !== 'none';
const title = flag('title') ?? 'intro';
const duration = Math.ceil(voice.duration + END_HOLD);

mkdirSync(join(dir, 'assets/fonts'), { recursive: true });
for (const f of ['inter.woff2', 'jetbrains-mono.woff2']) copyFileSync(join(ASSETS, 'fonts', f), join(dir, 'assets/fonts', f));
copyFileSync(join(work, 'voice.wav'), join(dir, 'assets/voice.wav'));
if (withMusic) {
    mkdirSync(join(dir, 'assets/music'), { recursive: true });
    copyFileSync(join(ASSETS, 'music', MUSIC), join(dir, 'assets/music', MUSIC));
}

// A scene starts halfway through the pause before its line; the first at 0,
// the last runs to the end of the video.
const r2 = (n) => Math.round(n * 100) / 100;
const lines = voice.lines;
const starts = lines.map((l, i) => (i === 0 ? 0 : r2((lines[i - 1].end + l.start) / 2)));
const scenes = lines.map((l, i) => ({
    id: l.id,
    text: l.text,
    start: starts[i],
    duration: r2((i + 1 < lines.length ? starts[i + 1] : duration) - starts[i]),
}));
const count = String(scenes.length).padStart(2, '0');

const section = (s, i) => `            <!-- ${s.start.toFixed(2)}s · "${s.text.replace(/--/g, '—')}" -->
            <section class="clip" id="s-${s.id}" data-start="${s.start}" data-duration="${s.duration}" data-track-index="1">
                <div class="slide-top"><span class="eyebrow">${s.id}</span><span class="count">${String(i + 1).padStart(2, '0')} / ${count}</span></div>
                <div class="safe"><div class="stage">
                    <h2 class="title a">TODO</h2>
                </div></div>
            </section>`;

const html = `<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=1920, height=1080" />
        <title>${title}</title>
        <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
        <style>
            @font-face { font-family: "Inter"; font-weight: 100 900; font-display: block; src: url("assets/fonts/inter.woff2") format("woff2"); }
            @font-face { font-family: "JetBrains Mono"; font-weight: 100 800; font-display: block; src: url("assets/fonts/jetbrains-mono.woff2") format("woff2"); }
            :root {
                /* Palette: replace with the product's colors (logo, site, README badges).
                   sRGB hex only: hyperframes check's contrast audit ignores oklch(). */
                --bg: #0b1220;
                --panel: #111827;
                --line: #2b3646;
                --text: #e5e7eb;
                --muted: #cbd5e1;
                --brand: #38bdf8;   /* the product's main color */
                --brand-2: #f5b83d; /* a second accent */
                --ok: #34d399;
                --bad: #fb7185;
                --font-sans: "Inter", system-ui, sans-serif;
                --font-mono: "JetBrains Mono", ui-monospace, monospace;
                --type-hero: 104px;
                --type-title: 84px;
                --type-lead: 40px;
                --type-body: 34px;
                --type-code: 30px;
                --type-label: 26px;
            }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            html, body { width: 1920px; height: 1080px; overflow: hidden; background: var(--bg); }
            #root { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: var(--font-sans);
                    color: var(--text); -webkit-font-smoothing: antialiased; }
            .clip { position: absolute; inset: 0; background: var(--bg); }
            /* Everything to read sits inside .safe. */
            .safe { position: absolute; top: 120px; bottom: 120px; left: 96px; right: 96px; }
            .stage { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 36px; }
            .slide-top { position: absolute; top: 48px; left: 96px; right: 96px; display: flex; justify-content: space-between; }
            .eyebrow, .count { font-family: var(--font-mono); font-weight: 600; font-size: var(--type-label);
                               letter-spacing: 0.08em; text-transform: uppercase; color: var(--brand-2); }
            .count { color: var(--muted); }
            .title { font-weight: 800; font-size: var(--type-title); line-height: 1.08; letter-spacing: -0.025em; }
            .title em, .lead em { font-style: normal; color: var(--brand); }
            .lead { font-weight: 500; font-size: var(--type-lead); line-height: 1.35; color: var(--muted); }
            .body { font-size: var(--type-body); line-height: 1.45; color: var(--muted); }
            /* Code is the real text, character for character: no ligatures (== stays ==). */
            code, .code, .chip, .eyebrow, .count { font-variant-ligatures: none; font-feature-settings: "liga" 0, "calt" 0; }
            .window { background: var(--panel); border: 1px solid var(--line); border-radius: 20px; overflow: hidden;
                      box-shadow: 0 30px 80px -30px rgb(0 0 0 / 0.8); }
            .window-bar { display: flex; gap: 10px; align-items: center; padding: 16px 22px; border-bottom: 1px solid var(--line);
                          font-family: var(--font-mono); font-size: 20px; color: var(--muted); }
            .window-bar b { width: 12px; height: 12px; border-radius: 50%; background: var(--line); }
            .code { font-family: var(--font-mono); font-size: var(--type-code); line-height: 1.45; padding: 28px 32px; white-space: pre; }
            .chip { font-family: var(--font-mono); font-size: var(--type-label); padding: 8px 18px; border-radius: 999px;
                    border: 1px solid var(--line); color: var(--muted); }
        </style>
    </head>
    <body>
        <div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1920" data-height="1080">
${scenes.map(section).join('\n')}
            <audio id="voice" data-start="0" data-duration="${voice.duration}" data-track-index="9" data-volume="0.8" src="assets/voice.wav"></audio>${
                withMusic
                    ? `\n            <audio id="music" data-start="0" data-duration="${duration}" data-track-index="10" data-volume="0.11" data-fade-out="1.5" src="assets/music/${MUSIC}"></audio>`
                    : ''
            }
        </div>
        <script>
            const tl = gsap.timeline({ paused: true });
            // Every tween at an absolute time. Elements with class "a" enter with their scene.
${scenes.map((s) => `            tl.from("#s-${s.id} .a", { opacity: 0, y: 30, duration: 0.5, stagger: 0.18, ease: "power2.out" }, ${r2(s.start + 0.25)});`).join('\n')}
            window.__timelines["main"] = tl;
        </script>
    </body>
</html>
`;
writeFileSync(join(dir, 'index.html'), html);
for (const s of scenes) console.log(`${s.start.toFixed(2).padStart(7)} +${s.duration.toFixed(2).padEnd(6)} ${s.id}`);
console.log(`✓ ${dir}/index.html (${duration}s, ${scenes.length} scenes${withMusic ? ', music' : ''})`);
