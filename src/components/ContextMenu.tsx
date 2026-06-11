import { useEffect, useRef } from 'react';
import type { ContextMenuState } from '../types';

interface ContextMenuProps {
  menu: ContextMenuState;
  onClose: () => void;
  onAction: (action: string, path: string) => void;
}

const ITEMS = [
  { label: 'New File', action: 'new-file' },
  { label: 'New Folder', action: 'new-folder' },
  { label: 'Rename', action: 'rename' },
  { label: 'Delete', action: 'delete' },
];

export function ContextMenu({ menu, onClose, onAction }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="fixed z-[100] min-w-[180px] bg-[#383838] border border-[#454545] shadow-lg py-1"
      style={{ left: menu.x, top: menu.y }}
    >
      {ITEMS.map((item) => (
        <button
          key={item.action}
          type="button"
          className="flex w-full px-6 py-1.5 text-xs text-ide-text hover:bg-ide-selection text-left"
          onClick={() => {
            onAction(item.action, menu.path);
            onClose();
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
