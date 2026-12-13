import { afterEach, describe, expect, it, vi } from 'vitest';
import { rehearsalEnabled, studentRows } from '../lib/previewReview';
import { sourceSummary } from '../lib/opportunityLifecycle';
import scenarios from '../../data/preview-review.json';
import type { PublicOpportunity } from '../lib/types';

const [closed, timed] = scenarios.map(s => s.before as PublicOpportunity);
const now = Date.parse('2026-12-13T08:00Z');
function preview() {
  vi.stubEnv('VERCEL_ENV', 'preview');
  vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'design/career-exploration-20261212');
}
afterEach(() => vi.unstubAllEnvs());

describe('officer preview isolation', () => {
  it('uses the baseline in production, locally and on unrelated previews', () => {
    preview();
    for (const env of ['production', 'development', '']) {
      vi.stubEnv('VERCEL_ENV', env);
      expect(rehearsalEnabled()).toBe(false);
      const result = studentRows([closed, timed], now);
      expect(result.map(r => r.deadline)).toEqual([null, null]);
    }
    vi.stubEnv('VERCEL_ENV', 'preview');
    vi.stubEnv('VERCEL_GIT_COMMIT_REF', 'another-preview');
    expect(rehearsalEnabled()).toBe(false);
  });
  it('only narrows the existing view, without recording a source check', () => {
    preview();
    expect(studentRows([], now)).toEqual([]);
    expect(studentRows([closed, timed], now)).toEqual([{ ...timed, date_basis: 'stated' }]);
    expect(timed.date_basis).toBe('unknown');
    expect(studentRows([timed], Date.parse('2027-01-26T17:00Z'))).toEqual([]);
    expect(studentRows([{ ...timed, deadline: null }], now)[0].deadline).toBeNull();
  });
  it('never masks a different requisition or a newer check', () => {
    preview();
    for (const patch of [{ id: 'other' }, { company_name: 'Other' }, { title: 'Similar' },
      { source_check_result: 'changed' as const }, { last_checked_at: '2026-12-12T22:00Z' },
      { posting_url: null }, { posting_url: 'https://example.com' }]) {
      const fresh = { ...closed, ...patch };
      expect(studentRows([fresh], now)).toEqual([fresh]);
      expect(studentRows([{ ...timed, ...patch }], now)[0].deadline).toBeNull();
    }
    expect(studentRows([{ ...timed, deadline_text: '2027-01-26 15:00 ET' }], now)[0].deadline).toBeNull();
  });
  it('recognizes equivalent timestamps returned by the public API', () => {
    preview();
    expect(studentRows([{ ...closed, last_checked_at: '2026-11-24T22:03:16.615529+00:00' }], now)).toEqual([]);
  });
});

describe('student source labels', () => {
  const recent = { ...timed, last_checked_at: '2026-12-12T03:00Z' };
  it('uses campus time and describes an observation instead of promising availability', () => {
    expect(sourceSummary(recent, now)).toBe('Open when checked on Dec 11, 2026.');
    expect(sourceSummary(timed, now)).toMatch(/^Check availability/);
    expect(sourceSummary({ ...recent, status: 'open_unverified' }, now)).toMatch(/^Check availability/);
  });
  it('does not claim a failed check closed the role or display a future check', () => {
    for (const source_check_result of ['missing', 'error'] as const) {
      expect(sourceSummary({ ...recent, source_check_result }, now)).toContain('could not be verified');
    }
    expect(sourceSummary({ ...recent, source_check_result: 'changed' }, now)).toContain('Posting changed');
    for (const last_checked_at of ['invalid', null, '2027-01-01']) {
      expect(sourceSummary({ ...recent, last_checked_at }, now)).toBe('Check availability with the employer.');
    }
  });
});
