import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { allFocusAreas, canonicalFocus, LANE_LABELS } from '../lib/focusAreas';
import { campusDate, checkDue, deadlineNote, duplicateCandidates, needsConfirmation } from '../lib/opportunityLifecycle';
import { opportunityMatchesAudience } from '../lib/opportunityAudience';
import { buildDeadlineCalendar, buildGoogleCalendarUrl } from '../lib/calendarExport';

describe('opportunity lifecycle', () => {
  const now = Date.parse('2026-12-12T00:00:00Z');
  it('uses the campus date while UTC is already tomorrow', () => {
    expect(campusDate(now)).toBe('2026-12-11');
    expect(campusDate(now + 8 * 3600000)).toBe('2026-12-12');
  });
  it('flags absent, invalid, future and seven-day checks', () => {
    for (const date of [null, 'bad', '2026-12-13', '2026-12-05']) expect(checkDue(date, now)).toBe(true);
    expect(checkDue('2026-12-05T00:00:01Z', now)).toBe(false);
    expect(needsConfirmation({status:'open_verified', last_checked_at:'2026-12-11', source_check_result:'missing'}, now)).toBe(true);
  });
  it('aligns the public labels and SQL with the pipeline dictionary', () => {
    const { lanes } = parse(readFileSync('src/lib/pipeline/taxonomy/lanes.yaml', 'utf8'));
    const sql = readFileSync('supabase/migrations/20261212200000_opportunity_lifecycle.sql','utf8');
    expect(Object.keys(LANE_LABELS)).toHaveLength(lanes.length);
    for (const { id, label } of lanes) {
      expect(canonicalFocus(id)).toBe(label);
      expect(sql).toContain(`('${id}', '${label}')`);
    }
    expect(allFocusAreas(['lab_automation','Unstructured; text',null])).toHaveLength(lanes.length);
  });
  it('keeps possible eligibility in the general view only', () => {
    const row = {audience_bucket:'mixed', eligibility_status:'possible'} as const;
    expect(opportunityMatchesAudience(row, undefined)).toBe(true);
    expect(opportunityMatchesAudience(row, 'graduate')).toBe(false);
    expect(opportunityMatchesAudience(row, 'undergraduate')).toBe(false);
  });
  it('preserves job identifiers while flagging tracking variants', () => {
    const rows = ['?job=1&b=a&utm_source=test','?b=a&job=1','?job=2&b=a',null]
      .map((suffix, i) => ({id:String(i), posting_url:suffix && 'https://example.org/jobs'+suffix}));
    expect(duplicateCandidates(rows)).toEqual(new Set(['0','1']));
  });
  it('preserves the original text on legacy reminders without a structured cutoff', () => {
    const note = deadlineNote('2027-01-26','2027-01-26 12:00 ET');
    const item = {id:'fixture', title:'Intern',company:'NCI',deadline:'2027-01-26',note};
    expect(buildDeadlineCalendar([item])).toContain('12:00 ET');
    expect(new URL(buildGoogleCalendarUrl(item)).searchParams.get('details')).toContain('12:00 ET');
  });
});
