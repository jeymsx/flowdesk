import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  AUTH_INPUT_CLASS, AUTH_LABEL_CLASS, AUTH_SUBMIT_CLASS,
  AuthLogoLink, PasswordInput, FormError, OrDivider, GoogleButton, AuthFooter,
} from './AuthParts';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const signIn = useAuthStore((s) => s.signIn);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/app');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError((err as Error).message);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app flex flex-col px-4">
      <div className="flex-1 flex items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <AuthLogoLink />
          <h1 className="text-2xl font-bold text-fg">Welcome back</h1>
          <p className="text-fg-muted mt-1">Sign in to your FlowDesk</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <FormError>{error}</FormError>}

          <div>
            <label htmlFor="login-email" className={AUTH_LABEL_CLASS}>Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={AUTH_INPUT_CLASS}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="login-password" className={AUTH_LABEL_CLASS}>Password</label>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              visible={showPassword}
              onToggleVisible={() => setShowPassword((v) => !v)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} className={AUTH_SUBMIT_CLASS}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <OrDivider />

        <GoogleButton loading={googleLoading} onClick={handleGoogle} />

        <p className="text-center text-sm text-fg-muted">
          Don't have an account?{' '}
          <Link to="/signup" className="rounded-sm text-accent-fg hover:underline underline-offset-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500">
            Sign up
          </Link>
        </p>
      </div>
      </div>

      <AuthFooter />
    </div>
  );
}
