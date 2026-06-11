import { useState } from 'react';
import { X } from 'lucide-react';
import { getFileName } from '../data/files';
import type { OpenTab } from '../types';

interface TabBarProps {
  tabs: OpenTab[];
  activeTab: string | null;
  onTabClick: (path: string) => void;
  onTabClose: (path: string) => void;
}

export function TabBar({ tabs, activeTab, onTabClick, onTabClose }: TabBarProps) {
  const [showOverflow, setShowOverflow] = useState(false);
  const visibleCount = 8;
  const hasOverflow = tabs.length > visibleCount;
  const visibleTabs = hasOverflow ? tabs.slice(0, visibleCount - 1) : tabs;
  const overflowTabs = hasOverflow ? tabs.slice(visibleCount - 1) : [];

  return (
    <div className="flex h-[35px] shrink-0 items-stretch bg-ide-tabs-inactive border-b border-ide-border overflow-hidden">
      {visibleTabs.map((tab) => {
        const isActive = tab.path === activeTab;
        return (
          <div
            key={tab.path}
            draggable
            className={`group flex max-w-[180px] min-w-[100px] shrink-0 items-center gap-1 border-r border-ide-border px-3 cursor-pointer ${
              isActive
                ? 'bg-ide-editor text-ide-text border-t-2 border-t-ide-accent'
                : 'bg-ide-tabs-inactive text-ide-muted hover:bg-[#323232]'
            }`}
            onClick={() => onTabClick(tab.path)}
          >
            <span className="truncate text-xs flex-1">{getFileName(tab.path)}</span>
            {tab.modified ? (
              <span className="text-[10px] w-4 text-center">●</span>
            ) : (
              <button
                type="button"
                className="opacity-0 group-hover:opacity-100 w-4 h-4 flex items-center justify-center hover:bg-white/10 rounded-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onTabClose(tab.path);
                }}
              >
                <X size={12} />
              </button>
            )}
          </div>
        );
      })}
      {hasOverflow && (
        <div className="relative">
          <button
            type="button"
            className="flex h-full items-center px-2 text-ide-muted hover:text-ide-text"
            onClick={() => setShowOverflow(!showOverflow)}
          >
            ▸
          </button>
          {showOverflow && (
            <div className="absolute top-full right-0 z-50 min-w-[160px] bg-[#383838] border border-[#454545] shadow-lg py-1">
              {overflowTabs.map((tab) => (
                <button
                  key={tab.path}
                  type="button"
                  className="flex w-full px-4 py-1.5 text-xs text-ide-text hover:bg-ide-selection text-left"
                  onClick={() => {
                    onTabClick(tab.path);
                    setShowOverflow(false);
                  }}
                >
                  {getFileName(tab.path)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
