import {useState} from 'react';
import {Plus, Trash2} from 'lucide-react';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Drawer} from '../../components/ui/Sheet';
import {Field, Input, Select, Textarea} from '../../components/ui/Field';
import {Avatar} from '../../components/ui/Avatar';
import {useToast} from '../../components/ui/Toast';
import {useCreateDeal, useDeals, useDeleteDeal, useMoveDeal, useUpdateDeal} from '../../hooks/useDeals';
import {useCompanyOptions} from '../../hooks/useCompanies';
import {useContactOptions} from '../../hooks/useContacts';
import {apiErrorMessage} from '../../lib/api';
import {DEAL_STAGES, DEAL_STAGE_LABEL, formatCurrency} from '../../lib/format';
import type {Deal, DealInput, DealStage} from '../../types/api';
import {cn} from '../../lib/cn';
import {DEAL_STAGE_ACCENT, DealStageBadge} from '../../components/ui/StatusBadge';

const EMPTY_FORM: DealInput = {
  title: '',
  amount: 0,
  currency: 'USD',
  stage: 'LEAD',
  probability: null,
  expectedCloseDate: null,
  companyId: null,
  primaryContactId: null,
  notes: '',
};

function DealForm({
  deal,
  onSaved,
  onCancel,
  onDelete,
}: {
  deal: Deal | null;
  onSaved: () => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [form, setForm] = useState<DealInput>(() =>
    deal
      ? {
          title: deal.title,
          amount: deal.amount,
          currency: deal.currency,
          stage: deal.stage,
          probability: deal.probability ?? null,
          expectedCloseDate: deal.expectedCloseDate ? deal.expectedCloseDate.slice(0, 10) : null,
          companyId: deal.companyId ?? null,
          primaryContactId: deal.primaryContactId ?? null,
          notes: deal.notes ?? '',
        }
      : EMPTY_FORM
  );
  const [error, setError] = useState('');
  const companies = useCompanyOptions();
  const contacts = useContactOptions();
  const create = useCreateDeal();
  const update = useUpdateDeal();
  const {notify} = useToast();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof DealInput>(key: K, value: DealInput[K]) =>
    setForm((prev) => ({...prev, [key]: value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Deal title is required.');
      return;
    }
    if (!form.amount || form.amount <= 0) {
      setError('Enter a deal amount greater than zero.');
      return;
    }
    try {
      if (deal) {
        await update.mutateAsync({id: deal.id, input: form});
        notify('Deal updated.', 'success');
      } else {
        await create.mutateAsync(form);
        notify('Deal created.', 'success');
      }
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the deal.'));
    }
  };

  return (
    <form id="deal-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Deal title" required>
        <Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Acme annual renewal" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount" required>
          <Input
            type="number"
            min={0}
            step={100}
            value={form.amount || ''}
            onChange={(e) => set('amount', Number(e.target.value))}
          />
        </Field>
        <Field label="Currency">
          <Select value={form.currency} onChange={(e) => set('currency', e.target.value)}>
            {['USD', 'EUR', 'GBP', 'IDR', 'SGD'].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Stage">
          <Select value={form.stage} onChange={(e) => set('stage', e.target.value as DealStage)}>
            {DEAL_STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {DEAL_STAGE_LABEL[stage]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Probability %">
          <Input
            type="number"
            min={0}
            max={100}
            value={form.probability ?? ''}
            onChange={(e) => set('probability', e.target.value ? Number(e.target.value) : null)}
          />
        </Field>
      </div>
      <Field label="Expected close date">
        <Input
          type="date"
          value={form.expectedCloseDate ?? ''}
          onChange={(e) => set('expectedCloseDate', e.target.value || null)}
        />
      </Field>
      <Field label="Company">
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
      <Field label="Primary contact">
        <Select
          value={form.primaryContactId ?? ''}
          onChange={(e) => set('primaryContactId', e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">No contact</option>
          {contacts.data?.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.firstName} {contact.lastName}
              {contact.companyName ? ` · ${contact.companyName}` : ''}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Notes">
        <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={3} />
      </Field>
      {error && <p className="text-[13px] text-danger">{error}</p>}
      <div className="mt-1 flex justify-between gap-2">
        {onDelete ? (
          <Button variant="ghost" onClick={onDelete} className="text-danger hover:bg-[#fdecea]">
            <Trash2 size={15} /> Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : deal ? 'Save changes' : 'Create deal'}
          </Button>
        </div>
      </div>
    </form>
  );
}

export function DealsPage() {
  const {data, isLoading} = useDeals({size: 500});
  const move = useMoveDeal();
  const del = useDeleteDeal();
  const {notify} = useToast();
  const [dragId, setDragId] = useState<number | null>(null);
  const [overStage, setOverStage] = useState<DealStage | null>(null);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const deals = data?.content ?? [];
  const byStage = (stage: DealStage) => deals.filter((deal) => deal.stage === stage);

  const openNew = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const handleDrop = (stage: DealStage) => {
    if (dragId != null) {
      const deal = deals.find((d) => d.id === dragId);
      if (deal && deal.stage !== stage) {
        move.mutate({id: dragId, stage});
      }
    }
    setDragId(null);
    setOverStage(null);
  };

  const removeDeal = async () => {
    if (!editing) return;
    if (!window.confirm(`Delete ${editing.title}?`)) return;
    try {
      await del.mutateAsync(editing.id);
      notify('Deal deleted.', 'success');
      setDrawerOpen(false);
    } catch (err) {
      notify(apiErrorMessage(err, 'Could not delete the deal.'), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Deals"
        description="Drag deals between stages to keep your pipeline current."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> New deal
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className="h-56 animate-pulse border border-hairline bg-[#eef0f3]" />
          ))}
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {DEAL_STAGES.map((stage) => {
            const stageDeals = byStage(stage);
            const total = stageDeals.reduce((sum, deal) => sum + deal.amount, 0);
            const isOver = overStage === stage;
            return (
              <div
                key={stage}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverStage(stage);
                }}
                onDragLeave={() => setOverStage((prev) => (prev === stage ? null : prev))}
                onDrop={() => handleDrop(stage)}
                className={cn(
                  'flex w-[280px] flex-shrink-0 flex-col border bg-[#f7f8fa] transition-colors duration-200 ease-halden',
                  isOver ? 'border-blue bg-[#eef5fe]' : 'border-hairline'
                )}
              >
                <div className="border-b border-hairline bg-paper px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', DEAL_STAGE_ACCENT[stage])} />
                      <span className="text-[13px] font-semibold text-ink">{DEAL_STAGE_LABEL[stage]}</span>
                      <span className="border border-hairline px-1.5 text-[11px] text-muted">{stageDeals.length}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-[12px] text-muted">{formatCurrency(total)}</p>
                </div>
                <div className="flex min-h-[120px] flex-1 flex-col gap-2 p-2.5">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      draggable
                      onDragStart={(e) => {
                        setDragId(deal.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => setDragId(null)}
                      onClick={() => {
                        setEditing(deal);
                        setDrawerOpen(true);
                      }}
                      className={cn(
                        'cursor-grab border border-hairline bg-paper p-3 transition-shadow duration-200 ease-halden hover:shadow-[0_6px_20px_rgba(20,22,28,0.08)]',
                        dragId === deal.id && 'opacity-50'
                      )}
                    >
                      <p className="text-[13.5px] font-medium leading-snug text-ink">{deal.title}</p>
                      <p className="mt-0.5 truncate text-[12px] text-muted">{deal.companyName || 'No company'}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[13px] font-medium text-blue">{formatCurrency(deal.amount, deal.currency)}</span>
                        {deal.ownerName && <Avatar name={deal.ownerName} size="xs" />}
                      </div>
                      {deal.expectedCloseDate && (
                        <p className="mt-1.5 text-[11px] text-muted">
                          Close {new Date(deal.expectedCloseDate).toLocaleDateString('en-US', {month: 'short', day: 'numeric'})}
                        </p>
                      )}
                    </div>
                  ))}
                  {stageDeals.length === 0 && (
                    <div className="flex flex-1 items-center justify-center py-6 text-center text-[12px] text-muted">
                      Drop deals here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit deal' : 'New deal'}
        subtitle={editing ? (
          <span className="inline-flex items-center gap-2">
            <DealStageBadge stage={editing.stage} /> {formatCurrency(editing.amount, editing.currency)}
          </span>
        ) : (
          'Add an opportunity to your pipeline.'
        )}
      >
        <DealForm
          key={editing?.id ?? 'new'}
          deal={editing}
          onSaved={() => setDrawerOpen(false)}
          onCancel={() => setDrawerOpen(false)}
          onDelete={editing ? removeDeal : undefined}
        />
      </Drawer>
    </div>
  );
}
