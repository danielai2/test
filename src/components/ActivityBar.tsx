import {
  Files,
  Search,
  GitBranch,
  Bug,
  Blocks,
  Settings,
  User,
} from 'lucide-react';
import { useStore, type ActivityView } from '../store';

const items: { id: ActivityView; icon: typeof Files; label: string }[] = [
  { id: 'explorer', icon: Files, label: 'Explorer' },
  { id: 'search', icon: Search, label: 'Search' },
  { id: 'scm', icon: GitBranch, label: 'Source Control' },
  { id: 'run', icon: Bug, label: 'Run & Debug' },
  { id: 'extensions', icon: Blocks, label: 'Extensions' },
];

export default function ActivityBar() {
  const activeView = useStore((s) => s.activeView);
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const setActiveView = useStore((s) => s.setActiveView);
  const showToast = useStore((s) => s.showToast);

  return (
    <div
      className="flex w-12 flex-col items-center justify-between no-select"
      style={{ background: 'var(--bg-activitybar)' }}
    >
      <div className="flex flex-col items-center w-full">
        {items.map(({ id, icon: Icon, label }) => {
          const active = activeView === id && sidebarOpen;
          return (
            <button
              key={id}
              title={label}
              onClick={() => setActiveView(id)}
              className="relative flex h-12 w-12 items-center justify-center"
              style={{ color: active ? '#ffffff' : '#858585' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = active ? '#ffffff' : '#858585')
              }
            >
              {active && (
                <span
                  className="absolute left-0 top-0 h-full w-0.5"
                  style={{ background: '#ffffff' }}
                />
              )}
              <Icon size={24} strokeWidth={1.4} />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center w-full pb-1">
        <button
          title="Accounts"
          onClick={() => showToast('Signed in as daniel')}
          className="flex h-12 w-12 items-center justify-center"
          style={{ color: '#858585' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#858585')}
        >
          <User size={24} strokeWidth={1.4} />
        </button>
        <button
          title="Settings"
          onClick={() => showToast('Settings')}
          className="flex h-12 w-12 items-center justify-center"
          style={{ color: '#858585' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#858585')}
        >
          <Settings size={24} strokeWidth={1.4} />
        </button>
      </div>
    </div>
  );
}
