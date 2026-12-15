import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Loader2, FileQuestion, Youtube } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { Week } from '@/lib/types';

export default function WeekPage() {
  const { weekNumber } = useParams<{ weekNumber: string }>();
  const weekNum = Number(weekNumber);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [week, setWeek] = useState<Week | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user || !Number.isFinite(weekNum)) return;
      const [{ data: weekData }, { data: compData }] = await Promise.all([
        supabase.from('weeks').select('*').eq('week_number', weekNum).maybeSingle(),
        supabase
          .from('week_completions')
          .select('id')
          .eq('user_id', user.id)
          .eq('week_number', weekNum)
          .maybeSingle(),
      ]);
      setWeek(weekData);
      setIsComplete(!!compData);
      setLoading(false);
    }
    load();
  }, [user?.id, weekNum]);

  async function toggleComplete() {
    if (!user || !week) return;
    if (isComplete) {
      await supabase
        .from('week_completions')
        .delete()
        .eq('user_id', user.id)
        .eq('week_number', week.week_number);
      setIsComplete(false);
    } else {
      const { error } = await supabase.from('week_completions').insert({
        week_number: week.week_number,
      });
      if (!error) setIsComplete(true);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-slate-300" size={32} />
      </div>
    );
  }

  if (!week) {
    return (
      <div className="text-center py-24">
        <p className="text-slate-500">Week not found.</p>
        <Link to="/program" className="btn-secondary mt-4">Back to program</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/program')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft size={16} /> All weeks
      </button>

      <div className="mt-5">
        <span className="badge bg-indigo-50 text-indigo-700">Week {week.week_number}</span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{week.title}</h1>
        <p className="mt-2 text-slate-600">{week.summary}</p>
      </div>

      {week.youtube_url && (
        <a
          href={week.youtube_url}
          target="_blank"
          rel="noreferrer"
          className="mt-6 flex items-center gap-3 card p-4 hover:shadow-card-hover transition-shadow"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Youtube size={22} />
          </span>
          <div>
            <p className="font-semibold text-slate-900 text-sm">Watch the week's video</p>
            <p className="text-xs text-slate-500">Opens on YouTube</p>
          </div>
        </a>
      )}

      <div className="mt-6 space-y-4">
        {week.modules?.map((module, i) => (
          <div key={i} className="card p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700 text-sm font-bold">
                {i + 1}
              </span>
              <div>
                <h2 className="font-semibold text-slate-900">{module.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{module.content}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <button onClick={toggleComplete} className={isComplete ? 'btn-secondary' : 'btn-primary'}>
          {isComplete ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} />}
          {isComplete ? 'Marked complete — undo?' : 'Mark week as complete'}
        </button>
        <Link to={`/program/quiz/${week.week_number}`} className="btn-secondary">
          <FileQuestion size={16} /> Take the week {week.week_number} quiz
        </Link>
      </div>
    </div>
  );
}
