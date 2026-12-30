import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  ({ hasError = false, className = '', children, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          aria-invalid={hasError || undefined}
          className={`block w-full appearance-none rounded-lg border bg-white pl-3.5 pr-10 py-2.5 text-sm font-medium text-slate-800 shadow-sm transition-all cursor-pointer focus:outline-none focus:ring-2 hover:border-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed ${
            hasError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200 hover:border-red-500'
              : 'border-slate-300 focus:border-brand-500 focus:ring-brand-200'
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
          aria-hidden="true"
        />
      </div>
    );
  }
);

SelectInput.displayName = 'SelectInput';
