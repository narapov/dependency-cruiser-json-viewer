import type { IModule } from 'dependency-cruiser';
import { describe, expect, it } from 'vitest';

import { buildCruiseSnapshot } from '@/domain';

import { getDependencyKeysFromEdgeData, isPathOnDependencyEdge } from './dependencyEdgeMembership';

function moduleAt(source: string, dependencies: IModule['dependencies'] = []): IModule {
  return { source, dependencies, dependents: [], valid: true } as IModule;
}

function dep(resolved: string): IModule['dependencies'][0] {
  return { resolved, dependencyTypes: ['local'] } as IModule['dependencies'][0];
}

describe('isPathOnDependencyEdge', () => {
  it('matches exact visible endpoints for a file path', () => {
    expect(isPathOnDependencyEdge('src/a.ts', 'src/a.ts', 'src/b.ts', undefined)).toBe('source');
    expect(isPathOnDependencyEdge('src/b.ts', 'src/a.ts', 'src/b.ts', undefined)).toBe('target');
    expect(isPathOnDependencyEdge('src/c.ts', 'src/a.ts', 'src/b.ts', undefined)).toBeNull();
  });

  it('matches aggregated file dependency endpoints', () => {
    const aggregated = [{ id: 'a->b', source: 'src/a.ts', target: 'src/b.ts' }];

    expect(isPathOnDependencyEdge('src/a.ts', 'src/foo', 'src/bar', aggregated)).toBe('source');
    expect(isPathOnDependencyEdge('src/b.ts', 'src/foo', 'src/bar', aggregated)).toBe('target');
  });

  it('matches a collapsed folder that is a visible edge endpoint', () => {
    expect(isPathOnDependencyEdge('src/App', 'src/App', 'src/domain', undefined)).toBe('source');
    expect(isPathOnDependencyEdge('src/App', 'src/domain', 'src/App', undefined)).toBe('target');
  });

  it('highlights leave and enter edges for an expanded folder via descendantFiles', () => {
    const snapshot = buildCruiseSnapshot([
      moduleAt('src/App/a.ts', [dep('src/domain/b.ts')]),
      moduleAt('src/App/c.ts'),
      moduleAt('src/domain/b.ts', [dep('src/App/c.ts')]),
    ]);

    expect(snapshot.nodes.get('src/App')?.descendantFiles.has('src/App/a.ts')).toBe(true);
    expect(snapshot.nodes.get('src/App')?.descendantFiles.has('src/domain/b.ts')).toBe(false);

    expect(
      isPathOnDependencyEdge(
        'src/App',
        'src/App/a.ts',
        'src/domain/b.ts',
        [{ id: 'src/App/a.ts->src/domain/b.ts', source: 'src/App/a.ts', target: 'src/domain/b.ts' }],
        snapshot,
      ),
    ).toBe('source');

    expect(
      isPathOnDependencyEdge(
        'src/App',
        'src/domain/b.ts',
        'src/App/c.ts',
        [{ id: 'src/domain/b.ts->src/App/c.ts', source: 'src/domain/b.ts', target: 'src/App/c.ts' }],
        snapshot,
      ),
    ).toBe('target');
  });

  it('does not highlight internal edges when the active path is a folder', () => {
    const snapshot = buildCruiseSnapshot([moduleAt('src/App/a.ts', [dep('src/App/b.ts')]), moduleAt('src/App/b.ts')]);

    expect(
      isPathOnDependencyEdge(
        'src/App',
        'src/App/a.ts',
        'src/App/b.ts',
        [{ id: 'src/App/a.ts->src/App/b.ts', source: 'src/App/a.ts', target: 'src/App/b.ts' }],
        snapshot,
      ),
    ).toBeNull();
  });

  it('prefers leave (source) over enter when aggregated deps somehow match both sides', () => {
    const snapshot = buildCruiseSnapshot([
      moduleAt('src/App/a.ts', [dep('src/domain/b.ts')]),
      moduleAt('src/App/c.ts'),
      moduleAt('src/domain/b.ts', [dep('src/App/c.ts')]),
    ]);

    const dual = [
      { id: 'leave', source: 'src/App/a.ts', target: 'src/domain/b.ts' },
      { id: 'enter', source: 'src/domain/b.ts', target: 'src/App/c.ts' },
    ];

    expect(isPathOnDependencyEdge('src/App', 'src/App/a.ts', 'src/domain/b.ts', dual, snapshot)).toBe('source');
  });

  it('returns null for a folder without snapshot or aggregated deps', () => {
    expect(isPathOnDependencyEdge('src/App', 'src/a.ts', 'src/b.ts', undefined)).toBeNull();
    expect(
      isPathOnDependencyEdge('src/App', 'src/a.ts', 'src/b.ts', [{ id: 'x', source: 'src/a.ts', target: 'src/b.ts' }]),
    ).toBeNull();
  });
});

describe('getDependencyKeysFromEdgeData', () => {
  it('returns aggregated dependency ids', () => {
    expect(getDependencyKeysFromEdgeData({ aggregated: [{ id: 'a->b', source: 'a', target: 'b' }] })).toEqual(['a->b']);
    expect(getDependencyKeysFromEdgeData(undefined)).toEqual([]);
  });
});
