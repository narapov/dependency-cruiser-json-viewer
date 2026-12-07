// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { act, renderHook } from '@testing-library/react';
import type { InternalNode, Node } from '@xyflow/react';

import { useWorkspaceStore } from '../../../../../../stores/workspaceStore';
import type { VisibleTreeLayoutedNode } from '../../types';
import { useGraphHoverPath } from './useGraphHoverPath';

const screenToFlowPosition = vi.hoisted(() => vi.fn(({ x, y }: { x: number; y: number }) => ({ x, y })));
const getNodes = vi.hoisted(() => vi.fn((): Node[] => []));
const getInternalNode = vi.hoisted(() => vi.fn((_id: string): InternalNode | undefined => undefined));

vi.mock('@xyflow/react', () => ({
  useReactFlow: () => ({ screenToFlowPosition, getNodes, getInternalNode }),
}));

function stubPositioned(path: string, ancestors: string[]): VisibleTreeLayoutedNode {
  return {
    path,
    ancestors,
    descendants: [],
    valueCircular: false,
    typeOnlyCircular: false,
    position: { x: 0, y: 0 },
    width: 100,
    height: 100,
  };
}

function stubRfNode(id: string): Node {
  return { id, position: { x: 0, y: 0 }, data: {} };
}

function stubInternal(
  id: string,
  absolute: { x: number; y: number },
  size = { width: 100, height: 100 },
): InternalNode {
  return {
    id,
    position: { x: 0, y: 0 },
    data: {},
    measured: size,
    width: size.width,
    height: size.height,
    internals: {
      positionAbsolute: absolute,
      z: 0,
      userNode: stubRfNode(id),
      isParent: false,
    },
  } as InternalNode;
}

describe('useGraphHoverPath', () => {
  beforeEach(() => {
    screenToFlowPosition.mockImplementation(({ x, y }: { x: number; y: number }) => ({ x, y }));
    getNodes.mockReturnValue([]);
    getInternalNode.mockReturnValue(undefined);
    useWorkspaceStore.getState().setActivePath('src/keep.ts');
  });

  it('sets hoveredPath for a containing node and clears on leave without touching activePath', () => {
    getNodes.mockReturnValue([stubRfNode('src/a.ts')]);
    getInternalNode.mockImplementation(id =>
      id === 'src/a.ts' ? stubInternal('src/a.ts', { x: 0, y: 0 }) : undefined,
    );
    const positionedNodes = new Map([['src/a.ts', stubPositioned('src/a.ts', ['src'])]]);

    const { result } = renderHook(() => useGraphHoverPath({ positionedNodes }));
    const host = document.createElement('div');

    act(() => {
      result.current.onPointerMove({
        clientX: 10,
        clientY: 10,
        target: host,
      } as unknown as React.MouseEvent);
    });

    expect(result.current.hoveredPath).toBe('src/a.ts');
    expect(useWorkspaceStore.getState().activePath).toBe('src/keep.ts');

    act(() => {
      result.current.onPointerLeave();
    });

    expect(result.current.hoveredPath).toBeNull();
    expect(useWorkspaceStore.getState().activePath).toBe('src/keep.ts');
  });

  it('clears hoveredPath when the pointer is over graph chrome', () => {
    getNodes.mockReturnValue([stubRfNode('src/a.ts')]);
    getInternalNode.mockImplementation(id =>
      id === 'src/a.ts' ? stubInternal('src/a.ts', { x: 0, y: 0 }) : undefined,
    );
    const positionedNodes = new Map([['src/a.ts', stubPositioned('src/a.ts', ['src'])]]);
    const { result } = renderHook(() => useGraphHoverPath({ positionedNodes }));

    const pane = document.createElement('div');
    act(() => {
      result.current.onPointerMove({
        clientX: 10,
        clientY: 10,
        target: pane,
      } as unknown as React.MouseEvent);
    });
    expect(result.current.hoveredPath).toBe('src/a.ts');

    const chrome = document.createElement('div');
    chrome.className = 'react-flow__minimap';
    act(() => {
      result.current.onPointerMove({
        clientX: 10,
        clientY: 10,
        target: chrome,
      } as unknown as React.MouseEvent);
    });

    expect(result.current.hoveredPath).toBeNull();
    expect(useWorkspaceStore.getState().activePath).toBe('src/keep.ts');
  });

  it('clears hoveredPath on miss', () => {
    getNodes.mockReturnValue([stubRfNode('src/a.ts')]);
    getInternalNode.mockImplementation(id =>
      id === 'src/a.ts' ? stubInternal('src/a.ts', { x: 0, y: 0 }, { width: 20, height: 20 }) : undefined,
    );
    const positionedNodes = new Map([['src/a.ts', stubPositioned('src/a.ts', ['src'])]]);
    const { result } = renderHook(() => useGraphHoverPath({ positionedNodes }));
    const pane = document.createElement('div');

    act(() => {
      result.current.onPointerMove({
        clientX: 10,
        clientY: 10,
        target: pane,
      } as unknown as React.MouseEvent);
    });
    expect(result.current.hoveredPath).toBe('src/a.ts');

    act(() => {
      result.current.onPointerMove({
        clientX: 100,
        clientY: 100,
        target: pane,
      } as unknown as React.MouseEvent);
    });
    expect(result.current.hoveredPath).toBeNull();
  });
});
