# Design

## Context

See proposal.md — Why. Today `DependencyEdge` resolves `activePathSide` via `isPathOnDependencyEdge(activePath, source, target, aggregated)`, which only matches exact visible endpoints or aggregated `source`/`target` file paths. Expanded folder groups are not edge endpoints, so their leave/enter edges never match. Edge `aggregated` is `Pick<ModuleDependency, 'id' | 'source' | 'target'>` — no ancestor lists on the wire. Cruise snapshot folder nodes already expose `descendantFiles` and `externalDependencies` / `externalDependents` (same leave/enter semantics as the Dependency panel). Project path-topology rules forbid deciding "under folder" with path-prefix string checks.

## Goals / Non-Goals

**Goals:**

- Extend active-path edge membership so folder `activePath` highlights leave/enter edges of that folder's subtree
- Keep file and collapsed-folder endpoint matching behavior
- Keep stroke precedence (user highlight → active-path colors → selection override; protected edges skip active-path colors)
- Prefer snapshot topology over widening edge payload unless payload proves necessary

**Non-Goals:**

- Changing Dependency panel / `getNodeRelations` APIs
- Highlighting internal folder edges
- New colors, legend entries, or i18n for this behavior
- Using `expandedFolderPaths` as a gate (expand state only changes which nodes are endpoints; leave/enter membership is path-based)

## Decisions

### D1: Folder leave/enter via snapshot membership on aggregated file deps

Extend the membership helper (signature may gain `cruiseSnapshot` or a small folder-membership callback) so that when `activePath` resolves to a folder node:

- **Outgoing** if some aggregated dep has source in the folder subtree and target outside it
- **Incoming** if some aggregated dep has target in the folder subtree and source outside it
- **Neither** when both endpoints are inside (internal) or both outside

Decide "in subtree" with snapshot data: `folderNode.descendantFiles.has(filePath)` (deps are always file endpoints). Do **not** use `path.startsWith(folder + '/')`.

Keep the existing exact `path === source|target` and `aggregated.*.source|target === path` checks first so files and collapsed folder leaves stay cheap and unchanged.

**Why:** Matches domain leave/enter without requiring ancestors on every edge payload; aligns with `cruise-snapshot-path-topology`.  
**Alternative rejected:** Widen `DependencyEdgeAggregated` with `sourceAncestors`/`targetAncestors` — more graph build plumbing for data the snapshot already has.  
**Alternative rejected:** Gate on `expandedFolderPaths[activePath]` — unnecessary; when collapsed, endpoint equality already covers incident edges; when expanded, subtree rule is what matters.

### D2: Wire snapshot from `DependencyEdge` store selector

`DependencyEdge` already reads `activePath` from `useWorkspaceStore`. Read `cruiseSnapshot` in the same selector (or pass nodes map) when computing `activePathSide`. Keep the pure membership helper unit-testable without React.

**Why:** Snapshot is ambient workspace state; no new props through React Flow edge render.  
**Alternative rejected:** Precompute a Set of emphasized edge ids in a parent hook — heavier invalidation surface for the same per-edge check.

### D3: Side conflict on one edge

A single visible edge aggregates deps in one direction between two visible nodes. For one active folder, leave and enter on the same edge are not expected. If both somehow match while scanning aggregated deps, prefer the first matching side in scan order: try outgoing (leave) first, then incoming (enter). Document in tests as a guard, not a product feature.

**Why:** Spec needs a deterministic side; real graphs should not hit this.  
**Alternative rejected:** Split/paint both colors — unsupported by current single-stroke model.

### D4: Tests live next to the membership helper

Add `dependencyEdgeMembership.test.ts` covering: file exact match; collapsed folder endpoint; expanded folder leave; expanded folder enter; expanded folder internal (null); snapshot membership without path-prefix assumptions (use fixtures with realistic ancestor/descendant structure).

## Risks / Trade-offs

- [Selector reads full snapshot] → Membership only needs the active folder node + `descendantFiles`; still fine at current graph sizes. Mitigate later with a tighter selector if profiling shows churn.
- [Stale mental model: "only when expanded"] → Behavior is "folder activePath ⇒ leave/enter"; collapsed remains correct via endpoint match. Spec scenarios call out the expanded case as the gap being closed.
- [Aggregated empty edges] → No aggregated deps ⇒ no folder leave/enter match; same as today for file match via endpoints only.

## Migration Plan

- UI-only behavior change; no workspace settings migration.
- Rollback = restore previous membership helper / call sites.

## Open Questions

- None. Locked: snapshot `descendantFiles` (D1), no expand-set gate, leave-first on theoretical dual match (D3).
