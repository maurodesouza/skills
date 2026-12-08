---
name: github-about
description: Autonomously fill the About section of one or more GitHub repositories - write the description (with emojis, 130-190 characters) and the topics from each README and repository, set the homepage when there is one, and apply everything with gh without asking. Use for "github about", "/github-about", or to describe, tag or set the homepage of repositories.
---

# User Input

```text
$ARGUMENTS
```

# Flags

* `dry-run`: show what would change, change nothing.
* `missing`: only repositories with no description or no topics.

# Objective

Keep the About section of repositories accurate and attractive with no copying, pasting or choosing: read each project, write its description and topics, and apply them.

**Autonomous:** never ask the user to choose or confirm. Decide by the rules below, apply, and report. The only stop is a repository whose purpose cannot be understood (section 3).

All communication with the user is in **Brazilian Portuguese**. Descriptions and topics are written in **English**.

# 1. Targets

The input may contain any mix of:

* `owner/repo` or GitHub URLs: those repositories.
* A bare owner (user or organization): all its repositories that are not archived and not forks (`gh repo list <owner> --no-archived --source --limit 1000 --json nameWithOwner`).
* Nothing: the `origin` remote of the current directory (`gh repo view --json nameWithOwner`).

With `missing`, keep only repositories with an empty description or no topics.

Skip, and list in the report, any repository where `viewerPermission` is not `ADMIN`, `MAINTAIN` or `WRITE`.

Process every target with sections 2 to 6. A failure in one repository is reported and does not stop the others.

# 2. Read the Project

Collect, without changing anything:

```bash
gh repo view <repo> --json name,description,homepageUrl,repositoryTopics,primaryLanguage,languages,isPrivate,latestRelease,viewerPermission
gh api repos/<repo>/readme -H "Accept: application/vnd.github.raw"
gh api repos/<repo>/contents          # root files: package.json, Cargo.toml, Dockerfile, ...
gh api "repos/<repo>/releases?per_page=1"
gh api "repos/<repo>/tags?per_page=1"
gh api "repos/<repo>/deployments?per_page=1"
gh api repos/<repo>/environments
gh api repos/<repo>/pages              # 404 when Pages is off
```

Also read the manifest files present (`package.json`, `Cargo.toml`, `pyproject.toml`, `go.mod`, ...) and `.github/workflows/` to know the stack and whether something is published or deployed. When the repository is the current directory, read the local files instead.

# 3. Description

Draft several alternatives that differ in wording and structure, then pick the best one by the rules below. Only the chosen one is applied and reported.

Rules:

* Between **130 and 190 characters** (count them, emojis included).
* Say what the project actually does. Never invent a feature, a technology or a purpose that is not in the project.
* Concise and engaging. One emoji at the start and/or the end when it matches the theme.
* No buzzwords that add no information ("revolutionary", "game-changing", "next-generation", "blazing fast" without evidence).
* Learning or practice repositories say so honestly ("Personal journey learning ...", "Practice project ..."); these may be shorter than 130 characters when there is little to say.
* The current description is input, not a constraint: keep it only if it already follows these rules.

Examples of the expected style:

```text
📈 Generate beautiful and fully customizable GitHub activity graphs directly from GitHub Actions, automatically publishing SVG cards ready to showcase your coding journey in any README 🚀
📝 A lightweight VS Code extension that generates clean and professional README files in seconds, helping developers document their projects faster and more consistently 🚀
⚡ Distributed calculation pipeline built with RabbitMQ to simulate duplicate and out-of-order events, exploring idempotency, resiliency, and event-driven architectures in real-world conditions 🚀
📅 Dev Meet is a simple event browsing app powered by a fake API, focused on learning mobile development with Expo and TypeScript ⚡
🦀 Personal journey learning the Rust programming language — projects, exercises, and notes.
```

If the README, the files and the code together do not make clear what the project does (empty repository, no README and nothing meaningful to read), do not guess: skip the description of that repository, still apply what is certain (topics from the stack, homepage), and list it in the report as needing context.

# 4. Topics

The complete topic list, between **5 and 12** topics:

* Main language, frameworks and key tools actually used (from manifests and code, not guesses).
* The domain or purpose (`kanban`, `cli`, `github-actions`, `event-driven`, ...).
* `learning`, `study` or `practice` for learning repositories.
* GitHub rules: lowercase letters, numbers and hyphens, at most 50 characters each, at most 20 in total.
* Keep existing topics that are still accurate; drop the ones that are wrong.
* Prefer the names GitHub already uses (`typescript`, `react`, `nodejs`, `nextjs`, `docker`), not variants (`type-script`, `reactjs`).

# 5. Homepage

Set the homepage only when a real URL exists, in this order:

1. GitHub Pages URL (`gh api repos/<repo>/pages --jq .html_url`).
2. `homepage` in the manifest (`package.json`, `Cargo.toml`, `pyproject.toml`).
3. A deploy or demo link in the README (Vercel, Netlify, the published package page, a docs site).
4. The `environment_url` of the latest successful deployment.

Never invent a URL. None found: leave the current homepage as it is (do not clear it).

# 6. Apply

Unless `dry-run`, apply right away:

```bash
gh repo edit <repo> --description "<description>"
gh repo edit <repo> --homepage "<url>"                 # only when a URL was found
gh api -X PUT repos/<repo>/topics -f "names[]=topic-a" -f "names[]=topic-b" ...
```

`PUT .../topics` replaces the whole list, so send the complete final list. Skip a call when the value is already the same.

Verify with `gh repo view <repo> --json description,homepageUrl,repositoryTopics`.

# 7. Releases, Packages and Deployments

GitHub has **no API** for the "Include in the home page" checkboxes of the About section (REST, GraphQL and `gh` checked). They can only be changed in the web interface (gear icon of About). Never try undocumented endpoints or the browser.

They are checked by default, so decide for each repository which ones should be **unchecked** because there is nothing to show:

| Checkbox | Uncheck when |
| --- | --- |
| Releases | No releases, no tags and no workflow that creates them |
| Packages | Nothing published to GitHub Packages (`ghcr.io`, `npm.pkg.github.com`, `publishConfig` to GitHub) |
| Deployments | No deployments, no environments and no deploy workflow |

Only list them in the final report; it is the one part left to the user.

# 8. Final Output

Report in Portuguese, one block per repository:

* Repository and link
* Description applied (with character count)
* Topics (added and removed)
* Homepage (set, unchanged or not found)

Then, at the end:

* Repositories skipped (no permission, failure, or needing context) with the reason
* Checkboxes to uncheck by hand, grouped by repository, with the link to each repository (`dry-run`: say nothing was changed)
