import { useMemo, useRef, useState, useEffect } from 'react';
import { useStore } from '../store';
import { highlight } from '../lib/highlight';
import Minimap from './Minimap';

const LINE_HEIGHT = 20;
const FONT_SIZE = 13;
const PADDING_LEFT = 16;

export default function EditorPane({ fileId }: { fileId: string }) {
  const file = useStore((s) => s.fileContents[fileId]);
  const activeLine = useStore((s) => s.activeLine);
  const activeCol = useStore((s) => s.activeCol);
  const setCursor = useStore((s) => s.setCursor);

  const measureRef = useRef<HTMLSpanElement>(null);
  const [charWidth, setCharWidth] = useState(7.8);

  useEffect(() => {
    if (measureRef.current) {
      const w = measureRef.current.getBoundingClientRect().width / 10;
      if (w > 0) setCharWidth(w);
    }
  }, []);

  const lines = useMemo(
    () => (file ? highlight(file.content, file.language) : []),
    [file]
  );

  if (!file) {
    return (
      <div
        className="flex-1 flex items-center justify-center"
        style={{ background: 'var(--bg-editor)', color: 'var(--text-muted)' }}
      >
        No file open
      </div>
    );
  }

  const lineCount = Math.max(lines.length, 1);
  const gutterDigits = Math.max(2, String(lineCount).length);
  const gutterWidth = gutterDigits * 9 + 26;

  const handleClick = (e: React.MouseEvent) => {
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const y = e.clientY - rect.top + target.scrollTop;
    const line = Math.min(lineCount, Math.max(1, Math.floor(y / LINE_HEIGHT) + 1));
    const lineText = lines[line - 1]?.map((t) => t.text).join('') ?? '';
    const x = e.clientX - rect.left + target.scrollLeft - gutterWidth - PADDING_LEFT;
    let col = Math.max(0, Math.round(x / charWidth));
    col = Math.min(col, lineText.length);
    setCursor(line, col + 1);
  };

  const caretTop = (activeLine - 1) * LINE_HEIGHT;
  const caretLeft = gutterWidth + PADDING_LEFT + (activeCol - 1) * charWidth;

  return (
    <div className="flex-1 flex overflow-hidden min-w-0" style={{ background: 'var(--bg-editor)' }}>
      <span
        ref={measureRef}
        className="font-mono absolute opacity-0 pointer-events-none"
        style={{ fontSize: FONT_SIZE }}
      >
        0123456789
      </span>

      <div
        className="flex-1 overflow-auto relative font-mono"
        style={{ fontSize: FONT_SIZE, lineHeight: `${LINE_HEIGHT}px` }}
        onClick={handleClick}
      >
        <div className="relative" style={{ minWidth: 'max-content' }}>
          {/* active line highlight */}
          <div
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              top: caretTop,
              height: LINE_HEIGHT,
              background: 'var(--line-highlight)',
            }}
          />

          {/* caret */}
          <div
            className="absolute caret-blink pointer-events-none"
            style={{
              top: caretTop + 2,
              left: caretLeft,
              width: 2,
              height: LINE_HEIGHT - 4,
              background: 'var(--text-primary)',
            }}
          />

          {lines.map((tokens, i) => (
            <div
              key={i}
              className="flex"
              style={{ height: LINE_HEIGHT, whiteSpace: 'pre' }}
            >
              <span
                className="inline-block text-right shrink-0 no-select sticky left-0"
                style={{
                  width: gutterWidth,
                  paddingRight: 18,
                  color: i + 1 === activeLine ? 'var(--text-primary)' : 'var(--line-number)',
                  background: 'var(--bg-editor)',
                }}
              >
                {i + 1}
              </span>
              <code style={{ paddingLeft: PADDING_LEFT }}>
                {tokens.length === 0 ? (
                  <span> </span>
                ) : (
                  tokens.map((t, j) => (
                    <span key={j} className={`tok-${t.cls}`}>
                      {t.text}
                    </span>
                  ))
                )}
              </code>
            </div>
          ))}
          <div style={{ height: LINE_HEIGHT * 3 }} />
        </div>
      </div>

      <Minimap file={file} />
    </div>
  );
}
