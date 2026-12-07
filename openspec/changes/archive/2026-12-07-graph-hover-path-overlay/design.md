# Design

## Context

See proposal.md — Why. Graph nodes already carry full cruise `path` / `id`; labels are basenames only. Expanded folder groups are intentionally transparent: CSS + RF `style.pointerEvents: 'none'`, `zIndex: -1`, `dragHandle: '.folder-group-header'`, and header-only `pointer-events: auto`. React Flow marks draggable nodes with `nopan`, so enabling pointer-events on group bodies would create pan/drag dead zones — especially at small zoom where groups fill the viewport. `AppStatusBar` already shows `activePath` on click; hover must stay canvas-local.

## Goals / Non-Goals

**Goals:**

- Bottom-center path overlay driven by geometric hit-test under the pointer
- Folder-group bodies participate without changing pan/drag/click-through
- Deepest containing node under the cursor wins (`max(ancestors.length)`)
- No false/stale path while the pointer is over MiniMap, Controls, Panels, or the loader
- Keep logic testable as a pure helper where possible

**Non-Goals:**

- Breadcrumb / clickable path segments
- Writing hover into workspace store / status bar
- Changing folder-group pointer-events, dragHandle, or z-index model
- Edge hover path readout (nodes only)
- OS-absolute filesystem paths (cruise paths relative to project root)

## Decisions

### D1: Geometric hit-test instead of `onNodeMouseEnter`

Listen for pointer move on the GraphCanvas wrapper (events bubble from pane, nodes, and through transparent folder-group bodies). Convert client coordinates with `screenToFlowPosition`, then pick among visible nodes whose absolute axis-aligned bounds contain the point. Do **not** rely on `onPaneMouseMove` alone — over leaf nodes the pane handler may not fire. Do **not** rely on `onNodeMouseEnter` alone — folder-group bodies never receive DOM hover.

**Why:** Folder-group bodies never receive DOM hover today; DOM-based RF mouse enter cannot see them without breaking pan. Wrapper move covers both pane fall-through and leaf-node targets.  
**Alternative:** Enable `pointer-events` on groups — rejected (nopan dead zones on the exact surfaces users need to identify).  
**Alternative:** Invisible hit layer inside `FolderGroupNode` — rejected (still fights click-through / stacking with children and edges).

### D2: Hit priority — max ancestry depth

Among containing candidates, pick the one with the greatest `ancestors.length` (deepest in the visible tree). No explicit same-depth tie-break (area/id): drag settle prevents sibling overlap, and nested parent/child always differ in depth. Equal depth is not expected; a single-pass “keep current if depth is not greater” is enough.

**Why:** Nested layout is a tree: a child always has a longer ancestor list than its enclosing folders, so one rule covers “file over parent group” and “inner group over outer group”.  
**Alternative rejected:** Prefer non-`folderGroup` first, then max depth — redundant while overlaps cannot persist.  
**Alternative rejected:** Smaller-area / id tie-break on equal depth — unnecessary under settle + tree nesting.

### D3: Bounds source — React Flow absolute geometry

Use RF internal absolute positions + measured `width`/`height` (same absolute space `DependencyEdge` already reads via `internals.positionAbsolute`). Do not re-derive from the custom-positioned parent-relative tree on every move unless RF absolute data is unavailable.

**Why:** One coordinate space with `screenToFlowPosition`; already accounts for parent offsets.  
**Alternative:** Walk `positionedNodes` ancestry on each move — more code, easy to drift from RF measurement.

### D4: Overlay placement and state

- Local `hoveredPath: string | null` in a GraphCanvas hook (not workspace store).
- Render via RF `Panel position="bottom-center"` (or an equivalent absolute strip in that slot). That region is free today: top-right is legend/toggle, top-center is libavoid progress, bottom-left MiniMap, bottom-right Controls.
- Plain monospace/caption string with ellipsis + `title` for overflow (same idea as status bar). Cap width so long paths do not collide with MiniMap/Controls.
- Clear on mouse leave of the canvas / when hit-test returns none / when the pointer is over graph chrome (see D7).

**Why:** Empty chrome slot; no fight with routing progress or legend. Still a Panel, so D7 `closest('.react-flow__panel')` clears hover when the pointer is over the path strip itself.  
**Alternative rejected:** `top-left` / `top-center` — competes with progress/legend or crowds the top.  
**Alternative rejected:** Reusing the app status bar — hover must stay canvas-local and must not touch `activePath`.

### D7: Ignore graph chrome via `closest` (MiniMap, Controls, Panels)

Before running geometric hit-test, if `event.target` is an `Element` and `target.closest(...)` matches graph chrome, clear `hoveredPath` and skip picking. Chrome selectors at least:

- `.react-flow__minimap`
- `.react-flow__controls`
- `.react-flow__panel` (legend, layout toggle, routing progress, and the hover-path overlay itself if it is a Panel)
- `.react-flow__attribution`
- the GraphCanvas loader overlay when it is showing (via a stable class/selector on that overlay)

**Why:** Covers the real interactive surfaces (MiniMap, Controls, buttons/paper inside Panels). Cheap and easy to test.  
**Accepted gap:** RF panel shells use `pointer-events: none`, so panel margins / gaps can fall through to the pane; `closest` then misses and a path under that screen corner may briefly show. That margin noise is acceptable — do **not** add `elementsFromPoint` or screen-space AABB chrome checks for it.  
**Alternative rejected:** `elementsFromPoint` — same hit-testing model usually skips `pointer-events: none`, so it does not fix margins and costs more.  
**Alternative rejected:** AABB `getBoundingClientRect` over chrome — would close margins, unnecessary given the accepted gap.

### D5: Module layout

Keep under `GraphCanvas/`:

- Pure helper `pickHoveredGraphNodePath` (or similar) + unit tests
- Hook `useGraphHoverPath` wiring pointer move + RF APIs + state
- Thin presentational overlay partial (optional if Panel markup stays tiny in Canvas)

Follow existing helper/hook folder + `index.ts` barrels and App partials import rules.

### D6: Performance posture

Run the hit-test synchronously on each wrapper `mousemove` over the current visible RF node list (absolute positions from React Flow). No rAF coalescing and no debounce: the listener already delivers the event; batching would only add latency/complexity without changing the geometry source. Prefer iterating nodes without large intermediate arrays when easy (iterator helpers).

**Why:** Visible-graph size is modest; work is a linear rect test against RF absolutes, not DOM layout reads per child. Hover feedback should track the cursor without waiting for a frame, idle gap, or deferred render.  
**Alternative rejected:** rAF-coalesce mousemove — unnecessary for this workload.  
**Alternative rejected:** Debounce — path would only update after the pointer stops.  
**Alternative rejected:** `useDeferredValue` on the path — defers overlay render and makes the label lag behind the cursor.  
**Alternative:** Spatial index — defer until measured need.

## Risks / Trade-offs

- [Stale bounds during drag/resize] → Hit-test reads live RF absolute geometry; during drag the moving node/group should still win when the cursor stays over it.
- [Edges overlapping empty group area] → Spec is node-oriented; if the pointer is geometrically inside a group (even near an edge), show the group/leaf path. Edge-only “no node” is rare because edges are thin; acceptable.
- [Overlay vs other chrome] → `bottom-center` avoids progress/legend/minimap/controls; long paths ellipsize and max-width so the strip does not collide with corner chrome.
- [onlyRenderVisibleElements] → Off-screen nodes are absent from RF; they correctly cannot be hovered.
- [MiniMap / Controls / Panel false paths] → D7 `closest` denylist clears hover on interactive chrome; without it geometric pick lies about nodes under those screen corners.
- [Panel margin fall-through] → Accepted: thin `pointer-events: none` panel margins may still show a path underneath; no AABB/`elementsFromPoint` mitigation.

## Migration Plan

- Ship as UI-only additive behavior; no data migration.
- Rollback = remove overlay hook/helper and Panel; restore prior GraphCanvas.

## Open Questions

- None. Locked: `bottom-center` overlay (D4), `closest` chrome (D7), sync hit-test on mousemove — no rAF / debounce / `useDeferredValue` (D6). Whether the path strip is inline Panel markup vs a tiny partial can be chosen at implement time within D5.
