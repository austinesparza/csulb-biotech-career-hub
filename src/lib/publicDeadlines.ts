import { campusDate, deadlineNote } from './opportunityLifecycle';

// Match hub_deadline_cutoff in the lifecycle migration. A preview can use
// the preceding public view until the migration receives separate approval.
type DeadlineRow = {
  deadline: string | null;
  deadline_text: string | null;
  date_basis?: string | null;
};

const localClock = (timeZone: string) => new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const zones = { ET: localClock('America/New_York'), PT: localClock('America/Los_Angeles') };
function validDay(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function deadlineInstant(row: DeadlineRow): number | null {
  if (row.date_basis !== 'stated' || !row.deadline || !validDay(row.deadline)) return null;
  const parts = /^(\d{4}-\d\d-\d\d) ((?:[01]\d|2[0-3]):[0-5]\d) (ET|PT)$/.exec(row.deadline_text ?? '');
  if (!parts || parts[1] !== row.deadline) return null;
  const zone = parts[3] === 'ET' ? 'ET' : 'PT';
  const local = parts[1] + 'T' + parts[2];
  // Prefer standard time for a repeated or skipped hour, as PostgreSQL does.
  // Check both candidates against the actual zone rules, independent of the browser.
  const standard = Date.parse(local + (zone === 'ET' ? '-05:00' : '-08:00'));
  for (const instant of [standard, standard - 3600000]) {
    const fields = Object.fromEntries(zones[zone].formatToParts(instant).map(p => [p.type, p.value]));
    if (fields.year + '-' + fields.month + '-' + fields.day + 'T' + fields.hour + ':' + fields.minute === local) {
      return instant;
    }
  }
  return standard;
}

// Only narrow already-public data. Never use this helper to publish a private row.
export function activePublicRows<T extends DeadlineRow>(rows: readonly T[], now: number): T[] {
  const today = campusDate(now);
  const result: T[] = [];
  for (const row of rows) {
    if (!row.deadline) {
      result.push(row);
    } else if (row.date_basis !== 'stated' || !validDay(row.deadline)) {
      result.push({ ...row, deadline: null, deadline_text: 'Deadline not verified' });
    } else {
      const instant = deadlineInstant(row);
      if (instant === null ? row.deadline >= today : now < instant) result.push(row);
    }
  }
  return result;
}

const pacificTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit',
});

export function studentDeadlineNote(row: DeadlineRow): string | null {
  const note = deadlineNote(row.deadline, row.deadline_text);
  const instant = deadlineInstant(row);
  if (!note || instant === null || !note.endsWith(' ET')) return note;
  const priorDay = campusDate(instant) === row.deadline ? '' : ' the previous day';
  return note + ' · ' + pacificTime.format(instant) + ' PT' + priorDay;
}

// Preserve the database's secondary order, with unknown dates last even
// when the older search function sorted on an unconfirmed date.
export function compareDeadlines(a: DeadlineRow, b: DeadlineRow) {
  if (!a.deadline || !b.deadline) return Number(!a.deadline) - Number(!b.deadline);
  return a.deadline.localeCompare(b.deadline)
    || (deadlineInstant(a) ?? Number.MAX_SAFE_INTEGER) - (deadlineInstant(b) ?? Number.MAX_SAFE_INTEGER);
}
