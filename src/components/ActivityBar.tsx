import {
  Files,
  Search,
  GitBranch,
  Play,
  Blocks,
  Settings,
} from 'lucide-react';
import type { SidebarView } from '../types';

interface ActivityBarProps {
  activeView: SidebarView;
  sidebarOpen: boolean;
  onViewChange: (view: SidebarView) => void;
}

const ICONS: { view: SidebarView; icon: typeof Files; label: string }[] = [
  { view: 'explorer', icon: Files, label: 'Explorer' },
  { view: 'search', icon: Search, label: 'Search' },
  { view: 'scm', icon: GitBranch, label: 'Source Control' },
  { view: 'run', icon: Play, label: 'Run and Debug' },
  { view: 'extensions', icon: Blocks, label: 'Extensions' },
];

export function ActivityBar({ activeView, sidebarOpen, onViewChange }: ActivityBarProps) {
  return (
    <div className="flex w-12 shrink-0 flex-col items-center bg-ide-activity border-r border-ide-border py-1">
      {ICONS.map(({ view, icon: Icon, label }) => (
        <button
          key={view}
          type="button"
          title={label}
          className={`relative flex h-12 w-full items-center justify-center text-ide-muted hover:text-ide-text ${
            sidebarOpen && activeView === view
              ? 'text-ide-text before:absolute before:left-0 before:top-0 before:h-full before:w-0.5 before:bg-ide-text'
              : ''
          }`}
          onClick={() => onViewChange(view)}
        >
          <Icon size={24} strokeWidth={1.5} />
        </button>
      ))}
      <div className="flex-1" />
      <button
        type="button"
        title="Settings"
        className="flex h-12 w-full items-center justify-center text-ide-muted hover:text-ide-text"
      >
        <Settings size={24} strokeWidth={1.5} />
      </button>
    </div>
  );
}
