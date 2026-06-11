
export interface Tab {
  path: string;
  name: string;
  modified?: boolean;
}

interface Props {
  tabs: Tab[];
  activeTab: string | null;
  onTabClick: (path: string) => void;
  onTabClose: (path: string) => void;
}

function getFileIcon(name: string) {
  const ext = name.split('.').pop() || '';
  const colors: Record<string, string> = {
    tsx: '#007ACC', ts: '#007ACC', jsx: '#F7DF1E', js: '#F7DF1E',
    css: '#42A5F5', html: '#E34F26', json: '#CCA700', md: '#D4D4D4',
  };
  return colors[ext] || '#858585';
}

export default function TabBar({ tabs, activeTab, onTabClick, onTabClose }: Props) {
  if (tabs.length === 0) {
    return (
      <div style={{
        height: 35,
        background: '#252526',
        borderBottom: '1px solid #3C3C3C',
        flexShrink: 0,
      }} />
    );
  }

  return (
    <div style={{
      height: 35,
      background: '#252526',
      display: 'flex',
      alignItems: 'flex-end',
      borderBottom: '1px solid #3C3C3C',
      flexShrink: 0,
      overflowX: 'auto',
      overflowY: 'hidden',
    }}
    className="tab-bar"
    >
      {tabs.map(tab => {
        const isActive = tab.path === activeTab;
        return (
          <div
            key={tab.path}
            onClick={() => onTabClick(tab.path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '0 12px',
              height: 35,
              background: isActive ? '#1E1E1E' : '#2D2D2D',
              borderTop: isActive ? '1px solid #007ACC' : '1px solid transparent',
              borderRight: '1px solid #3C3C3C',
              cursor: 'pointer',
              flexShrink: 0,
              maxWidth: 200,
              minWidth: 80,
              userSelect: 'none',
              color: isActive ? '#D4D4D4' : '#9D9D9D',
              fontSize: 12,
              position: 'relative',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={getFileIcon(tab.name)} strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <span style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
              fontSize: 12,
            }}>
              {tab.name}
            </span>
            <button
              onClick={e => { e.stopPropagation(); onTabClose(tab.path); }}
              style={{
                width: 16,
                height: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 2,
                fontSize: 14,
                color: tab.modified ? '#E8A740' : '#9D9D9D',
                flexShrink: 0,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              {tab.modified ? '●' : '×'}
            </button>
          </div>
        );
      })}
    </div>
  );
}
