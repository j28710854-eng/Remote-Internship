import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, Mail, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';

export function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [consent, setConsent] = useState(false);
  const [under18, setUnder18] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianEmail, setGuardianEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const from = (location.state as { from?: string } | null)?.from;

  if (user && !busy) {
    navigate(from ?? '/dashboard', { replace: true });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        if (!consent) {
          setError('Please tick the consent checkbox to continue.');
          setBusy(false);
          return;
        }
        if (under18 && (!guardianName.trim() || !guardianEmail.trim())) {
          setError('Guardian name and email are required for students under 18.');
          setBusy(false);
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim() } },
        });
        if (error) throw error;
        if (data.user) {
          const updates: Partial<{
            full_name: string;
            guardian_name: string;
            guardian_email: string;
            consent_given_at: string;
          }> = { consent_given_at: new Date().toISOString() };
          if (under18) {
            updates.guardian_name = guardianName.trim();
            updates.guardian_email = guardianEmail.trim();
          }
          await supabase.from('profiles').update(updates).eq('id', data.user.id);
        }
        setNotice(
          data.session
            ? null
            : 'Account created. If email confirmation is enabled, check your inbox to confirm before signing in.'
        );
        if (data.session) navigate(from ?? '/enroll', { replace: true });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate(from ?? '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + (from ?? '/dashboard') },
    });
    if (error) setError(error.message);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-card">
            <GraduationCap size={24} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'login'
              ? 'Sign in to continue your internship.'
              : 'Start your free 8-week internship.'}
          </p>
        </div>

        <div className="mt-8 card p-7">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="btn-secondary w-full"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">or with email</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  required
                />
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />
            </div>

            {mode === 'signup' && (
              <>
                <div className="rounded-xl bg-slate-50 ring-1 ring-slate-200 p-4 space-y-3">
                  <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                    Before you continue — what we collect
                  </p>
                  <ul className="text-xs text-slate-600 leading-relaxed space-y-1">
                    <li>• Your name, email, college, GitHub link and date of birth.</li>
                    <li>• Why: to run the program, verify your work, and issue certificates.</li>
                    <li>
                      • Your project code may be sent to an AI service for automated review.
                    </li>
                  </ul>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs text-slate-700">
                      I understand and agree to the above, and to the{' '}
                      <Link to="/privacy" className="text-indigo-600 hover:underline" target="_blank">
                        privacy policy
                      </Link>{' '}
                      and{' '}
                      <Link to="/terms" className="text-indigo-600 hover:underline" target="_blank">
                        terms
                      </Link>
                      .
                    </span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={under18}
                      onChange={(e) => setUnder18(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">I am under 18 years old</span>
                  </label>
                  {under18 && (
                    <div className="mt-3 space-y-3 pl-6 border-l-2 border-indigo-100">
                      <div>
                        <label className="label" htmlFor="guardianName">Guardian name</label>
                        <input
                          id="guardianName"
                          className="input"
                          value={guardianName}
                          onChange={(e) => setGuardianName(e.target.value)}
                          placeholder="Parent or guardian's full name"
                          required
                        />
                      </div>
                      <div>
                        <label className="label" htmlFor="guardianEmail">Guardian email</label>
                        <input
                          id="guardianEmail"
                          type="email"
                          className="input"
                          value={guardianEmail}
                          onChange={(e) => setGuardianEmail(e.target.value)}
                          placeholder="guardian@email.com"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-3.5 py-3">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                {error}
              </div>
            )}
            {notice && (
              <div className="flex items-start gap-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm px-3.5 py-3">
                <Mail size={16} className="shrink-0 mt-0.5" />
                {notice}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy && <Loader2 size={16} className="animate-spin" />}
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              className="font-semibold text-indigo-600 hover:underline"
              onClick={() => {
                setMode(mode === 'login' ? 'signup' : 'login');
                setError(null);
                setNotice(null);
              }}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
