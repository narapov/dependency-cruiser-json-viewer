# Proposal

## Why

Selecting a file or a collapsed folder already paints its incoming/outgoing graph edges. Selecting an **expanded** folder only styles the folder-group node: the folder is not a visible edge endpoint, and membership checks only match exact paths, so cross-boundary edges of its children stay unhighlighted. Users who activate an open folder to inspect how that package couples to the rest of the graph get no edge feedback.

## What Changes

- When workspace `activePath` is a folder, highlight visible graph edges that **leave or enter that folder's subtree** (children's connections outside the folder) with the existing outgoing/incoming edge colors.
- Do **not** highlight edges that stay entirely inside the folder (internal child-to-child links).
- Keep current behavior for file `activePath` and for collapsed-folder endpoints (exact / aggregated file match).
- Reuse existing stroke resolution (user highlights and selection still win over active-path colors; protected edges stay protected).

## Capabilities

### New Capabilities

- `graph-active-path-edge-highlight`: How workspace `activePath` drives incoming/outgoing dependency-edge emphasis on the graph, including expanded-folder boundary (leave/enter) highlighting and excluding internal folder edges.

### Modified Capabilities

- (none)

## Impact

- UI: `isPathOnDependencyEdge` / `DependencyEdge` membership against `activePath` (likely needs cruise-snapshot folder membership, not path-prefix string checks).
- Possibly widen what edge `aggregated` carries, or read `cruiseSnapshot` in the membership path — design chooses one.
- Tests: unit coverage for folder leave/enter vs internal; collapsed/file cases remain green.
- No change to Dependency panel relations, libavoid routing, user edge-highlight maps, or expand/collapse storage.
