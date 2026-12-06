import type { Config } from 'release-it';

export default {
  git: {
    commitMessage: 'chore: release v${version}',
    requireBranch: 'main',
    requireCleanWorkingDir: true,
    tagName: 'v${version}',
  },
  github: {
    release: true,
    releaseName: 'v${version}',
  },
  npm: {
    publish: true,
    skipChecks: true,
  },
  plugins: {
    '@release-it/conventional-changelog': {
      preset: {
        name: 'conventionalcommits',
        types: [
          { type: 'feat', section: 'Features' },
          { type: 'fix', section: 'Bug Fixes' },
          { type: 'perf', section: 'Performance Improvements' },
          { type: 'revert', section: 'Reverts' },
          { type: 'chore', section: 'Miscellaneous Chores' },
        ],
      },
      infile: 'CHANGELOG.md',
    },
  },
  hooks: {
    'before:init': ['npm run lint', 'npm run format:check', 'npm run test', 'npm run depcruise', 'npm run build'],
  },
} satisfies Config;
