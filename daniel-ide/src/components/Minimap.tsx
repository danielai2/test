import { useRef, useEffect } from 'react';

interface Props {
  lines: string[];
  activeLine: number;
  language: string;
  scrollTop: number;
  totalHeight: number;
  viewportHeight: number;
}

function getLineColor(line: string): string {
  const t = line.trimStart();
  if (t.startsWith('//') || t.startsWith('/*') || t.startsWith('*')) return '#5A7A4A';
  if (/^(import|export|const|let|var|function|return|if|else|class|interface|type)\b/.test(t)) return '#4F8FCF';
  if (/^["'`]/.test(t) || t.includes('"') || t.includes("'")) return '#B07A60';
  if (/^[.#]/.test(t) || t.includes('{') || t.includes('}')) return '#BABA8A';
  if (/^\d/.test(t)) return '#95AE88';
  return '#606060';
}

export default function Minimap({ lines, activeLine, scrollTop, totalHeight, viewportHeight }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(0, 0, W, H);

    const lineH = 2;
    const maxLines = Math.floor(H / lineH);
    const startLine = Math.max(0, Math.floor(scrollTop / 19) - 5);
    const visibleLines = lines.slice(startLine, startLine + maxLines);

    visibleLines.forEach((line, i) => {
      const y = i * lineH;
      const color = getLineColor(line);
      ctx.fillStyle = color;
      const indent = line.length - line.trimStart().length;
      const startX = Math.min(indent * 0.5, W * 0.3);
      const barW = Math.min((line.trim().length * 0.8), W - startX - 4);
      if (barW > 0) {
        ctx.fillRect(startX + 2, y, barW, Math.max(lineH - 1, 1));
      }
    });

    // Viewport indicator
    if (totalHeight > 0) {
      const ratio = H / Math.max(totalHeight, 1);
      const vpY = scrollTop * ratio;
      const vpH = viewportHeight * ratio;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, vpY, W, vpH);
    }
  }, [lines, activeLine, scrollTop, totalHeight, viewportHeight]);

  return (
    <canvas
      ref={canvasRef}
      width={80}
      height={600}
      style={{
        width: 80,
        background: '#1A1A1A',
        flexShrink: 0,
        borderLeft: '1px solid #2A2A2A',
        cursor: 'pointer',
      }}
    />
  );
}
