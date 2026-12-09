---
name: pretty-readme
description: Write or standardize beautiful, functional READMEs for one project or every project of an organization, in the style of the Profile Readme Generator README - cover image, centered title and tagline, badges, anchor navigation, about, demo, license and back to top, with sections chosen by the project's kind (main technologies and how to run for study projects and apps, packages, installation and usage for libraries) - built only from the project's real files and keeping its existing content. Use for "pretty readme", "/pretty-readme", or to create, beautify or standardize READMEs.
---

# User Input

```text
$ARGUMENTS
```

# Flags

* A path: that project, or that organization folder. Nothing: the current directory.
* `dry-run`: write nothing; show each README that would be written.
* `no-commit`: write the files, do not commit.
* `push`: also push the commit to the current branch's remote.
* `lang=<code>`: the README's language (default: the language of the current README; English when there is none).

# Objective

Every README looks like the reference ([`references/reference-readme.md`](references/reference-readme.md), the README of `maurodesouza/profile-readme-generator`): a stranger sees at a glance what the project is, sees it working, and knows how to run it. The skeleton is in [`references/template.md`](references/template.md); this file says how to fill it.

Two rules beat looking good:

* **Everything is true.** Each technology, command, script, link, requirement and license comes from the project's files. Never invent a feature, a demo URL, a badge for something that does not exist, or a section with nothing to say.
* **Nothing is lost.** Useful content of the current README (usage, API, configuration, examples, architecture, notes, credits) is kept and moved into the new structure, rewritten only for form. Only boilerplate (framework default text, empty headings, broken badges) is dropped.

**Autonomous:** never ask the user to choose or confirm. Decide by the rules below, write, verify, commit and report.

All communication with the user is in **Brazilian Portuguese**. The README is in its own language (`lang`).

# 1. Targets

Resolve the input path (default: current directory):

* **It is a project** (has `.git`): that project.
* **It is an organization folder** (no `.git`, with project folders inside): every direct subfolder that has a `.git` directory. Skip `.worktrees`, `roadmap`, hidden folders, folders without a `.git`, and git worktrees (`.git` is a file).

Skip, and list in the report:

* Profile repositories (the repository name equals its owner's login: `<user>/<user>`): their README is the profile, not a project.
* Forks (`gh repo view --json isFork`): their README belongs upstream.
* Projects whose purpose cannot be understood (empty, no README and nothing meaningful to read): never guess.

Process each target with sections 2 to 8. A failure in one project is reported and does not stop the others. With more than 3 targets, you may hand each project to a subagent with this skill's path and the flags; each one returns its section 9 block.

# 2. Read the Project

Collect, without changing anything:

* The current `README.md` (and `readme.md`, `README.*`), `CONTRIBUTING.md` (root or `.github/`), `LICENSE*`, `CHANGELOG.md`, `docs/`.
* Manifests: `package.json`, lockfiles (`pnpm-lock.yaml`, `yarn.lock`, `bun.lock*`, `package-lock.json`), `.nvmrc`, `.node-version`, `Cargo.toml`, `pyproject.toml`, `go.mod`, `composer.json`, `Gemfile`, `Makefile`, `justfile`, `Dockerfile`, `docker-compose*.yml`, `.env.example`.
* `.github/workflows/` (deploys, publishes), framework config files, `src/` layout: enough to know what the project is and how it runs.
* Images already in the repository (`public/`, `assets/`, `docs/`, `.github/assets/`): screenshots, logos, Open Graph images.
* GitHub, when there is a remote: `gh repo view --json nameWithOwner,description,homepageUrl,repositoryTopics,isPrivate,isFork,defaultBranchRef,licenseInfo,owner` and the owner's display name (`gh api users/<owner> --jq '.name // .login'`).

From this, know: the project's kind (section 5), what it does, the stack, the package manager (from the lockfile), how to install, run, build and test it, and its demo, docs or package URLs.

# 3. Links

The links under the cover (`Demo`, `Docs`, `npm`, `crates.io`, `PyPI`, `Marketplace`, ...) only exist when the URL is real, found in this order: `homepageUrl`, manifest `homepage`, GitHub Pages, a deploy or package link in the current README or in the workflows. Check each with `curl -sIL -o /dev/null -w '%{http_code}'` (2xx or 3xx). None: no link row.

# 4. Cover

The cover is the first thing on the page: `width="900"`, centered, with `id="top"` on its container. Pick the first that exists:

1. A cover already used by the current README (keep it).
2. A real screenshot or Open Graph image of the product in the repository or on its homepage (`og:image` of the demo URL).
3. A screenshot of the live demo, when it is a web app with a working demo URL: `scripts/cover.sh url <demo-url> .github/assets/cover.png`.
4. A generated cover: copy [`assets/cover.html`](assets/cover.html) to a temporary folder, fill `{{TITLE}}`, `{{TAGLINE}}` and `{{ICONS}}` (up to 6 `<img>` of the main technologies; prefer the transparent devicon SVGs, checked with curl), then `scripts/cover.sh html <filled.html> .github/assets/cover.png`.

Generated or downloaded covers are saved in the repository at `.github/assets/cover.png` and referenced with a relative path (`.github/assets/cover.png`), so they also work in private repositories. Look at the PNG before using it (title readable, nothing cut, icons loaded).

# 5. Sections

The look is the same for every project (cover, centered header, badges, navigation, About, License, footer). Which sections sit between them depends on the project's kind: a study project shows off its stack, a library tells people how to install and use it.

## Kind

Decide the kind from section 2, in this order:

| Kind | How to recognize it |
| --- | --- |
| **Package** | Published or meant to be used by other people's code: a library, framework, SDK, plugin, published CLI or extension. Look at the root manifest **and every workspace** (`pnpm-workspace.yaml`, `workspaces`, `packages/*`, Cargo `[workspace]`): a monorepo's root is usually `private`, its packages are not. Signs: a non-`private` manifest with `exports`/`main`/`bin` or `publishConfig`, a `release`/`publish` workflow, a registry link. Fragiola libraries (core + adapters in `packages/*`) are packages. |
| **App** | A product used through a URL, a store or an installer, whose contributors clone and run it (the reference is one). |
| **Study** | Learning, practice, lab, POC, course or challenge repositories (`learning`, `labs`, `pocs`, `scenarios` folders, "study"/"practice" in the README or topics), or a personal project that exists to try a stack. |

When in doubt between Package and anything else, it is a Package if someone outside the project imports or installs it.

For projects in `~/organizations/fragiola`, also load `fragiola-ecosystem`: it says how the libraries are named, which adapters exist and where their docs live (fragiola.com), which the Packages, Installation and Usage sections must follow.

## Sections per kind

Follow [`references/template.md`](references/template.md). Fill only the sections that have real content, in this order (`✓` included when it has content, `-` never):

| Section | Heading | Study | App | Package |
| --- | --- | --- | --- | --- |
| Header | cover, links, `<h1>` title, `<h3>` tagline | ✓ | ✓ | ✓ |
| Badges | shields.io (public repositories only) | ✓ | ✓ | ✓, plus version and downloads |
| Navigation | anchor links, one per `##` section present | ✓ | ✓ | ✓ |
| About | `## :dart: About ##` | ✓ | ✓ | ✓ |
| Demo video | bare video URL under About | ✓ | ✓ | ✓ |
| Features | `## :sparkles: Features ##` | ✓ | ✓ | ✓ |
| Main Technologies | `## :rocket: Main Technologies ##` | ✓ | ✓ | - |
| Packages | `## :package: Packages ##` | - | - | monorepos with several published packages |
| Installation | `## :inbox_tray: Installation ##` | - | - | ✓ |
| Usage | `## :wrench: Usage ##` | - | - | ✓ |
| Documentation | link in the header and the navigation | - | ✓ | ✓ |
| Requirements | `## :white_check_mark: Requirements ##` | ✓ | ✓ | - (runtime and peer requirements go in Installation) |
| Starting | `## :checkered_flag: Starting ##` | ✓ | ✓ | - |
| Scripts | `## :video_game: Scripts ##` | ✓ | ✓ | - |
| Development | `## :hammer_and_wrench: Development ##` | - | - | only when there is no `CONTRIBUTING.md`: clone, install, test, build |
| Learnings | `## :books: Learnings ##` | when the old README or notes say what was learned | - | - |
| Kept sections | any heading that fits, with a shortcode emoji | ✓ | ✓ | ✓ |
| Contributing | link in the navigation | ✓ | ✓ | ✓ |
| License | `## :memo: License ##`, only when a `LICENSE` file exists | ✓ | ✓ | ✓ |
| Footer | made with love, back to top | ✓ | ✓ | ✓ |

A Package never gets Main Technologies, Requirements, Starting or Scripts: its readers want to use it, not to see what it is built with or how to run its repository. Its generated cover has no technology icons (`{{ICONS}}` empty). Content of the old README about the stack is not lost: a Package may say in About which ecosystem it targets ("headless primitives for React"), in words.

Rules per part:

* **Title:** the product's name as people write it (`Profile Readme Generator`, not `profile-readme-generator`).
* **Tagline:** one short sentence that sells what it does, without buzzwords that add no information.
* **Badges:** only for public repositories (shields.io cannot read private ones): forks, stars, monthly commit activity, last commit, issues, pull requests, and license only when GitHub detects one. Packages also get the registry version and monthly downloads (`https://img.shields.io/npm/v/<package>`, `https://img.shields.io/npm/dm/<package>`, or the crates.io / PyPI equivalents), only once published. Links use the real default branch (never assume `main` or `master`). Every badge has a descriptive `alt`.
* **Navigation:** centered, separated by `&#xa0; | &#xa0;`, labels short. Every `#anchor` must match a heading (section 7 checks it).
* **About:** two to four short paragraphs: the problem, what the project does about it, why it is worth it. Bold the key sentence of each paragraph and use a few emojis at the end of sentences, as in the reference, but say only what is true. Learning and practice repositories say so honestly.
* **Demo video:** keep any `user-attachments` or `.mp4` URL from the current README, alone on its line, followed by `&#xa0;` before it. None: no placeholder; in the report, suggest `/product-intro-video` for apps, libraries and CLIs that would benefit from one.
* **Features:** a loose list (a blank line between items, so each one breathes): `- :<emoji>: **<Name>**: <one short sentence>.`, one emoji shortcode per feature chosen for that feature (checked against `gh api emojis`), the name in bold, never a run of `:heavy_check_mark:` lines joined by `\`: they read as one dense block. Up to about 10 features, each one true.
* **Main Technologies** (Study and App only): up to 6 logos of the main technologies (`width="50"`, `title`, `alt`, linked to the official site), separated by `&#xa0; &#xa0;`. The rest of the relevant dependencies go in a `<details><summary>See more</summary>` list with links. Logo URLs, in this order, each checked with curl (200) before use:
  1. `https://raw.githubusercontent.com/github/explore/main/topics/<topic>/<topic>.png`
  2. `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/<name>/<name>-original.svg` (or `-plain.svg`)
  3. The technology's own favicon or logo on its official site.
  A technology with no working logo goes to the "See more" list instead.
* **Packages:** a table with each published package (name linked to its folder, one-line description, version badge). Only packages that are published or meant to be; skip internal ones (`private: true`).
* **Installation:** the install command with the project's documented package manager (`npm install <package>`, `pnpm add`, `cargo add`, `pip install`), then peer dependencies and runtime requirements (from `peerDependencies`, `engines`) in one short list.
* **Usage:** the smallest real example that works, taken from the docs, examples, tests or the old README, then a link to the full documentation when there is one. Never write an API that does not exist: check every import and call against the code.
* **Development:** one `bash` block (clone, install, test, build) with the real scripts.
* **Requirements:** the real tools and versions (`.nvmrc`, `engines`, `rust-version`, `requires-python`, Docker), each linked to its site.
* **Starting:** one `bash` block with a comment above each command: clone (real URL), `cd`, install with the project's package manager, copy `.env.example` when it exists, run, and the URL or port it opens when the code says so.
* **Scripts:** each script as `` - `name`: what it does; `` from reading the command, not guessing from the name.
* **License:** the license name from the file, linked to it with its real filename.
* **Footer:** `Made with :heart: by <a href="https://github.com/<owner>" target="_blank"><owner display name></a>`, then `&#xa0;`, then `<a href="#top">Back to top</a>`.

Headings use GitHub emoji shortcodes (`:dart:`), never Unicode emojis: GitHub drops Unicode emojis from anchors and the navigation breaks.

# 6. Write

Unless `dry-run`, write `README.md` at the project root (replacing `readme.md` or other casings with `git mv` when needed) and the cover when one was generated or downloaded. Change no other file.

Running the skill again on a README it already wrote updates facts (stack, scripts, links, badges) and keeps the prose and kept sections unless they became false.

# 7. Verify

For each README written:

* `node scripts/check-readme.mjs README.md`: every `#anchor` matches a heading or `id`, every relative link and image exists, no `{{placeholder}}` is left. Fix and rerun until it passes.
* Every external URL (links, badges, logos, demo, cover) answers 2xx or 3xx with curl.
* Every command in Starting, Scripts, Installation and Development exists in the manifest, and every import in Usage exists in the code.

# 8. Commit

Unless `dry-run` or `no-commit`, in each project:

* Stage only `README.md` and the cover (never `git add -A`; leave the user's other changes alone).
* Commit on the current branch: `📝 docs: pretty readme` (follow the project's own commit convention when its recent history shows another one).
* With `push`, push to the current branch's remote. Without it, never push.

# 9. Final Output

Report in Portuguese, one block per project:

* Project and path (and GitHub link when there is one)
* Kind (study, app or package), sections written, and content kept from the old README
* Cover (kept, screenshot, or generated) and links found
* Commit (hash) and whether it was pushed
* Suggestions: demo video (`/product-intro-video`), missing license, missing homepage or description (`/github-about`)

Then, at the end, the skipped projects with the reason (`dry-run`: say nothing was written).
