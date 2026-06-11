import { GitBranch, X, TriangleAlert, Bell, Check, RefreshCw } from 'lucide-react';
import { useStore } from '../store';

const LANG_LABEL: Record<string, string> = {
  tsx: 'TypeScript React',
  ts: 'TypeScript',
  css: 'CSS',
  json: 'JSON',
};

export default function StatusBar() {
  const activeTab = useStore((s) => s.activeTab);
  const files = useStore((s) => s.fileContents);
  const activeLine = useStore((s) => s.activeLine);
  const activeCol = useStore((s) => s.activeCol);
  const showToast = useStore((s) => s.showToast);
  const togglePanel = useStore((s) => s.togglePanel);

  const file = activeTab ? files[activeTab] : undefined;
  const lang = file ? LANG_LABEL[file.language] ?? file.language : 'Plain Text';

  const Item = ({
    children,
    onClick,
    title,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    title?: string;
  }) => (
    <button
      onClick={onClick}
      title={title}
      className="flex items-center gap-1 px-2 h-full hover:bg-white/15"
    >
      {children}
    </button>
  );

  return (
    <div
      className="flex items-center h-[22px] text-[12px] text-white no-select"
      style={{ background: 'var(--status-bar)' }}
    >
      <div className="flex items-center h-full">
        <Item onClick={() => showToast('Switched branch')} title="Checkout branch">
          <GitBranch size={13} /> main
        </Item>
        <Item onClick={() => showToast('Synchronizing…')} title="Sync changes">
          <RefreshCw size={12} /> 0↓ 1↑
        </Item>
        <Item onClick={() => togglePanel(true)} title="Problems">
          <X size={13} /> 2 <TriangleAlert size={12} /> 1
        </Item>
      </div>

      <div className="flex-1" />

      <div className="flex items-center h-full">
        <Item title="Editor end of selection">
          Ln {activeLine}, Col {activeCol}
        </Item>
        <Item onClick={() => showToast('Indentation: Spaces 2')} title="Select indentation">
          Spaces: 2
        </Item>
        <Item title="Select encoding">UTF-8</Item>
        <Item title="Select end of line sequence">LF</Item>
        <Item onClick={() => showToast(`Language: ${lang}`)} title="Select language mode">
          {lang}
        </Item>
        <Item onClick={() => showToast('Formatted with Prettier')} title="Formatter">
          <Check size={13} /> Prettier
        </Item>
        <Item title="Notifications">
          <Bell size={13} />
        </Item>
      </div>
    </div>
  );
}
