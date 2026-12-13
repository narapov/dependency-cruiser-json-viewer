# cli-stdin Specification

## Purpose

Defines how the CLI accepts a dependency-cruiser cruise-result JSON payload from non-TTY standard input when no cruise-result file path is given, including TTY rejection and conflict rules with watch mode.

## Requirements

### Requirement: Non-TTY with no file path reads cruise result from stdin

When the CLI is started without a cruise-result file path and standard input is not an interactive TTY, the CLI MUST read the cruise-result JSON from standard input until EOF, keep that payload in memory, and serve it at `/cruise-result.json`.

#### Scenario: Pipe cruise JSON without a path

- **WHEN** the CLI is started with no cruise-result positional argument
- **AND** stdin is not a TTY
- **AND** cruise-result JSON is provided on stdin
- **THEN** the process starts the viewer server
- **AND** `GET /cruise-result.json` returns the JSON that was read from stdin

#### Scenario: Redirect file into stdin mode

- **WHEN** the CLI is started with no cruise-result file path
- **AND** stdin is redirected from a cruise-result JSON file (not a TTY)
- **THEN** `GET /cruise-result.json` returns that file's contents

### Requirement: TTY without a file path is rejected

When standard input is an interactive TTY and there is no cruise-result file path, the CLI MUST print an error and MUST exit with a non-zero status without reading a cruise-result payload from the terminal and without starting the server.

#### Scenario: Bare invoke on TTY exits

- **WHEN** the CLI is started with no cruise-result positional argument
- **AND** stdin is a TTY
- **THEN** the process prints an error
- **AND** exits with a non-zero status
- **AND** does not bind the HTTP server

### Requirement: File path uses the file and ignores stdin

When the user passes a cruise-result file path as the positional argument, the CLI MUST load that file from disk and MUST NOT read the cruise-result payload from standard input.

#### Scenario: Path wins over piped stdin

- **WHEN** the CLI is started with a cruise-result `.json` file path
- **AND** data is also available on stdin
- **THEN** `GET /cruise-result.json` returns the contents of the file path
- **AND** the process does not use stdin as the cruise-result source

### Requirement: Watch is rejected in stdin mode

When the CLI is in stdin mode (no cruise-result file path with non-TTY stdin), and the user also passes `--watch` or `-w`, the CLI MUST print an error and MUST exit with a non-zero status without starting the server.

#### Scenario: Stdin mode with watch exits

- **WHEN** the CLI is started with no cruise-result file path
- **AND** stdin is not a TTY
- **AND** `--watch` (or `-w`) is passed
- **THEN** the process prints an error that watch is not supported with stdin
- **AND** exits with a non-zero status
- **AND** does not bind the HTTP server

### Requirement: Stdin mode keeps unrelated options available

When the CLI is in stdin mode, the CLI MUST still accept `--port` / `-p`, `--host` / `-h`, `--no-open`, and `--workspace-settings` with the same meanings as in file mode, subject to the port rules in `cli-server-port`.

#### Scenario: Stdin with port and no-open

- **WHEN** the CLI is started with no cruise-result file path
- **AND** stdin is not a TTY and provides valid cruise JSON
- **AND** `--port` is set to a free numeric port
- **AND** `--no-open` is passed
- **THEN** the server binds that port
- **AND** does not open a browser
