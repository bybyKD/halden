import {Link} from 'react-router-dom';
import {ArrowRight} from 'lucide-react';
import {useDashboard} from '../../hooks/useDashboard';
import {useAuth} from '../../lib/auth';
import {InsightsBand} from './InsightsBand';
import {Card, CardHeader} from '../../components/ui/Card';
import {PageLoader, Skeleton} from '../../components/ui/EmptyState';
import {Badge} from '../../components/ui/Badge';
import {
  ACTIVITY_TYPE_LABEL,
  DEAL_STAGE_LABEL,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  isOverdue,
} from '../../lib/format';
import type {Activity, DashboardSummary, PipelineStage} from '../../types/api';
import {cn} from '../../lib/cn';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function PipelineChart({pipeline}: {pipeline: PipelineStage[]}) {
  const max = Math.max(1, ...pipeline.map((p) => p.value));
  return (
    <div className="flex h-[220px] items-end gap-2.5 sm:gap-4">
      {pipeline.map((stage) => {
        const isTop = stage.value === max && stage.value > 0;
        return (
          <div key={stage.stage} className="flex flex-1 flex-col items-center justify-end gap-2">
            <span className="text-[11px] font-medium text-muted">{formatCompactCurrency(stage.value)}</span>
            <div
              className={cn(
                'w-full max-w-[46px] rounded-none transition-[height] duration-700 ease-halden',
                isTop ? 'bg-blue' : 'bg-[#eceef2]'
              )}
              style={{height: `${Math.max(4, (stage.value / max) * 150)}px`}}
              title={`${DEAL_STAGE_LABEL[stage.stage]}: ${formatCurrency(stage.value)} (${stage.count})`}
            />
            <span className="text-center text-[11px] leading-tight text-muted">{DEAL_STAGE_LABEL[stage.stage]}</span>
          </div>
        );
      })}
    </div>
  );
}

function ActivityRow({activity}: {activity: Activity}) {
  const done = Boolean(activity.completedAt);
  return (
    <div className="flex items-start gap-3 border-b border-hairline py-3 last:border-0">
      <span
        className={cn(
          'mt-0.5 inline-flex min-w-[52px] justify-center border px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.06em]',
          done ? 'border-hairline bg-[#f4f5f7] text-muted' : 'border-[#cfe4fb] bg-[#eaf3fe] text-blue'
        )}
      >
        {ACTIVITY_TYPE_LABEL[activity.type]}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-[13.5px] font-medium', done ? 'text-muted line-through' : 'text-ink')}>
          {activity.subject}
        </p>
        <p className="truncate text-[12px] text-muted">
          {activity.contactName || activity.companyName || activity.dealTitle || 'No linked record'}
          {activity.dueAt && (
            <>
              {' · '}
              <span className={!done && isOverdue(activity.dueAt) ? 'text-danger' : ''}>
                {formatDate(activity.dueAt)}
              </span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function DashboardContent({data}: {data: DashboardSummary}) {
  const {user} = useAuth();
  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-muted">Overview</p>
        <h2 className="mt-1.5 font-serif text-[32px] font-normal leading-tight tracking-[-0.03em] text-ink">
          {greeting()}, {firstName}
        </h2>
        <p className="mt-1 text-[13.5px] text-muted">Here is how your pipeline is looking today.</p>
      </div>

      <InsightsBand />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader
            title="Pipeline by stage"
            subtitle="Live value across your sales stages"
            action={<Badge tone="blue">{data.totalContacts} contacts</Badge>}
          />
          <div className="p-5">
            <PipelineChart pipeline={data.pipeline} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent activity"
            subtitle="Latest interactions and tasks"
            action={
              <Link to="/app/activities" className="inline-flex items-center gap-1 text-[13px] font-medium text-blue hover:underline">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="px-5 py-2">
            {data.recentActivities.length === 0 ? (
              <p className="py-8 text-center text-[13.5px] text-muted">No activity yet.</p>
            ) : (
              data.recentActivities.map((activity) => <ActivityRow key={activity.id} activity={activity} />)
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const {data, isLoading, isError, error} = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <PageLoader />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="p-6">
        <p className="text-[14px] text-danger">Could not load the dashboard{error ? `: ${(error as Error).message}` : '.'}</p>
      </Card>
    );
  }

  return <DashboardContent data={data} />;
}
