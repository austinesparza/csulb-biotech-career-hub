# Career Hub 2.0 | Validation record

December 12, 2026 · [Visual comparisons](README.md) · [Assignment](brief.md) · [Maintenance](maintenance.md)

## Test conditions

The baseline was [the lifecycle branch at a061f2e](https://github.com/austinesparza/csulb-biotech-career-hub/tree/a061f2e49b96c2499f8f9a8cf9a369e61bf489e0). Both versions used local production builds. A local PostgreSQL-compatible PGlite instance replayed the migration chain and public records behind a test HTTP adapter. The [audit and decisions](../audits/2026-12-12-lifecycle.md) distinguish the 16 original listings, 12 after applying the deadline rule, and the **simulated** set of 11 at nine employers after proposed corrections. The simulation used an isolated officer identity. No change was made to production. These counts are test fixtures, not current inventory.

Playwright 1.62 drove Chromium 158.0.8127.0 on phone and desktop layouts. Every row below passed on the simulated set at 390 and 1440 CSS pixels unless otherwise noted. These are scripted tasks. No students took part and no application was submitted.

## Deadline rehearsal

The December 12 snapshot contained 16 public roles, six with dates. The previous calendar export treated a noon cutoff as an all-day event. The preview now checks deadlines on each request, including when it reads the earlier database view. It never changes the underlying review decision.

| Local database state | Rows in public view | Board | Employers with listings | Calendar deadlines |
|---|---:|---:|---:|---:|
| After migration 34 with original data | 16 | 12 | 10 | 0 |
| After lifecycle migration with original data | 12 | 12 | 10 | 0 |
| After simulated officer corrections | 11 | 11 | 9 | 1 |

All 16 records survived each step. Four Sanofi dates had passed. Abbott and NCI had no confirmed date basis in the snapshot. The simulated review closed Boehringer and confirmed the NCI cutoff. Recheck the source before applying any correction. The older database view still returns the four expired records to direct callers until upgraded.

### Repeat the checks

1. In a disposable database, import the same snapshot before applying the lifecycle migration. Inspect the anonymous public view, search results and employer counts. Repeat after the migration, then separately with the audit's proposed corrections in the sandbox. Use the original observation date for historical replays.
2. Open `/internships?sort=deadline`, `/companies?view=current` and `/calendar`. Compare with the table. The tests used 390 px with Asia/Tokyo and 1440 px with America/Los_Angeles. Both widths passed all three scenarios.
3. In the simulated review state, download the ICS and inspect the Google Calendar link. Both start on January 26, 2027 at 17:00 UTC and end one minute later. This marks the instant applications close. The ICS contained three reminders. A date with no supported time stays all-day. An unverified date generates no event.
4. Run `npm test` for [clock and export cases](../../src/__tests__/public-deadlines.test.ts). Run [student_visibility.sql](../../supabase/tests/student_visibility.sql) on a freshly migrated test database for the anonymous access boundary. The SQL test rolls back its fixtures.

An isolated combination with [the pipeline branch](https://github.com/austinesparza/csulb-biotech-career-hub/tree/7608febc8f52404f701a967c4d4a97a00ca96967) also passed the browser journeys at both widths with normal, empty, unavailable, sparse and oversized data. Local PGlite ran all 15 SQL suites with test substitutes for platform services. This exercise did not run a live scraper or activate a worker.

## Student journeys

| Task to repeat | Observed result |
|---|---|
| Start without a job title | Search “microscopy” in Explore careers. Three fields appear. Open Cancer & oncology and inspect the practice project. Compare neuroscience with genomics, open genomics and search its employers for Irvine. Zymo Research includes an earlier RNA analysis internship and a link to the organization. This also worked with no listings and with failed requests. |
| Find a paid undergraduate opportunity | Select Undergraduate and Paid, enter Ginkgo and search. Three matching records display both labels. Open the source details before relying on the enrollment wording. Adding Emeryville to the query returned two. A degree-level match alone does not establish eligibility. |
| Identify a graduate research role | Choose Graduate, filter by neuroscience and sort by deadline. One ORISE record appeared. Opening the details retained the query. |
| Explore as a recent graduate | From Application help, open Employers, search NCI and follow the board link. Review the employer's enrollment rules. The directory also supports researching employers between seasons. |
| Check deadlines | Sort by date, open the calendar and select the known deadline. The NCI cutoff was January 26, 2027 at noon Eastern. The revised ICS starts at 9 AM Pacific and includes three reminders. Google Calendar uses the same instant. Ten undated records stayed separate. Deselecting all disabled export. |
| Reach the official posting | At 390 px the Ginkgo link opened the employer's Greenhouse page with the matching title and an Apply action. The desktop test checked the destination URL. No employer account or form was used. |
| Recover from empty results | Clear an unmatched query in one action to restore 11 records. With Xaira and Undergraduate, changing just the level to All restored one role. Submissions jumped to results and the return link reached the filters. |
| Explore a region | Filter historical Southern California roles to find 13 organizations. Search Long Beach for SCAN Health Plan. Reset to the full directory and choose Show more. Keyboard focus moves to the 16th employer. |

### Measurable differences

- An applicant can still open the board from home in one action. The comparison and field guides have their own links. The baseline offered six discipline searches and no dedicated comparison. All 11 disciplines now have readable guides.
- The initial employer scope rose from nine to 45 in the reviewed fixture, with 15 rows displayed at a time. With no current roles there are 36 organizations. The 51 historical titles contain 40 records with 31 named employers and 11 without names. No placeholder became an employer.
- The board keeps the selected level on submit. The search result heading moves into the first screen without an extra scroll. All four featured home links in the fixture resolved to the intended records.
- Automated accessibility results and page lengths appear below. They measure interface behavior. Further research is needed to establish whether students understand the distinctions or complete tasks faster.

### Adverse cases

Five fixture modes completed on each of two viewports. Alongside the normal set, empty public feeds and simulated HTTP 503s produced distinct messages on home, guides, board and calendar. Both retained the field finder and the archive. A partial record with no source or pay offered officer help and disclosed missing compensation. A synthetic directory of 230 employers returned the 229th via search before pagination. At 200 results the board disclosed its limit. See [data limits](maintenance.md#where-information-comes-from).

## Accessibility and browser coverage

- At 320, 390, 768, 1024 and 1440 px by 844 px, **100 of 100** route and width pairs returned HTTP 200 with a single main heading and no measured document overflow. Coverage included all 11 field guides, the index, comparison, home, employer directory, board, calendar, application help, about and submission. The checks used reduced motion.
- axe-core 4.14.1 ran applicable automated WCAG 2.0, 2.1 and 2.2 AA rules, including earlier A rules. The same seven pages at 390 and 1440 px went from 81 contrast and 14 label mismatch instances to zero detected violations. These counts include repeated shared elements. The guide index, comparison and genomics page added six clean runs.
- Ten additional scans exercised navigation, expanded history, source details and preferences, calendar details and an empty guide search across both widths. A sticky header initially covered two focused links. Returning it to normal document flow fixed the overlap. Checked the skip link, Escape and menu focus return. Anonymous officer review and management requests returned to login.
- Text resizing was simulated by doubling the root font in a test browser. Checked home, board, guide index, comparison, genomics, directory and calendar at the five widths above plus 720 px. Large text exposed overflow in navigation, comparison and narrow controls. The revised layouts reflowed without document overflow in all 42 cases.

These tests do not certify WCAG compliance. Native zoom, assistive technology output, physical devices and Safari and Firefox still need direct review. Some accessibility tests allowed script or CSS injection in the isolated browser to run the checks. The site's production security policy was unchanged.

## Performance tradeoffs

Median of three new Chromium contexts per route after one warmup. Local production servers, 390 × 844 viewport, same fixture, no throttling. Captured navigation transfer, DOMContentLoaded, script transfers with URLs ending in .js and document height 800 ms after DOMContentLoaded. Counts exclude images and other resources. This is a smoke test, not a field speed or Core Web Vitals measurement.

| Route | HTML bytes, before / after | DOMContentLoaded ms | JS bytes | Page height px |
|---|---:|---:|---:|---:|
| Home | 15,226 / 8,559 | 161 / 135 | 147,249 / 158,505 | 5,635 / 3,909 |
| Employers | 11,325 / 15,151 | 80 / 129 | 150,434 / 159,919 | 3,362 / 6,462 |
| Board | 15,060 / 16,746 | 149 / 140 | 154,518 / 163,549 | 6,086 / 6,988 |
| Calendar | 14,427 / 13,386 | 144 / 123 | 147,175 / 150,187 | 16,225 / 5,285 |

The calendar became substantially shorter after grouping undated roles. The employer directory presents a larger initial set and its local median load time increased. All four routes transferred more JavaScript. The framework also changed between builds. Measure the directory on real mobile connections before adding more client features.

## Engineering checks

The production build and bundle secret scan passed. Vitest passed 672 tests across 54 files, including [seven new guide and directory cases](../../src/__tests__/career-exploration.test.ts). The pipeline passed 666 checks across 21 groups. The schema checks recognized 35 executable migrations. Digest and publication suites passed eight and three tests respectively. The dependency audit returned zero reported vulnerabilities at test time.

From a clean checkout with local settings from the repository guide, use the existing scripts. Keep database tests in an isolated environment.

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run test:pipeline
npm run test:schema
npm run test:digest
npm run test:publish-data
npm run build
node scripts/check-bundle-secrets.mjs .next/static .next/server public
npm audit
npm run graphify:update
```

[Review the hosted checks](https://github.com/austinesparza/csulb-biotech-career-hub/pull/137/checks) on the current commit. The [Vercel preview](https://csulb-biotech-career-hub-git-design-c-5ceaf3-csulb-biotech-club.vercel.app/) requires sign-in. Its protected content could not be inspected here. Browser results and images are from the local build. The preview may still reflect a different migration state. This change did not reverify every employer listing or perform authenticated officer writes. Confirm those decisions through the lifecycle review before release.

## Board follow-up, December 12

The updated production build passed lint and 674 tests. In the same isolated 11-role simulation the first role title began at 551 CSS pixels on a 390-pixel phone. Compare the [previous phone capture](https://github.com/austinesparza/csulb-biotech-career-hub/blob/bd785103396c8dac8e2d05f26376ea1ae71d5326/docs/career-hub-2/images/after-390-internships.jpg) with the [updated board](images/after-390-internships.jpg).

To reproduce, choose Undergraduate, expand Filters & sort on a phone, select paid roles and search Ginkgo. Expect three results. Start over, select Graduate and neuroscience, then sort by deadline. Expect one ORISE role. Follow the neuroscience label, return with Back, choose All and remove the deadline chip. The discipline should remain selected. Search for a nonsense string, then clear filters to restore 11 records. These checks passed at 390 and 1440 pixels, along with the zero, unavailable, incomplete and large fixture scenarios. Only the outgoing employer URL was checked in this pass.

At widths 320, 390, 720, 768, 1024 and 1440, keyboard selection of Graduate and Clear filters restored the original count. At phone widths Space expanded the filter controls and Tab reached Discipline. With the first role disclosure expanded, axe reported no violations under the WCAG A/AA tags tested through 2.2. Doubling the root font size produced no document-level horizontal overflow. These checks do not cover every browser or assistive technology.

## Employer directory follow-up, December 12

The local production build, lint and 678 unit tests passed. The directory uses only published information and the club archive. The tests used the isolated database described above. [Mobile](images/after-390-companies.jpg) and [desktop](images/after-1440-companies.jpg) show the default view.

1. At 320, 390, 768, 1024, 1280 and 1440 CSS pixels, enter Zymo Research at 10 ms per keystroke. Save, reload, reset filters and choose Saved. Open a career guide and return with Back. Confirm that exactly Zymo Research appears and use Enter to remove it. All six passed.
2. Choose Southern California and Orange County. Check for Zymo Research and expand the first history. No document overflow appeared at default or doubled root font size. Automated axe checks found no violations in these expanded views with the tested WCAG A/AA tags through 2.2. A full accessibility review would also require assistive technology users.
3. Two tabs shared saves and removals. With browser storage blocked, the page warned about temporary saves and reloading cleared the selection. The new name Onterris led to Enthalpy Analytical, retaining the name used in the archive.
4. A short query for NCI originally matched the middle of San Francisco after adding current cities. The corrected test reaches the DCEG internship on both phone and desktop. The fixture contains 13 organizations with historical Southern California sites, including four in Orange County. These figures describe the archive in this test.

## Regional profile checks

The production build and lint passed along with 680 tests. With both public feeds returning errors, Playwright visited all 13 suggested pairings from the directory at 375 CSS pixels. Each showed two organizations and two historical examples without horizontal overflow.

At 320, 390, 768, 1024, 1280 and 1440 pixels, followed the Zymo Research comparison from the Orange County view, changed both employers, selected the same employer twice and recovered using the suggested alternative. The recovered comparison had no document overflow at 200% text size or automated axe violations under the tested WCAG A/AA tags. External source access was assessed separately from the interface. On the signed-in preview, selecting Cedars-Sinai and SCAN returned both profiles. Direct browser checks confirmed the Cedars-Sinai research center and SCAN careers page. The latter replaces a stale PDF.

## Officer preview rehearsal, December 13

Only the design branch on Vercel Preview rehearses two proposals from the [December 12 audit](../audits/2026-12-12-lifecycle.md). An officer notice identifies the rehearsal. The read-only fixture removes one explicitly closed requisition and confirms one existing date. It cannot insert a role, declare an application open or restore a masked date. Source labels show the database's last check in Pacific time. The separate editorial review does not update those timestamps.

The original data returned 11 listings at nine employers and the NCI noon Eastern event on this preview. With the preview switch off in a disposable environment the same input returned 12 at ten employers and no verified dates. Both scenarios passed at 390 and 1440 px. Previously corrected data kept 11 roles, nine employers and one event. [Automated guards](../../src/__tests__/preview-review.test.ts) check changed source URLs, dates, newer checks and environment isolation.

**Before release**, resolve the proposed changes through officer review. Confirm the board, directory and calendar without the fixture. Remove the temporary notice and scenario data after review. Rehearsal is disabled on production and on other branches. Officer exports use only published records.
