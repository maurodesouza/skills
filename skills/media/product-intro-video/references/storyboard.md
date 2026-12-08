# Storyboard

## The arc

10 to 13 scenes, one narration line each. Not every product needs every scene: drop what the facts cannot back, never pad.

| # | Scene | Says | On screen |
| --- | --- | --- | --- |
| 1 | Title | "This is X. It does Y." | Logo, name, a 5-8 word promise, a tiny visual of input → output |
| 2 | The usual way | The pain without the product | The familiar mess (boilerplate, many endpoints, manual steps), marked *illustrative* when it is not real code |
| 3 | The idea | The product's core move, in one sentence | The idea as one picture: a card, an arrow, a before/after |
| 4 | Key concept | The one thing a stranger must know first (a format, a language, a protocol it builds on) | Definition + a tiny real example |
| 5 | How it works | The steps, input to output | A pipeline of 3-6 boxes, the product's part marked |
| 6 | Why this way | The README's own reasons (2-3) | Numbered cards |
| 7 | Real example | A real run, step by step | Input card → output card, copied from `demo/` |
| 8 | Differentiator | What it lets you do that the usual way does not | The capability shown, not claimed |
| 9 | Errors / safety / limits | How it fails well, what it guards | Real error output; the limit stated plainly |
| 10 | Configuration | The knobs that matter | Real option names, each with a short meaning |
| 11 | Usage | How it fits in a real project | The few lines of integration code |
| 12 | End card | Install, license, URL | Install lines per platform, 2-3 proof chips (tests, languages), the repository URL |

## Timing

* Target 90-120 s, hard cap 2:00. Kokoro speaks about 2.5 words per second: 220-280 words in total.
* One line per scene, 15-35 words. A scene shorter than 5 s cannot be read; longer than 14 s, split it.
* `pause` 0.5 s between lines (the scene change happens in it). The end card gets its line plus 2.5 s of hold: keep that line short.

## Writing for the voice

* Short sentences, spoken words. No parentheses, no lists read aloud, no URLs read letter by letter ("on GitHub" is enough).
* Write names as they are said: `JSON to PRQL`, `PRQL C` for `prqlc`, `four hundred and seven` for 407, acronyms either as words or spelled with spaces. The screen keeps the real spelling.
* The voice never contradicts the screen, and every number said is on screen.

## Honesty rules

* Every claim traces to `facts.md`. No benchmark, user count, adoption or comparison the sources do not state.
* No ranking against other tools ("better than", "kills", "replaces X"). Contrast the *usual way*, not a named competitor.
* No absolute safety words ("100% secure", "injection-proof", "bulletproof"): say what the product checks, in its own docs' words, and what it does not replace.
* Say what the product does not do when a viewer would assume it does (it does not run the query, it ships no server...).
* Illustrative visuals (the usual way) are labelled *illustrative*. Code and output presented as real are real.
* Released means published: show install lines only for packages that exist in the registry today.
