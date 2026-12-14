import {useState} from 'react';
import {Building2, Pencil, Plus, Search, Trash2} from 'lucide-react';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Table, THead, TBody, TR, TH, TD, TableEmpty} from '../../components/ui/Table';
import {Drawer} from '../../components/ui/Sheet';
import {Field, Input, Textarea} from '../../components/ui/Field';
import {useToast} from '../../components/ui/Toast';
import {useCompanies, useCreateCompany, useUpdateCompany, useDeleteCompany} from '../../hooks/useCompanies';
import {apiErrorMessage} from '../../lib/api';
import {formatCurrency} from '../../lib/format';
import type {Company, CompanyInput} from '../../types/api';

const PAGE_SIZE = 10;

const EMPTY_FORM: CompanyInput = {
  name: '',
  domain: '',
  industry: '',
  size: '',
  phone: '',
  website: '',
  notes: '',
};

function CompanyForm({
  company,
  onSaved,
  onCancel,
}: {
  company: Company | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<CompanyInput>(() =>
    company
      ? {
          name: company.name,
          domain: company.domain ?? '',
          industry: company.industry ?? '',
          size: company.size ?? '',
          phone: company.phone ?? '',
          website: company.website ?? '',
          notes: company.notes ?? '',
        }
      : EMPTY_FORM
  );
  const [error, setError] = useState('');
  const create = useCreateCompany();
  const update = useUpdateCompany();
  const {notify} = useToast();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof CompanyInput>(key: K, value: CompanyInput[K]) =>
    setForm((prev) => ({...prev, [key]: value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) {
      setError('Company name is required.');
      return;
    }
    try {
      if (company) {
        await update.mutateAsync({id: company.id, input: form});
        notify('Company updated.', 'success');
      } else {
        await create.mutateAsync(form);
        notify('Company created.', 'success');
      }
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the company.'));
    }
  };

  return (
    <form id="company-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Company name" required>
        <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Acme Corp" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Domain">
          <Input value={form.domain} onChange={(e) => set('domain', e.target.value)} placeholder="acme.com" />
        </Field>
        <Field label="Industry">
          <Input value={form.industry} onChange={(e) => set('industry', e.target.value)} placeholder="SaaS" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company size">
          <Input value={form.size} onChange={(e) => set('size', e.target.value)} placeholder="50–200" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </Field>
      </div>
      <Field label="Website">
        <Input value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://acme.com" />
      </Field>
      <Field label="Notes">
        <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={3} />
      </Field>
      {error && <p className="text-[13px] text-danger">{error}</p>}
      <div className="mt-1 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : company ? 'Save changes' : 'Create company'}
        </Button>
      </div>
    </form>
  );
}

export function CompaniesPage() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Company | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {data, isLoading} = useCompanies({q, page, size: PAGE_SIZE});
  const del = useDeleteCompany();
  const {notify} = useToast();

  const openNew = () => {
    setEditing(null);
    setDrawerOpen(true);
  };
  const openEdit = (company: Company) => {
    setEditing(company);
    setDrawerOpen(true);
  };
  const remove = async (company: Company) => {
    if (!window.confirm(`Delete ${company.name}?`)) return;
    try {
      await del.mutateAsync(company.id);
      notify('Company deleted.', 'success');
    } catch (err) {
      notify(apiErrorMessage(err, 'Could not delete the company.'), 'error');
    }
  };

  const companies = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div>
      <PageHeader
        title="Companies"
        description="Accounts and organizations your team is selling to."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> New company
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            placeholder="Search companies…"
            className="pl-9"
          />
        </div>
      </div>

      <Table>
        <THead>
          <TR>
            <TH>Company</TH>
            <TH>Industry</TH>
            <TH>Size</TH>
            <TH>Contacts</TH>
            <TH>Open deals</TH>
            <TH>Owner</TH>
            <TH className="text-right">Actions</TH>
          </TR>
        </THead>
        <TBody>
          {isLoading &&
            Array.from({length: 5}).map((_, i) => (
              <TR key={i}>
                <TD colSpan={7}>
                  <div className="h-5 w-full animate-pulse bg-[#eef0f3]" />
                </TD>
              </TR>
            ))}
          {!isLoading &&
            companies.map((company) => (
              <TR key={company.id}>
                <TD>
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center border border-hairline text-blue">
                      <Building2 size={15} />
                    </span>
                    <div>
                      <p className="font-medium text-ink">{company.name}</p>
                      <p className="text-[12px] text-muted">{company.domain || '—'}</p>
                    </div>
                  </div>
                </TD>
                <TD className="text-muted">{company.industry || '—'}</TD>
                <TD className="text-muted">{company.size || '—'}</TD>
                <TD className="text-muted">{company.contactCount ?? 0}</TD>
                <TD className="text-muted">{formatCurrency(company.openDealValue ?? 0)}</TD>
                <TD className="text-muted">{company.ownerName || '—'}</TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(company)}
                      aria-label="Edit company"
                      className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#f4f5f7] hover:text-ink"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(company)}
                      aria-label="Delete company"
                      className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#fdecea] hover:text-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </TD>
              </TR>
            ))}
          {!isLoading && companies.length === 0 && (
            <TableEmpty colSpan={7}>
              No companies found. {q ? 'Try a different search.' : 'Create your first company to get started.'}
            </TableEmpty>
          )}
        </TBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-[13px] text-muted">
        <span>{data ? `${data.totalElements} company${data.totalElements === 1 ? '' : 'ies'}`.replace(' companys', ' companies') : '—'}</span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            Previous
          </Button>
          <span className="px-2">Page {page + 1} of {Math.max(1, totalPages)}</span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit company' : 'New company'}
        subtitle={editing ? editing.name : 'Add an account to your workspace.'}
      >
        <CompanyForm
          key={editing?.id ?? 'new'}
          company={editing}
          onSaved={() => setDrawerOpen(false)}
          onCancel={() => setDrawerOpen(false)}
        />
      </Drawer>
    </div>
  );
}
