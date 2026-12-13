# Tasks

## 1. Auto port (default / `auto`)

- [x] 1.1 Update port parsing in `bin/dependency-cruiser-json-viewer.mjs` so omitted `--port` / `-p` and `--port auto` / `-p auto` enter auto mode, while a numeric value stays exact-bind; verify `--help` / usage text documents `number | auto` and that invalid values (non-integer, out of range, unknown tokens) still exit non-zero
- [x] 1.2 On `EADDRINUSE` in auto mode, scan upward through `65535` without prompting; remove the readline TTY confirm path (do not use `isTTY` for port recovery); verify with a held default port that the server binds the next free port and logs that URL, and that `--port <busy>` still exits non-zero without scanning
- [x] 1.3 Update README port examples / options wording for default auto behavior and verify the documented `--port auto` and omitted-`--port` commands match the CLI

## 2. Stdin cruise result (no path, non-TTY only)

- [x] 2.1 Resolve stdin vs file mode: no path with `stdin.isTTY` → error + non-zero exit; no path with non-TTY → stdin mode; otherwise file path. Do not special-case positional `-`. Reject `--watch` / `-w` in stdin mode before reading stdin; verify TTY bare invoke and watch conflict exit without binding the server
- [x] 2.2 Read non-TTY stdin to an in-memory buffer and serve it at `/cruise-result.json` with `watch: false` in `/envs.js`; when a file path is given, load the file and do not read stdin; verify `printf '…json…' | node bin/… --no-open --port <free>` serves the payload and that a path invocation ignores piped stdin
- [x] 2.3 Document stdin usage in README (pipe without path as primary, TTY without file path errors, file path ignores stdin, watch conflict; no `-` alias) and add a CLI options table covering all flags including `--port` (`number | auto`); verify the table and examples match `printUsage` / implemented behavior

## 3. Integration smoke

- [x] 3.1 Smoke the depcruise-style pipe against a built `dist`: `npx depcruise src -T json | node bin/dependency-cruiser-json-viewer.mjs --no-open` and verify the process stays up and `/cruise-result.json` returns parseable cruise JSON
