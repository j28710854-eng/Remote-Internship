import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, RefreshCw, Trophy } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { QuizAttempt, QuizQuestion } from '@/lib/types';

const QUIZ_SIZE = 10;
const PASS_MARK = 0.6;

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function QuizPage() {
  const { weekNumber } = useParams<{ weekNumber: string }>();
  const weekNum = Number(weekNumber);
  const { user } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [submitted, setSubmitted] = useState<QuizAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      if (!Number.isFinite(weekNum)) return;
      const { data, error } = await supabase
        .from('quiz_bank')
        .select('questions')
        .eq('week_number', weekNum)
        .maybeSingle();
      if (error || !data) {
        setError('No quiz is available for this week yet.');
        setLoading(false);
        return;
      }
      const bank = (data.questions as QuizQuestion[]) ?? [];
      if (bank.length === 0) {
        setError('This quiz has no questions yet.');
        setLoading(false);
        return;
      }
      const picked = shuffle(bank).slice(0, Math.min(QUIZ_SIZE, bank.length));
      setQuestions(picked);
      setAnswers(Array(picked.length).fill(null));
      setLoading(false);
    }
    load();
  }, [weekNum]);

  const score = useMemo(
    () => questions.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0),
    [questions, answers]
  );

  function startNewAttempt() {
    const picked = shuffle(questions).slice(0, questions.length);
    setQuestions(picked);
    setAnswers(Array(picked.length).fill(null));
    setSubmitted(null);
    setError(null);
  }

  async function handleSubmit() {
    if (!user || answers.some((a) => a === null)) return;
    setSaving(true);
    setError(null);
    const attempt = {
      week_number: weekNum,
      score,
      total: questions.length,
      answers: questions.map((q, i) => ({ id: q.id, picked: answers[i] })),
    };
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert(attempt)
      .select('id, user_id, week_number, score, total, answers, created_at')
      .single();
    setSaving(false);
    if (error || !data) {
      setError('Could not save your attempt. Try again.');
      return;
    }
    setSubmitted(data);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-slate-300" size={32} />
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <AlertCircle className="mx-auto text-amber-400" size={40} />
        <p className="mt-4 text-slate-600">{error}</p>
        <Link to="/program" className="btn-secondary mt-6">Back to program</Link>
      </div>
    );
  }

  const pct = questions.length ? score / questions.length : 0;
  const passed = pct >= PASS_MARK;

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className={`card p-8 text-center ${passed ? 'ring-emerald-100' : 'ring-amber-100'}`}>
          <span
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
            }`}
          >
            <Trophy size={26} />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {passed ? 'Quiz cleared!' : 'Not quite — try again'}
          </h1>
          <p className="mt-2 text-slate-600">
            You scored <span className="font-bold text-slate-900">{submitted.score}</span> out of{' '}
            {submitted.total} ({Math.round((submitted.score / submitted.total) * 100)}%).
            {passed ? ' This week is done.' : ' You need 60% to pass — retries are unlimited.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
            {!passed && (
              <button onClick={startNewAttempt} className="btn-primary">
                <RefreshCw size={16} /> Retry with new questions
              </button>
            )}
            <Link to="/program" className="btn-secondary">Back to program</Link>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {questions.map((q, i) => {
            const picked = submitted.answers[i]?.picked;
            const correct = picked === q.answer;
            return (
              <div key={q.id} className="card p-5">
                <p className="font-medium text-slate-900 text-sm">
                  {i + 1}. {q.question}
                </p>
                <div className="mt-3 space-y-1.5">
                  {q.options.map((opt, oi) => (
                    <p
                      key={oi}
                      className={`text-sm rounded-lg px-3 py-1.5 ${
                        oi === q.answer
                          ? 'bg-emerald-50 text-emerald-800 font-medium'
                          : oi === picked
                            ? 'bg-red-50 text-red-700 line-through'
                            : 'text-slate-600'
                      }`}
                    >
                      {opt}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        to={`/program/week/${weekNum}`}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft size={16} /> Back to week {weekNum}
      </Link>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">Week {weekNum} quiz</h1>
      <p className="mt-2 text-sm text-slate-600">
        {questions.length} questions, picked at random from the bank. 60% to pass, unlimited
        retries.
      </p>

      <div className="mt-8 space-y-5">
        {questions.map((q, qi) => (
          <div key={q.id} className="card p-6">
            <p className="font-semibold text-slate-900">
              {qi + 1}. {q.question}
            </p>
            <div className="mt-4 space-y-2">
              {q.options.map((opt, oi) => {
                const selected = answers[qi] === oi;
                return (
                  <label
                    key={oi}
                    className={`flex items-center gap-3 rounded-xl px-4 py-2.5 cursor-pointer transition ring-1 ${
                      selected
                        ? 'bg-indigo-50 ring-indigo-300 text-indigo-900'
                        : 'ring-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={selected}
                      onChange={() =>
                        setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))
                      }
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm">{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={answers.some((a) => a === null) || saving}
        className="btn-primary mt-8 w-full sm:w-auto"
      >
        {saving && <Loader2 size={16} className="animate-spin" />}
        {answers.some((a) => a === null) ? 'Answer all questions to submit' : `Submit quiz (${score}/${questions.length})`}
      </button>
    </div>
  );
}
