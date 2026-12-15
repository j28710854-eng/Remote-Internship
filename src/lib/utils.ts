export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = new Date(fromIso + (fromIso.length === 10 ? 'T00:00:00' : '')).getTime();
  const b = new Date(toIso + (toIso.length === 10 ? 'T00:00:00' : '')).getTime();
  return Math.round((b - a) / 86400000);
}

export function currentProgramWeek(cohortStart: string, cohortEnd: string): number {
  const today = new Date().toISOString().slice(0, 10);
  if (today < cohortStart) return 1;
  const elapsed = daysBetween(cohortStart, today);
  if (elapsed >= daysBetween(cohortStart, cohortEnd)) return 8;
  return Math.min(8, Math.max(1, Math.floor(elapsed / 7) + 1));
}

export function tierFromScore(score: number): 'Completion' | 'Merit' | 'Excellence' {
  if (score >= 90) return 'Excellence';
  if (score >= 75) return 'Merit';
  return 'Completion';
}

export function randomId(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) out += chars[bytes[i] % chars.length];
  return out;
}

export function csvEscape(value: unknown): string {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]) {
  const csv = [headers, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
