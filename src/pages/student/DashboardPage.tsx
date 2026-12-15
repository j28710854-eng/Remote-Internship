import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  FileText,
  Award,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  Circle,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { Enrollment, OfferLetter, Week, WeekModule, Project } from '@/lib/types';
import { currentProgramWeek, formatDate, daysBetween } from '@/lib/utils';

type NextTask = {
  label: string;
  description: string;
  to: string;
  cta: string;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [offer, setOffer] = useState<OfferLetter | null>(null);
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [passedQuizzes, setPassedQuizzes] = useState<Set<number>>(new Set());
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      const [{ data: enrollData, error: e1 }, { data: weeksData, error: e2 }, { data: compData }, { data: quizData }, { data: projData }] =
        await Promise.all([
          supabase.from('enrollments').select('*').eq('user_id', user.id).eq('status', 'enrolled').maybeSingle(),
          supabase.from('weeks').select('*').order('week_number'),
          supabase.from('week_completions').select('week_number').eq('user_id', user.id),
          supabase.from('quiz_attempts').select('week_number, score, total').eq('user_id', user.id),
          supabase.from('projects').select('*').eq('user_id', user.id),
        ]);
      if (e1 || e2) {
        setError('Could not load your dashboard. Refresh to retry.');
        setLoading(false);
        return;
      }
      if (enrollData) {
        setEnrollment(enrollData);
        const { data: offerData } = await supabase
          .from('offer_letters')
          .select('*')
          .eq('enrollment_id', enrollData.id)
          .maybeSingle();
        setOffer(offerData);
      }
      setWeeks(weeksData ?? []);
      setCompleted(new Set((compData ?? []).map((c: { week_number: number }) => c.week_number)));
      setPassedQuizzes(
        new Set(
          (quizData ?? [])
            .filter((q: { score: number; total: number }) => q.score / q.total >= 0.6)
            .map((q: { week_number: number }) => q.week_number)
        )
      );
      setProjects(projData ?? []);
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

  if (!enrollment) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <h1 className="text-2xl font-bold text-slate-900">You're signed in, but not enrolled yet</h1>
        <p className="mt-2 text-slate-600">
          Complete the enrollment form to get your offer letter and start the program.
        </p>
        <Link to="/enroll" className="btn-primary mt-6">
          Enroll now <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const currentWeek = currentProgramWeek(enrollment.cohort_start, enrollment.cohort_end);
  const doneCount = completed.size;
  const progress = Math.round((doneCount / 8) * 100);

  const currentWeekData = weeks.find((w) => w.week_number === currentWeek);
  const nextModule: WeekModule | undefined = currentWeekData?.modules?.[0];

  const ideaProject = projects.find((p) => p.phase === 'idea');
  const week5Started = daysBetween(enrollment.cohort_start, today) >= 28;
  const pickDeadline = new Date(new Date(enrollment.cohort_start).getTime() + 31 * 86400000)
    .toISOString()
    .slice(0, 10);

  let nextTask: NextTask;
  if (!passedQuizzes.has(1) && currentWeek >= 1) {
    nextTask = {
      label: 'Week 1 quiz',
      description: 'Clear the common foundations quiz (60% to pass, unlimited retries).',
      to: '/program/quiz/1',
      cta: 'Take the quiz',
    };
  } else if (week5Started && !ideaProject) {
    nextTask = {
      label: 'Pick your weeks 5–8 project',
      description: `Choose from the idea list by ${formatDate(pickDeadline)} or we'll auto-assign one for your track.`,
      to: '/program/ideas',
      cta: 'Browse ideas',
    };
  } else if (currentWeek >= 2) {
    nextTask = {
      label: 'Submit your project repo',
      description: 'Paste your public GitHub repo URL to get your review report.',
      to: '/submit',
      cta: 'Submit repo',
    };
  } else {
    nextTask = {
      label: `Week ${currentWeek}: ${nextModule?.title ?? 'Learning'}`,
      description: nextModule?.content ?? 'Start your first week of learning.',
      to: `/program/week/${currentWeek}`,
      cta: 'Open week',
    };
  }

  const milestones = weeks
    .filter((w) => w.suggested_by)
    .map((w) => ({
      week: w.week_number,
      title: w.title,
      by: w.suggested_by!,
      done: completed.has(w.week_number),
      soft: daysBetween(today, w.suggested_by!) < 0,
    }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Hi, {enrollment.full_name.split(' ')[0]} 👋
          </h1>
          <p className="mt-1 text-slate-600">
            {enrollment.track} · {formatDate(enrollment.cohort_start)} – {formatDate(enrollment.cohort_end)}
          </p>
        </div>
        <span className="badge bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100 self-start sm:self-end">
          <CalendarDays size={13} /> Week {currentWeek} of 8
        </span>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Progress + next task */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-1">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Your progress</h2>
          <p className="mt-4 text-4xl font-bold text-slate-900">{progress}%</p>
          <div className="mt-3 h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {doneCount} of 8 weeks completed
          </p>
          <div className="mt-5 space-y-2">
            {weeks.map((w) => (
              <div key={w.week_number} className="flex items-center gap-2 text-sm">
                {completed.has(w.week_number) ? (
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                ) : (
                  <Circle size={16} className="text-slate-300 shrink-0" />
                )}
                <Link
                  to={`/program/week/${w.week_number}`}
                  className={`truncate hover:text-indigo-600 transition ${
                    w.week_number === currentWeek ? 'font-semibold text-slate-900' : 'text-slate-600'
                  }`}
                >
                  Week {w.week_number}: {w.title}
                </Link>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 lg:col-span-2 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Next task</h2>
          <h3 className="mt-3 text-xl font-bold text-slate-900">{nextTask.label}</h3>
          <p className="mt-2 text-slate-600 leading-relaxed flex-1">{nextTask.description}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to={nextTask.to} className="btn-primary">
              {nextTask.cta} <ArrowRight size={16} />
            </Link>
            <a
              href="https://discord.gg/internpath"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <MessageCircle size={16} /> Join Discord community
            </a>
          </div>
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <Link to="/documents" className="text-indigo-600 hover:underline font-medium flex items-center gap-1.5">
              <FileText size={15} /> Offer letter {offer ? `(${offer.offer_id})` : ''}
            </Link>
            <Link to="/documents" className="text-indigo-600 hover:underline font-medium flex items-center gap-1.5">
              <Award size={15} /> Certificate
            </Link>
          </div>
        </div>
      </div>

      {/* Soft milestones */}
      <div className="card p-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          Suggested timeline
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Gentle reminders only — these dates never lock content. One final deadline with a 5-day grace period.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {milestones.map((m) => (
            <div
              key={m.week}
              className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ring-1 ${
                m.done
                  ? 'bg-emerald-50/60 ring-emerald-100'
                  : m.soft
                    ? 'bg-amber-50/60 ring-amber-100'
                    : 'bg-slate-50 ring-slate-100'
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">Week {m.week}: {m.title}</p>
                <p className="text-xs text-slate-500">Suggested by {formatDate(m.by)}</p>
              </div>
              {m.done && <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />}
              {m.soft && !m.done && (
                <span className="badge bg-amber-100 text-amber-700 shrink-0">Running behind</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
