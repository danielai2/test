import React from 'react';
import { getLanguageLabel } from '../data/fileContents';

interface Props {
  language: string;
  activeLine: number;
  activeCol: number;
  errors?: number;
  warnings?: number;
  isLight?: boolean;
}

export default function StatusBar({ language, activeLine, activeCol, errors = 0, warnings = 1, isLight }: Props) {
  const bg = isLight ? '#007ACC' : '#007ACC';

  return (
    <div style={{
      height: 22,
      background: bg,
      display: 'flex',
      alignItems: 'center',
      padding: '0 8px',
      color: '#fff',
      fontSize: 12,
      flexShrink: 0,
      userSelect: 'none',
      gap: 0,
    }}>
      {/* Left side */}
      <StatusItem title="Source Control branch">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: 3 }}>
          <line x1="6" y1="3" x2="6" y2="15"/>
          <circle cx="18" cy="6" r="3"/>
          <circle cx="6" cy="18" r="3"/>
          <path d="M18 9a9 9 0 0 1-9 9"/>
        </svg>
        main
      </StatusItem>

      <StatusItem title={`${errors} errors, ${warnings} warnings`}>
        {errors > 0 && <><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 2 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>{errors}</>}
        {errors > 0 && <span style={{ margin: '0 4px' }} />}
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginRight: 2 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        {warnings}
      </StatusItem>

      <div style={{ flex: 1 }} />

      {/* Right side */}
      <StatusItem title="Language mode">{getLanguageLabel(language)}</StatusItem>
      <StatusItem title="File encoding">UTF-8</StatusItem>
      <StatusItem title="End of line sequence">LF</StatusItem>
      <StatusItem title={`Line ${activeLine}, Column ${activeCol}`}>
        Ln {activeLine}, Col {activeCol}
      </StatusItem>
      <StatusItem title="Indentation">Spaces: 2</StatusItem>
      <StatusItem title="Formatter">Prettier</StatusItem>
    </div>
  );
}

function StatusItem({ children, title }: { children: React.ReactNode; title?: string }) {
  return (
    <div
      title={title}
      style={{
        padding: '0 6px',
        height: 22,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {children}
    </div>
  );
}
