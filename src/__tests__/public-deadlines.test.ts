import { describe, expect, it } from 'vitest';
import { activePublicRows, compareDeadlines, deadlineInstant, studentDeadlineNote } from '../lib/publicDeadlines';
import { buildDeadlineCalendar, buildGoogleCalendarUrl } from '../lib/calendarExport';

const stated = (day: string, note: string | null) => ({
  deadline: day, deadline_text: note, date_basis: 'stated',
});
const winter = stated('2027-01-26', '2027-01-26 12:00 ET');
const cutoff = Date.parse('2027-01-26T17:00:00Z');

describe('public deadlines before and after the lifecycle migration', () => {
  it.each([
    ['2027-01-26 12:00 ET', '2027-01-26T17:00:00Z'],
    ['2027-07-10 12:00 PT', '2027-07-10T19:00:00Z'],
    ['2027-07-10 09:15 ET', '2027-07-10T13:15:00Z'],
    ['2027-11-07 01:30 ET', '2027-11-07T06:30:00Z'],
    ['2027-03-14 02:30 PT', '2027-03-14T10:30:00Z'],
    ['2027-12-31 21:00 PT', '2028-01-01T05:00:00Z'],
  ])('matches the SQL boundary at %s', (note, utc) => {
    const row = stated(note.slice(0, 10), note);
    const end = Date.parse(utc);
    expect(deadlineInstant(row)).toBe(end);
    expect(activePublicRows([row], end - 1)).toEqual([row]);
    expect(activePublicRows([row], end)).toEqual([]);
  });

  it('renders the original cutoff and the campus equivalent, even across midnight', () => {
    expect(studentDeadlineNote(winter)).toBe('12:00 ET · 9:00 AM PT');
    expect(studentDeadlineNote(stated('2027-01-26', '2027-01-26 01:00 ET')))
      .toBe('01:00 ET · 10:00 PM PT the previous day');
  });

  it.each([null, '2027-01-25 12:00 ET', '2027-01-26 30:00 PT', 'noon Eastern', '2027-01-26 09:00 CT'])(
    'retains the full campus date without inventing a cutoff for %s', note => {
      const row = stated(winter.deadline, note);
      const midnight = Date.parse('2027-01-27T08:00:00Z');
      expect(deadlineInstant(row)).toBeNull();
      expect(activePublicRows([row], midnight - 1)).toEqual([row]);
      expect(activePublicRows([row], midnight)).toEqual([]);
    });

  it('keeps rolling and uncertain opportunities and suppresses unsupported dates', () => {
    const rolling = { deadline: null, deadline_text: 'Rolling' };
    const unverified = [undefined, 'unknown', 'historical_pattern'].map(date_basis => ({ ...winter, date_basis }));
    const rows = activePublicRows([rolling, ...unverified, stated('2027-02-29', null)], cutoff);
    expect(rows[0]).toEqual(rolling);
    expect(rows).toHaveLength(5);
    expect(rows.slice(1).every(row => !row.deadline && row.deadline_text === 'Deadline not verified')).toBe(true);
    expect(activePublicRows(rows, cutoff)).toEqual(rows);
    expect(unverified[0].deadline).toBe(winter.deadline);
  });

  it('sorts normalized dates and times before unknowns', () => {
    const other = stated('2027-01-26', '2027-01-26 12:00 PT');
    const rows = activePublicRows([{...winter, date_basis: 'unknown'}, other, winter], cutoff - 1);
    expect(rows.sort(compareDeadlines).map(row => row.deadline_text))
      .toEqual([winter.deadline_text, other.deadline_text, 'Deadline not verified']);
  });

  it('uses the same UTC minute in ICS and Google with the chosen reminder', () => {
    const item = {id: '1', title: 'Fellow', company: 'Example', deadline: winter.deadline,
      cutoff: deadlineInstant(winter), note: studentDeadlineNote(winter)};
    const ics = buildDeadlineCalendar([item], new Date(cutoff - 86400000 * 10), [7]);
    expect(ics).toContain('DTSTART:20270126T170000Z\r\nDTEND:20270126T170100Z');
    expect(ics).toContain('TRIGGER:-P7D');
    expect(ics.match(/BEGIN:VALARM/g)).toHaveLength(1);
    expect(ics).toContain('12:00 ET · 9:00 AM PT');
    const url = new URL(buildGoogleCalendarUrl(item));
    expect(url.searchParams.get('dates')).toBe('20270126T170000Z/20270126T170100Z');
  });
});
