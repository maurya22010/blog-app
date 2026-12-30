import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ hasError = false, className = '', ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError || undefined}
        className={`block w-full min-h-[100px] resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 shadow-sm transition-all focus:outline-none focus:ring-2 hover:border-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed ${
          hasError
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200 hover:border-red-500'
            : 'border-slate-300 focus:border-brand-500 focus:ring-brand-200'
        } ${className}`}
        {...props}
      />
    );
  }
);

TextArea.displayName = 'TextArea';
