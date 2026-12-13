import { activePublicRows } from './publicDeadlines';
import type { PublicOpportunity } from './types';
import scenarios from '../../data/preview-review.json';

type Row = Pick<PublicOpportunity, 'id' | 'title' | 'company_name' | 'posting_url' | 'status'
  | 'last_checked_at' | 'source_check_result' | 'deadline' | 'deadline_text' | 'date_basis'>;

// This is a read-only rehearsal of two decisions in the existing Dec 12 audit.
// Never accept a request parameter or a client preference as authorization.
export function rehearsalEnabled(env: Readonly<Record<string, string | undefined>> = process.env) {
  return env.VERCEL_ENV === 'preview'
    && env.VERCEL_GIT_COMMIT_REF === 'design/career-exploration-20261212';
}

function unchanged(row: Row, before: typeof scenarios[number]['before']) {
  return row.id === before.id && row.company_name === before.company_name
    && row.title === before.title && row.posting_url === before.posting_url
    && row.status === before.status && row.source_check_result === before.source_check_result
    && row.date_basis === before.date_basis && row.deadline === before.deadline
    && row.deadline_text === before.deadline_text
    && Date.parse(row.last_checked_at ?? '') === Date.parse(before.last_checked_at);
}

// Input is always an anonymous public read. Never add a record, mark a role
// verified, replace an employer URL, or restore a date hidden by the database.
export function studentRows<T extends Row>(rows: readonly T[], now: number): T[] {
  if (!rehearsalEnabled()) return activePublicRows(rows, now);
  const result: T[] = [];
  for (const row of rows) {
    const scenario = scenarios.find(s => unchanged(row, s.before));
    if (scenario?.action === 'unpublish') continue;
    result.push(scenario?.action === 'confirm_existing_date' && row.deadline
      ? { ...row, date_basis: 'stated' } : row);
  }
  return activePublicRows(result, now);
}
