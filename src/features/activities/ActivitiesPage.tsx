import {useState} from 'react';
import {
  CheckSquare,
  Mail,
  Pencil,
  Phone,
  Plus,
  StickyNote,
  Trash2,
  Users,
} from 'lucide-react';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Tabs} from '../../components/ui/Tabs';
import {Card} from '../../components/ui/Card';
import {Drawer} from '../../components/ui/Sheet';
import {Field, Input, Select, Textarea} from '../../components/ui/Field';
import {useToast} from '../../components/ui/Toast';
import {
  useActivities,
  useCreateActivity,
  useDeleteActivity,
  useToggleActivity,
  useUpdateActivity,
  type ActivityFilters,
} from '../../hooks/useActivities';
import {useContactOptions} from '../../hooks/useContacts';
import {useCompanyOptions} from '../../hooks/useCompanies';
import {useDeals} from '../../hooks/useDeals';
import {apiErrorMessage} from '../../lib/api';
import {
  ACTIVITY_TYPE_LABEL,
  formatDateTime,
  isOverdue,
  isToday,
} from '../../lib/format';
import type {Activity, ActivityInput, ActivityType} from '../../types/api';
import {cn} from '../../lib/cn';

const TABS = [
  {key: 'all', label: 'All'},
  {key: 'today', label: 'Due today'},
  {key: 'overdue', label: 'Overdue'},
  {key: 'completed', label: 'Completed'},
];

const TYPE_ICON: Record<ActivityType, React.ComponentType<{size?: number; strokeWidth?: number}>> = {
  CALL: Phone,
  EMAIL: Mail,
  MEETING: Users,
  TASK: CheckSquare,
  NOTE: StickyNote,
};

const EMPTY_FORM: ActivityInput = {
  type: 'TASK',
  subject: '',
  description: '',
  dueAt: null,
  contactId: null,
  dealId: null,
  companyId: null,
};

function filtersFor(tab: string): ActivityFilters {
  if (tab === 'today') return {due: 'today', completed: false};
  if (tab === 'overdue') return {due: 'overdue', completed: false};
  if (tab === 'completed') return {completed: true};
  return {};
}

function ActivityForm({
  activity,
  onSaved,
  onCancel,
}: {
  activity: Activity | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ActivityInput>(() =>
    activity
      ? {
          type: activity.type,
          subject: activity.subject,
          description: activity.description ?? '',
          dueAt: activity.dueAt ? activity.dueAt.slice(0, 16) : null,
          contactId: activity.contactId ?? null,
          dealId: activity.dealId ?? null,
          companyId: activity.companyId ?? null,
        }
      : EMPTY_FORM
  );
  const [error, setError] = useState('');
  const contacts = useContactOptions();
  const companies = useCompanyOptions();
  const deals = useDeals({size: 500});
  const create = useCreateActivity();
  const update = useUpdateActivity();
  const {notify} = useToast();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof ActivityInput>(key: K, value: ActivityInput[K]) =>
    setForm((prev) => ({...prev, [key]: value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.subject.trim()) {
      setError('Subject is required.');
      return;
    }
    try {
      if (activity) {
        await update.mutateAsync({id: activity.id, input: form});
        notify('Activity updated.', 'success');
      } else {
        await create.mutateAsync(form);
        notify('Activity created.', 'success');
      }
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the activity.'));
    }
  };

  return (
    <form id="activity-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <Select value={form.type} onChange={(e) => set('type', e.target.value as ActivityType)}>
            {Object.entries(ACTIVITY_TYPE_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Due date">
          <Input
            type="datetime-local"
            value={form.dueAt ?? ''}
            onChange={(e) => set('dueAt', e.target.value || null)}
          />
        </Field>
      </div>
      <Field label="Subject" required>
        <Input value={form.subject} onChange={(e) => set('subject', e.target.value)} placeholder="Follow up on pricing" />
      </Field>
      <Field label="Description">
        <Textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} />
      </Field>
      <Field label="Linked contact">
        <Select
          value={form.contactId ?? ''}
          onChange={(e) => set('contactId', e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">No contact</option>
          {contacts.data?.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Linked deal">
        <Select
          value={form.dealId ?? ''}
          onChange={(e) => set('dealId', e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">No deal</option>
          {deals.data?.content.map((deal) => (
            <option key={deal.id} value={deal.id}>
              {deal.title}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Linked company">
        <Select
          value={form.companyId ?? ''}
          onChange={(e) => set('companyId', e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">No company</option>
          {companies.data?.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </Select>
      </Field>
      {error && <p className="text-[13px] text-danger">{error}</p>}
      <div className="mt-1 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : activity ? 'Save changes' : 'Create activity'}
        </Button>
      </div>
    </form>
  );
}

export function ActivitiesPage() {
  const [tab, setTab] = useState('all');
  const [editing, setEditing] = useState<Activity | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {data, isLoading} = useActivities(filtersFor(tab));
  const toggle = useToggleActivity();
  const del = useDeleteActivity();
  const {notify} = useToast();

  const activities = data?.content ?? [];

  const openNew = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (activity: Activity) => {
    setEditing(activity);
    setDrawerOpen(true);
  };
  const remove = async (activity: Activity) => {
    if (!window.confirm(`Delete "${activity.subject}"?`)) return;
    try {
      await del.mutateAsync(activity.id);
      notify('Activity deleted.', 'success');
    } catch (err) {
      notify(apiErrorMessage(err, 'Could not delete the activity.'), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Activities"
        description="Calls, emails, meetings and tasks across your team."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> New activity
          </Button>
        }
      />

      <div className="mb-4">
        <Tabs items={TABS} value={tab} onChange={setTab} className="w-full max-w-md" />
      </div>

      <Card>
        {isLoading ? (
          <div className="divide-y divide-hairline">
            {Array.from({length: 6}).map((_, i) => (
              <div key={i} className="px-5 py-4">
                <div className="h-4 w-2/3 animate-pulse bg-[#eef0f3]" />
              </div>
            ))}
          </div>
        ) : activities.length === 0 ? (
          <div className="px-5 py-16 text-center text-[13.5px] text-muted">
            Nothing here. Create an activity to keep your team on track.
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {activities.map((activity) => {
              const done = Boolean(activity.completedAt);
              const overdue = !done && isOverdue(activity.dueAt);
              const Icon = TYPE_ICON[activity.type];
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 px-5 py-4 transition-colors duration-150 hover:bg-[#fafbfc]"
                >
                  <button
                    type="button"
                    onClick={() => toggle.mutate({id: activity.id, completed: !done})}
                    aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                    className={cn(
                      'mt-0.5 grid h-5 w-5 flex-shrink-0 place-items-center border transition-colors duration-200',
                      done ? 'border-blue bg-blue text-white' : 'border-hairline bg-paper text-transparent hover:border-blue'
                    )}
                  >
                    <CheckSquare size={13} />
                  </button>
                  <span className="mt-0.5 grid h-7 w-7 flex-shrink-0 place-items-center border border-hairline text-blue">
                    <Icon size={14} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-[14px] font-medium', done ? 'text-muted line-through' : 'text-ink')}>
                      {activity.subject}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] text-muted">
                      {ACTIVITY_TYPE_LABEL[activity.type]}
                      {activity.contactName && ` · ${activity.contactName}`}
                      {activity.companyName && ` · ${activity.companyName}`}
                      {activity.dealTitle && ` · ${activity.dealTitle}`}
                    </p>
                    {activity.description && (
                      <p className="mt-1 line-clamp-2 text-[12.5px] text-muted">{activity.description}</p>
                    )}
                  </div>
                  <div className="flex flex-shrink-0 items-center gap-3">
                    {activity.dueAt && (
                      <span
                        className={cn(
                          'hidden text-[12px] sm:block',
                          overdue ? 'text-danger' : isToday(activity.dueAt) ? 'font-medium text-ink' : 'text-muted'
                        )}
                      >
                        {formatDateTime(activity.dueAt)}
                      </span>
                    )}
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(activity)}
                        aria-label="Edit activity"
                        className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#f4f5f7] hover:text-ink"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(activity)}
                        aria-label="Delete activity"
                        className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#fdecea] hover:text-danger"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit activity' : 'New activity'}
        subtitle={editing ? editing.subject : 'Log a call, email, meeting or task.'}
      >
        <ActivityForm
          key={editing?.id ?? 'new'}
          activity={editing}
          onSaved={() => setDrawerOpen(false)}
          onCancel={() => setDrawerOpen(false)}
        />
      </Drawer>
    </div>
  );
}
