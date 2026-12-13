# Proposal

## Why

The CLI only accepts a cruise-result file path, so the common dependency-cruiser pipe workflow (`depcruise … -T json | …`) cannot feed the viewer without an intermediate file. Separately, default-port recovery today depends on an interactive TTY prompt, which never runs for piped stdin — so pipe users hit a hard fail when `7347` is busy.

## What Changes

- Accept cruise JSON from stdin when there is no cruise-result file path and stdin is not an interactive TTY — so `depcruise … -T json | dependency-cruiser-json-viewer` works with no extra positional.
- When stdin is a TTY and there is no cruise-result file path, the CLI MUST error and exit non-zero instead of waiting for keyboard input.
- When a cruise-result file path is provided, use that file and do not read stdin.
- Buffer stdin JSON in memory and serve it at `/cruise-result.json` (no temporary file).
- In stdin mode, `--watch` / `-w` is invalid; the CLI exits with a non-zero status and an error.
- Change default listen-port behavior to **auto**: when `--port` / `-p` is omitted (or set to `auto`), try `7347`, and on busy scan upward without prompting.
- **BREAKING:** remove the interactive “Use next free port?” TTY prompt; non-explicit port recovery is always silent auto-scan (`isTTY` is not used for port recovery).
- Keep exact bind when `--port` / `-p` is a number: busy port still fails fast.
- Document stdin usage and add a CLI options table in `README.md`.

## Capabilities

### New Capabilities

- `cli-stdin`: reading a cruise-result JSON payload from non-TTY stdin when no file path is given, rejecting TTY stdin-without-file, in-memory serving, and conflict rules with watch mode.

### Modified Capabilities

- `cli-server-port`: default (and `auto`) port selection becomes silent next-free-port scan; TTY prompt for port recovery is removed; numeric `--port` stays fail-fast when busy.

## Impact

- `bin/dependency-cruiser-json-viewer.mjs` (arg parsing, stdin read / TTY guard, `/cruise-result.json` response, listen / `EADDRINUSE` handling, usage text; remove readline port prompt).
- `README.md` (stdin examples, options table, watch/port wording).
- `openspec/specs/cli-server-port/spec.md` requirements (via delta); new `cli-stdin` capability.
- No new runtime dependencies.
