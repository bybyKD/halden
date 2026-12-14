import {Card} from '../../components/ui/Card';
import {Badge} from '../../components/ui/Badge';
import type {Tone} from '../../components/ui/Badge';
import {Skeleton} from '../../components/ui/EmptyState';
import {InsightsChart} from '../../components/charts/InsightsChart';
import {useInsights} from '../../hooks/useDashboard';
import {formatCurrency} from '../../lib/format';
import {cn} from '../../lib/cn';

function formatMonth(value: string) {
  const [year, month] = value.split('-').map(Number);
  if (!year || !month) {
    return value;
  }
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {month: 'short', year: 'numeric'});
}

function Metric({
  label,
  value,
  note,
  tone = 'gray',
  className,
}: {
  label: string;
  value: string;
  note?: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-3 border-hairline p-4 sm:p-5',
        'border-b [&:nth-child(odd)]:border-r [&:nth-child(n+3)]:border-b-0',
        'md:border-b-0 md:border-r md:last:border-r-0',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">{label}</dt>
        {note && <Badge tone={tone}>{note}</Badge>}
      </div>
      <dd className="font-serif text-[27px] font-normal leading-none tracking-[-0.03em] tabular-nums text-ink">
        {value}
      </dd>
    </div>
  );
}

function Legend({dashed, label}: {dashed?: boolean; label: string}) {
  return (
    <span className="flex items-center gap-1.5 text-[12px] text-muted">
      <span
        className={cn(
          'block w-4',
          dashed ? 'border-t border-dashed border-muted' : 'border-t-2 border-blue'
        )}
      />
      {label}
    </span>
  );
}

export function InsightsBand() {
  const {data, isLoading, isError} = useInsights();

  if (isLoading) {
    return (
      <Card className="p-5">
        <Skeleton className="h-4 w-32" />
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({length: 4}).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </div>
        <Skeleton className="mt-6 h-[220px] w-full" />
      </Card>
    );
  }

  if (isError || !data) {
    return (
      <Card className="p-6">
        <p className="text-[14px] text-danger">Could not load pipeline insights.</p>
      </Card>
    );
  }

  const confidence = data.openPipeline > 0 ? Math.round((data.weightedPipeline / data.openPipeline) * 100) : 0;

  return (
    <Card>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline px-5 py-4">
        <div>
          <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-muted">Forecast</p>
          <h3 className="mt-1 font-serif text-[22px] font-normal leading-tight tracking-[-0.02em] text-ink">
            Pipeline insights
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Legend label="Weighted" />
          <Legend dashed label="Committed" />
          <span className="text-[12.5px] tabular-nums text-muted">
            {formatMonth(data.startMonth)} – {formatMonth(data.endMonth)}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-4">
        <Metric label="Open pipeline" value={formatCurrency(data.openPipeline)} note={`${data.openDeals} deals`} tone="blue" />
        <Metric
          label="Weighted forecast"
          value={formatCurrency(data.weightedPipeline)}
          note={`${confidence}% weighted`}
          tone="gray"
        />
        <Metric label="Won this month" value={formatCurrency(data.wonThisMonth)} note="Closed-won" tone="green" />
        <Metric label="Tasks due today" value={String(data.activitiesDueToday)} note="Open tasks" tone="gray" />
      </dl>

      <div className="px-3 pb-4 pt-5 sm:px-5">
        <InsightsChart series={data.series} />
      </div>
    </Card>
  );
}
