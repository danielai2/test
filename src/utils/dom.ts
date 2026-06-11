// Shared drag helper for resizable panels: attaches temporary listeners,
// disables text selection and sets a resize cursor for the drag duration.
export function startDrag(
  e: React.MouseEvent,
  cursor: 'col-resize' | 'row-resize',
  onMove: (deltaX: number, deltaY: number) => void,
  onEnd?: () => void
): void {
  e.preventDefault();
  const startX = e.clientX;
  const startY = e.clientY;
  const prevCursor = document.body.style.cursor;
  const prevSelect = document.body.style.userSelect;
  document.body.style.cursor = cursor;
  document.body.style.userSelect = 'none';

  const handleMove = (ev: MouseEvent) => {
    onMove(ev.clientX - startX, ev.clientY - startY);
  };
  const handleUp = () => {
    document.removeEventListener('mousemove', handleMove);
    document.removeEventListener('mouseup', handleUp);
    document.body.style.cursor = prevCursor;
    document.body.style.userSelect = prevSelect;
    onEnd?.();
  };
  document.addEventListener('mousemove', handleMove);
  document.addEventListener('mouseup', handleUp);
}

export const LINE_HEIGHT = 20;

let cachedCharWidth: number | null = null;

export function measureCharWidth(): number {
  if (cachedCharWidth !== null) return cachedCharWidth;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return 7.8;
  ctx.font = "13px 'JetBrains Mono', 'Fira Code', Consolas, monospace";
  cachedCharWidth = ctx.measureText('MMMMMMMMMM').width / 10;
  return cachedCharWidth;
}

export function resetCharWidthCache(): void {
  cachedCharWidth = null;
}
