import type {ReactNode} from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="grid h-12 w-12 place-items-center border border-hairline bg-[#f8f9fb] text-muted">{icon}</div>}
      <div>
        <p className="font-serif text-[20px] font-normal tracking-[-0.02em] text-ink">{title}</p>
        {description && <p className="mt-1 max-w-sm text-[13.5px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({className}: {className?: string}) {
  return <div className={`animate-pulse bg-[#eef0f3] ${className ?? 'h-4 w-full'}`} />;
}

export function PageLoader() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({length: 4}).map((_, i) => (
        <div key={i} className="border border-hairline bg-paper p-5">
          <Skeleton className="mb-3 h-3 w-24" />
          <Skeleton className="h-7 w-32" />
        </div>
      ))}
    </div>
  );
}
