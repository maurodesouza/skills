---
name: command-handle-implementation
description: Implement command handles for the current feature, in projects that use the Command Bus (`command-bus-architecture`)
---

# Command Handle Implementation

## When to use

Use this skill whenever you need to create or modify a command Handle — the component responsible for registering the handlers of a domain.

This includes:

- Creating a new Handle.
- Adding an action to an existing Handle.
- Refactoring an existing Handle.

Do not use this skill for general command architecture questions or command dispatching. Follow the `command-bus-architecture` skill instead.

## Which bus the project has

* `@fragiola/command-bus-react` in `package.json`: the package. This skill describes it.
* No `src/lib/command/` at all: invoke `setup-command-system` first; it installs the package.
* `src/lib/command/command-bus.ts` exists (the vendored V2): keep it, do not migrate. The file
  structure, the flat domains and the Store/Handle split below still apply, but actions are typed
  with `Action` / `ScopedAction` and registered with `command.handle` inside `useEffect`. Follow
  `command-bus-architecture/references/legacy-v2.md` for that part.

## Before implementation

1. Identify the domain/feature that owns the Handle.
2. Decide the action type: `AsyncAction` (the default), `ScopedAsyncAction` (one handler per instance), `SyncAction` / `ScopedSyncAction` (only for high-frequency updates that must land in the same frame: dragging, sliders, pointer tracking).
3. Check whether the action declaration already exists.
4. Check whether a Handle already exists for the domain.
5. For a command that takes time, answer: what happens when it is called again before the previous call finished? That is its `concurrency`.

Do not change the action scope or architecture merely to simplify the implementation.

## File structure

Shared application context:

```text
src/components/handles/<domain>/
├── <domain>-actions.ts
└── <domain>-handle.tsx
```

Feature context:

```text
src/features/<feature>/components/handles/<domain>/
├── <domain>-actions.ts
└── <domain>-handle.tsx
```

## Action declarations

Domains are flat (`command-bus-architecture` section 3): the path is always `<domain>.<verb>`, and one domain has exactly one `<domain>-actions.ts` and one `<domain>-handle.tsx`.

If the action is new:

* Add it to the domain's `<domain>-actions.ts`, inside the single `interface Actions { <domain>: { ... } }` declaration of that file.
* Extend `#/lib/command/global` through module augmentation. Never augment any other interface, never nest a third level.
* Import the action types from `@fragiola/command-bus-react`.
* Register it in the domain's existing Handle. Do not create a second Handle for the same domain.
* Never modify the global `Actions` interface directly.

```typescript
import type { AsyncAction } from "@fragiola/command-bus-react";

declare module "#/lib/command/global" {
    interface Actions {
        myDomain: {
            doThing: AsyncAction<Payload, Result>; // payload type, then result type; both optional
        };
    }
}
```

If the action already exists, reuse its existing declaration. Do not redeclare it.

## Handle implementation

Handler functions MUST:

* Be named functions defined inside the component.
* Contain the application/orchestration logic.
* Call store setters when state needs to change.
* Call external APIs when required, passing the `signal` of the handler context to every cancellable call.
* Dispatch other commands when required.

Example:

```tsx
import type { HandlerContext } from "@fragiola/command-bus-react";
import { useHandle } from "#/lib/command";

export function MyHandle() {
    async function handleDoThing(payload: Payload, { signal }: HandlerContext) {
        const result = await api.process(payload, { signal });

        myStore.setData(result);
    }

    useHandle("myDomain.doThing", handleDoThing, { concurrency: "drop" });

    return null;
}
```

## Registration

Register with `useHandle(command, handler, config?)`, one call per action, at the top level of the Handle component:

* It registers once, always calls the latest function and disposes on unmount. No `useEffect`, no `useCallback`, no disposer to keep, no lint suppression.
* Pass the handler by reference.
* A scoped action receives `{ instanceId }`; `meta: { label }` describes the instance for `useInstances`.
* A sync action receives `{ sync: true }` and its handler is not async.
* Options other than `instanceId` are read when the handler registers: never compute `concurrency`, `debounce` or `meta` from state.

Do not put handler logic inline:

```typescript
// ❌ Wrong
useHandle("myDomain.doThing", async (payload) => {
    // logic
});

// ✅ Correct
async function handleDoThing(payload: Payload) {
    // logic
}

useHandle("myDomain.doThing", handleDoThing);
```

`command.handle()` is only for code outside a component, which then disposes what it returns. A Handle never uses it.

## Concurrency, rate control and cancellation

Declare `concurrency` on the handler of every command that calls an API or takes time:

| When called again before it finished | Policy |
| --- | --- |
| Both should run | `parallel` (default) |
| Only the newest matters (search, filters, autosave) | `latest` |
| Ignore the new call (submit, payment) | `drop` |
| One after the other, in order (ordered mutations) | `queue` |
| Once more with the newest data when this one ends | `queue-latest` |
| It is the same request, reuse it (loading a resource) | `share` |

* `lane` chooses which calls a policy arbitrates: a function for one lane per entity (`lane: (todo) => todo.id`), a shared name to join commands (`lane: "form"`).
* `debounce` / `throttle` (also `"frame"`) run before the policy; `{ debounce: 300, concurrency: "latest" }` is the usual pair for search-as-you-type and autosave. `timeout` aborts a call that takes too long.
* A call stopped by a policy, a timeout or a disposal rejects with `CommandAborted`. Code that awaits such a call and continues afterwards checks `isAborted(error)` and treats it as "nothing to do", not as a failure.
* Never rebuild these by hand (flags in stores, timers, request ids).

Details: <https://fragiola.com/command-bus> (concepts: concurrency, rate control, cancellation).

## Store and Dispatching

Store rules, the Store/Handle split and dispatching rules are defined in `command-bus-architecture`. In a Handle:

* Compute the next value, then write it with the plain setter: `store.setTasks([...store.tasks, created])`, `store.setTasks(store.tasks.map(task.map.update(id, patch)))`. The store has no `add`/`remove`/`update` methods; use utils only where they add something (`utils-implementation`).
* Read derived values from the store (`store.$value`); never compute presentation values in the Handle.
* To show a dialog, prepare its state, then `actions.modal.open(Content)` (a component or an element); to finish, `actions.modal.close()`.
* Dispatch through the `actions` proxy; `command.dispatch()` only for external/realtime/AI triggers.

See `command-bus-architecture/references/actions-and-handle.md` for a complete Handle.

## Verification

Before finishing:

* [ ] Typecheck and lint pass (repository scripts from `epic-discover-repository`).
* [ ] Handlers are named functions, registered with `useHandle` by reference.
* [ ] No `command.handle()` and no registration `useEffect` in the Handle.
* [ ] Scoped actions receive the correct `instanceId`.
* [ ] Every command that calls an API declares its `concurrency` and passes `signal`.
* [ ] New actions use module augmentation, with types from `@fragiola/command-bus-react`.
* [ ] Existing actions are not redeclared.
* [ ] The action path is `<domain>.<verb>` and lives in the domain's only actions file and Handle.
* [ ] MobX store contains primitives, plain setters and `$` derived values only.
* [ ] `node <command-bus-architecture>/scripts/check-architecture.mjs src` reports no violations.
* [ ] The Handle computes no derived values.
* [ ] Normal dispatch uses the `actions` proxy.
* [ ] No unnecessary `command.dispatch()` is used.
