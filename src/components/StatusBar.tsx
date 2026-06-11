import { AlertTriangle, Bell, Check, GitBranch, RefreshCw, XCircle } from 'lucide-react';
import type { CursorPos, Language } from '../types';
import { languageLabel } from '../data/files';

interface StatusBarProps {
  cursor: CursorPos;
  language: Language | null;
  errorCount: number;
  warningCount: number;
  onCommand: (command: string) => void;
}

export function StatusBar({ cursor, language, errorCount, warningCount, onCommand }: StatusBarProps) {
  return (
    <div className="statusbar">
      <div className="statusbar-left">
        <button className="statusbar-item" title="Checkout branch…" onClick={() => onCommand('status.branch')}>
          <GitBranch size={13} />
          main
        </button>
        <button className="statusbar-item" title="Synchronize Changes" onClick={() => onCommand('status.sync')}>
          <RefreshCw size={12} />
        </button>
        <button
          className="statusbar-item"
          title="Open Problems panel"
          onClick={() => onCommand('status.problems')}
        >
          <XCircle size={13} />
          {errorCount}
          <AlertTriangle size={13} />
          {warningCount}
        </button>
      </div>
      <div className="statusbar-right">
        <button
          className="statusbar-item"
          title="Go to Line/Column"
          onClick={() => onCommand('go.toLine')}
        >
          Ln {cursor.line}, Col {cursor.col}
        </button>
        <button className="statusbar-item" title="Select Indentation" onClick={() => onCommand('status.indent')}>
          Spaces: 2
        </button>
        <button className="statusbar-item" title="Select Encoding" onClick={() => onCommand('status.encoding')}>
          UTF-8
        </button>
        <button className="statusbar-item" title="Select End of Line Sequence" onClick={() => onCommand('status.eol')}>
          LF
        </button>
        <button className="statusbar-item" title="Select Language Mode" onClick={() => onCommand('status.language')}>
          {language ? languageLabel(language) : 'Plain Text'}
        </button>
        <button className="statusbar-item" title="Format Document" onClick={() => onCommand('format.document')}>
          <Check size={13} />
          Prettier
        </button>
        <button className="statusbar-item" title="Notifications" onClick={() => onCommand('status.notifications')}>
          <Bell size={13} />
        </button>
      </div>
    </div>
  );
}
