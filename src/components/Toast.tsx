interface ToastProps {
  message: string;
}

export function Toast({ message }: ToastProps) {
  return (
    <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[200] bg-[#383838] border border-ide-border px-4 py-2 text-xs text-ide-text shadow-lg">
      {message}
    </div>
  );
}
