import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ShieldX, Loader2, Search } from 'lucide-react';
import type { Certificate } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { formatDate } from '@/lib/utils';

type LookupState = 'loading' | 'found' | 'not-found' | 'revoked';

export default function VerifyPage() {
  const { certificateId } = useParams<{ certificateId: string }>();
  const [state, setState] = useState<LookupState>('loading');
  const [cert, setCert] = useState<Certificate | null>(null);

  useEffect(() => {
    async function lookup() {
      if (!certificateId) {
        setState('not-found');
        return;
      }
      const { data, error } = await supabase
        .from('certificates')
        .select('id, certificate_id, user_id, full_name, track, tier, completion_date, revoked, issued_at')
        .eq('certificate_id', certificateId)
        .maybeSingle();
      if (error || !data) {
        setState('not-found');
        return;
      }
      setCert(data);
      setState(data.revoked ? 'revoked' : 'found');
    }
    lookup();
  }, [certificateId]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Search size={26} />
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">Verify a certificate</h1>
        <p className="mt-2 text-slate-500 font-mono text-sm break-all">{certificateId}</p>
      </div>

      {state === 'loading' && (
        <div className="mt-10 flex justify-center">
          <Loader2 className="animate-spin text-slate-300" size={36} />
        </div>
      )}

      {state === 'not-found' && (
        <div className="mt-10 card p-8 text-center border-red-100">
          <ShieldX className="mx-auto text-red-400" size={44} />
          <h2 className="mt-4 text-xl font-bold text-slate-900">Certificate not found</h2>
          <p className="mt-2 text-sm text-slate-500">
            No certificate matches this ID. Check for typos — IDs look like{' '}
            <span className="font-mono">IP-CERT-2026-A7K2M9</span>. If you received a link,
            ask the sender to re-share it.
          </p>
        </div>
      )}

      {state === 'revoked' && (
        <div className="mt-10 card p-8 text-center border-amber-100">
          <ShieldX className="mx-auto text-amber-400" size={44} />
          <h2 className="mt-4 text-xl font-bold text-slate-900">Certificate revoked</h2>
          <p className="mt-2 text-sm text-slate-500">
            This certificate was issued but has since been revoked by the program. It is no
            longer valid.
          </p>
        </div>
      )}

      {state === 'found' && cert && (
        <div className="mt-10 card p-8">
          <div className="flex items-center gap-3">
            <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 !px-3 !py-1.5">
              <ShieldCheck size={15} /> Verified
            </span>
            <span className="text-xs text-slate-400">This certificate is genuine and active.</span>
          </div>
          <dl className="mt-6 divide-y divide-slate-100">
            {[
              ['Student name', cert.full_name],
              ['Track', cert.track],
              ['Tier', cert.tier],
              ['Issue date', formatDate(cert.issued_at)],
              ['Certificate ID', cert.certificate_id],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="text-sm font-semibold text-slate-900 text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-slate-400">
        Run by <Link to="/" className="text-indigo-600 hover:underline">InternPath</Link> — free remote
        internships for Indian college students.
      </p>
    </div>
  );
}
