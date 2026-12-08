---
name: product-intro-video
description: Make a short, feature-led narrated intro video of a product (library, app, CLI, service) for its README - real footage of the product's own examples, its core idea proved on screen, one feature per scene, how to install - with a local AI voice (Kokoro), a music bed and a HyperFrames composition, delivered as ~/organizations/videos/<product-name>-intro.mp4 (H.264, at most 10 MB) for the user to drag into GitHub. Use for "intro video", "explainer video", "README video", "presentation video of <project>", or "/product-intro-video".
---

# User Input

```text
$ARGUMENTS
```

# Flags

* A path, a repository (`owner/repo`) or a name: the product. Nothing: the repository of the current directory.
* `name=<product-name>`: the file name (default: the repository's name, kebab-case).
* `lang=<code>`: the narration's language (default: the README's language, usually English).
* Any other text: what the user wants the video to stress (a thesis, a comparison, a feature). It shapes the script but never beats the honesty rules.

# Objective

One video that a stranger landing on the README watches to *see* the product: real footage of it working, the idea that makes it different, its best features one by one, and how to install it. Usually 45-75 s; as long as the features need, never padded. It stays on the README for a long time: no versions, no release stage, no "may change". Everything on screen and in the voice is true and traceable to the product's own files.

The deliverable is **one file**: `~/organizations/videos/<product-name>-intro.mp4`. The user drags it into GitHub's editor, which uploads it and writes the `user-attachments` link into the README. So:

* **Never commit the video, a poster or a README change to the product's repository.** Never push, never open a PR. The skill ends at the file.
* The file must stay **at most 10 MB** (GitHub's limit for an attached video): `deliver.sh` enforces it.

All communication with the user is in **Brazilian Portuguese**. The video itself is in the narration's language.

# Paths

```text
SKILL=<this skill's folder>            # scripts/, assets/, references/
WORK=~/organizations/videos/.work/<product-name>/
OUT=~/organizations/videos/<product-name>-intro.mp4
```

`WORK` keeps `facts.md`, `narration.json`, `voice.wav/json`, `demo/`, `composition/`, the render, the poster and the VS Code preview. Rerunning the skill for the same product reuses it: read `facts.md` and the old `narration.json` first and change only what the user asked.

Needs `node`, `npx`, `uv`, `ffmpeg`. HyperFrames runs through `npx hyperframes@0.8.122` (override with `HYPERFRAMES_PKG`); read the installed `hyperframes` skill for the composition contract and `hyperframes-cli` when a command fails.

# 1. Read the Product

Read, without changing anything: README, docs folder, spec, CHANGELOG, manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`...), examples, tests and fixtures, the license, the published registries (npm, PyPI, crates.io...) and the GitHub repository's About.

Write `WORK/facts.md`: every fact the video may use, each with its source (file and line, or URL). Include: one-line definition, the problem it solves, the core idea, how it works (steps), why this approach (the README's own reasons), the install lines per language/platform, the license, the URL, the live examples (URLs, ids, what each shows) and **what the product does not do** (limits, non-goals). Versions are not video facts.

Only public material: skip files the repository ignores, private notes, planning files, other repositories and anything not shipped. When the README and the code disagree, the code wins and the README line is reported to the user as stale.

# 2. Script

Follow `references/storyboard.md`: the feature-led arc, the timing (usually 45-75 s, hard cap 2:00, never padded), how to write for the voice and the honesty rules. Write `WORK/narration.json` (one line per scene) and `WORK/script.md` (per scene: the line, what is on screen, its sources in `facts.md`).

# 3. Footage

Every feature scene shows the real product. Record its live examples (docs-site embeds, the examples app, a local dev server) with `scripts/record.mjs`, following `references/look.md` > Footage: one script per scene under `WORK/footage-src/`, writing `WORK/footage/<scene>.mp4` and stills. Open a contact sheet of each clip before using it.

A product with no UI: run it for real (CLI commands, a Node script on the published package) and save input and output under `WORK/demo/`; on screen they are typed out **character for character**, only whitespace may be rewrapped. Never invent output.

# 4. Voice

```bash
node $SKILL/scripts/tts.mjs --script $WORK/narration.json --out $WORK/voice.wav [--voice af_heart] [--lang en-us]
```

Kokoro, local, no key (first run installs it with `uv` in `~/.cache/product-intro-video/venv`). Other languages: `--lang pt-br --voice pf_dora`, `--lang es --voice ef_dora` (see `npx hyperframes tts --list`). Writes `voice.json` with each line's start and end. Listen for mispronounced names: respell them in `narration.json` the way they are said (only the voice changes, the screen keeps the real spelling) and run again.

# 5. Composition

```bash
node $SKILL/scripts/scaffold.mjs $WORK --title "<product> intro" [--music none]
```

Creates `WORK/composition/index.html`: 1920×1080, the fonts, the voice, the music bed, one `<section class="clip">` per narration line already timed to it, palette variables and a GSAP timeline with one entrance per scene. Fill each scene following `references/look.md`: the product's colors and logo, one idea per scene, real code cards, every word that matters on screen.

Approved reference: `~/organizations/videos/.work/dockable/v2/` (`build.py` generates the composition from `voice.json` and the footage lengths, `style.css`, `scenes.mjs`). Copy its structure and helpers, never its content.

Keep the scaffold's timing: a scene starts on its line. Extra motion inside a scene is timed to a fraction of its line (`start + (end - start) * f`), as absolute times in the one timeline.

# 6. Check and Look

```bash
npx --yes hyperframes@0.8.122 check $WORK/composition
npx --yes hyperframes@0.8.122 snapshot $WORK/composition --at <one time per scene, late in its line> -o $WORK/snaps
```

`check` must pass (0 errors, contrast audit with N > 0 texts). Then **open every snapshot** and read it as a stranger with the sound off: is each scene readable, nothing cut or overlapping, nothing outside the safe area, code exact, no ligatures, the right scene on the right line? Fix and repeat until it is clean.

# 7. Deliver

```bash
bash $SKILL/scripts/deliver.sh $WORK/composition <product-name>
```

Checks, renders at 30 fps, encodes H.264 + AAC with faststart (CRF 20, or a two-pass fit when over 9.5 MB), writes `OUT`, `WORK/poster.jpg` and `WORK/preview-in-vscode.mp4` (MP3 audio: VS Code plays neither AAC nor FLAC nor Opus), and measures loudness. Exit 2 means the loudness is outside −17 to −14 LUFS or the true peak is above −1 dBTP: change the `data-volume` of the voice (default 0.8) or music (0.11) and run again.

Then look at the render itself, not the composition:

```bash
ffmpeg -v error -y -i $OUT -vf "select='not(mod(n\,300))',scale=480:-1,tile=4x3" -frames:v 1 $WORK/sheet.png
```

Open the sheet. If something is wrong, go back to step 5.

# 8. Report

Short, in Portuguese:

* The file: `~/organizations/videos/<product-name>-intro.mp4`, its duration, size and loudness, and the preview to watch in VS Code (`WORK/preview-in-vscode.mp4`).
* The scenes, one line each, with their times.
* What to look at: anything simplified or illustrative, pronunciations, stale README lines found in step 1.
* How to publish: open the README in GitHub's editor, drag the file in where the video goes, commit. Offer to pull the repository afterwards.

Do not touch the product's repository.
