import type {ReactNode} from 'react';

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-serif text-[30px] font-normal leading-none tracking-[-0.03em] text-ink">{title}</h2>
        {description && <p className="mt-2 text-[13.5px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
