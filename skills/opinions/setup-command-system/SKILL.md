---
name: setup-command-system
description: Install the Command Bus in a React app - the `@fragiola/command-bus-react` package plus the two files in `src/lib/command/` that create the app's bus. Use when `project-architecture` selects the Command Bus and it is not installed yet.
---

# Setup Command System

Install the Command Bus in the current project. The bus is the published package
`@fragiola/command-bus-react` (Fragiola Command Bus, docs at <https://fragiola.com/command-bus>).
The project only holds two small files that create its bus.

Nothing is vendored any more. The old setup copied a "V2" implementation into `src/lib/command/`
(`command-bus.ts`, `transitions-store.ts`, `instance-registry.ts`, `subject.ts`, `types.ts`) with
`src/hooks/use-transition.ts`, `src/types/helpers.ts` and `src/utils/dev/dev.ts`. Never create
those files in a new project.

## When not to run

* `@fragiola/command-bus-react` is already a dependency and `src/lib/command/index.ts` exists: the
  bus is installed. Do nothing.
* `src/lib/command/command-bus.ts` exists: the project uses the vendored V2. It stays as it is. Do
  not install the package and do not migrate it unless the user asks for the migration. The rules
  for writing code there are in `command-bus-architecture/references/legacy-v2.md`.

## 1. Install the package

Use the project's package manager, and check the current version with
`epic-current-documentation`:

```bash
pnpm add @fragiola/command-bus-react
```

It re-exports the whole core (`@fragiola/command-bus`), so it is the only package the app
installs and the only one it imports from. It is ESM only and has React 19 as a peer dependency.

## 2. Alias

The files import through the `#/` alias. If the project has no alias for `src/`, configure it;
if it uses another convention (`@/`), use that one in the imports instead:

* `tsconfig.json` → `compilerOptions.paths`: `"#/*": ["./src/*"]`.
* `package.json` → `"imports": { "#/*": "./src/*" }`, or the bundler alias equivalent.

## 3. Files to create

### src/lib/command/global.ts

```typescript
// biome-ignore lint/suspicious/noEmptyInterface: each domain adds its actions by module augmentation
export interface Actions {}
```

### src/lib/command/index.ts

```typescript
import { createCommand, createCommandHooks } from "@fragiola/command-bus-react";
import type { Actions } from "./global";

export type { Actions } from "./global";

export const command = createCommand<Actions>();

export const actions = command.actions;

export const { useHandle, useTransition, useInstances } = createCommandHooks(command);
```

The bus and its hooks are created here once. No other file calls `createCommand` or
`createCommandHooks`.

Adapt only what the project requires (alias, formatter, lint suppression syntax). Decide these
adaptations yourself and continue; never stop to ask the user about them.

## What the app uses

| Need | Import |
| --- | --- |
| Dispatch | `actions` from `#/lib/command` |
| Register a handler in a Handle | `useHandle` from `#/lib/command` |
| Is a command executing | `useTransition` from `#/lib/command` |
| Instances of a scoped domain | `useInstances` from `#/lib/command` |
| Dispatch by name, `has`, `cancel`, events | `command` from `#/lib/command` |
| Action and handler types (`AsyncAction`, `ScopedAsyncAction`, `SyncAction`, `ScopedSyncAction`, `HandlerContext`) and `isAborted` | `@fragiola/command-bus-react` |

The architecture rules for using the bus live in the `command-bus-architecture` skill. Do not
create a rule file.

## Final output

Return:

* Package installed, with its version
* Files created
* Adaptations made, with the reason for each

Return this output to the calling skill and continue its flow. Do not end the run here unless this skill was invoked directly by the user.
