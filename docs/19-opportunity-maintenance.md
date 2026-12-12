# Maintaining the opportunity board

## Officer routine

Open **Officer portal → Published records → Needs review**. Review off-board records first, followed by unresolved links, stale checks, degree evidence and discipline gaps. Search by company or title. The filter is computed on page load, independent of the scheduled task queue.

|Evidence|Decision|
|---|---|
|Exact employer requisition and working intake|Confirm source still open on unchanged verified records. For corrections or previously unverified roles, save the corrected status and evidence.|
|Login wall, security check, timeout, missing page, generic redirect or conflicting sources|Choose open_unverified. Keep the prior check date and document the uncertainty. Retry via the employer's public careers site. Do not bypass controls.|
|Explicit intake stop|Remove from website with a reason. Keep the source and history.|
|Stated deadline passed|Automatically off board on the next request. Check for an extension. Save a confirmed new date or unpublish if final.|
|Unclear student level|Choose possible. It remains in All students. Confirm the exact degree and track before enabling level filters.|
|Similar title|Compare employer, cycle, requisition, URL and eligibility. Distinct IDs can be separate applications. Never merge on title alone.|

Use the exact employer-stated application date. Select **Employer stated** after entering it. A date without a time stays visible through the day in Los Angeles. For a confirmed Eastern or Pacific cutoff enter the exact matching date and 24-hour time in the note, for example `2027-01-26 12:00 ET`. Other wording is displayed only. Calendar reminders are all-day events with the cutoff in the description. Recheck time zones, references and early-close language. Do not use projected dates as deadlines.

Use the board's discipline names separated by semicolons in Focus area. Save complete lists to replace obsolete labels. Recheck pay period, site requirements and student eligibility in the source. Give the reason and complete the officer confirmations. Check the board, calendar and employer count after saving. Use Change history to restore a prior revision after rechecking the source.

## Release and rollback for maintainers

1. Review [the audit](audits/2026-12-12-lifecycle.md) and [the correction sheet](audits/2026-12-12-opportunities.csv). Match ID and URL, compare the latest record and independently recheck the employer. Each proposed_fields_json object is a partial change set for review. Never feed this audit into the regular import or bulk-approve it.
2. In a disposable local Supabase project, run the database workflow in `.github/workflows/database.yml`. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:pipeline`, `npm run test:schema`, `npm run test:digest`, `npm run test:publish-data` and `npm run build`. Test the authenticated editor in staging with a test officer. Check that two concurrent edits reject the older copy and that unpublishing and restoration create revisions.
3. With release approval, record the current view and revision RPC definitions, confirm backups and migration history, then apply only the reviewed pending migration `20261212200000_opportunity_lifecycle.sql` through the usual database release process. Deploy the matching app after the database. The new editor requires the new RPC. The migration performs no listing writes. Avoid a gap between release and the NCI date correction. Expect the calendar to be temporarily empty on this snapshot until its date is confirmed.
4. Work through the sheet in Manage. Prioritize the confirmed stop and the NCI deadline. Recheck Abbott, Elanco and Kite separately. For expire_in_view verify absence without deleting anything. Confirm counts with the queries below. The snapshot totals will change with new activity.
5. To revert, roll back the app first. Restore the saved definitions in a reviewed forward migration. The pre-change opportunity view is also in `20260913190000_public_company_context.sql`. The prior employer view and revision RPC are in `20260912232000_expand_student_audiences.sql`. Restore those specific definitions and grants only. Remove the two new helper functions after dependencies are gone. Update the migration health marker. Recheck expired records because the former view can expose them again. Revert record decisions individually through revision history.

```sql
select count(*) as listed, count(deadline) as dated,
       count(*) filter (where status='open_unverified') as awaiting_confirmation
from public.public_opportunities;
select sum(open_count) as listed_across_employers from public.public_companies;
select count(*) as past_cutoffs from public.public_opportunities
where public.hub_deadline_cutoff(deadline, deadline_text) <= now();
```

The first two totals should agree and past_cutoffs should be zero. If stale items persist, compare the existing pipeline health job with open and in-progress stale_record tasks. Do not tick a verification box just to clear the queue.
