# graph-active-path-edge-highlight Specification

## Purpose

Defines how workspace `activePath` emphasizes incoming and outgoing dependency edges on the graph, including leave/enter edges when the active path is an expanded folder and excluding edges that stay inside that folder.

## Requirements

### Requirement: Active file or collapsed folder emphasizes incident edges

When workspace `activePath` is a file, or a folder that is a visible edge endpoint, the system SHALL emphasize each visible dependency edge for which that path is the edge's visible source endpoint, visible target endpoint, or an aggregated file dependency endpoint on that side. Emphasized edges whose active path is on the source side MUST use the graph outgoing edge color; those with the active path on the target side MUST use the graph incoming edge color. User edge highlights and edge selection MUST continue to override active-path emphasis according to existing stroke precedence. Protected dependency edges MUST NOT receive active-path incoming/outgoing colors.

#### Scenario: Active file highlights its outgoing edge

- **WHEN** `activePath` is `src/a.ts` and a visible edge has source `src/a.ts` (or an aggregated dependency whose source is `src/a.ts`)
- **THEN** that edge is emphasized with the outgoing edge color (unless a user highlight or selection applies, or the edge is protected)

#### Scenario: Active file highlights its incoming edge

- **WHEN** `activePath` is `src/b.ts` and a visible edge has target `src/b.ts` (or an aggregated dependency whose target is `src/b.ts`)
- **THEN** that edge is emphasized with the incoming edge color (unless a user highlight or selection applies, or the edge is protected)

#### Scenario: Active collapsed folder highlights edges at the folder leaf

- **WHEN** `activePath` is a collapsed folder path that is a visible edge endpoint
- **THEN** incident edges at that endpoint are emphasized as outgoing or incoming according to whether the folder is the source or target side

### Requirement: Active folder emphasizes leave and enter edges only

When workspace `activePath` is a folder path present in the cruise snapshot, the system SHALL emphasize a visible dependency edge as outgoing when at least one of that edge's aggregated file dependencies leaves the folder's subtree (source under the folder, target outside it), and as incoming when at least one aggregated file dependency enters the folder's subtree (target under the folder, source outside it). Whether a file lies under the folder MUST be decided from the cruise snapshot path index (folder descendant files or equivalent snapshot ancestry), not by comparing path strings with a prefix. Edges whose aggregated dependencies are entirely internal to the folder's subtree MUST NOT receive active-path incoming/outgoing emphasis solely because the folder is active. This leave/enter rule MUST apply when the folder is expanded as a folder group (not a visible edge endpoint) so that children's cross-boundary edges are emphasized.

#### Scenario: Expanded active folder highlights a leave edge

- **WHEN** `activePath` is expanded folder `src/App`, a child file under `src/App` depends on a module outside `src/App`, and that dependency is represented by a visible graph edge
- **THEN** that edge is emphasized with the outgoing edge color (unless a user highlight or selection applies, or the edge is protected)

#### Scenario: Expanded active folder highlights an enter edge

- **WHEN** `activePath` is expanded folder `src/App`, a module outside `src/App` depends on a child file under `src/App`, and that dependency is represented by a visible graph edge
- **THEN** that edge is emphasized with the incoming edge color (unless a user highlight or selection applies, or the edge is protected)

#### Scenario: Expanded active folder does not highlight internal edges

- **WHEN** `activePath` is expanded folder `src/App` and a visible edge's aggregated dependencies are only between modules under `src/App`
- **THEN** that edge does not receive active-path incoming or outgoing emphasis because of `src/App`

#### Scenario: Folder membership uses snapshot topology

- **WHEN** the system decides whether an aggregated dependency leaves or enters the active folder
- **THEN** membership under that folder is taken from the cruise snapshot path index
- **AND** hierarchy is not decided by slicing or prefix-matching path strings
