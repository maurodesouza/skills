# Look

## Frame

* 1920×1080, 30 fps, dark background (`#0d1016` plus a soft radial glow of the brand color) unless the brand is light.
* Footage sits in a window: 1760×990 at (80, 45), radius 22, a 1 px light border and a deep shadow. Full-bleed only for the thesis moment.
* Readable overlays inside 96 px left/right, 60 px top/bottom.

## Footage

* Record the product's live examples (docs site embeds, the examples app, a local dev server) with `scripts/record.mjs`: frame-by-frame screenshots of a scripted browser, a drawn cursor and drag ghost, 1600×900 at device scale 1.2 (→ 1920×1080), encoded to `footage/<name>.mp4`. Deterministic: every frame is one step.
* Script the real interaction (drag, resize, keyboard, click buttons, type). Pause live tickers before recording. Hold 6-10 frames before an action and 10-24 after its result, so the eye catches it.
* Stills (themes, presets, frameworks) are single frames with the cursor removed (`document.getElementById("__cur")?.remove()`).
* A product with no UI (CLI, core library): footage is a real terminal or a real run, typed out line by line from the saved output; or the product working inside a real consumer's example, said as such.
* In the composition, footage is a root-level `<video muted playsinline>` clip padded to the scene length (`ffmpeg tpad=stop_mode=clone`).

## Overlays

* Caption pill, bottom-left over the footage: dark glass (rgba(13,16,22,.88), blur, radius 16), a mono eyebrow in the brand color (`DRAG AND DROP`) and a 44-52 px line of 2-5 words with one `<em>` accent.
* Live chip, top-right: `● live example · <example name>` in mono 22 px, green dot.
* Key badges for keyboard features (`Esc`, `←`), code chips (`model.run("tab.move", …)`) in teal mono for API calls, a code card with the file path for real excerpts.
* Thesis: big type 104-150 px, weight 800, tight tracking, on the bare page itself, where the page is empty.

## Brand

* Fragiola: purple `#864ad2` (mark) / `#b48cf0` (accent text), teal `#5fd4c4` for API names and commands, `#f2c879` for strings. The mark is inline SVG, on the hook and the end card only.
* Inter for text, JetBrains Mono for code, chips, eyebrows (in `assets/fonts`). Nothing under 22 px. No ligatures in code.

## Motion

* Scene changes are cuts or 0.3 s fades in the air between lines. Overlays pop in (0.35-0.5 s, `power3.out`) a beat after the scene starts and are timed to the words that name them.
* Slow push on stills (scale 1.0 → 1.03 over the scene). No idle loops, no random.
* Repeated `fromTo` on the same target need `immediateRender: false` after the first.

## Sound

* Voice at `data-volume` 0.8, music at 0.14 with a 2 s fade-out. Target −17 to −14 LUFS, true peak ≤ −1 dBTP (`deliver.sh` measures).
