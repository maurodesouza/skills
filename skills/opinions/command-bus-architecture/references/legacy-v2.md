# Legacy: the vendored Command Bus (V2)

Projects started before the package existed carry their own copy of the bus in
`src/lib/command/` (`command-bus.ts`, `transitions-store.ts`, `instance-registry.ts`, `types.ts`)
and do not depend on `@fragiola/command-bus-react`.

**Such a project stays as it is.** Do not install the package there and do not migrate it, unless
the user asks for the migration. New projects never get this copy (`setup-command-system`).

Every rule of `command-bus-architecture` applies there too. Only the bus API differs:

| | Package (new projects) | Vendored V2 |
| --- | --- | --- |
| Action types | `AsyncAction`, `ScopedAsyncAction`, `SyncAction`, `ScopedSyncAction` from `@fragiola/command-bus-react` | `Action`, `ScopedAction` from `#/lib/command/types` (always async) |
| Registering in a Handle | `useHandle(command, handler, config?)` from `#/lib/command` | `command.handle(...)` inside one `useEffect`, disposers cleaned up (below) |
| Transition hook | `useTransition` from `#/lib/command` | `useTransition` from `#/hooks/use-transition` |
| Handler arguments | `(payload, { signal, instanceId, command })` | `(payload)` |
| Concurrency, rate control, cancellation, events, sync actions | yes | do not exist |

## A V2 Handle

Handlers are named functions inside the component and outside `useEffect`; `command.handle`
receives them by reference, with `{ instanceId }` for a `ScopedAction`; every disposer is called
on unmount.

```tsx
import { useEffect } from "react";
import { command } from "#/lib/command";

export function TaskHandle() {
    const store = useKanban();

    async function handleDelete(payload: { taskId: string }) {
        store.setTasks(store.tasks.filter(task.filter.removeIds([payload.taskId])));
    }

    // biome-ignore lint/correctness/useExhaustiveDependencies: handlers close over the stable store reference
    useEffect(() => {
        const disposes = [command.handle("task.delete", handleDelete)];

        return () => {
            for (const dispose of disposes) dispose();
        };
    }, []);

    return null;
}
```

## Actions in V2

```typescript
import type { Action } from "#/lib/command/types";

declare module "#/lib/command/global" {
    interface Actions {
        task: {
            delete: Action<{ taskId: string }>;
        };
    }
}
```
