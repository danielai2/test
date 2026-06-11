import { useMemo } from 'react';
import { highlightLine } from '../utils/syntaxHighlight';
import { Minimap } from './Minimap';

interface EditorPaneProps {
  content: string;
  path: string;
  activeLine: number;
  activeCol: number;
  theme: 'dark' | 'light';
  onLineClick: (line: number, col?: number) => void;
}

export function EditorPane({
  content,
  path,
  activeLine,
  activeCol,
  theme,
  onLineClick,
}: EditorPaneProps) {
  const lines = useMemo(() => content.split('\n'), [content]);
  const bg = theme === 'dark' ? 'bg-ide-editor' : 'bg-[#FFFFFF]';
  const text = theme === 'dark' ? 'text-ide-text' : 'text-[#333]';
  const lineNumColor = theme === 'dark' ? 'text-ide-muted' : 'text-[#999]';
  const lineHighlight = theme === 'dark' ? 'bg-[#2a2d2e]' : 'bg-[#f0f0f0]';

  return (
    <div className={`flex flex-1 min-h-0 overflow-hidden ${bg}`}>
      <div className="flex-1 overflow-auto">
        <div className="editor-code flex min-w-full">
          <div className={`shrink-0 select-none text-right pr-3 pl-2 ${lineNumColor}`}>
            {lines.map((_, i) => (
              <div
                key={i}
                className={`cursor-pointer ${i === activeLine ? lineHighlight : ''}`}
                onClick={() => onLineClick(i)}
              >
                {i + 1}
              </div>
            ))}
          </div>
          <div className={`flex-1 ${text}`}>
            {lines.map((line, i) => (
              <div
                key={i}
                className={`relative cursor-text ${i === activeLine ? lineHighlight : ''}`}
                onClick={(e) => {
                  const target = e.currentTarget;
                  const rect = target.getBoundingClientRect();
                  const charWidth = 7.8;
                  const col = Math.max(0, Math.floor((e.clientX - rect.left) / charWidth));
                  onLineClick(i, col);
                }}
              >
                <code
                  dangerouslySetInnerHTML={{ __html: highlightLine(line, path) || '&nbsp;' }}
                />
                {i === activeLine && (
                  <span
                    className="cursor-blink inline-block w-[1px] h-[1.1em] bg-ide-text align-text-bottom ml-0"
                    style={{ marginLeft: activeCol > 0 ? `${activeCol * 7.8}px` : 0 }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Minimap
        lines={lines}
        path={path}
        activeLine={activeLine}
        onLineClick={(line) => onLineClick(line, 0)}
      />
    </div>
  );
}
