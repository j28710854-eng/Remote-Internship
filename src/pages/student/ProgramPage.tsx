import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Loader2, ChevronRight, PlayCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { Week } from '@/lib/types';

const PHASE_LABEL: Record<Week['phase'], string> = {
  learning: 'Foundations',
  'own-project': 'Your own project',
  'idea-project': 'Idea project',
};

export default function ProgramPage() {
  const { user } = useAuth();
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [{ data: weeksData }, { data: compData }] = await Promise.all([
        supabase.from('weeks').select('*').order('week_number'),
        supabase.from('week_completions').select('week_number').eq('user_id', user.id),
      ]);
      setWeeks(weeksData ?? []);
      setCompleted(new Set((compData ?? []).map((c: { week_number: number }) => c.week_number)));
      setLoading(false);
    }
    load();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-slate-300" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Program</h1>
      <p className="mt-2 text-slate-600">
        All 8 weeks, open in any order. Content never locks.
      </p>

      <div className="mt-8 space-y-4">
        {weeks.map((week) => (
          <div key={week.id} className="card p-6 hover:shadow-card-hover transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="badge bg-indigo-50 text-indigo-700">Week {week.week_number}</span>
                  <span className="text-xs text-slate-400">{PHASE_LABEL[week.phase]}</span>
                </div>
                <h2 className="mt-2 font-semibold text-slate-900">{week.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{week.summary}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {week.modules?.length ?? 0} modules · quiz available
                </p>
              </div>
              <div className="flex flex-col items-end gap-3 shrink-0">
                {completed.has(week.week_number) ? (
                  <CheckCircle2 size={22} className="text-emerald-500" />
                ) : (
                  <Circle size={22} className="text-slate-300" />
                )}
                <Link
                  to={`/program/week/${week.week_number}`}
                  className="btn-secondary !px-4 !py-2 !text-xs"
                >
                  Open <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 card p-6 bg-indigo-50/40 ring-indigo-100">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <PlayCircle size={18} className="text-indigo-600" /> Weeks 5–8 idea picker
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Ready for the final project? Browse the curated idea list and pick one.
        </p>
        <Link to="/program/ideas" className="btn-primary mt-4">
          Browse project ideas <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}
