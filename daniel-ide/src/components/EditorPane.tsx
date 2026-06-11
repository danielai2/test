import { useRef, useEffect, useState, useCallback } from 'react';
import { highlightLine, splitLines } from '../utils/syntaxHighlight';
import Minimap from './Minimap';

interface Props {
  content: string;
  language: string;
  activeLine: number;
  onLineClick: (line: number) => void;
  isLight?: boolean;
}

export default function EditorPane({ content, language, activeLine, onLineClick, isLight }: Props) {
  const lines = splitLines(content);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [cursorVisible] = useState(true);

  const lineHeight = 19; // px per line

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop);
    }
  }, []);

  const totalHeight = lines.length * lineHeight;
  const viewportHeight = containerRef.current?.clientHeight ?? 400;

  // Scroll active line into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const lineY = (activeLine - 1) * lineHeight;
    if (lineY < el.scrollTop) {
      el.scrollTop = lineY - lineHeight;
    } else if (lineY + lineHeight > el.scrollTop + el.clientHeight) {
      el.scrollTop = lineY - el.clientHeight + lineHeight * 3;
    }
  }, [activeLine]);

  const bg = isLight ? '#FFFFFF' : '#1E1E1E';
  const textColor = isLight ? '#333333' : '#D4D4D4';
  const lineNumColor = isLight ? '#999999' : '#858585';
  const currentLineBg = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)';

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden', background: bg }}>
      {/* Editor scroll area */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflow: 'auto',
          position: 'relative',
        }}
      >
        <div style={{ minHeight: '100%', paddingBottom: 40 }}>
          {lines.map((line, idx) => {
            const lineNum = idx + 1;
            const isActive = lineNum === activeLine;
            return (
              <div
                key={idx}
                onClick={() => onLineClick(lineNum)}
                style={{
                  display: 'flex',
                  height: lineHeight,
                  background: isActive ? currentLineBg : 'transparent',
                  cursor: 'text',
                }}
              >
                {/* Line number */}
                <div style={{
                  width: 48,
                  textAlign: 'right',
                  paddingRight: 12,
                  color: isActive ? (isLight ? '#666' : '#C5C5C5') : lineNumColor,
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Consolas', monospace",
                  lineHeight: `${lineHeight}px`,
                  userSelect: 'none',
                  flexShrink: 0,
                  borderRight: '1px solid transparent',
                }}>
                  {lineNum}
                </div>

                {/* Code content */}
                <div style={{
                  paddingLeft: 16,
                  fontFamily: "'JetBrains Mono', 'Consolas', 'Courier New', monospace",
                  fontSize: 13,
                  lineHeight: `${lineHeight}px`,
                  color: textColor,
                  whiteSpace: 'pre',
                  flex: 1,
                }}>
                  {highlightLine(line, language)}
                  {isActive && (
                    <span
                      className="cursor-blink"
                      style={{ opacity: cursorVisible ? 1 : 0 }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimap */}
      <Minimap
        lines={lines}
        activeLine={activeLine}
        language={language}
        scrollTop={scrollTop}
        totalHeight={totalHeight}
        viewportHeight={viewportHeight}
      />
    </div>
  );
}
