# Proposal

## Why

Graph nodes show only a basename label. At small zoom with many expanded folders, the colored folder-group rectangles dominate the view, but they are click-through (`pointer-events: none`) except for their headers — so it is hard to tell which module or folder sits under the cursor. Users need a non-intrusive full cruise-path readout while hovering, including over empty folder-group bodies, without changing pan/drag.

## What Changes

- Show the hovered node's full cruise path as a plain string in an overlay at the bottom-center of the graph canvas (panel overlay in the free chrome slot).
- Resolve the hovered node via geometric hit-testing in flow coordinates so folder-group bodies participate even though they remain pointer-events transparent.
- Prefer the deepest containing node under the cursor (`max(ancestors.length)` among hits); nested files/groups naturally outrank their ancestors.
- Keep hover path local to the graph canvas; do not write `activePath` or other workspace selection state on hover.
- Leave folder-group `pointer-events: none`, `dragHandle`, and pan/click-through behavior unchanged.

## Capabilities

### New Capabilities

- `graph-hover-path-overlay`: Hover path readout at the bottom-center of the dependency graph, including hit-testing through transparent folder-group bodies.

### Modified Capabilities

- (none)

## Impact

- UI: `GraphCanvas` and a small GraphCanvas-local helper/hook/partial for hit-test + overlay.
- React Flow: read absolute node bounds / viewport (`screenToFlowPosition` or equivalent); no change to node types' drag or pointer-events model.
- i18n: optional accessibility label for the overlay if needed; path text itself is the cruise path string.
- Tests: pure hit-test helper unit tests; optional GraphCanvas-level hover behavior coverage.
- No domain layout, libavoid, workspace store shape, or status-bar behavior changes.
