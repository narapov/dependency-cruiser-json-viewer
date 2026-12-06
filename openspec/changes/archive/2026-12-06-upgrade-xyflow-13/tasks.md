# Tasks

## 1. Dependencies

- [x] 1.1 Bump `@xyflow/react` to `^13` and `zustand` to latest `^5.1` in `package.json`, run install, and verify `npm ls zustand` shows a single v5 tree (no nested v4 under `@xyflow/react`)
- [x] 1.2 Confirm TypeScript resolves `@xyflow/react` 13 exports (`NodeChangeset`, `forceColorMode` prop types) via `npm run build:ts` or an equivalent typecheck after the first code adaptations in group 2

## 2. React Flow 13 API adaptations

- [x] 2.1 In `useReactFlowGraph`, wrap `layoutedMapToNodeChanges` output in `NodeChangeset` before calling `onNodesChange`, update the `OnNodesChange` / related types, and verify `useReactFlowGraph` tests pass
- [x] 2.2 Replace GraphCanvas `colorMode` with `forceColorMode` driven by MUI `useColorScheme` (map `'system'` to resolved light/dark if types require), and verify the project typechecks / GraphCanvas tests still pass
- [x] 2.3 Set `useAutoFitView` padding to `'10%'` and update `useAutoFitView` tests to expect `'10%'`; verify those tests pass
- [x] 2.4 Set `usePendingFocusNode` padding to `'20%'` (immediate and deferred fits) and update related tests (including GraphCanvas assertions) to expect `'20%'`; verify those tests pass
- [x] 2.5 Fix any remaining GraphCanvas / DependencyEdge mocks or imports broken by RF13 (`useInternalNode` still OK) and verify the GraphCanvas Vitest suite passes

## 3. Integration verification

- [x] 3.1 Run `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build`; verify all succeed
- [x] 3.2 Smoke the graph in the browser: MUI light/dark match flow chrome, auto-fit after selection, focus-node framing, drag settle of siblings/ancestors, and dependency edges with ports; verify no console/type regressions and framing matches the new paddings
