import { useState } from 'react';
import {
  Blocks,
  Bug,
  Files,
  GitBranch,
  Search,
  Settings,
  CircleUserRound,
} from 'lucide-react';
import type { SidebarView } from '../types';
import { Dropdown, DropdownItem, DropdownSeparator } from './Dropdown';

interface ActivityBarProps {
  activeView: SidebarView;
  sidebarVisible: boolean;
  onSelectView: (view: SidebarView) => void;
  onCommand: (command: string) => void;
}

const ITEMS: { view: SidebarView; title: string; icon: typeof Files; badge?: number }[] = [
  { view: 'explorer', title: 'Explorer (Ctrl+Shift+E)', icon: Files },
  { view: 'search', title: 'Search (Ctrl+Shift+F)', icon: Search },
  { view: 'scm', title: 'Source Control (Ctrl+Shift+G)', icon: GitBranch, badge: 3 },
  { view: 'debug', title: 'Run and Debug (Ctrl+Shift+D)', icon: Bug },
  { view: 'extensions', title: 'Extensions (Ctrl+Shift+X)', icon: Blocks },
];

export function ActivityBar({ activeView, sidebarVisible, onSelectView, onCommand }: ActivityBarProps) {
  const [gearMenu, setGearMenu] = useState<{ x: number; y: number } | null>(null);

  return (
    <div className="activitybar">
      <div className="activitybar-top">
        {ITEMS.map(({ view, title, icon: Icon, badge }) => {
          const active = sidebarVisible && activeView === view;
          return (
            <button
              key={view}
              className={`activitybar-item ${active ? 'active' : ''}`}
              title={title}
              onClick={() => onSelectView(view)}
            >
              <Icon size={22} strokeWidth={1.5} />
              {badge !== undefined && <span className="activitybar-badge">{badge}</span>}
            </button>
          );
        })}
      </div>
      <div className="activitybar-bottom">
        <button
          className="activitybar-item"
          title="Accounts"
          onClick={() => onCommand('misc.accounts')}
        >
          <CircleUserRound size={22} strokeWidth={1.5} />
        </button>
        <button
          className="activitybar-item"
          title="Manage"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setGearMenu({ x: rect.right + 4, y: rect.top - 120 });
          }}
        >
          <Settings size={22} strokeWidth={1.5} />
        </button>
      </div>

      {gearMenu && (
        <Dropdown x={gearMenu.x} y={gearMenu.y} onClose={() => setGearMenu(null)} minWidth={220}>
          <DropdownItem
            label="Command Palette…"
            shortcut="Ctrl+Shift+P"
            onSelect={() => {
              setGearMenu(null);
              onCommand('view.commandPalette');
            }}
          />
          <DropdownItem
            label="Settings"
            shortcut="Ctrl+,"
            onSelect={() => {
              setGearMenu(null);
              onCommand('misc.settings');
            }}
          />
          <DropdownSeparator />
          <DropdownItem
            label="Color Theme: Toggle"
            onSelect={() => {
              setGearMenu(null);
              onCommand('view.toggleTheme');
            }}
          />
        </Dropdown>
      )}
    </div>
  );
}
