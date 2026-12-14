import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../../lib/auth';
import {apiErrorMessage} from '../../lib/api';
import {AuthLayout} from './AuthLayout';
import {Logo} from '../../components/brand/Logo';
import {Button} from '../../components/ui/Button';
import {Field, Input} from '../../components/ui/Field';

export function SignupPage() {
  const {register} = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      navigate('/app');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create your account.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Logo />
      <h1 className="mt-10 font-serif text-[34px] font-normal leading-tight tracking-[-0.03em] text-ink">
        Create your account
      </h1>
      <p className="mt-1 text-[14px] text-muted">Start closing more deals with Halden.</p>

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4">
        <Field label="Full name" required>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Claire Bennett" />
        </Field>
        <Field label="Work email" required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </Field>
        <Field label="Password" required hint="At least 6 characters.">
          <Input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>
        {error && <p className="text-[13.5px] text-danger">{error}</p>}
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-5 text-[13.5px] text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-blue hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
