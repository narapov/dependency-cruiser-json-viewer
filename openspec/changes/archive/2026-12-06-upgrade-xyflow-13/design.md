# Design

## Context

See proposal.md for motivation. The graph canvas is a controlled React Flow flow: `useNodesState` owns nodes, custom-positioned geometry is the source of truth, and drag reflow goes through `applyNodePositionToCache` then `layoutedMapToNodeChanges` → `onNodesChange`. App Zustand stores already use v5; React Flow 12 still nests Zustand 4.

## Goals / Non-Goals

**Goals:**

- Compile and run against `@xyflow/react` 13 with a single Zustand 5 tree.
- Preserve drag reflow semantics and MUI-driven light/dark for the flow chrome.
- Keep auto-fit / focus framing intentional via percentage padding.

**Non-Goals:**

- Folding settle into a single custom `onNodesChange` (deferred).
- Removing `sortNodesByDepth` (parent order no longer required by RF13, but harmless).
- Refactoring domain layout, libavoid, or workspace store shape.
- Adopting `xy-theme.css` or redesigning graph visuals.

## Decisions

### 1. Minimal drag-bridge adaptation: wrap `NodeChangeset`

**Choice:** Keep `applyNodePositionToCache` on `onNodeDrag` / `onNodeDragStop`. When applying settle deltas, pass `new NodeChangeset(changes)` (or equivalent) into `onNodesChange` from `useNodesState`.

**Why:** Matches confirmed explore decision; smallest behavioral risk. RF still emits its own position changeset for the dragged node before `onNodeDrag`; a second apply that includes the dragged id remains acceptable for this change.

**Alternatives considered:** Merge settle into one `onNodesChange` handler per frame — deferred. `experimental_useOnNodesChangeMiddleware` — not for production migrate.

### 2. Color mode: `forceColorMode` from MUI

**Choice:** Replace `colorMode={mode ?? 'system'}` with `forceColorMode` fed by MUI `useColorScheme` (`mode`). If the RF13 `ColorMode` type rejects `'system'`, map via existing `useResolvedColorMode` (light/dark only) or pass `undefined` only when intentionally deferring — prefer forcing the same effective mode the app already resolves for folder colors / minimap.

**Why:** MUI theme attributes may not match RF13 auto-detect (`data-theme` / `.dark`/`.light`); forcing keeps canvas chrome aligned with the rest of the UI.

**Alternatives considered:** Rely on RF auto-detect and align DOM — more brittle across MUI ThemeProvider versions.

### 3. `fitView` padding: `'10%'` / `'20%'`

**Choice:** `useAutoFitView` → `'10%'`; `usePendingFocusNode` → `'20%'`. Update tests that assert the old numeric values.

**Why:** In RF13 unitless numbers are pixels (`0.2` → ~0px). Percentages restore relative framing. Values are intentional round numbers (slightly more air than legacy ~8.3% / ~16.7%), not exact formula ports.

### 4. Node access hooks

**Choice:** Keep `useInternalNode` in `DependencyEdge` (still exported and fine-grained). Optional follow-up: `useInternalNodes([source, target])` — not required for this change unless types/docs push it during apply.

**Why:** No app code uses removed `useStore` / `useStoreApi`.

### 5. CSS

**Choice:** Keep `@xyflow/react/dist/style.css` or shorten to `@xyflow/react/style.css` if preferred during apply. Spot-check `DependencyGraph.module.css` overrides (unlayered CSS vs `@layer xyflow`); expect overrides to still win.

## Risks / Trade-offs

- [Dual `setNodes` per drag frame] → Accept for this change; monitor jank only if reported.
- [`forceColorMode` + `'system'`] → Verify against RF13 `ColorMode` at apply time; fall back to resolved light/dark.
- [CSS layer surprise on controls/minimap] → Visual smoke after upgrade; adjust selectors only if broken.
- [Sample `cruise-result.json` drift] → Refresh via existing depcruise scripts if lockfile paths change.

## Migration Plan

1. Bump packages in `package.json` / lockfile (`@xyflow/react@^13`, `zustand@^5.1`).
2. Apply API adaptations (changeset wrap, `forceColorMode`, padding strings, tests).
3. Run lint, format check, test, build; smoke graph: dark/light, auto-fit, focus, drag settle, custom edges.
4. Rollback: revert the dependency bump and adapter commits (no data migration).

## Open Questions

- None that block specs or tasks; `ColorMode` acceptance of `'system'` is resolved at apply by type-check.
