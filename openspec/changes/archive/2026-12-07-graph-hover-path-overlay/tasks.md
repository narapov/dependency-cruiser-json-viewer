# Tasks

## 1. Hit-test helper

- [x] 1.1 Add a pure helper under `GraphCanvas/helpers/` that, given a flow-space point and a list of node bounds (`id`, absolute `x`/`y`/`width`/`height`, ancestry depth), returns the hovered cruise path (or `null`) by `max(ancestors.length)` among containing rects (design D2) — verify with unit tests covering file over ancestor group, deepest nested group, and empty miss
- [x] 1.2 Export the helper from the GraphCanvas helpers barrel and verify `npm run depcruise` still passes for the new folder layout

## 2. Hover path hook and overlay UI

- [x] 2.1 Add `useGraphHoverPath` under `GraphCanvas/hooks/` that tracks pointer move/leave on the canvas, converts client coords via `screenToFlowPosition`, reads RF absolute node geometry, calls the hit-test helper, and keeps local `hoveredPath` state without writing workspace `activePath` — verify with a hook test (jsdom) that a containing node sets the path and leave/miss clears it, and that the workspace store `activePath` is unchanged
- [x] 2.2 Render a bottom-center graph overlay (`Panel position="bottom-center"`) that shows `hoveredPath` as a single truncated string with `title` for the full path when present, and hides/empties when null — verify visually or via GraphCanvas/component test that the overlay text matches the hovered path and sits in the free slot between MiniMap and Controls
- [x] 2.3 Wire the hook into `GraphCanvas` without changing folder-group `pointer-events` / `dragHandle` / CSS click-through — verify those settings remain as today (`toReactFlowGraph` / `DependencyGraph.module.css` / `FolderGroupNode` unchanged on that axis) and that pan on empty group bodies still works in manual check

## 3. i18n and verification

- [x] 3.1 If the overlay needs an accessible label, add keys to all five locale files (`en`, `fr`, `de`, `ru`, `es`); path text itself stays the cruise path — verify `format:check` / locales present or skip keys if aria is unnecessary and document that choice in the PR/commit notes
- [x] 3.2 Run `npm run lint`, `npm run format:check`, `npm run test`, and `npm run build` and verify they pass for this change
