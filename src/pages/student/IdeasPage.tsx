import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, AlertCircle, Signal } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { TRACKS, type ProjectIdea } from '@/lib/types';

const DIFF_COLOR: Record<ProjectIdea['difficulty'], string> = {
  Easy: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Medium: 'bg-amber-50 text-amber-700 ring-amber-200',
  Hard: 'bg-red-50 text-red-700 ring-red-200',
};

export default function IdeasPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ideas, setIdeas] = useState<ProjectIdea[]>([]);
  const [chosen, setChosen] = useState<ProjectIdea | null>(null);
  const [trackFilter, setTrackFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [{ data: ideasData }, { data: projData }] = await Promise.all([
        supabase.from('project_ideas').select('*').order('title'),
        supabase.from('projects').select('*, idea:project_ideas(*)').eq('user_id', user.id).eq('phase', 'idea').maybeSingle(),
      ]);
      setIdeas(ideasData ?? []);
      setChosen((projData?.idea as ProjectIdea) ?? null);
      setLoading(false);
    }
    load();
  }, [user?.id]);

  async function choose(idea: ProjectIdea) {
    if (!user) return;
    setBusyId(idea.id);
    setError(null);
    try {
      const { data: existing } = await supabase
        .from('projects')
        .select('id')
        .eq('user_id', user.id)
        .eq('phase', 'idea')
        .maybeSingle();
      if (existing) {
        const { error } = await supabase
          .from('projects')
          .update({ idea_id: idea.id, title: idea.title })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('projects').insert({
          phase: 'idea',
          title: idea.title,
          idea_id: idea.id,
        });
        if (error) throw error;
      }
      setChosen(idea);
      setTimeout(() => navigate('/submit'), 700);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your choice.');
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-slate-300" size={32} />
      </div>
    );
  }

  const visible = trackFilter === 'All' ? ideas : ideas.filter((i) => i.track === trackFilter);

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/program" className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition">
        <ArrowLeft size={16} /> Program
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">Pick your project idea</h1>
      <p className="mt-2 text-slate-600">
        For weeks 5–8. If you haven't chosen within 3 days of week 5 starting, we'll auto-assign
        one based on your track.
      </p>

      {chosen && (
        <div className="mt-6 flex items-center gap-3 rounded-xl bg-emerald-50 ring-1 ring-emerald-200 px-4 py-3">
          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
          <p className="text-sm text-emerald-800">
            Your current pick: <span className="font-semibold">{chosen.title}</span>. Choosing a
            different idea below will replace it.
          </p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {['All', ...TRACKS].map((t) => (
          <button
            key={t}
            onClick={() => setTrackFilter(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ring-1 ${
              trackFilter === t
                ? 'bg-indigo-600 text-white ring-indigo-600'
                : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {visible.map((idea) => (
          <div key={idea.id} className="card p-6 flex flex-col hover:shadow-card-hover transition-shadow">
            <div className="flex items-center gap-2">
              <span className={`badge ring-1 ${DIFF_COLOR[idea.difficulty]}`}>{idea.difficulty}</span>
              <span className="text-xs text-slate-400">{idea.track}</span>
              {chosen?.id === idea.id && (
                <CheckCircle2 size={16} className="text-emerald-500 ml-auto shrink-0" />
              )}
            </div>
            <h2 className="mt-3 font-semibold text-slate-900">{idea.title}</h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">{idea.description}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <Signal size={13} className="text-slate-400" />
                {idea.tech.join(' · ')}
              </p>
              <button
                onClick={() => choose(idea)}
                disabled={busyId === idea.id}
                className={chosen?.id === idea.id ? 'btn-secondary !px-4 !py-2 !text-xs' : 'btn-primary !px-4 !py-2 !text-xs'}
              >
                {busyId === idea.id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : chosen?.id === idea.id ? (
                  <CheckCircle2 size={14} />
                ) : null}
                {chosen?.id === idea.id ? 'Chosen' : 'Choose this'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
