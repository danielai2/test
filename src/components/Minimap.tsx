import { getMinimapColor } from '../utils/syntaxHighlight';

interface MinimapProps {
  lines: string[];
  path: string;
  activeLine: number;
  onLineClick: (line: number) => void;
}

export function Minimap({ lines, path, activeLine, onLineClick }: MinimapProps) {
  const lineHeight = 2;
  const height = lines.length * lineHeight;

  return (
    <div
      className="w-20 shrink-0 bg-[#1a1a1a] border-l border-ide-border overflow-hidden cursor-pointer relative"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const y = e.clientY - rect.top;
        const line = Math.floor((y / rect.height) * lines.length);
        onLineClick(Math.max(0, Math.min(lines.length - 1, line)));
      }}
    >
      <svg width="80" height={Math.max(height, 100)} className="block">
        {lines.map((line, i) => (
          <rect
            key={i}
            x={4}
            y={i * lineHeight}
            width={Math.min(72, 20 + line.trim().length * 2)}
            height={lineHeight - 0.5}
            fill={getMinimapColor(line, path)}
            opacity={line.trim() ? 0.8 : 0.2}
          />
        ))}
        <rect
          x={0}
          y={activeLine * lineHeight - 1}
          width={80}
          height={lineHeight + 2}
          fill="rgba(255,255,255,0.1)"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth={0.5}
        />
      </svg>
    </div>
  );
}
