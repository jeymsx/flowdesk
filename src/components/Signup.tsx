import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import {
  AUTH_INPUT_CLASS, AUTH_LABEL_CLASS, AUTH_SUBMIT_CLASS,
  AuthLogoLink, PasswordInput, FormError, FormInfo, OrDivider, GoogleButton, AuthFooter,
} from './AuthParts';

type StrengthCheck = 'length' | 'lower' | 'upper' | 'digit';

function getStrength(pw: string): { checks: Record<StrengthCheck, boolean>; score: number } {
  const checks = {
    length: pw.length >= 8,
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    digit: /[0-9]/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  return { checks, score };
}

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLOR = ['', 'bg-danger', 'bg-strength-fair', 'bg-strength-good', 'bg-accent-500'];
const STRENGTH_TEXT  = ['', 'text-danger', 'text-strength-fair', 'text-strength-good-fg', 'text-accent-fg'];

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const signUp = useAuthStore((s) => s.signUp);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const navigate = useNavigate();

  const { checks, score } = getStrength(password);
  const passwordsMatch = confirm.length > 0 && password === confirm;
  const passwordsMismatch = confirm.length > 0 && password !== confirm;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setInfo('');
    // The submit button is disabled in both cases; this only guards odd submits.
    if (score < 4 || password !== confirm) return;
    setLoading(true);
    try {
      const data = await signUp(email, password);
      // With email confirmation on, Supabase returns no session yet.
      if (data?.session) navigate('/app');
      else setInfo('Check your inbox to confirm your email.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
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
          <h1 className="text-2xl font-bold text-fg">Create account</h1>
          <p className="text-fg-muted mt-1">Start building your FlowDesk</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <FormError>{error}</FormError>}
          {info && <FormInfo>{info}</FormInfo>}

          <div>
            <label htmlFor="signup-email" className={AUTH_LABEL_CLASS}>Email</label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={AUTH_INPUT_CLASS}
              placeholder="you@example.com"
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="signup-password" className={AUTH_LABEL_CLASS}>Password</label>
            <PasswordInput
              id="signup-password"
              autoComplete="new-password"
              aria-describedby={password.length > 0 ? 'signup-password-strength' : undefined}
              visible={showPassword}
              onToggleVisible={() => setShowPassword((v) => !v)}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Min 8 characters"
            />

            {/* Strength bar */}
            {password.length > 0 && (
              <div id="signup-password-strength" className="mt-2 space-y-2">
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors duration-200 ease-out ${i <= score ? STRENGTH_COLOR[score] : 'bg-surface-strong'}`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    {([
                      { key: 'lower', label: 'a–z' },
                      { key: 'upper', label: 'A–Z' },
                      { key: 'digit', label: '0–9' },
                      { key: 'length', label: '8+ chars' },
                    ] satisfies { key: StrengthCheck; label: string }[]).map(({ key, label }) => (
                      <span
                        key={key}
                        className={`text-xs font-medium transition-colors ${checks[key] ? 'text-accent-fg' : 'text-fg-subtle'}`}
                      >
                        <span aria-hidden="true">{checks[key] ? '✓' : '·'}</span> {label}
                        <span className="sr-only">{checks[key] ? ' (met)' : ' (missing)'}</span>
                      </span>
                    ))}
                  </div>
                  <span className={`text-xs font-semibold ${STRENGTH_TEXT[score]}`}>
                    {STRENGTH_LABEL[score]}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label htmlFor="signup-confirm" className={AUTH_LABEL_CLASS}>Confirm password</label>
            <PasswordInput
              id="signup-confirm"
              autoComplete="new-password"
              aria-invalid={passwordsMismatch || undefined}
              aria-describedby={confirm.length > 0 ? 'signup-confirm-status' : undefined}
              visible={showConfirm}
              onToggleVisible={() => setShowConfirm((v) => !v)}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              inputClassName={`w-full px-3 py-2.5 pr-10 bg-surface border rounded-lg text-fg placeholder-fg-subtle focus:outline-none focus:ring-2 focus:border-transparent transition-shadow ${
                passwordsMismatch
                  ? 'border-danger-subtle focus:ring-danger-subtle'
                  : passwordsMatch
                    ? 'border-accent-400 focus:ring-accent-500'
                    : 'border-line-heavy focus:ring-accent-500'
              }`}
              placeholder="••••••••"
            />
            {passwordsMismatch && (
              <p id="signup-confirm-status" className="mt-1 text-xs text-danger">Passwords do not match</p>
            )}
            {passwordsMatch && (
              <p id="signup-confirm-status" className="mt-1 text-xs text-accent-fg"><span aria-hidden="true">✓</span> Passwords match</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || score < 4 || passwordsMismatch || !confirm}
            className={AUTH_SUBMIT_CLASS}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="text-xs text-fg-subtle text-center leading-relaxed">
            By continuing, you acknowledge that you understand and agree to the{' '}
            <Link to="/terms" className="rounded-sm text-fg-muted hover:text-fg-secondary underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500" target="_blank">
              Terms &amp; Conditions
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="rounded-sm text-fg-muted hover:text-fg-secondary underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500" target="_blank">
              Privacy Policy
            </Link>
            .
          </p>
        </form>

        <OrDivider />

        <GoogleButton loading={googleLoading} onClick={handleGoogle} />

        <p className="text-center text-sm text-fg-muted">
          Already have an account?{' '}
          <Link to="/login" className="rounded-sm text-accent-fg hover:underline underline-offset-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500">
            Sign in
          </Link>
        </p>
      </div>
      </div>

      <AuthFooter />
    </div>
  );
}
