# Look

## Frame

* 1920×1080, 30 fps, dark background unless the brand is light.
* Readable content inside `.safe` (96 px left/right, 120 px top/bottom). `.slide-top` holds the eyebrow (scene name) and the counter `03 / 12`.
* A footer is optional: logo + name at the bottom left, the repository URL at the bottom right, small and muted.

## Brand

* Colors from the product: the logo SVG, the site's CSS, the README badges. Fill the scaffold's variables (`--brand`, `--brand-2`, `--ok`, `--bad`...) as sRGB hex: the contrast audit ignores `oklch()`.
* The logo is copied inline as SVG (`role="img"` + `aria-label`, or `aria-hidden="true"` next to the name). No logo: the name in the mono font is the mark.
* Give each concept one color and keep it: input one color, output another, errors `--bad`. Use the same color in the voice's scene and on the card.

## Type

* Inter for text, JetBrains Mono for code, chips, labels (both shipped in `assets/fonts`).
* Sizes: hero 104 px, title 84 px, lead 40 px, body 34 px, code 26-30 px, label 26 px. Nothing under 22 px.
* At most ~25 words of prose per scene besides code. Titles: 2-6 words, one `<em>` accent.

## Code cards

* `.window` with a `.window-bar` (three dots, file or role name, a language tag) and a `.code` block (`white-space: pre`).
* Text copied from `demo/` character for character; rewrap only whitespace. Highlight with spans around tokens; never add or drop characters.
* No ligatures (`font-variant-ligatures: none`, already in the scaffold): `==`, `=>`, `->` must look as typed.
* Inside `white-space: pre`, put line spans with no newline between them, or each line is drawn twice.
* At most ~14 lines per card at 28 px. A longer example becomes two cards in sequence (input, then output).

## Motion

* Each scene: its `.a` elements enter in order (the scaffold's stagger). Then at most one or two moves timed to the words that name them: a line highlighting, a card sliding to make room, an error turning red.
* No idle loops, no `repeat: -1`, no random. Scene changes are cuts in the pause between lines.
* Before hand-building a named effect (a chart, a transition, kinetic type) search `/hyperframes-registry`.

## Sound

* Voice at `data-volume` 0.8, music at 0.11 with a 1.5 s fade-out. Target −17 to −14 LUFS integrated, true peak ≤ −1 dBTP (`deliver.sh` measures).
* `--music none` when the user asks for silence or the product's tone calls for it.
* The bundled track is CC BY 4.0 with attribution optional (`assets/music/LICENSE.md`). Another track: only with a license that allows it, and never registered with Content ID.
