import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label?: string;
  fullScreen?: boolean;
}

export function Spinner({ label = 'Loading...', fullScreen = false }: SpinnerProps) {
  const wrapperClass = fullScreen
    ? 'min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50'
    : 'py-16 flex flex-col items-center justify-center gap-3';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="h-7 w-7 animate-spin text-brand-600" aria-hidden="true" />
      <p className="text-sm text-slate-600">{label}</p>
    </div>
  );
}
