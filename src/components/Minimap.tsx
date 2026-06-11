import { useMemo } from 'react';
import { highlight, tokenColor } from '../lib/highlight';
import type { FileNode } from '../data/files';

export default function Minimap({ file }: { file: FileNode }) {
  const lines = useMemo(() => highlight(file.content, file.language), [file]);

  return (
    <div
      className="w-[70px] shrink-0 overflow-hidden py-1 no-select hidden lg:block"
      style={{ background: 'var(--bg-editor)', opacity: 0.7 }}
    >
      {lines.map((tokens, i) => (
        <div key={i} className="flex items-center h-[3px] px-1 gap-[1px]">
          {tokens.map((t, j) => {
            const text = t.text.replace(/\s/g, '\u00A0');
            if (!text.trim() && t.text.includes(' ')) {
              return <span key={j} style={{ width: t.text.length * 1.1 }} />;
            }
            return (
              <span
                key={j}
                style={{
                  height: 2,
                  width: Math.max(1, t.text.trim().length * 1.1),
                  background: tokenColor(t.cls),
                  borderRadius: 1,
                  display: 'inline-block',
                  opacity: t.cls === 'plain' ? 0.5 : 0.9,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
