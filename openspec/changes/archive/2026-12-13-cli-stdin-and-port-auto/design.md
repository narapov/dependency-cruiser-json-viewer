# Design

## Context

See proposal.md for motivation. Today `bin/dependency-cruiser-json-viewer.mjs` requires a positional `.json` path, streams that file for `GET /cruise-result.json`, and on default-port `EADDRINUSE` prompts via `readline` only when `process.stdin.isTTY`.

## Goals / Non-Goals

**Goals:**

- Make the shortest pipe work: no cruise-result path + non-TTY stdin → read stdin.
- Reject interactive TTY invocations that have no cruise-result file path with a clear error — do not wait for keyboard JSON.
- When a file path is given, use the file only and never read stdin for the cruise result.
- Serve stdin payload from an in-memory buffer (no temp file).
- Make omitted / `auto` port silently recover on busy without prompts (`isTTY` unused for port recovery).
- Keep the CLI a single `.mjs` entry with no new npm dependencies.

**Non-Goals:**

- Supporting positional `-` as an stdin/file alias.
- Using `isTTY` for port recovery or next-free-port prompts.
- Erroring when a file path is used while stdin also has data (file wins; stdin is ignored).
- Watching stdin or re-reading the pipe after startup.
- Changing host binding, workspace-settings semantics, or the UI watch socket protocol.
- Validating cruise JSON schema in the CLI (UI already handles parse/load errors).

## Decisions

### 1. Stdin mode = no file path + non-TTY

- **Choice:** If there is no cruise-result positional path and `process.stdin.isTTY` is truthy → error + non-zero exit (no server). If there is no path and stdin is not a TTY → stdin mode (read until EOF). If a positional path is present → file mode. Do not treat `-` as a special stdin token (a literal `-` path would fail the existing `.json` / file checks like any other bad path). Port recovery never consults `isTTY`.
- **Why:** Shortest pipe UX without hanging on a bare TTY invoke; skipping `-` avoids a redundant, confusing alias once path-less pipe works.
- **Alternative:** Require / support explicit `-` like `depcruise-fmt` — rejected (no benefit once no-path pipe works; confuses users).

### 2. Buffer stdin in memory before listen

- **Choice:** Await full stdin (`data`/`end` or equivalent) into a string/Buffer, then create the HTTP server and respond to `/cruise-result.json` with that buffer. `watch` stays off (`window.envs.watch = false`).
- **Why:** The server may handle multiple GETs; a one-shot pipe cannot be re-streamed. Temp files were explicitly out of scope.
- **Alternative:** Write a temp file and reuse the file path code path — rejected per product choice.

### 3. Conflict checks for stdin mode

- **Choice:** After resolving stdin vs file mode: if stdin mode and `--watch` / `-w`, print an error and `process.exit(1)` before reading stdin (or immediately after parseArgs). Prefer failing the TTY-without-file check before attempting to read. A normal file path with data on stdin is not an error — load the file and ignore stdin.
- **Why:** Watch needs a path on disk; hard-fail is clearer than soft-ignore.
- **Alternative:** Soft-ignore `--watch` — rejected (spec requires hard error).

### 4. Port mode: omitted / `auto` vs numeric explicit

- **Choice:** Treat port as auto when `values.port` is `undefined` or the string `auto` (case-sensitive `auto` as the CLI token). Auto: try `DEFAULT_PORT`, on `EADDRINUSE` scan `DEFAULT_PORT + 1`…`65535` with no prompt. Numeric `--port` / `-p`: fail fast on busy. Remove `readline` port prompt and all `isTTY` gating for port recovery.
- **Why:** Pipe/stdin cannot answer a prompt; making auto the default unifies environments. Explicit number keeps pinned-port scripts predictable.
- **Alternative:** Separate `--auto-port` flag — rejected (extends `--port` instead).
- **Alternative:** Keep TTY prompt for omitted port — rejected (user chose default auto).

### 5. Detect “explicit numeric port” from parseArgs value, not equality to 7347

- **Choice:** Explicit fail-fast when a port option was provided and parses as an integer in range. `auto` and omitted are non-explicit.
- **Why:** `-p 7347` must still fail fast when busy; omitted/`auto` must scan.
- **Alternative:** Compare resolved port to `DEFAULT_PORT` — rejected (wrong for `-p 7347`).

### 6. README: stdin section + options table

- **Choice:** Lead with the no-path pipe example; state that TTY without a file path errors; state that `--watch` is invalid in stdin mode and that a file path ignores stdin; do not document a `-` alias; add a markdown table of CLI options (`--port` includes `number | auto`, default auto starting at 7347).
- **Why:** Proposal requires discoverability next to existing usage examples.

## Risks / Trade-offs

- **[Risk] Large cruise JSON held in RAM** → Acceptable for local viewer use; document that stdin buffers the full payload. Mitigation: file-path mode remains for huge artifacts if needed.
- **[Risk] Scripts that relied on non-TTY default-busy exit** → Behavior changes to auto-bind. Mitigation: pass explicit numeric `--port` to restore fail-fast; call out as **BREAKING** in proposal/changelog.
- **[Risk] Empty or invalid stdin** → Serve whatever was read (possibly empty); UI surfaces load/parse failure. Mitigation: optional later CLI JSON parse — out of scope.
- **[Trade-off] Removing the confirm prompt** → Less control for interactive users who preferred failing on busy 7347 without `-p`. Mitigation: use `--port 7347` for exact bind.
- **[Trade-off] No `-` alias** → Slightly different from `depcruise-fmt` input syntax. Mitigation: path-less pipe is the documented primary form.

## Migration Plan

- Ship in the next package version that updates `bin/` and `README.md`.
- Call out breaking default-port auto-scan (removed TTY prompt / non-TTY fail-fast) in the changelog; document new stdin mode and its `--watch` conflict as a new feature, not a break.
- Rollback: revert `bin/` + README; restore TTY port prompt and file-only input.

## Open Questions

- None for this scope.
