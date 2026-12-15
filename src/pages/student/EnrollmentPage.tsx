import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, AlertCircle, ArrowRight, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { TRACKS, type Track } from '@/lib/types';
import { randomId } from '@/lib/utils';

export default function EnrollmentPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [track, setTrack] = useState<Track | ''>('');
  const [college, setCollege] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [dob, setDob] = useState('');
  const [guardianName, setGuardianName] = useState(profile?.guardian_name ?? '');
  const [guardianEmail, setGuardianEmail] = useState(profile?.guardian_email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const under18 = (() => {
    if (!dob) return false;
    const age = (Date.now() - new Date(dob).getTime()) / (365.25 * 86400000);
    return age < 18;
  })();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Not signed in.');

      const start = new Date();
      const end = new Date(start);
      end.setDate(end.getDate() + 56);

      const { data: enrollment, error: enrollError } = await supabase
        .from('enrollments')
        .insert({
          full_name: fullName.trim(),
          email: user.email!,
          track,
          college: college.trim(),
          github_username: githubUsername.trim(),
          date_of_birth: dob,
          guardian_name: under18 ? guardianName.trim() : null,
          guardian_email: under18 ? guardianEmail.trim() : null,
          cohort_start: start.toISOString().slice(0, 10),
          cohort_end: end.toISOString().slice(0, 10),
        })
        .select('id')
        .single();
      if (enrollError) throw enrollError;

      const offerId = `IP-OFR-2026-${randomId(6)}`;
      const { error: offerError } = await supabase.from('offer_letters').insert({
        enrollment_id: enrollment.id,
        offer_id: offerId,
        full_name: fullName.trim(),
        track,
        start_date: start.toISOString().slice(0, 10),
        end_date: end.toISOString().slice(0, 10),
      });
      if (offerError) throw offerError;

      await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id);

      await refreshProfile();
      navigate('/documents?new=1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enrollment failed. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Enroll in the program</h1>
        <p className="mt-2 text-slate-600">
          One form, and your offer letter is generated instantly. Takes about 3 minutes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-7 space-y-5">
        <div>
          <label className="label" htmlFor="e-name">Full name</label>
          <input
            id="e-name"
            className="input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="As it should appear on your certificate"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="e-track">Track</label>
          <select
            id="e-track"
            className="input"
            value={track}
            onChange={(e) => setTrack(e.target.value as Track)}
            required
          >
            <option value="">Choose your track…</option>
            {TRACKS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="e-college">College</label>
          <input
            id="e-college"
            className="input"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="e.g. VIT Vellore"
            required
          />
        </div>

        <div>
          <label className="label" htmlFor="e-github">GitHub username</label>
          <input
            id="e-github"
            className="input"
            value={githubUsername}
            onChange={(e) => setGithubUsername(e.target.value)}
            placeholder="just the username, e.g. aarav-codes"
            pattern="[A-Za-z0-9-]+"
            required
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Don't have one? Create it free at <span className="font-mono">github.com/signup</span> — you'll need it for all project work.
          </p>
        </div>

        <div>
          <label className="label" htmlFor="e-dob">Date of birth</label>
          <input
            id="e-dob"
            type="date"
            className="input"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
          />
        </div>

        {under18 && (
          <div className="space-y-4 rounded-xl bg-indigo-50/60 ring-1 ring-indigo-100 p-4">
            <p className="text-sm font-medium text-indigo-900">
              Since you're under 18, we need guardian details.
            </p>
            <div>
              <label className="label" htmlFor="e-gname">Guardian name</label>
              <input
                id="e-gname"
                className="input"
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="e-gmail">Guardian email</label>
              <input
                id="e-gmail"
                type="email"
                className="input"
                value={guardianEmail}
                onChange={(e) => setGuardianEmail(e.target.value)}
                required
              />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 text-red-700 text-sm px-3.5 py-3">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button type="submit" className="btn-primary flex-1" disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={16} />}
            Enroll & generate my offer letter
          </button>
          <Link to="/dashboard" className="btn-secondary">
            <FileText size={16} /> Skip for now
          </Link>
        </div>
      </form>
    </div>
  );
}
