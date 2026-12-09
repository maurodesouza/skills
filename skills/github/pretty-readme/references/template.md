# README Template

The skeleton of every README. `<...>` marks what to fill; `[...]` marks optional parts (drop them, with their navigation entry, when the project has nothing for them or when the project's kind excludes them; see the kind table in `SKILL.md`, section 5). Kind tags like `(Study, App)` mark the sections that only those kinds get. Keep the HTML exactly as shown: GitHub only centers and sizes with these attributes.

````markdown
<div align="center" id="top">
  <img src="<cover-url-or-.github/assets/cover.png>" width="900" alt="<Title>" />

  [<a href="<demo-url>">Demo</a> [&#xa0; | &#xa0; <a href="<docs-url>">Docs</a>] [&#xa0; | &#xa0; <a href="<package-url>">npm</a>]]
</div>

<div align="center">
  <h1><Title></h1>
  <h3><Tagline></h3>
</div>

[<p align="center">
  <a href="https://github.com/<owner>/<repo>/fork" target="_blank">
    <img src="https://img.shields.io/github/forks/<owner>/<repo>?" alt="Badge showing the total of project forks"/>
  </a>

  <a href="https://github.com/<owner>/<repo>/stargazers" target="_blank">
    <img src="https://img.shields.io/github/stars/<owner>/<repo>?" alt="Badge showing the total of project stars"/>
  </a>

  <a href="https://github.com/<owner>/<repo>/commits/<default-branch>" target="_blank">
    <img src="https://img.shields.io/github/commit-activity/m/<owner>/<repo>?" alt="Badge showing average commit frequency per month"/>
  </a>

  <a href="https://github.com/<owner>/<repo>/commits/<default-branch>" target="_blank">
    <img src="https://img.shields.io/github/last-commit/<owner>/<repo>?" alt="Badge showing when the last commit was made"/>
  </a>

  <a href="https://github.com/<owner>/<repo>/issues" target="_blank">
    <img src="https://img.shields.io/github/issues/<owner>/<repo>?" alt="Badge showing the total of project issues"/>
  </a>

  <a href="https://github.com/<owner>/<repo>/pulls" target="_blank">
    <img src="https://img.shields.io/github/issues-pr/<owner>/<repo>?" alt="Badge showing the total of project pull-requests"/>
  </a>

  [(Package) <a href="https://www.npmjs.com/package/<package>" target="_blank">
    <img src="https://img.shields.io/npm/v/<package>?color=cb3837" alt="Badge showing the published package version"/>
  </a>

  <a href="https://www.npmjs.com/package/<package>" target="_blank">
    <img src="https://img.shields.io/npm/dm/<package>?color=cb3837" alt="Badge showing the package downloads per month"/>
  </a>]

  [<a href="https://github.com/<owner>/<repo>/blob/<default-branch>/<LICENSE-file>" target="_blank">
    <img src="https://img.shields.io/github/license/<owner>/<repo>?color=f85149" alt="Badge showing project license type"/>
  </a>]
</p>]

<p align="center">
  <a href="#dart-about">About</a> &#xa0; | &#xa0;
  [<a href="#sparkles-features">Features</a> &#xa0; | &#xa0;]
  [(Study, App) <a href="#rocket-main-technologies">Technologies</a> &#xa0; | &#xa0;]
  [(Study, App) <a href="#white_check_mark-requirements">Requirements</a> &#xa0; | &#xa0;]
  [(Study, App) <a href="#checkered_flag-starting">Starting</a> &#xa0; | &#xa0;]
  [(Package) <a href="#package-packages">Packages</a> &#xa0; | &#xa0;]
  [(Package) <a href="#inbox_tray-installation">Installation</a> &#xa0; | &#xa0;]
  [(Package) <a href="#wrench-usage">Usage</a> &#xa0; | &#xa0;]
  [(App, Package) <a href="<docs-url>">Docs</a> &#xa0; | &#xa0;]
  [<a href="https://github.com/<owner>/<repo>/blob/<default-branch>/<CONTRIBUTING-path>">Contributing</a>]
</p>

## :dart: About ##

<Paragraph: the problem.> **<Key sentence.>** <emoji>

**<What the project does about it.>** <More detail.> <emoji>

**<Why it is worth it.>** <emoji>

[&#xa0;

<demo-video-url>]

[## :sparkles: Features ##

- :<emoji>: **<Feature one>**: <one short sentence>.

- :<emoji>: **<Feature two>**: <one short sentence>.

- :<emoji>: **<Feature three>**: <one short sentence>.]

[(Study, App) ## :rocket: Main Technologies ##

<a href="<official-site>">
  <img width="50" title="<Name>" alt="<Name> Logo" src="<verified-logo-url>">
</a> &#xa0; &#xa0;

<a href="<official-site>">
  <img width="50" title="<Name>" alt="<Name> Logo" src="<verified-logo-url>">
</a>

[###

<details>
  <summary>See more</summary>

  ###

  * [<Dependency>](<official-url>)
  * [<Dependency>](<official-url>)

</details>]]

[(Study, App) ## :white_check_mark: Requirements ##

Before starting :checkered_flag:, make sure you have [<Tool>](<url>) and [<Tool>](<url>) installed on your system.]

[(Study, App) ## :checkered_flag: Starting ##

```bash
# Clone this project
$ git clone https://github.com/<owner>/<repo>

# Access
$ cd <repo>

# Install dependencies
$ <install-command>

# Run the project
$ <run-command>

# The server will initialize in the <http://localhost:<port>>
```]

[(Package, monorepo) ## :package: Packages ##

| Package | Description | Version |
| --- | --- | --- |
| [`<package>`](<path-to-package>) | <One line.> | <img src="https://img.shields.io/npm/v/<package>?color=cb3837" alt="<package> version"/> |]

[(Package) ## :inbox_tray: Installation ##

```bash
$ <package-manager> add <package>
```

Requires <peer dependency or runtime and version>.]

[(Package) ## :wrench: Usage ##

```<language>
<Smallest real example, taken from the docs, examples, tests or the old README.>
```

See the [documentation](<docs-url>) for the full API.]

[(Study, App) ## :video_game: Scripts ##

- `<script>`: <what it does>;
- `<script>`: <what it does>.]

[(Package, no CONTRIBUTING.md) ## :hammer_and_wrench: Development ##

```bash
$ git clone https://github.com/<owner>/<repo>
$ cd <repo>
$ <install-command>
$ <test-command>
$ <build-command>
```]

[(Study) ## :books: Learnings ##

<What was learned, from the old README or the project's notes.>]

[## :<emoji>: <Kept section> ##

<Content kept from the old README.>]

[## :memo: License ##

This project is licensed under the <License name>. For more details, please refer to the [LICENSE](<LICENSE-file>) file.]


Made with :heart: by <a href="https://github.com/<owner>" target="_blank"><Owner display name></a>

&#xa0;

<a href="#top">Back to top</a>
````

## Anchors

GitHub builds a heading's anchor by lowercasing its text, removing everything that is not a letter, digit, space, `-` or `_`, and turning spaces into `-`. So `## :rocket: Main Technologies ##` becomes `#rocket-main-technologies`. Unicode emojis are removed (a heading `## 🚀 Technologies` becomes `#-technologies`), which is why headings use shortcodes.

## Section emojis

| Section | Shortcode |
| --- | --- |
| About | `:dart:` |
| Features | `:sparkles:` |
| Technologies | `:rocket:` |
| Requirements | `:white_check_mark:` |
| Starting | `:checkered_flag:` |
| Packages | `:package:` |
| Installation | `:inbox_tray:` |
| Usage | `:wrench:` |
| Scripts | `:video_game:` |
| Configuration / environment | `:gear:` |
| Architecture / structure | `:building_construction:` |
| API | `:electric_plug:` |
| Tests | `:test_tube:` |
| Deploy | `:cloud:` |
| Roadmap | `:world_map:` |
| Learnings / notes | `:books:` |
| Development | `:hammer_and_wrench:` |
| License | `:memo:` |
