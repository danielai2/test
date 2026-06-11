import { useEffect, useRef, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { Dropdown, DropdownItem } from './Dropdown';
import { FileIcon } from './Sidebar';

interface TabBarProps {
  tabs: string[];
  active: string | null;
  modified: Set<string>;
  fileName: (id: string) => string;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onReorder: (from: number, to: number) => void;
}

export function TabBar({ tabs, active, modified, fileName, onSelect, onClose, onReorder }: TabBarProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [overflowMenu, setOverflowMenu] = useState<{ x: number; y: number } | null>(null);
  const dragIndex = useRef<number | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const check = () => setOverflowing(el.scrollWidth > el.clientWidth + 2);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [tabs]);

  return (
    <div className="tabbar">
      <div className="tabbar-tabs" ref={listRef}>
        {tabs.map((id, index) => {
          const isActive = id === active;
          const isModified = modified.has(id);
          const name = fileName(id);
          return (
            <div
              key={id}
              className={`tab ${isActive ? 'active' : ''}`}
              draggable
              onDragStart={(e) => {
                dragIndex.current = index;
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragIndex.current !== null && dragIndex.current !== index) {
                  onReorder(dragIndex.current, index);
                }
                dragIndex.current = null;
              }}
              onMouseDown={(e) => {
                // middle click closes the tab, like VS Code
                if (e.button === 1) {
                  e.preventDefault();
                  onClose(id);
                }
              }}
              onClick={() => onSelect(id)}
              title={id}
            >
              <FileIcon name={name} size={14} />
              <span className="tab-name">{name}</span>
              <button
                className={`tab-close ${isModified ? 'modified' : ''}`}
                title={isModified ? `${name} has unsaved changes` : 'Close'}
                onClick={(e) => {
                  e.stopPropagation();
                  onClose(id);
                }}
              >
                {isModified ? <span className="tab-dot" /> : <X size={14} />}
              </button>
            </div>
          );
        })}
      </div>
      {overflowing && (
        <button
          className="tabbar-overflow"
          title="Show all open editors"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setOverflowMenu({ x: rect.right - 220, y: rect.bottom + 2 });
          }}
        >
          <ChevronRight size={16} />
        </button>
      )}
      {overflowMenu && (
        <Dropdown x={overflowMenu.x} y={overflowMenu.y} onClose={() => setOverflowMenu(null)} minWidth={220}>
          {tabs.map((id) => (
            <DropdownItem
              key={id}
              label={fileName(id)}
              icon={<FileIcon name={fileName(id)} size={14} />}
              onSelect={() => {
                setOverflowMenu(null);
                onSelect(id);
              }}
            />
          ))}
        </Dropdown>
      )}
    </div>
  );
}
