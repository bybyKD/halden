import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {LogoMark} from '../../components/brand/Logo';
import {TearCanvas} from '../../components/brand/TearCanvas';

export function AuthLayout({children}: {children: ReactNode}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-night lg:block">
        <TearCanvas mode={0} tearDuration={2.8} hint="Move to tear the sky" ariaLabel="Torn paper sky" />
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-10">
          <Link to="/" className="pointer-events-auto inline-flex items-center gap-2.5 text-white">
            <LogoMark tone="light" />
            <span className="text-[22px] font-medium leading-none tracking-[-0.03em]">Halden</span>
          </Link>
          <div>
            <p className="max-w-md font-serif text-[42px] font-normal leading-[1.02] tracking-[-0.04em] text-white">
              Turn data into decisions.
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/80">
              Every call, email and deal in one place, so the next move is always obvious.
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-paper px-6 py-12">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
    </div>
  );
}
