import { describe, expect, it } from 'vitest';

import { pickHoveredGraphNodePath, type HoverHitCandidate } from './pickHoveredGraphNodePath';

function candidate(overrides: Partial<HoverHitCandidate> & Pick<HoverHitCandidate, 'id'>): HoverHitCandidate {
  return {
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    depth: 0,
    ...overrides,
  };
}

describe('pickHoveredGraphNodePath', () => {
  it('returns null when no candidate contains the point', () => {
    expect(pickHoveredGraphNodePath({ x: 200, y: 200 }, [candidate({ id: 'src', width: 50, height: 50 })])).toBeNull();
  });

  it('prefers a nested file over its ancestor folder group', () => {
    const path = pickHoveredGraphNodePath({ x: 30, y: 30 }, [
      candidate({ id: 'src', depth: 0, width: 200, height: 200 }),
      candidate({ id: 'src/a.ts', depth: 1, x: 20, y: 20, width: 40, height: 30 }),
    ]);

    expect(path).toBe('src/a.ts');
  });

  it('prefers the deepest nested folder group over an outer group', () => {
    const path = pickHoveredGraphNodePath({ x: 40, y: 40 }, [
      candidate({ id: 'src', depth: 0, width: 300, height: 300 }),
      candidate({ id: 'src/App', depth: 1, x: 10, y: 10, width: 200, height: 200 }),
      candidate({ id: 'src/App/partials', depth: 2, x: 20, y: 20, width: 100, height: 100 }),
    ]);

    expect(path).toBe('src/App/partials');
  });
});
