# Spec Delta

## ADDED Requirements

### Requirement: Omitted or auto port uses silent next-free-port scan

When the user omits `--port` / `-p`, or passes `--port auto` / `-p auto`, the CLI MUST use auto port mode. It MUST first attempt to bind the default port. If that bind fails because the port is already in use, the CLI MUST NOT prompt; it MUST scan upward for a free port as defined by the next-free-port scan requirement.

#### Scenario: Omitted port busy takes next free port

- **WHEN** the CLI is started without `--port` / `-p`
- **AND** the default port is in use
- **AND** a higher port in `default+1`…`65535` is free
- **THEN** the CLI binds that free port without prompting
- **AND** logs the running URL with that bound port

#### Scenario: Explicit auto equals omitted port

- **WHEN** the CLI is started with `--port auto` (or `-p auto`)
- **AND** the default port is in use
- **AND** a higher port in `default+1`…`65535` is free
- **THEN** the CLI binds that free port without prompting
- **AND** logs the running URL with that bound port

## MODIFIED Requirements

### Requirement: Explicit port fails fast when busy

When the user passes `--port` or `-p` with a numeric port value (not `auto`), and that port cannot be bound because it is already in use, the CLI MUST print an error that the port is already in use and MUST exit with a non-zero status. The CLI MUST NOT scan for an alternate port in that case.

#### Scenario: Explicit port busy exits without prompt

- **WHEN** the CLI is started with `--port` (or `-p`) set to a numeric port that is already in use
- **THEN** the process prints an error that the port is already in use
- **AND** exits with a non-zero status
- **AND** does not bind a different port
- **AND** does not ask whether to use another port

### Requirement: Accepted next free port binds upward through 65535

When the CLI is in auto port mode and the default port cannot be bound because it is already in use, the CLI MUST attempt to bind the lowest available port strictly greater than the default port, scanning upward through port `65535` inclusive, on the same bind host already chosen for the server. On success, the CLI MUST report the running URL using the port that was actually bound. If no free port is found in that range, the CLI MUST exit with a non-zero status and an error.

#### Scenario: Next free port is used after accept

- **WHEN** auto port mode is active, the default port is busy, and a higher port in `default+1`…`65535` is free
- **THEN** the CLI binds that free port without prompting
- **AND** logs the running URL with that bound port

#### Scenario: No free port remains in range

- **WHEN** auto port mode is active
- **AND** the default port is busy
- **AND** every port from `default+1` through `65535` is unavailable
- **THEN** the CLI exits with a non-zero status
- **AND** reports that no free port was found

## REMOVED Requirements

### Requirement: Default port busy prompts for next free port on a TTY

**Reason**: Default / `auto` port mode now silently scans for the next free port; the interactive confirm is removed so pipe and TTY behavior match.

**Migration**: Omit `--port` or pass `--port auto`. To fail when a specific port is busy, pass an explicit numeric `--port` / `-p`.

### Requirement: Non-interactive default busy fails without prompt

**Reason**: Non-TTY default-busy no longer fails; it uses the same silent next-free-port scan as TTY auto mode.

**Migration**: Rely on auto scan, or pass an explicit numeric `--port` / `-p` when a fixed port is required.
