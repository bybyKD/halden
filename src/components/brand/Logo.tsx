import {Link} from 'react-router-dom';
import {cn} from '../../lib/cn';

export function LogoMark({
  size = 16,
  className,
  tone = 'dark',
}: {
  size?: number;
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const stroke = tone === 'light' ? '#ffffff' : '#14161c';
  const dot = tone === 'light' ? '#ffffff' : '#2b8bf2';
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M2 14C2 7.37258 7.37258 2 14 2" stroke={stroke} strokeWidth="2.2" strokeLinecap="square" />
      <circle cx="13" cy="13" r="1.75" fill={dot} />
    </svg>
  );
}

export function Logo({to = '/', wordmarkClass}: {to?: string; wordmarkClass?: string}) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 text-ink">
      <LogoMark />
      <span className={cn('text-[22px] font-medium leading-none tracking-[-0.03em]', wordmarkClass)}>Halden</span>
    </Link>
  );
}
