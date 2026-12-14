import {createContext, useCallback, useContext, useMemo, useState, type ReactNode} from 'react';
import {CheckCircle2, Info, AlertTriangle} from 'lucide-react';
import {cn} from '../../lib/cn';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  notify: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

const TONE = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-blue',
};

export function ToastProvider({children}: {children: ReactNode}) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, {id, message, type}]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const value = useMemo(() => ({notify}), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2">
        {items.map((item) => {
          const Icon = ICONS[item.type];
          return (
            <div
              key={item.id}
              className="pointer-events-auto flex items-start gap-3 border border-hairline bg-paper px-4 py-3 shadow-[0_16px_40px_rgba(20,22,28,0.14)]"
              role="status"
            >
              <Icon size={18} className={cn('mt-0.5 flex-shrink-0', TONE[item.type])} />
              <p className="text-[13.5px] leading-snug text-ink">{item.message}</p>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
