interface StatusBarProps {
  branch: string;
  errors: number;
  warnings: number;
  language: string;
  line: number;
  col: number;
  theme: 'dark' | 'light';
}

export function StatusBar({
  branch,
  errors,
  warnings,
  language,
  line,
  col,
  theme,
}: StatusBarProps) {
  const bg = theme === 'dark' ? 'bg-ide-cursor-purple' : 'bg-ide-accent';

  return (
    <div className={`flex h-[22px] shrink-0 items-center justify-between px-2 text-[12px] text-white ${bg} select-none`}>
      <div className="flex items-center gap-3">
        <button type="button" className="flex items-center gap-1 hover:opacity-80">
          <span>⎇</span>
          <span>{branch}</span>
        </button>
        <span className="flex items-center gap-2">
          <span>ⓧ {errors}</span>
          <span>⚠ {warnings}</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" className="hover:opacity-80">{language}</button>
        <span>UTF-8</span>
        <span>LF</span>
        <span>Ln {line + 1}, Col {col + 1}</span>
        <span>Spaces: 2</span>
        <button type="button" className="hover:opacity-80">Prettier</button>
      </div>
    </div>
  );
}
