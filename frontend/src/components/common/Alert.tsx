import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

type AlertVariant = 'error' | 'success' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  message: string;
  className?: string;
}

const config: Record<AlertVariant, { classes: string; Icon: typeof AlertCircle }> = {
  error: {
    classes: 'bg-red-50 border-red-200 text-red-800',
    Icon: AlertCircle,
  },
  success: {
    classes: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    Icon: CheckCircle2,
  },
  info: {
    classes: 'bg-indigo-50 border-indigo-200 text-indigo-800',
    Icon: Info,
  },
};

export function Alert({ variant = 'info', message, className = '' }: AlertProps) {
  const { classes, Icon } = config[variant];
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${classes} ${className}`}
    >
      <Icon className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
