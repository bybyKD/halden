import type {HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes} from 'react';
import {cn} from '../../lib/cn';

export function Table({children, className}: {children: ReactNode; className?: string}) {
  return (
    <div className={cn('overflow-x-auto border border-hairline bg-paper', className)}>
      <table className="w-full border-collapse text-left text-[14px]">{children}</table>
    </div>
  );
}

export function THead({children}: {children: ReactNode}) {
  return <thead className="bg-[#f8f9fb] text-[12px] uppercase tracking-[0.08em] text-muted">{children}</thead>;
}

export function TBody({children}: {children: ReactNode}) {
  return <tbody className="divide-y divide-hairline">{children}</tbody>;
}

export function TR({children, className, ...rest}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn('transition-colors duration-150 hover:bg-[#fafbfc]', className)} {...rest}>
      {children}
    </tr>
  );
}

export function TH({children, className, ...rest}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn('whitespace-nowrap px-4 py-2.5 font-medium first:pl-5 last:pr-5', className)} {...rest}>
      {children}
    </th>
  );
}

export function TD({children, className, ...rest}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('px-4 py-3 text-ink first:pl-5 last:pr-5', className)} {...rest}>
      {children}
    </td>
  );
}

export function TableEmpty({colSpan, children}: {colSpan: number; children: ReactNode}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-12 text-center text-[14px] text-muted">
        {children}
      </td>
    </tr>
  );
}
