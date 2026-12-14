import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../../lib/auth';
import {apiErrorMessage} from '../../lib/api';
import {AuthLayout} from './AuthLayout';
import {Logo} from '../../components/brand/Logo';
import {Button} from '../../components/ui/Button';
import {Field, Input} from '../../components/ui/Field';

export function LoginPage() {
  const {login} = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@halden.dev');
  const [password, setPassword] = useState('halden123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/app');
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <Logo />
      <h1 className="mt-10 font-serif text-[34px] font-normal leading-tight tracking-[-0.03em] text-ink">
        Welcome back
      </h1>
      <p className="mt-1 text-[14px] text-muted">Sign in to your Halden workspace.</p>

      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4">
        <Field label="Work email" required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </Field>
        <Field label="Password" required>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>
        {error && <p className="text-[13.5px] text-danger">{error}</p>}
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-5 text-[13.5px] text-muted">
        New to Halden?{' '}
        <Link to="/signup" className="font-medium text-blue hover:underline">
          Create an account
        </Link>
      </p>

      <div className="mt-8 border border-hairline bg-[#f6f8fb] px-4 py-3 text-[12.5px] leading-relaxed text-muted">
        Demo workspace: <span className="font-medium text-ink">admin@halden.dev</span> /{' '}
        <span className="font-medium text-ink">halden123</span>
      </div>
    </AuthLayout>
  );
}
