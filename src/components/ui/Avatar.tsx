import type {ReactNode} from 'react';
import {cn} from '../../lib/cn';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-12 w-12 text-[15px]',
} as const;

export function Avatar({
  name,
  size = 'md',
  className,
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const parts = name.trim().split(/\s+/);
  const label = ((parts[0]?.charAt(0) ?? '') + (parts[1]?.charAt(0) ?? '')).toUpperCase() || '?';
  return (
    <span
      className={cn(
        'inline-grid flex-shrink-0 place-items-center rounded-full bg-[#eaf3fe] font-medium text-blue',
        SIZES[size],
        className
      )}
      title={name}
    >
      {label}
    </span>
  );
}

export function AvatarStack({names, size = 'sm'}: {names: string[]; size?: keyof typeof SIZES}) {
  return (
    <div className="flex items-center">
      {names.slice(0, 4).map((name, i) => (
        <Avatar
          key={`${name}-${i}`}
          name={name}
          size={size}
          className={cn('ring-2 ring-white', i > 0 && '-ml-2')}
        />
      ))}
    </div>
  );
}

export function IconWrap({children}: {children: ReactNode}) {
  return <span className="grid h-9 w-9 place-items-center border border-hairline bg-paper text-blue">{children}</span>;
}
