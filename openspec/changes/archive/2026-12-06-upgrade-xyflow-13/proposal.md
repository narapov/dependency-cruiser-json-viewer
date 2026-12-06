# Proposal

## Why

`@xyflow/react` 13 is out with a Zustand 5 dependency, split stores, and breaking changes to change handling, color mode, and `fitView` padding. The app is still on React Flow 12 (which nests Zustand 4) while our own stores already use Zustand 5 — upgrading removes the dual Zustand tree and keeps the graph stack current.

## What Changes

- Bump `@xyflow/react` from 12.x to 13.x and `zustand` to the latest 5.x (dedupe nested Zustand 4 from React Flow 12).
- **BREAKING (library):** adapt to React Flow 13 APIs used by this app:
  - Wrap programmatic drag bridge changes in `NodeChangeset` (`onNodesChange` no longer accepts a bare `NodeChange[]`).
  - Replace React Flow `colorMode` with `forceColorMode` driven by MUI `useColorScheme`.
  - Replace unitless `fitView` padding numbers with percentage strings (v13 treats numbers as pixels).
- Keep the existing drag architecture: `applyNodePositionToCache` on `onNodeDrag` / `onNodeDragStop`, and presentation updates via `onNodesChange` / `layoutedMapToNodeChanges` (no fold of settle into a single custom `onNodesChange`).
- Update GraphCanvas-related tests and mocks for the new APIs and padding values.

## Capabilities

### New Capabilities

- `graph-viewport-fit`: Camera framing for auto-fit of the visible graph and for focusing a single node (`fitView` padding contracts after React Flow 13).

### Modified Capabilities

- (none — layout / custom-positioned / edge-routing requirements stay the same; this change is library adaptation plus explicit viewport padding values)

## Impact

- Dependencies: `@xyflow/react`, `zustand` (and transitive `@xyflow/system` / nested zustand).
- Code: `GraphCanvas` and its hooks/helpers/tests under `src/App/partials/DependencyGraph/partials/GraphCanvas/` (notably `useReactFlowGraph`, `useAutoFitView`, `usePendingFocusNode`, `DependencyEdge`, style import).
- Sample cruise JSON may refresh if lockfile / resolved module paths change after install.
- No domain layout, libavoid, or workspace-store shape changes intended.
