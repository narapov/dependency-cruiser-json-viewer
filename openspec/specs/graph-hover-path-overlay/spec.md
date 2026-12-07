# graph-hover-path-overlay Specification

## Purpose

Shows the full cruise path of the graph node under the cursor in a bottom-center canvas overlay, including when the cursor is over transparent expanded folder-group bodies, without changing selection or pan/drag behavior.

## Requirements

### Requirement: Hover path overlay shows full cruise path

While the pointer is over the dependency graph canvas and a visible graph node is under the cursor, the system SHALL show that node's full cruise path as a single plain text string in an overlay at the bottom-center of the graph canvas. The overlay MUST use canvas-local positioning (panel overlay over the graph), MUST NOT replace or drive the app status bar, and MUST NOT change workspace `activePath` or other selection state solely because of hover. When no node is under the cursor, the overlay MUST be hidden or empty.

#### Scenario: Hovering a file node shows its path

- **WHEN** the pointer is over a visible file node whose cruise path is `src/App/App.tsx`
- **THEN** the bottom-center graph overlay displays `src/App/App.tsx`

#### Scenario: Hovering a collapsed folder leaf shows its path

- **WHEN** the pointer is over a visible collapsed folder node whose cruise path is `src/Shared`
- **THEN** the bottom-center graph overlay displays `src/Shared`

#### Scenario: Leaving all nodes clears the overlay

- **WHEN** the pointer moves from a hovered node onto empty pane space with no node bounds under the cursor
- **THEN** the overlay no longer displays a path

#### Scenario: Hover does not activate selection

- **WHEN** the pointer enters a node that is not the current `activePath`
- **THEN** workspace `activePath` remains unchanged until the user clicks (or otherwise explicitly activates) a path

### Requirement: Expanded folder-group bodies participate in hover hit-testing

The system SHALL resolve the hovered node using geometric containment in graph (flow) coordinates so that expanded folder-group bodies contribute to hover even when those groups remain pointer-event transparent for pan, drag-through, and child interaction. When multiple node bounds contain the pointer, the system SHALL pick the containing node with the greatest ancestry depth. Folder-group header-only DOM hit targets MUST NOT be the sole way to hover an expanded folder. Enabling hover for folder-group bodies MUST NOT require changing folder-group `pointer-events` / pan / `dragHandle` behavior.

#### Scenario: Empty area of an expanded folder group shows the folder path

- **WHEN** the pointer is over the interior of an expanded folder-group rectangle (not over a child node) whose cruise path is `src/App/partials`
- **THEN** the bottom-center graph overlay displays `src/App/partials`

#### Scenario: Child node wins over ancestor folder group

- **WHEN** the pointer is over a child file or folder node that lies inside an expanded folder group's bounds
- **THEN** the overlay shows the child's cruise path, not the ancestor folder group's path

#### Scenario: Nested folder groups prefer the deepest group

- **WHEN** the pointer is over empty interior that lies inside both an outer and an inner expanded folder group
- **THEN** the overlay shows the inner (deeper) folder group's cruise path

#### Scenario: Pan and drag-through remain available on folder-group bodies

- **WHEN** the user pans by dragging on the empty body of an expanded folder group, or interacts with nodes/edges through that body
- **THEN** behavior matches the pre-change click-through / pan-through model (folder-group bodies do not become `nopan` dead zones)
