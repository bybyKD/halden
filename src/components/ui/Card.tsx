import type {HTMLAttributes, ReactNode} from 'react';
import {cn} from '../../lib/cn';

export function Card({className, children, ...rest}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('border border-hairline bg-paper', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-4 border-b border-hairline px-5 py-4', className)}>
      <div>
        <h3 className="font-serif text-[22px] font-normal leading-tight tracking-[-0.02em] text-ink">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[13.5px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
