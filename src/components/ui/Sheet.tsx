import type {ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {X} from 'lucide-react';
import {cn} from '../../lib/cn';

const canPortal = typeof document !== 'undefined';

function Overlay({open, onClose}: {open: boolean; onClose: () => void}) {
  return (
    <div
      onClick={onClose}
      className={cn(
        'absolute inset-0 bg-[rgba(20,22,28,0.36)] transition-opacity duration-300 ease-halden',
        open ? 'opacity-100' : 'opacity-0'
      )}
    />
  );
}

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
}

export function Drawer({open, onClose, title, subtitle, children, footer, widthClass = 'max-w-[480px]'}: DrawerProps) {
  if (!canPortal) return null;
  return createPortal(
    <div className={cn('fixed inset-0 z-[60]', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <Overlay open={open} onClose={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={cn(
          'absolute bottom-0 right-0 top-0 flex w-full flex-col border-l border-hairline bg-paper shadow-[-24px_0_60px_rgba(20,22,28,0.12)]',
          'transition-transform duration-[380ms] ease-halden',
          widthClass,
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
          <div>
            <h2 className="font-serif text-[26px] font-normal leading-tight tracking-[-0.02em] text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid h-9 w-9 flex-shrink-0 place-items-center border border-hairline bg-paper text-ink transition-colors duration-200 ease-halden hover:bg-[#f4f5f7]"
          >
            <X size={16} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <footer className="border-t border-hairline px-6 py-4">{footer}</footer>}
      </aside>
    </div>,
    document.body
  );
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({open, onClose, title, subtitle, children, footer}: ModalProps) {
  if (!canPortal) return null;
  return createPortal(
    <div
      className={cn('fixed inset-0 z-[60] grid place-items-center p-4', open ? 'pointer-events-auto' : 'pointer-events-none')}
      aria-hidden={!open}
    >
      <Overlay open={open} onClose={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        className={cn(
          'relative w-full max-w-[440px] border border-hairline bg-paper p-7',
          'transition-[transform,opacity] duration-300 ease-halden',
          open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-[28px] font-normal leading-tight tracking-[-0.02em] text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-[14px] text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-9 w-9 flex-shrink-0 place-items-center border border-hairline bg-paper text-ink transition-colors duration-200 ease-halden hover:bg-[#f4f5f7]"
          >
            <X size={16} />
          </button>
        </div>
        {children}
        {footer && <div className="mt-5">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
