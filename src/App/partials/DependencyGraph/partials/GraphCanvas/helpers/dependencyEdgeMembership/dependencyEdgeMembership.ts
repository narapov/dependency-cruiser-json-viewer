import type { CruiseSnapshot } from '@/domain';

import type { DependencyEdgeAggregated, DependencyEdgeData } from '../../types';

/**
 * Whether a path is this edge's endpoint, appears in aggregated file deps,
 * or (for a folder path) has leave/enter aggregated deps relative to the folder subtree.
 * Leave (outgoing) is preferred over enter when both somehow match.
 */
export function isPathOnDependencyEdge(
  path: string,
  source: string,
  target: string,
  aggregated: readonly DependencyEdgeAggregated[] | undefined,
  cruiseSnapshot?: CruiseSnapshot,
): 'source' | 'target' | null {
  if (path === source) {
    return 'source';
  }
  if (path === target) {
    return 'target';
  }
  if (aggregated?.some(dep => dep.source === path)) {
    return 'source';
  }
  if (aggregated?.some(dep => dep.target === path)) {
    return 'target';
  }

  if (!cruiseSnapshot || !aggregated?.length) {
    return null;
  }

  const folderNode = cruiseSnapshot.nodes.get(path);
  if (!folderNode?.isFolder) {
    return null;
  }

  const { descendantFiles } = folderNode;

  // Prefer leave (outgoing / source) before enter (incoming / target) on dual match.
  if (aggregated.some(dep => descendantFiles.has(dep.source) && !descendantFiles.has(dep.target))) {
    return 'source';
  }
  if (aggregated.some(dep => descendantFiles.has(dep.target) && !descendantFiles.has(dep.source))) {
    return 'target';
  }

  return null;
}

/** Dependency keys carried by a visible edge for user highlights. */
export function getDependencyKeysFromEdgeData(data: DependencyEdgeData | undefined): string[] {
  return data?.aggregated?.map(dep => dep.id) ?? [];
}
