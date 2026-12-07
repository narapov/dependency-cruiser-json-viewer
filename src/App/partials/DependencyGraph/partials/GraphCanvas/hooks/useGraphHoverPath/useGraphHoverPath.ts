import { useState, type MouseEvent as ReactMouseEvent } from 'react';

import { useReactFlow, type InternalNode, type Node } from '@xyflow/react';

import { isGraphHoverChromeTarget, pickHoveredGraphNodePath } from '../../helpers';
import type { VisibleTreeLayoutedNode } from '../../types';

interface UseGraphHoverPathConfig {
  positionedNodes: ReadonlyMap<string, VisibleTreeLayoutedNode>;
}

interface UseGraphHoverPathResult {
  hoveredPath: string | null;
  onPointerMove: (event: ReactMouseEvent) => void;
  onPointerLeave: () => void;
}

function toHoverCandidate(
  node: Node,
  internal: InternalNode,
  depth: number,
): { id: string; x: number; y: number; width: number; height: number; depth: number } | null {
  const width = internal.measured.width ?? internal.width ?? 0;
  const height = internal.measured.height ?? internal.height ?? 0;
  if (width <= 0 || height <= 0) {
    return null;
  }

  const { x, y } = internal.internals.positionAbsolute;

  return { id: node.id, x, y, width, height, depth };
}

/**
 * Tracks the cruise path under the pointer via geometric hit-testing on React Flow absolute bounds.
 */
export function useGraphHoverPath(config: UseGraphHoverPathConfig): UseGraphHoverPathResult {
  const { positionedNodes } = config;

  const { screenToFlowPosition, getNodes, getInternalNode } = useReactFlow();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  const onPointerMove = (event: ReactMouseEvent) => {
    if (isGraphHoverChromeTarget(event.target)) {
      setHoveredPath(prev => (prev === null ? prev : null));
      return;
    }

    const point = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const candidates = getNodes()
      .map(node => {
        const internal = getInternalNode(node.id);
        if (!internal) {
          return null;
        }

        const depth = positionedNodes.get(node.id)?.ancestors.length ?? 0;
        return toHoverCandidate(node, internal, depth);
      })
      .filter((candidate): candidate is NonNullable<typeof candidate> => candidate != null);

    const nextPath = pickHoveredGraphNodePath(point, candidates);
    setHoveredPath(prev => (prev === nextPath ? prev : nextPath));
  };

  const onPointerLeave = () => {
    setHoveredPath(prev => (prev === null ? prev : null));
  };

  return { hoveredPath, onPointerMove, onPointerLeave };
}
