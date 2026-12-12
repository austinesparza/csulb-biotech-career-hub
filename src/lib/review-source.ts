import { checkDue } from './opportunityLifecycle';

/** Bulk publication requires a recorded, recent positive employer-source check. */
export function hasRecentOpenSource(
  result: string | null,
  checkedAt: string | null,
  now: Date = new Date(),
): boolean {
  return result === 'open' && !checkDue(checkedAt, now.getTime());
}
