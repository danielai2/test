import { ReactNode, useEffect, useRef } from 'react';

interface DropdownProps {
  x: number;
  y: number;
  onClose: () => void;
  children: ReactNode;
  minWidth?: number;
}

// Generic floating menu surface anchored at (x, y). Closes on outside
// mousedown or Escape. Repositions itself to stay inside the viewport.
export function Dropdown({ x, y, onClose, children, minWidth = 200 }: DropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let left = x;
    let top = y;
    if (left + rect.width > window.innerWidth - 8) left = window.innerWidth - rect.width - 8;
    if (top + rect.height > window.innerHeight - 8) top = window.innerHeight - rect.height - 8;
    el.style.left = `${Math.max(4, left)}px`;
    el.style.top = `${Math.max(4, top)}px`;
  }, [x, y]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onMouseDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [onClose]);

  return (
    <div ref={ref} className="dropdown" style={{ left: x, top: y, minWidth }}>
      {children}
    </div>
  );
}

interface DropdownItemProps {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  icon?: ReactNode;
  onSelect: () => void;
}

export function DropdownItem({ label, shortcut, disabled, icon, onSelect }: DropdownItemProps) {
  return (
    <button
      className="dropdown-item"
      disabled={disabled}
      onClick={() => {
        if (!disabled) onSelect();
      }}
    >
      <span className="dropdown-item-icon">{icon}</span>
      <span className="dropdown-item-label">{label}</span>
      {shortcut && <span className="dropdown-item-shortcut">{shortcut}</span>}
    </button>
  );
}

export function DropdownSeparator() {
  return <div className="dropdown-separator" />;
}
