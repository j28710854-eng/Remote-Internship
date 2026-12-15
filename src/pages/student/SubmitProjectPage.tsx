import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, Github, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { Project, Submission } from '@/lib/types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export default function SubmitProjectPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [phase, setPhase] = useState<'own' | 'idea'>('own');
  const [repoUrl, setRepoUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Submission | null>(null);
  const [past, setPast] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [{ data: projData }, { data: subData }] = await Promise.all([
        supabase.from('projects').select('*').eq('user_id', user.id).order('chosen_at'),
        supabase.from('submissions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      ]);
      setProjects(projData ?? []);
      setPast(subData ?? []);
      setLoading(false);
    }
    load();
  }, [user?.id]);

  const projectForPhase = projects.find((p) => p.phase === phase);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      const url = repoUrl.trim();
      const match = url.match(/^https?:\/\/github\.com\/([A-Za-z0-9-_.]+)\/([A-Za-z0-9-_.]+?)(?:\.git)?\/?$/);
      if (!match) {
        throw new Error('Enter a valid public GitHub repo URL, e.g. https://github.com/you/your-project');
      }

      const { data: session } = await supabase.auth.getSession();
      const token = session.session?.access_token;
      if (!token) throw new Error('Session expired. Sign in again.');

      const res = await fetch(`${SUPABASE_URL}/functions/v1/analyze-repo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ repo_url: url, phase }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body || body.error) {
        throw new Error(body?.error ?? `Analysis failed (${res.status}). Try again shortly.`);
      }

      const commitHealth = body.commit_health;
      if (commitHealth && commitHealth.repoPublic === false) {
        throw new Error(
          'This repository is PRIVATE or does not exist. Make it public on GitHub (Settings → General → Danger Zone → Change visibility) and submit again.'
        );
      }

      let projectId = projectForPhase?.id ?? null;
      if (!projectId) {
        const { data: newProject, error: projError } = await supabase
          .from('projects')
          .insert({ phase, title: phase === 'own' ? 'My own project' : 'Idea project', repo_url: url })
          .select('id')
          .single();
        if (projError) throw projError;
        projectId = newProject.id;
      } else {
        await supabase.from('projects').update({ repo_url: url }).eq('id', projectId);
      }

      const { data: submission, error: subError } = await supabase
        .from('submissions')
        .insert({
          project_id: projectId,
          phase,
          repo_url: url,
          commit_health: commitHealth ?? {},
        })
        .select('*')
        .single();
      if (subError) throw subError;

      setResult(submission);
      setPast((prev) => [submission, ...prev]);
      setRepoUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-slate-300" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition">
        <ArrowLeft size={16} /> Dashboard
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">Submit your project</h1>
      <p className="mt-2 text-slate-600">
        Paste your public GitHub repo URL. We check it exists and is public, confirm it has a
        README, and run a commit-consistency analysis.
      </p>

      <div className="mt-6 flex gap-2">
        {(['own', 'idea'] as const).map((p) => (
          <button
            key={p}
            onClick={() => {
              setPhase(p);
              setError(null);
              setResult(null);
            }}
            className={`flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition ring-1 ${
              phase === p
                ? 'bg-indigo-600 text-white ring-indigo-600'
                : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {p === 'own' ? 'Weeks 2–4: own project' : 'Weeks 5–8: idea project'}
          </button>
        ))}
      </div>

      {phase === 'idea' && !projectForPhase && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-amber-50 ring-1 ring-amber-200 px-4 py-3">
          <ShieldAlert size={18} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-800">
            You haven't picked an idea for weeks 5–8 yet.{' '}
            <Link to="/program/ideas" className="font-semibold underline">Pick one first</Link>.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 card p-7 space-y-4">
        <div>
          <label className="label" htmlFor="repo-url">GitHub repository URL</label>
          <div className="relative">
            <Github size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="repo-url"
              className="input !pl-10"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/you/your-project"
              required
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            The repo must be <span className="font-semibold">public</span> and include a README.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-3.5 py-3">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Analyzing repo…
            </>
          ) : (
            'Submit for review'
          )}
        </button>
      </form>

      {result && (
        <div className="mt-6 card p-6 ring-emerald-100 bg-emerald-50/40">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <h2 className="font-semibold text-slate-900">Submission received</h2>
          </div>
          <p className="mt-1.5 text-sm text-slate-600">
            Commit health: <span className="font-semibold">{result.commit_health?.label ?? 'Processing'}</span>
            {' · '}{result.commit_health?.commitCount ?? 0} commits across{' '}
            {result.commit_health?.daysWithCommits ?? 0} days.
          </p>
          {result.commit_health?.reasons?.length > 0 && (
            <ul className="mt-3 space-y-1">
              {result.commit_health.reasons.map((r: string, i: number) => (
                <li key={i} className="text-sm text-slate-600">• {r}</li>
              ))}
            </ul>
          )}
          <Link to={`/review/${result.id}`} className="btn-primary mt-4">
            <FileText size={16} /> Open review report
          </Link>
        </div>
      )}

      {past.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
            Your submissions
          </h2>
          <div className="mt-3 space-y-3">
            {past.map((s) => (
              <Link
                key={s.id}
                to={`/review/${s.id}`}
                className="card p-5 flex items-center justify-between gap-4 hover:shadow-card-hover transition-shadow"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{s.repo_url}</p>
                  <p className="text-xs text-slate-500">
                    {s.phase === 'own' ? 'Own project' : 'Idea project'} ·{' '}
                    {new Date(s.created_at).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <span
                  className={`badge shrink-0 ${
                    s.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : s.status === 'needs_resubmission'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {s.status === 'approved'
                    ? 'Approved'
                    : s.status === 'needs_resubmission'
                      ? 'Needs resubmission'
                      : 'Pending'}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
