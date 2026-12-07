import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Panel } from '@xyflow/react';

import { getBaseName } from '@/domain';
import { MaterialFileSystemIcon } from '@/Shared';

import { useWorkspaceStore } from '../../../../../../stores/workspaceStore';

import styles from './HoveredPathPanel.module.css';

interface HoveredPathPanelProps {
  path: string | null;
}

/** Bottom cruise-path readout for the node under the pointer, between MiniMap and Controls. */
export function HoveredPathPanel(props: HoveredPathPanelProps) {
  const { path } = props;

  const isFolder = useWorkspaceStore(state => (path ? state.cruiseSnapshot.nodes.get(path)?.isFolder : undefined));

  if (!path) {
    return null;
  }

  const name = getBaseName(path);

  return (
    <Panel position="bottom-left" className={styles.panel}>
      <Box
        title={path}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          maxWidth: '100%',
          minWidth: 0,
          px: 1.5,
          py: 0.75,
          borderRadius: 1,
          bgcolor: 'background.paper',
          boxShadow: 1,
          userSelect: 'none',
        }}
      >
        <Box component="span" sx={{ fontSize: 12, flexShrink: 0, display: 'inline-flex' }}>
          <MaterialFileSystemIcon name={name} isFolder={isFolder} />
        </Box>
        <Typography
          variant="caption"
          component="div"
          sx={{
            minWidth: 0,
            fontFamily: 'monospace',
            fontSize: 12,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {path}
        </Typography>
      </Box>
    </Panel>
  );
}
