import { studentRows } from '@/lib/previewReview';
import { needsConfirmation } from '@/lib/opportunityLifecycle';
import { studentDeadlineNote, deadlineInstant, compareDeadlines } from '@/lib/publicDeadlines';
import Link from 'next/link';
import { createPublicServerClient, publicFeedSignal } from '@/lib/supabase/public-server';
import type { PublicOpportunity } from '@/lib/types';
import {
  HISTORICAL_ARCHIVE_SUMMARY,
  HISTORICAL_ROLE_ACTIVITY,
  RECRUITING_MONTHS,
  WATCHED_EMPLOYERS,
} from '@/lib/recruitingCalendar';
import { DeadlinePlanner } from './deadline-planner';
import { CalendarWatchlist } from './watchlist';
import { timingFallbackLabel, formatOpportunityDate } from '@/lib/opportunityCard';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from('public_opportunities')
    .select('*')
    .in('audience_bucket', ['undergraduate', 'graduate', 'mixed'])
    .order('deadline', { ascending: true, nullsFirst: false })
    .limit(200)
    .abortSignal(publicFeedSignal());
  const now = new Date().getTime();
  const opportunities = studentRows((data ?? []) as PublicOpportunity[], now);
  const dated = opportunities.filter((o) => o.deadline).sort(compareDeadlines);
  const undated = opportunities.filter((o) => !o.deadline);
  const activity = RECRUITING_MONTHS.map((month, monthIndex) => ({
    month,
    count: HISTORICAL_ROLE_ACTIVITY[monthIndex],
  }));
  const maxActivity = Math.max(...activity.map((month) => month.count), 1);
  const autumnPeakRoles = HISTORICAL_ROLE_ACTIVITY[2] + HISTORICAL_ROLE_ACTIVITY[3];
  const autumnPeakShare = Math.round(
    autumnPeakRoles / HISTORICAL_ARCHIVE_SUMMARY.datedRoles * 100,
  );

  return (
    <div className="site-wrap timing">
      <header className="journey-head">
        <div>
          <p className="kicker">Application planning</p>
          <h1>Application calendar</h1>
          <p>Save confirmed deadlines or review past recruiting cycles to plan a search.</p>
        </div>
        <a className="journey-link" href="#pattern-title">Past recruiting cycles ↓</a>
      </header>

      <section className="editorial-strip">
        <div className="margin-note">
          <h2>Dates on the board</h2>
          <p>Only employer-stated dates appear here. Check the time zone before applying.</p>
        </div>
        <div>
          {dated.length > 0 && <p className="next-date"><strong>Next deadline</strong> · {formatOpportunityDate(dated[0].deadline!)} {studentDeadlineNote(dated[0])}</p>}
          {error && <div className="notice" role="alert"><span>!</span><span>Could not load the calendar.</span></div>}
          {(data?.length ?? 0) >= 200 && <p>Showing the first 200 roles by deadline. Check the board for more.</p>}
          {!error && !dated.length && <p className="journey-empty">No upcoming verified deadlines. <Link href="/explore">Explore career guides →</Link></p>}
          {dated.length > 0 && <DeadlinePlanner deadlines={dated.map((o) => ({
            id: o.id,
            title: o.title,
            company: o.company_name,
            deadline: o.deadline!,
            cutoff: deadlineInstant(o),
            note: studentDeadlineNote(o),
            checkAvailability: needsConfirmation(o, now),
            location: o.location,
            url: o.posting_url,
          }))} />}
          {undated.length > 0 && <details className="undated-section"><summary>{undated.length} {undated.length === 1 ? 'role' : 'roles'} without a verified deadline</summary>
            <header>
              <h2 id="undated-title">No verified deadline</h2>
              <p>We do not have a confirmed calendar date for these roles. Check the employer posting before applying.</p>
            </header>
            <ol className="undated-grid">
            {undated.map((o) => (
              <li key={o.id}>
                <span>Check deadline</span>
                <div>
                  <h3>{o.title}</h3>
                  <p><strong>{o.company_name}</strong>{o.location ? ` · ${o.location}` : ''}</p>
                  <p>{timingFallbackLabel(o.deadline_text)}</p>
                  {needsConfirmation(o, now) && <p>Check availability with the employer.</p>}
                  {o.posting_url && <p><a href={o.posting_url} target="_blank" rel="noopener noreferrer nofollow">View posting →</a></p>}
                </div>
              </li>
            ))}
            </ol>
          </details>}
        </div>
      </section>

      <section className="calendar-pattern" aria-labelledby="pattern-title">
        <div className="calendar-pattern-summary">
          <p className="calendar-pattern-eyebrow">From the club&apos;s historical record</p>
          <h2 id="pattern-title">
            {HISTORICAL_ARCHIVE_SUMMARY.roles} past roles in two cycles.
          </h2>
          <p className="calendar-collection-note">
            Collected across the 2024–25 and 2025–26 cycles using LinkedIn, employer career
            sites, program pages, and broader web searches.
          </p>
          <dl className="calendar-archive-metrics">
            <div>
              <dt>{HISTORICAL_ARCHIVE_SUMMARY.datedRoles}</dt>
              <dd>roles with dated activity</dd>
            </div>
            <div>
              <dt>{RECRUITING_MONTHS.length}</dt>
              <dd>months observed</dd>
            </div>
            <div>
              <dt>{HISTORICAL_ARCHIVE_SUMMARY.cycles}</dt>
              <dd>search cycles</dd>
            </div>
          </dl>
        </div>
        <div className="calendar-season">
          <div className="calendar-chart-head">
            <p className="calendar-chart-label">When the club recorded roles</p>
            <div className="calendar-season-insight">
              <strong>{autumnPeakShare}%</strong>
              <span>were recorded in October or November.</span>
            </div>
          </div>
          <ol className="calendar-bars" aria-label="Historical recruiting activity by month">
            {activity.map((item, index) => (
              <li
                key={item.month}
                className={index === 2 || index === 3 ? 'is-peak' : item.count > 0 ? 'has-activity' : undefined}
                aria-label={`${item.month}: ${item.count} roles`}
              >
                <span className="calendar-bar-count" aria-hidden="true">{item.count || ''}</span>
                <span className="calendar-bar-track" aria-hidden="true">
                  <span style={{ height: `${item.count / maxActivity * 100}%` }} />
                </span>
                <span>{item.month}</span>
              </li>
            ))}
          </ol>
          <p className="calendar-pattern-caveat">
            <strong>Consider starting in September.</strong>
            <span>The archive reflects club searches. Employer dates may change.</span>
          </p>
        </div>
      </section>

      <section className="calendar-watch-section site-wrap">
        <div className="margin-note">
          <h2>Search watchlist</h2>
          <p>
            Employers found in the club archive sit beside a wider biotechnology watch.
            An older appearance is a lead for discovery, never proof of a current opening.
          </p>
        </div>
        <CalendarWatchlist employers={WATCHED_EMPLOYERS} />
      </section>
      <p style={{ paddingBottom: 64 }}><Link href="/internships">Return to the opportunity board</Link></p>
    </div>
  );
}
