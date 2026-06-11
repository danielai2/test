import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { CursorPos, Language, RevealRequest, Token } from '../types';
import { tokenize } from '../utils/highlight';
import { LINE_HEIGHT, measureCharWidth, resetCharWidthCache } from '../utils/dom';

const GUTTER_WIDTH = 68;
const MM_LINE_HEIGHT = 3;
const MM_CHAR_WIDTH = 1.1;

interface MinimapProps {
  tokens: Token[][];
  scrollTop: number;
  viewportHeight: number;
  onScrollTo: (scrollTop: number) => void;
}

function Minimap({ tokens, scrollTop, viewportHeight, onScrollTo }: MinimapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const indicatorTop = (scrollTop / LINE_HEIGHT) * MM_LINE_HEIGHT;
  const indicatorHeight = Math.max(20, (viewportHeight / LINE_HEIGHT) * MM_LINE_HEIGHT);

  const scrollToY = (clientY: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const line = (clientY - rect.top) / MM_LINE_HEIGHT;
    onScrollTo(line * LINE_HEIGHT - viewportHeight / 2);
  };

  return (
    <div
      className="minimap"
      ref={ref}
      onMouseDown={(e) => {
        e.preventDefault();
        scrollToY(e.clientY);
        const onMove = (ev: MouseEvent) => scrollToY(ev.clientY);
        const onUp = () => {
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        };
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      }}
    >
      <div className="minimap-content">
        {tokens.map((lineTokens, i) => (
          <div key={i} className="minimap-line">
            {lineTokens.map((token, j) =>
              token.text.trim().length === 0 ? (
                <span key={j} style={{ width: token.text.length * MM_CHAR_WIDTH }} />
              ) : (
                <span
                  key={j}
                  className={`mm tok-${token.type}`}
                  style={{ width: Math.max(2, token.text.length * MM_CHAR_WIDTH) }}
                />
              )
            )}
          </div>
        ))}
      </div>
      <div className="minimap-viewport" style={{ top: indicatorTop, height: indicatorHeight }} />
    </div>
  );
}

interface EditorPaneProps {
  fileId: string;
  content: string;
  language: Language;
  cursor: CursorPos;
  showCursor: boolean;
  onFocusPane: () => void;
  onCursorChange: (pos: CursorPos) => void;
  reveal: RevealRequest | null;
}

export function EditorPane({
  fileId,
  content,
  language,
  cursor,
  showCursor,
  onFocusPane,
  onCursorChange,
  reveal,
}: EditorPaneProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(400);
  const [, forceRender] = useState(0);

  const tokens = useMemo(() => tokenize(content, language), [content, language]);
  const lines = useMemo(() => content.split('\n'), [content]);
  const charWidth = measureCharWidth();

  // Re-measure character width once webfonts finish loading.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) {
        resetCharWidthCache();
        forceRender((n) => n + 1);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setViewportHeight(el.clientHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset scroll when switching files.
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      scrollRef.current.scrollLeft = 0;
      setScrollTop(0);
    }
  }, [fileId]);

  // Honor "go to line" requests targeted at this file.
  useEffect(() => {
    if (!reveal || reveal.fileId !== fileId) return;
    const el = scrollRef.current;
    if (!el) return;
    const target = (reveal.line - 1) * LINE_HEIGHT - el.clientHeight / 2 + LINE_HEIGHT;
    el.scrollTop = Math.max(0, target);
  }, [reveal, fileId]);

  const clampCursor = (line: number, x: number): CursorPos => {
    const clampedLine = Math.min(Math.max(1, line), lines.length);
    const lineLength = lines[clampedLine - 1]?.length ?? 0;
    const col = Math.min(Math.max(1, Math.round(x / charWidth) + 1), lineLength + 1);
    return { line: clampedLine, col };
  };

  const handleLineMouseDown = (e: React.MouseEvent, lineIndex: number) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left - GUTTER_WIDTH;
    onCursorChange(clampCursor(lineIndex + 1, x));
    onFocusPane();
  };

  const caretLeft = GUTTER_WIDTH + (cursor.col - 1) * charWidth;
  const caretTop = (cursor.line - 1) * LINE_HEIGHT;

  const breadcrumbs = fileId.startsWith('untitled:')
    ? [fileId.slice('untitled:'.length)]
    : fileId.split('/').slice(1);

  return (
    <div className="editor-pane" onMouseDown={onFocusPane}>
      <div className="breadcrumbs">
        {breadcrumbs.map((part, i) => (
          <span key={i} className="breadcrumb">
            {i > 0 && <ChevronRight size={13} className="breadcrumb-sep" />}
            {part}
          </span>
        ))}
      </div>
      <div className="editor-body">
        <div
          className="editor-scroll"
          ref={scrollRef}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          onMouseDown={(e) => {
            // Click in the empty area below the last line moves the caret there.
            if (e.target === e.currentTarget || (e.target as HTMLElement).className === 'editor-inner') {
              onCursorChange({ line: lines.length, col: (lines[lines.length - 1]?.length ?? 0) + 1 });
            }
          }}
        >
          <div className="editor-inner">
            {tokens.map((lineTokens, i) => {
              const isActive = showCursor && cursor.line === i + 1;
              return (
                <div
                  key={i}
                  className={`editor-line ${isActive ? 'active' : ''}`}
                  onMouseDown={(e) => handleLineMouseDown(e, i)}
                >
                  <span className="line-num">{i + 1}</span>
                  <span className="line-code">
                    {lineTokens.length === 0
                      ? ' '
                      : lineTokens.map((token, j) => (
                          <span key={j} className={`tok-${token.type}`}>
                            {token.text}
                          </span>
                        ))}
                  </span>
                </div>
              );
            })}
            {showCursor && (
              <div className="editor-caret" style={{ left: caretLeft, top: caretTop }} />
            )}
          </div>
        </div>
        <Minimap
          tokens={tokens}
          scrollTop={scrollTop}
          viewportHeight={viewportHeight}
          onScrollTo={(top) => {
            if (scrollRef.current) scrollRef.current.scrollTop = Math.max(0, top);
          }}
        />
      </div>
    </div>
  );
}
