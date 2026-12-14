import type {ReactNode} from 'react';
import {cn} from '../../lib/cn';

export type Tone = 'blue' | 'green' | 'gray' | 'red' | 'amber';

const TONES: Record<Tone, string> = {
  blue: 'bg-[#eaf3fe] text-blue border-[#cfe4fb]',
  green: 'bg-[#e9f7ef] text-success border-[#c3e9d4]',
  gray: 'bg-[#f4f5f7] text-muted border-hairline',
  red: 'bg-[#fdecea] text-danger border-[#f6cdc8]',
  amber: 'bg-[#fff6e5] text-[#9a6700] border-[#f6e2b3]',
};

export function Badge({
  tone = 'gray',
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 border px-2 py-0.5 text-[12px] font-medium leading-5',
        'rounded-none',
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
