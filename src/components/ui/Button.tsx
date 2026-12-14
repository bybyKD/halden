import type {ButtonHTMLAttributes} from 'react';
import {cn} from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'white' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-blue text-white hover:bg-blue-hover',
  secondary: 'bg-paper text-ink border border-hairline hover:bg-[#f6f7f9]',
  ghost: 'bg-transparent text-ink hover:bg-[#f4f5f7]',
  white: 'bg-paper text-ink hover:bg-blue hover:text-white',
  danger: 'bg-danger text-white hover:brightness-95',
};

const SIZES: Record<Size, string> = {
  sm: 'h-9 px-3 text-[13px]',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-[52px] px-8 text-[16px]',
};

export function Button({variant = 'primary', size = 'md', className, type = 'button', ...rest}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium',
        'rounded-none transition-colors duration-200 ease-halden',
        'disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...rest}
    />
  );
}
