#!/usr/bin/env node
// Speaks a narration script locally with Kokoro-82M through `hyperframes tts`.
// No account, no key: the Python side is a uv project (scripts/python) whose
// environment lives in ~/.cache/product-intro-video/venv.
//
//   node tts.mjs --script narration.json --out voice.wav [--voice af_heart] [--lang en-us] [--speed 1]
//
// narration.json is an array of lines, spoken in order:
//   [{ "id": "title", "text": "This is Acme.", "pause": 0.5 }, ...]
// `pause` is the silence before the line (default 0.5 s). Each line is spoken
// alone, the lines joined, the whole levelled once (−16 LUFS, −1.5 dBTP).
// voice.json, next to voice.wav, holds every line's start and end in seconds:
// the composition times each scene to the line that says it.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PROJECT = join(HERE, 'python');
const VENV = join(homedir(), '.cache/product-intro-video/venv');
const PYTHON = join(VENV, 'bin/python');
const HYPERFRAMES = process.env.HYPERFRAMES_PKG ?? 'hyperframes@0.8.122';
const RATE = 24000;

function ensurePython() {
    if (!existsSync(PYTHON)) {
        mkdirSync(dirname(VENV), { recursive: true });
        execFileSync('uv', ['sync', '--project', PROJECT], {
            stdio: 'inherit',
            env: { ...process.env, UV_PROJECT_ENVIRONMENT: VENV },
        });
    }
    return PYTHON;
}

const ffmpeg = (args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const duration = (file) =>
    Number(
        execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
            encoding: 'utf8',
        }).trim(),
    );
const round = (s) => Math.round(s * 1000) / 1000;

function speak(text, out, voice) {
    const run = spawnSync(
        'npx',
        ['--yes', HYPERFRAMES, 'tts', text, '--voice', voice.voice, '--lang', voice.lang,
            '--speed', String(voice.speed), '--output', out, '--json'],
        { encoding: 'utf8', env: { ...process.env, HYPERFRAMES_PYTHON: ensurePython() } },
    );
    let report = null;
    try {
        report = JSON.parse(run.stdout.trim().split('\n').at(-1) ?? '');
    } catch {}
    if (run.status !== 0 || !report?.ok) {
        throw new Error(`tts failed for "${text}": ${report?.error ?? run.stderr}`);
    }
}

function narrate(lines, out, voice) {
    const dir = mkdtempSync(join(tmpdir(), 'intro-tts-'));
    try {
        const parts = [];
        const timings = [];
        let at = 0;
        for (const [n, line] of lines.entries()) {
            if (line.pause > 0) {
                const gap = join(dir, `gap-${n}.wav`);
                ffmpeg(['-f', 'lavfi', '-i', `anullsrc=r=${RATE}:cl=mono`, '-t', String(line.pause), gap]);
                parts.push(gap);
                at += line.pause;
            }
            const raw = join(dir, `raw-${n}.wav`);
            speak(line.text, raw, voice);
            const part = join(dir, `line-${n}.wav`);
            ffmpeg(['-i', raw, '-ar', String(RATE), '-ac', '1', part]);
            const length = duration(part);
            parts.push(part);
            timings.push({ id: line.id, text: line.text, start: round(at), end: round(at + length) });
            at += length;
        }
        const list = join(dir, 'parts.txt');
        writeFileSync(list, parts.map((p) => `file '${p}'`).join('\n'));
        const joined = join(dir, 'joined.wav');
        ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', joined]);
        // One single-pass level over the whole narration, so the timings stay.
        ffmpeg(['-i', joined, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000', '-ar', '48000', '-ac', '1', out]);
        const report = { voice: voice.voice, duration: round(duration(out)), lines: timings };
        writeFileSync(out.replace(/\.wav$/, '.json'), `${JSON.stringify(report, null, 4)}\n`);
        return report;
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

function parse(argv) {
    const o = { script: null, out: null, voice: 'af_heart', lang: 'en-us', speed: 1 };
    for (let i = 0; i < argv.length; i++) {
        const key = argv[i].replace(/^--/, '');
        if (!(key in o)) throw new Error(`unknown option ${argv[i]}`);
        o[key] = argv[++i];
    }
    if (!o.script || !o.out?.endsWith('.wav')) {
        throw new Error('usage: tts.mjs --script narration.json --out voice.wav [--voice v] [--lang l] [--speed s]');
    }
    return o;
}

try {
    const o = parse(process.argv.slice(2));
    const script = JSON.parse(readFileSync(o.script, 'utf8'));
    if (!Array.isArray(script) || !script.length) throw new Error(`${o.script}: not a non-empty array`);
    const lines = script.map((l, n) => {
        if (typeof l.text !== 'string' || !l.text.trim()) throw new Error(`line ${n + 1} has no text`);
        return { id: l.id ?? `line-${n + 1}`, text: l.text.trim(), pause: l.pause ?? 0.5 };
    });
    const out = resolve(o.out);
    const report = narrate(lines, out, { voice: o.voice, lang: o.lang, speed: Number(o.speed) });
    for (const l of report.lines) console.log(`${l.start.toFixed(2).padStart(7)}–${l.end.toFixed(2).padEnd(7)} ${l.id}: ${l.text}`);
    console.log(`✓ ${out} (${report.duration}s, ${report.voice})`);
} catch (error) {
    console.error(error.message);
    process.exit(1);
}
