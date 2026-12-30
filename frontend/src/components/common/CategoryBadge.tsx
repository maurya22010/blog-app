import type { ButtonHTMLAttributes } from 'react';

const CATEGORY_STYLES: Record<string, { bg: string; text: string; bar: string }> = {
  Technology: { bg: 'bg-[#EEF0FF]', text: 'text-[#5145E5]', bar: 'bg-[#5145E5]' },
  Design: { bg: 'bg-[#F3E8FF]', text: 'text-[#7E22CE]', bar: 'bg-[#7E22CE]' },
  Business: { bg: 'bg-[#DBEAFE]', text: 'text-[#1D4ED8]', bar: 'bg-[#1D4ED8]' },
  Lifestyle: { bg: 'bg-[#DCFCE7]', text: 'text-[#15803D]', bar: 'bg-[#15803D]' },
  Tutorials: { bg: 'bg-[#FFEDD5]', text: 'text-[#C2410C]', bar: 'bg-[#C2410C]' },
  News: { bg: 'bg-[#FFE4E6]', text: 'text-[#BE123C]', bar: 'bg-[#BE123C]' },
  Productivity: { bg: 'bg-[#CCFBF1]', text: 'text-[#0F766E]', bar: 'bg-[#0F766E]' },
  Other: { bg: 'bg-[#F1F5F9]', text: 'text-[#475569]', bar: 'bg-[#475569]' },
};

export function getCategoryStyle(category: string) {
  return CATEGORY_STYLES[category] ?? CATEGORY_STYLES.Other;
}

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md';
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  className?: string;
}

export function CategoryBadge({
  category,
  size = 'sm',
  onClick,
  className = '',
}: CategoryBadgeProps) {
  const style = getCategoryStyle(category);
  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';
  const baseClass = `inline-flex w-fit self-start items-center rounded-full font-semibold tracking-tight whitespace-nowrap transition-opacity ${style.bg} ${style.text} ${sizeClass} ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${baseClass} hover:opacity-80`}>
        {category}
      </button>
    );
  }

  return <span className={baseClass}>{category}</span>;
}
