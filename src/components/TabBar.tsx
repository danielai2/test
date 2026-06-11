import { useState } from 'react';
import { X, Circle, ChevronDown, SplitSquareHorizontal } from 'lucide-react';
import { FileCode, FileJson, FileType, Hash } from 'lucide-react';
import { useStore } from '../store';

function FileIcon({ name }: { name: string }) {
  if (name.endsWith('.json')) return <FileJson size={16} color="#cbcb41" />;
  if (name.endsWith('.css')) return <Hash size={16} color="#42a5f5" />;
  if (name.endsWith('.tsx')) return <FileCode size={16} color="#42a5f5" />;
  if (name.endsWith('.ts')) return <FileType size={16} color="#42a5f5" />;
  return <FileCode size={16} color="#858585" />;
}

export default function TabBar() {
  const openTabs = useStore((s) => s.openTabs);
  const activeTab = useStore((s) => s.activeTab);
  const files = useStore((s) => s.fileContents);
  const modified = useStore((s) => s.modified);
  const setActiveTab = useStore((s) => s.setActiveTab);
  const closeTab = useStore((s) => s.closeTab);
  const toggleSplit = useStore((s) => s.toggleSplit);

  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div
      className="flex items-stretch h-[35px] no-select relative"
      style={{ background: 'var(--bg-tab-inactive)', borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex items-stretch overflow-x-auto flex-1">
        {openTabs.map((id) => {
          const file = files[id];
          if (!file) return null;
          const active = activeTab === id;
          const isModified = modified.has(id);
          return (
            <div
              key={id}
              draggable
              onClick={() => setActiveTab(id)}
              className="group flex items-center gap-2 px-3 cursor-pointer relative max-w-[200px]"
              style={{
                background: active ? 'var(--bg-tab-active)' : 'transparent',
                color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                borderRight: '1px solid var(--border)',
              }}
            >
              {active && (
                <span
                  className="absolute left-0 top-0 h-0.5 w-full"
                  style={{ background: '#007acc' }}
                />
              )}
              <FileIcon name={file.name} />
              <span className={`truncate text-[13px] ${isModified ? 'italic' : ''}`}>
                {file.name}
              </span>
              <button
                className="ml-1 flex h-4 w-4 items-center justify-center rounded-sm hover:bg-white/10"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(id);
                }}
              >
                {isModified ? (
                  <Circle size={9} fill="currentColor" className="group-hover:hidden" />
                ) : null}
                <X
                  size={15}
                  className={isModified ? 'hidden group-hover:block' : ''}
                />
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-center px-2 gap-2" style={{ color: 'var(--text-muted)' }}>
        <button title="Split Editor Right" onClick={toggleSplit}>
          <SplitSquareHorizontal size={17} />
        </button>
        <button title="More" onClick={() => setDropdownOpen(!dropdownOpen)}>
          <ChevronDown size={17} />
        </button>
      </div>

      {dropdownOpen && (
        <div
          className="absolute right-2 top-full mt-0.5 min-w-[180px] py-1 shadow-2xl rounded-sm z-30"
          style={{ background: 'var(--dropdown-bg)', border: '1px solid var(--dropdown-border)' }}
        >
          {openTabs.map((id) => {
            const file = files[id];
            if (!file) return null;
            return (
              <button
                key={id}
                className="flex items-center gap-2 w-full px-3 py-1 text-left text-[13px]"
                style={{ color: 'var(--text-primary)' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                onClick={() => {
                  setActiveTab(id);
                  setDropdownOpen(false);
                }}
              >
                <FileIcon name={file.name} />
                {file.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
