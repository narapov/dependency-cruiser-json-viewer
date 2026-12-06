# graph-viewport-fit Specification

## Purpose

Defines how the dependency graph camera frames the canvas when auto-fitting the visible graph after selection changes and when focusing a single node.

## Requirements

### Requirement: Auto-fit uses ten percent viewport padding

When the canvas auto-fits the visible graph after an initial layout or a selection change (and auto-fit is applicable for the current layout mode), the system SHALL call the graph viewport fit with padding of `10%` of the viewport on each side.

#### Scenario: Selection change auto-fit padding

- **WHEN** the visible graph auto-fits because the selection changed or the initial custom-layout graph appeared
- **THEN** the fit uses padding `10%`
- **AND** the fitted bounds remain centered in the viewport

### Requirement: Focus node uses twenty percent viewport padding

When the user focuses a single graph node (immediate focus when the node already exists, or deferred focus after a rebuild adds it), the system SHALL fit the viewport to that node with padding of `20%` of the viewport on each side so the node stays centered with surrounding space.

#### Scenario: Immediate focus padding

- **WHEN** the user focuses a node that is already present on the canvas
- **THEN** the viewport fits that node with padding `20%`

#### Scenario: Deferred focus padding after rebuild

- **WHEN** the user focuses a node that appears only after a graph rebuild finishes measuring it
- **THEN** the deferred fit uses the same padding `20%` as immediate focus
