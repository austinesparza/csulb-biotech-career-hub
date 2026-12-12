# Career Hub reliability review | 12 December 2026

The [live board](https://csulb-biotech-career-hub.vercel.app/internships) and the production public view returned the same 16 posting URLs across 11 employers. Five should leave active results. No production data was changed. [Review the 16 records and proposed corrections](2026-12-12-opportunities.csv) and follow the [officer guide](../19-opportunity-maintenance.md).

## Evidence and decisions

The review covered every public role, including both unverified listings. We checked linked employer or program pages, compared job identities with application destinations where available, then checked the database fields against the student experience. We did not submit applications. Visible intake is a point-in-time observation. The CSV distinguishes employer evidence from older board data. Blank or unknown details require confirmation. Discipline assignments are editorial judgments.

|Finding|Count|Action|
|---|---:|---|
|Deadline passed|4|Sanofi Cambridge internship and co-op, Framingham and Waltham internships. Different IDs. All have stated Dec 11 deadlines and returned HTTP 404. Exclude by date and retain history.|
|Intake stopped|1|Boehringer 1440652933 explicitly stopped accepting new applications on the current page. Unpublish through Manage. An older indexed page still showed Apply.|
|Application route visible|8|Anto Bio, three Ginkgo positions, MD Anderson, NCI DCEG, ORISE and Xaira. The MD Anderson link starts an inquiry. ORISE links to registration and carried a Dec 12–13 maintenance advisory.|
|Access blocked|2|Abbott 31162891 and Elanco R0026870 showed security checks. Indexed official copies corroborate identities. Keep marked unverified until live inspection.|
|Conflicting signals|1|Kite R0054580 has Yello intake. The separate hiring record could not be confirmed. Site attendance is mandatory, schedule wording conflicts, and pay came from a secondary source.|

No duplicate URL or employer requisition was established. Ginkgo software jobs 5033171007 and 5033167007 differ in qualifications and pay. Keep both. Site-wide history also contained 172 archive-only records. The proposed migration leaves all base records intact.

## Priorities

1. **High. Expired listings polluted every entry point.** Four of six calendar dates were past. The prior view in `20260913190000_public_company_context.sql` checked approval and status without a cutoff. The employer view independently counted base rows. The new view uses the employer-stated deadline and a shared cutoff. Employer counts join visible IDs. The existing search RPC, home, board, calendar and export consume these views.
2. **High. Two future dates lacked provenance.** Both NCI and Abbott were stored as unknown. DCEG explicitly confirms Jan 26 at noon Eastern. Its reference deadline is separate. Abbott's indexed page lists Jan 29 but current access is blocked. Require officer confirmation. The migration alone leaves 12 listings with zero calendar dates in this snapshot. Coordinate the NCI correction with release. It restores one confirmed calendar entry. Abbott stays undated pending live confirmation.
3. **High. Source checks and application status diverged.** Twelve checks were at least seven days old, yet the open-task query returned no open stale_record tasks. Existing scheduled queue logic is present. The cause of the gap was not established. Manage now computes attention flags independently of job execution. Unverified corrections preserve the prior timestamp and set the result to unknown. The private verification runner now separates missing URLs from explicit closures and honors its supplied clock. Six existing assertions had begun failing because the historical replay used the actual wall clock.
4. **Medium. Eligibility and filters disagreed.** Mixed audiences included Anto despite an unspecified upper degree boundary. Elanco only had possible evidence. The officer editor omitted the undergraduate-only option. Possible records now remain discoverable in All students. Degree filters rely on confirmed classifications. NCI explicitly includes college students and postbacs. The CSV also corrects Kite location and removes unverified pay from paid-only results.
5. **Medium. Search vocabulary drifted.** Three records used internal lane IDs and four lacked lanes. Controlled labels now come from the 11-lane vocabulary in `src/lib/pipeline/taxonomy/lanes.yaml` with parity tests. Legacy prose remains searchable. A complete canonical list in a changed focus field replaces stale lane assignments. Normalized URL collisions trigger a review flag, preserving ATS query identifiers.

## Trace through the system

- A public submission enters a private queue through the submission RPC. Spreadsheet rows carry source provenance through the import actions. Governed feeds record observations and source versions through the ingestion bridge. Source research may open a private review task. Matching an existing public row does not authorize overwriting it.
- `src/app/admin/review/actions.ts` calls the officer decision RPC. Approval, company visibility, public safety, audience stage and eligibility gate the public view. The seven-day source rule also gates Sheet bulk publication.
- For example, Sanofi Cambridge co-op 44498275328 was attributed to the submissions form. Its last recorded check was Nov 24. Its stated Dec 11 deadline had passed when both the public view and board still listed it on Dec 12. The proposed visibility gate excludes it on the next request. An officer can record an extension or unpublish it with an audited reason. This trace uses public provenance and code, without attributing private actions to a named officer.
- Approved edits use the revision RPC with optimistic locking. Hidden and archived records remain available for stewardship. A passed date changes visibility without fabricating an employer closure, rewriting history or requiring cron.

## Validation record

|Check|Production baseline|Isolated build with draft decisions|
|---|---|---|
|Board / employers|16 / 11|11 / 9|
|Dated entries|6 including 4 past|1 with noon ET shown|
|Sanofi / Ginkgo search|4 / 3|0 / 3|
|Paid + Emeryville|2|2|
|Undergraduate + Xaira|0 with recovery message|0 with recovery message|
|Nonsense search|0|0 with clear filters|
|Bioprocess|1, expired|2, Elanco and Kite|

Chromium at 1366 and 390 CSS pixels exercised search, level retention through form submission, paid/location, recommended and deadline ordering, no matches, expiry and calendar. Additional 320 and 1366 checks returned 8 undergraduate, 9 graduate, 3 laboratory automation, 1 for “recent graduate” and 2 for “post-baccalaureate”. No page-level overflow was observed on the tested board or calendar. These last two searches rely on wording and cannot establish all graduate eligibility.

The isolated Next production build used a loopback HTTP adapter over embedded PostgreSQL (PGlite), replaying 16 public rows and approved-field proposals under a synthetic officer. Public queries used the anonymous role. The adapter mapped dates to PostgREST date strings. No managed auth, external email, live officer session or production writes were tested. All 35 migrations applied and 14 SQL contract files passed with local auth/storage schema stand-ins. Typecheck, lint, build, 665 Vitest cases, 666 pipeline checks, 8 digest and 3 publication tests, schema checks and graph refresh passed. Re-run the hosted database workflow before release.

Remaining limits include the 200-result search cap before client audience filtering, the 200-row Manage window and all-day reminders. If volumes approach the cap, move audience filtering into a paginated RPC. A loaded tab needs refresh after a cutoff.
