export interface HoverHitCandidate {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
}

function containsPoint(candidate: HoverHitCandidate, point: { x: number; y: number }): boolean {
  return (
    point.x >= candidate.x &&
    point.y >= candidate.y &&
    point.x <= candidate.x + candidate.width &&
    point.y <= candidate.y + candidate.height
  );
}

/** Picks the deepest cruise path whose absolute bounds contain the flow-space point. */
export function pickHoveredGraphNodePath(
  point: { x: number; y: number },
  candidates: readonly HoverHitCandidate[],
): string | null {
  const best = candidates
    .filter(candidate => containsPoint(candidate, point))
    .reduce<HoverHitCandidate | null>(
      (current, candidate) => (!current || candidate.depth > current.depth ? candidate : current),
      null,
    );

  return best?.id ?? null;
}
