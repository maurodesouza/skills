# Storyboard

A feature-led video: the real product doing real things, one feature per scene, cut short. It stays on the README for a long time, so it never talks about versions or stability.

## The arc

8 to 11 scenes, one narration line each. Pick scenes from what *this* product does best; drop what it cannot show, never pad.

| # | Scene | Says | On screen |
| --- | --- | --- | --- |
| 1 | Hook (4-6 s) | 2-3 verbs of what it does, then the name: "Tabs you drag anywhere… This is X." | The product's most visual interaction, real footage, no title card first. Verbs pop in, the name + mark land at the end |
| 2 | Thesis | The one idea that makes it different (for headless libraries: no CSS, no markup, no text) | Proved, not claimed: the product rendered bare (unstyled page, raw output), with 2-3 lines of big type |
| 3 | Proof | What the thesis buys you | The same thing in several looks / frameworks / inputs (stills crossfading, labelled chips) |
| 4-8 | Features | One feature, one short sentence (8-16 words) | Real footage of that feature, a caption pill (eyebrow + 2-5 words with an accent), a key badge or a small code chip when it helps |
| 9 | Differentiator | What it lets you do that the usual way does not (the model API, the command bus, middleware, AI-ready commands) | Footage of it working plus a real code excerpt from the example's source, with its path |
| 10 | End card | Name + one-line promise, the frameworks | Mark, name, tagline, install lines per published package, URLs, a fan of 3 real screenshots (themes / presets) on the right |

No "usual way" scene, no "why this approach" cards, no limits scene, no configuration list, no usage walkthrough: those are docs. Say what the product does not do only when a viewer would otherwise assume it (one clause, never a scene).

Vary between products: the hook, the thesis visual and the scene order come from this product's own signature interaction. Two products' videos must not share a scene list.

## Timing

* As long as the features need, usually 45-75 s, hard cap 2:00. Never stretch to reach a length.
* Lines are short: hook 10-15 words, features 8-16 words. Kokoro speaks about 2.5 words per second.
* A scene lasts its line plus ~0.5 s of air, or its footage, whichever is longer; a feature scene is 3-7 s. The end card holds ~3 s after its line.

## Writing for the voice

* Short spoken sentences, active verbs. No parentheses, no lists, no URLs, no version numbers.
* Write names as they are said; the screen keeps the real spelling.
* The voice never contradicts the screen, and every number said is on screen.

## Honesty rules

* Every claim traces to `facts.md`. Footage is recorded from the product's real examples; code excerpts are copied from real files, with their path on the card.
* Never mention versions, release stages, "0.x", "experimental", "may change" or roadmaps.
* No benchmark, user count or ranking against other tools.
* No absolute safety words ("100% secure", "bulletproof").
* Released means published: install lines only for packages in the registry today (check with `npm view`), without the version.
