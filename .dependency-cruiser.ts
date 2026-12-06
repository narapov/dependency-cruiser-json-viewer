import type { IConfiguration } from 'dependency-cruiser';

import { buildFolderImportRules } from './.dependency-cruiser/folder-import-rules.ts';
import { buildLayerImportRules } from './.dependency-cruiser/layer-import-rules.ts';

const config: IConfiguration = {
  forbidden: [
    ...buildLayerImportRules(),
    ...buildFolderImportRules(),
    {
      name: 'src-no-circular',
      severity: 'error',
      from: { path: '^src/' },
      to: { circular: true, dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'src-no-circular-type-only',
      severity: 'error',
      from: { path: '^src/' },
      to: { circular: true, dependencyTypes: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.app.json',
    },
    // Pass-through options for webpack enhanced-resolve (how depcruise maps import
    // strings to on-disk paths before classifying dependencyTypes / applying rules).
    //
    // exportsFields: when a package.json has an `exports` map, use it to resolve
    // entrypoints and subpaths (e.g. `@scope/pkg/material`). Packages without
    // `exports` fall back to mainFields / index files — this setting is ignored
    // for them.
    //
    // conditionNames: which `exports` conditions are active, in preference order
    // (`import` → ESM, `require` → CJS, `node`, then `default` as fallback). Nested
    // maps like `{ import: { types, default } }` are walked with the same list.
    // Without conditionNames, enhanced-resolve looks up exports under conditions
    // `[]`, so modern exports-only subpaths fail to resolve → couldNotResolve /
    // dependencyType "unknown". Layer rules only skip npm|npm-dev|core, so an
    // "unknown" external import is wrongly treated as a forbidden non-src target.
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'types', 'default'],
    },
  },
};

export default config;
