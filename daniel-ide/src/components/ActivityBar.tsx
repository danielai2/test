
export type ActivityView = 'explorer' | 'search' | 'scm' | 'debug' | 'extensions' | null;

interface Props {
  activeView: ActivityView;
  onViewChange: (view: ActivityView) => void;
}

function IconExplorer({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#fff' : '#858585'} strokeWidth="1.5">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
  );
}

function IconSearch({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#fff' : '#858585'} strokeWidth="1.5">
      <circle cx="11" cy="11" r="8"/>
      <path d="M21 21l-4.35-4.35"/>
    </svg>
  );
}

function IconSCM({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#fff' : '#858585'} strokeWidth="1.5">
      <line x1="6" y1="3" x2="6" y2="15"/>
      <circle cx="18" cy="6" r="3"/>
      <circle cx="6" cy="18" r="3"/>
      <path d="M18 9a9 9 0 0 1-9 9"/>
    </svg>
  );
}

function IconDebug({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#fff' : '#858585'} strokeWidth="1.5">
      <polygon points="5 3 19 12 5 21 5 3"/>
    </svg>
  );
}

function IconExtensions({ active }: { active: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? '#fff' : '#858585'} strokeWidth="1.5">
      <rect x="2" y="2" width="9" height="9"/>
      <rect x="13" y="2" width="9" height="9"/>
      <rect x="2" y="13" width="9" height="9"/>
      <rect x="13" y="13" width="9" height="9"/>
    </svg>
  );
}

function IconSettings() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#858585" strokeWidth="1.5">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  );
}

const views: { id: ActivityView; label: string }[] = [
  { id: 'explorer', label: 'Explorer' },
  { id: 'search', label: 'Search' },
  { id: 'scm', label: 'Source Control' },
  { id: 'debug', label: 'Run & Debug' },
  { id: 'extensions', label: 'Extensions' },
];

export default function ActivityBar({ activeView, onViewChange }: Props) {
  return (
    <div style={{
      width: 48,
      background: '#333333',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '4px 0',
      borderRight: '1px solid #252526',
      flexShrink: 0,
    }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {views.map(v => {
          const active = activeView === v.id;
          return (
            <button
              key={v.id}
              title={v.label}
              onClick={() => onViewChange(active ? null : v.id)}
              style={{
                width: 48,
                height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'transparent',
                borderLeft: active ? '2px solid #fff' : '2px solid transparent',
                opacity: active ? 1 : 0.7,
                transition: 'opacity 0.1s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
              onMouseLeave={e => (e.currentTarget.style.opacity = active ? '1' : '0.7')}
            >
              {v.id === 'explorer' && <IconExplorer active={active} />}
              {v.id === 'search' && <IconSearch active={active} />}
              {v.id === 'scm' && <IconSCM active={active} />}
              {v.id === 'debug' && <IconDebug active={active} />}
              {v.id === 'extensions' && <IconExtensions active={active} />}
            </button>
          );
        })}
      </div>
      <button title="Settings" style={{ width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.7 }}
        onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
        onMouseLeave={e => (e.currentTarget.style.opacity = '0.7')}
      >
        <IconSettings />
      </button>
    </div>
  );
}
