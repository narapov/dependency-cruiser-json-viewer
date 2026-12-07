# Tasks

## 1. Membership helper

- [x] 1.1 Extend `isPathOnDependencyEdge` (or equivalent) to accept cruise-snapshot context and, when `activePath` is a folder node, return `source` / `target` for leave / enter aggregated deps using `descendantFiles` (no path-prefix checks); verify new unit tests cover file exact match, collapsed folder endpoint, expanded folder leave, expanded folder enter, and expanded folder internal → null
- [x] 1.2 Preserve existing exact endpoint / aggregated file-path matching and document leave-before-enter if both sides somehow match; verify dual-match guard test (or comment + existing cases) and that prior match cases still pass

## 2. Graph edge wiring

- [x] 2.1 Update `DependencyEdge` active-path side resolution to pass `cruiseSnapshot` into the membership helper; verify the graph still emphasizes file/collapsed-folder edges as before and that an expanded active folder emphasizes leave/enter edges only (manual or focused test)

## 3. Verification

- [x] 3.1 Run `npm run test` for the membership helper (and any touched edge tests) and `npm run lint` / `npm run format:check` on changed files; verify all pass
