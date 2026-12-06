import { getMaterialFileIcon, getMaterialFolderIcon } from '@baybreezy/file-extension-icon/material';

interface MaterialFileSystemIconProps {
  name: string;
  isFolder?: boolean;
  isOpen?: boolean;
  className?: string;
}

export function MaterialFileSystemIcon(props: MaterialFileSystemIconProps) {
  const { name, isFolder, isOpen, className } = props;

  const src = isFolder
    ? getMaterialFolderIcon(name, { open: isOpen ?? false, format: 'utf8' })
    : getMaterialFileIcon(name, { format: 'utf8' });

  return (
    <img src={src} alt="" aria-hidden className={className} style={{ width: '1em', height: '1em', flexShrink: 0 }} />
  );
}
