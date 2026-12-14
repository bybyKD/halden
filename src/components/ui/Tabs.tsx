import {cn} from '../../lib/cn';

export interface TabItem {
  key: string;
  label: string;
}

interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}

export function Tabs({items, value, onChange, className}: TabsProps) {
  const index = Math.max(
    0,
    items.findIndex((item) => item.key === value)
  );

  return (
    <div
      role="tablist"
      className={cn('relative inline-grid h-11 min-w-0 bg-blue p-1.5', className)}
      style={{gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`}}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 top-1.5 bg-paper transition-transform duration-500 ease-halden"
        style={{
          width: `calc((100% - 12px) / ${items.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {items.map((item) => {
        const active = item.key === value;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.key)}
            className={cn(
              'relative z-10 cursor-pointer whitespace-nowrap rounded-none px-3 text-[13.5px] font-medium',
              'transition-colors duration-300 ease-halden',
              active ? 'text-ink' : 'text-white/85 hover:text-white'
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
