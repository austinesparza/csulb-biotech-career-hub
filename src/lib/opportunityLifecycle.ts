import { normalizeUrl } from './normalize';
import type { PublicOpportunity } from './types';

const campusFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function campusDate(now: number): string {
  return campusFormatter.format(now);
}

export function checkDue(checked: string | null, now: number): boolean {
  const time = Date.parse(checked ?? '');
  return !Number.isFinite(time) || time > now || now - time >= 7 * 86400000;
}

type Source = Pick<PublicOpportunity, 'last_checked_at' | 'status' | 'source_check_result'>;

export function needsConfirmation(row: Source, now: number): boolean {
  return row.status !== 'open_verified' || row.source_check_result !== 'open'
    || checkDue(row.last_checked_at, now);
}

// Identity is stronger than a similar title. Never collapse separate ATS jobs.
export function duplicateCandidates(rows: { id: string; posting_url: string | null }[]): Set<string> {
  const seen = new Map<string, string>();
  const flagged = new Set<string>();
  for (const row of rows) {
    const normalized = normalizeUrl(row.posting_url ?? '');
    if (!normalized) continue;
    const url = new URL(normalized);
    url.searchParams.sort();
    const prior = seen.get(url.href);
    if (prior && prior !== row.id) {
      flagged.add(prior);
      flagged.add(row.id);
    }
    seen.set(url.href, row.id);
  }
  return flagged;
}

export function deadlineNote(date: string | null, note: string | null): string | null {
  if (!date || !note || note.trim() === date) return null;
  return note.startsWith(date + ' ') ? note.slice(11) : note;
}
