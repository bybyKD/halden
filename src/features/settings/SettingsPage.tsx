import {useState} from 'react';
import {Plus} from 'lucide-react';
import {PageHeader} from '../../components/ui/PageHeader';
import {Card, CardHeader} from '../../components/ui/Card';
import {Button} from '../../components/ui/Button';
import {Badge} from '../../components/ui/Badge';
import {Avatar} from '../../components/ui/Avatar';
import {Modal} from '../../components/ui/Sheet';
import {Field, Input, Select} from '../../components/ui/Field';
import {Table, THead, TBody, TR, TH, TD} from '../../components/ui/Table';
import {useToast} from '../../components/ui/Toast';
import {useAuth} from '../../lib/auth';
import {useCreateUser, useTeam, useUpdateRole} from '../../hooks/useTeam';
import {apiErrorMessage} from '../../lib/api';
import {ROLE_LABEL, formatDate} from '../../lib/format';
import type {Role} from '../../types/api';

const ROLES: Role[] = ['ADMIN', 'MANAGER', 'REP'];

export function SettingsPage() {
  const {user} = useAuth();
  const team = useTeam();
  const createUser = useCreateUser();
  const updateRole = useUpdateRole();
  const {notify} = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('REP');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      await createUser.mutateAsync({fullName: fullName.trim(), email: email.trim(), password, role});
      notify('Team member added.', 'success');
      setOpen(false);
      setFullName('');
      setEmail('');
      setPassword('');
      setRole('REP');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not add the team member.'));
    }
  };

  const changeRole = async (id: number, next: Role) => {
    try {
      await updateRole.mutateAsync({id, role: next});
      notify('Role updated.', 'success');
    } catch (err) {
      notify(apiErrorMessage(err, 'Could not update the role.'), 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Settings" description="Manage your profile and your team." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader title="Your profile" />
          <div className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={user?.fullName ?? 'User'} size="lg" />
              <div>
                <p className="text-[15px] font-medium text-ink">{user?.fullName}</p>
                <p className="text-[13px] text-muted">{user?.email}</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-[13.5px]">
              <div className="flex items-center justify-between border-t border-hairline pt-3">
                <dt className="text-muted">Role</dt>
                <dd>{user ? <Badge tone="blue">{ROLE_LABEL[user.role]}</Badge> : '—'}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-hairline pt-3">
                <dt className="text-muted">Member since</dt>
                <dd className="text-ink">{formatDate(user?.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Team"
            subtitle={isAdmin ? 'Invite teammates and manage their access.' : 'Everyone in your workspace.'}
            action={
              isAdmin ? (
                <Button size="sm" onClick={() => setOpen(true)}>
                  <Plus size={15} /> Add member
                </Button>
              ) : undefined
            }
          />
          <Table className="border-0">
            <THead>
              <TR>
                <TH>Name</TH>
                <TH>Email</TH>
                <TH>Role</TH>
                <TH>Joined</TH>
              </TR>
            </THead>
            <TBody>
              {(team.data ?? []).map((member) => (
                <TR key={member.id}>
                  <TD>
                    <div className="flex items-center gap-3">
                      <Avatar name={member.fullName} size="sm" />
                      <span className="font-medium text-ink">{member.fullName}</span>
                    </div>
                  </TD>
                  <TD className="text-muted">{member.email}</TD>
                  <TD>
                    {isAdmin ? (
                      <Select
                        value={member.role}
                        onChange={(e) => changeRole(member.id, e.target.value as Role)}
                        className="h-8 w-auto min-w-[130px] text-[13px]"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABEL[r]}
                          </option>
                        ))}
                      </Select>
                    ) : (
                      <Badge tone="blue">{ROLE_LABEL[member.role]}</Badge>
                    )}
                  </TD>
                  <TD className="text-muted">{formatDate(member.createdAt)}</TD>
                </TR>
              ))}
              {team.isLoading && (
                <TR>
                  <TD colSpan={4}>
                    <div className="h-5 w-full animate-pulse bg-[#eef0f3]" />
                  </TD>
                </TR>
              )}
            </TBody>
          </Table>
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add team member"
        subtitle="Create an account for someone on your team."
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-3">
          <Field label="Full name" required>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jordan Lee" />
          </Field>
          <Field label="Email" required>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jordan@company.com" />
          </Field>
          <Field label="Temporary password" required hint="At least 6 characters.">
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </Field>
          <Field label="Role">
            <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </Select>
          </Field>
          {error && <p className="text-[13px] text-danger">{error}</p>}
          <Button type="submit" size="lg" className="mt-1 w-full" disabled={createUser.isPending}>
            {createUser.isPending ? 'Adding…' : 'Add member'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
