import {useState} from 'react';
import {Pencil, Plus, Search, Trash2} from 'lucide-react';
import {PageHeader} from '../../components/ui/PageHeader';
import {Button} from '../../components/ui/Button';
import {Table, THead, TBody, TR, TH, TD, TableEmpty} from '../../components/ui/Table';
import {ContactStatusBadge} from '../../components/ui/StatusBadge';
import {Drawer} from '../../components/ui/Sheet';
import {Field, Input, Select, Textarea} from '../../components/ui/Field';
import {Avatar} from '../../components/ui/Avatar';
import {useToast} from '../../components/ui/Toast';
import {
  useContacts,
  useCreateContact,
  useUpdateContact,
  useDeleteContact,
} from '../../hooks/useContacts';
import {useCompanyOptions} from '../../hooks/useCompanies';
import {apiErrorMessage} from '../../lib/api';
import {CONTACT_STATUS_LABEL} from '../../lib/format';
import type {Contact, ContactInput, ContactStatus} from '../../types/api';
import {cn} from '../../lib/cn';

const PAGE_SIZE = 10;

const EMPTY_FORM: ContactInput = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  title: '',
  companyId: null,
  status: 'LEAD',
  notes: '',
};

function ContactForm({
  contact,
  onSaved,
  onCancel,
}: {
  contact: Contact | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ContactInput>(() =>
    contact
      ? {
          firstName: contact.firstName,
          lastName: contact.lastName,
          email: contact.email ?? '',
          phone: contact.phone ?? '',
          title: contact.title ?? '',
          companyId: contact.companyId ?? null,
          status: contact.status,
          notes: contact.notes ?? '',
        }
      : EMPTY_FORM
  );
  const [error, setError] = useState('');
  const companies = useCompanyOptions();
  const create = useCreateContact();
  const update = useUpdateContact();
  const {notify} = useToast();
  const saving = create.isPending || update.isPending;

  const set = <K extends keyof ContactInput>(key: K, value: ContactInput[K]) =>
    setForm((prev) => ({...prev, [key]: value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First and last name are required.');
      return;
    }
    try {
      if (contact) {
        await update.mutateAsync({id: contact.id, input: form});
        notify('Contact updated.', 'success');
      } else {
        await create.mutateAsync(form);
        notify('Contact created.', 'success');
      }
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the contact.'));
    }
  };

  return (
    <form id="contact-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name" required>
          <Input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
        </Field>
        <Field label="Last name" required>
          <Input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
        </Field>
      </div>
      <Field label="Job title">
        <Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="VP of Sales" />
      </Field>
      <Field label="Email">
        <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
      </Field>
      <Field label="Phone">
        <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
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
        <Field label="Status">
          <Select value={form.status} onChange={(e) => set('status', e.target.value as ContactStatus)}>
            {Object.entries(CONTACT_STATUS_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Notes">
        <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={3} />
      </Field>
      {error && <p className="text-[13px] text-danger">{error}</p>}
      <div className="mt-1 flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : contact ? 'Save changes' : 'Create contact'}
        </Button>
      </div>
    </form>
  );
}

export function ContactsPage() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<ContactStatus | ''>('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {data, isLoading} = useContacts({q, status, page, size: PAGE_SIZE});
  const del = useDeleteContact();
  const {notify} = useToast();

  const openNew = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setDrawerOpen(true);
  };

  const remove = async (contact: Contact) => {
    if (!window.confirm(`Delete ${contact.firstName} ${contact.lastName}?`)) return;
    try {
      await del.mutateAsync(contact.id);
      notify('Contact deleted.', 'success');
    } catch (err) {
      notify(apiErrorMessage(err, 'Could not delete the contact.'), 'error');
    }
  };

  const contacts = data?.content ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div>
      <PageHeader
        title="Contacts"
        description="Every person your team is talking to, in one place."
        action={
          <Button onClick={openNew}>
            <Plus size={16} /> New contact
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
            placeholder="Search contacts…"
            className="pl-9"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as ContactStatus | '');
            setPage(0);
          }}
          className="w-auto min-w-[150px]"
        >
          <option value="">All statuses</option>
          {Object.entries(CONTACT_STATUS_LABEL).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </div>

      <Table>
        <THead>
          <TR>
            <TH>Name</TH>
            <TH>Company</TH>
            <TH>Status</TH>
            <TH>Email</TH>
            <TH>Owner</TH>
            <TH className="text-right">Actions</TH>
          </TR>
        </THead>
        <TBody>
          {isLoading &&
            Array.from({length: 5}).map((_, i) => (
              <TR key={i}>
                <TD colSpan={6}>
                  <div className="h-5 w-full animate-pulse bg-[#eef0f3]" />
                </TD>
              </TR>
            ))}
          {!isLoading &&
            contacts.map((contact) => (
              <TR key={contact.id}>
                <TD>
                  <div className="flex items-center gap-3">
                    <Avatar name={`${contact.firstName} ${contact.lastName}`} size="sm" />
                    <div>
                      <p className="font-medium text-ink">
                        {contact.firstName} {contact.lastName}
                      </p>
                      <p className="text-[12px] text-muted">{contact.title || '—'}</p>
                    </div>
                  </div>
                </TD>
                <TD>{contact.companyName || '—'}</TD>
                <TD>
                  <ContactStatusBadge status={contact.status} />
                </TD>
                <TD className="text-muted">{contact.email || '—'}</TD>
                <TD className="text-muted">{contact.ownerName || '—'}</TD>
                <TD>
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(contact)}
                      aria-label="Edit contact"
                      className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#f4f5f7] hover:text-ink"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(contact)}
                      aria-label="Delete contact"
                      className="grid h-8 w-8 place-items-center border border-hairline text-muted transition-colors hover:bg-[#fdecea] hover:text-danger"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </TD>
              </TR>
            ))}
          {!isLoading && contacts.length === 0 && (
            <TableEmpty colSpan={6}>
              No contacts found. {q || status ? 'Try a different filter.' : 'Create your first contact to get started.'}
            </TableEmpty>
          )}
        </TBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-[13px] text-muted">
        <span>
          {data ? `${data.totalElements} contact${data.totalElements === 1 ? '' : 's'}` : '—'}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
            Previous
          </Button>
          <span className={cn('px-2', totalPages <= 1 && 'opacity-60')}>
            Page {page + 1} of {Math.max(1, totalPages)}
          </span>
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
        title={editing ? 'Edit contact' : 'New contact'}
        subtitle={editing ? `${editing.firstName} ${editing.lastName}` : 'Add a person to your workspace.'}
      >
        <ContactForm
          key={editing?.id ?? 'new'}
          contact={editing}
          onSaved={() => setDrawerOpen(false)}
          onCancel={() => setDrawerOpen(false)}
        />
      </Drawer>
    </div>
  );
}
