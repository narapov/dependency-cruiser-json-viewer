import { MiniMapNode, type MiniMapNodeProps } from '@xyflow/react';

/** MiniMap node with a native SVG tooltip showing the cruise path (`id`). */
export function MiniMapNodeWithTitle(props: MiniMapNodeProps) {
  const { id } = props;

  return (
    <g>
      <title>{id}</title>
      <MiniMapNode {...props} />
    </g>
  );
}
