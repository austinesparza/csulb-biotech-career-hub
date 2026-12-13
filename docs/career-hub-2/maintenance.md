# Career Hub 2.0 | Officer guide

[Design review](README.md) · [Test record](validation.md) · [Lifecycle audit](../audits/2026-12-12-lifecycle.md)

## Routine care

**At the start of each semester**, assign an officer to open the two resource links in each [field guide](../../src/lib/fields.ts). Check whether the organization still describes the work shown and whether the educational resource still answers the student's question. Record the check date, changed URLs and unresolved questions in the review description. A company link can help students investigate an employer even when no role is listed.

**During recruiting**, continue to use the existing officer tools. Review submissions and leads at `/admin/review`. Check stale roles, verification evidence and corrections at `/admin/manage`. Record reasons and preserve evidence. Under the proposed lifecycle rules, a week without verification is a reason to check a listing. An inaccessible source does not establish closure. Keep unknown deadlines out of reminders. Check the original employer wording before changing eligibility or any cutoff.

**For a deadline**, keep the employer source and original wording with the review. Mark the date as `stated` only when supported by that source. An exact Eastern or Pacific cutoff needs a matching date and 24-hour time, for example `2027-01-26 12:00 ET` with the date `2027-01-26`. Confirm the preview shows 9 AM Pacific. If the employer gives only the day, leave the time unspecified. For other zones or conflicting dates, flag the record for review and keep the source visible. Do not guess a conversion. See the [replay results](validation.md#deadline-rehearsal).

**When a student reports a problem**, ask for the page URL and the visible label. Do not request application documents. For a missing result, check the filters, the public record and the source. For a bad guide link, change the guide. For a bad posting, use the officer workflow. Never edit a historical role to make it appear current.

## Updating a guide

1. Edit the matching entry in [fields.ts](../../src/lib/fields.ts). Keep its stable ID and the link to the [canonical discipline](../../src/lib/focusAreas.ts). A new discipline requires coordinated changes to the taxonomy and its tests.
2. Write a question in student language. Give two examples of work, useful search terms and a manageable practice activity. Tell the reader how a related field differs. Example roles and activities are editorial guidance. Only the employer states binding qualifications.
3. Link the organization to its official site and the topic to an authoritative educational resource. Attribute images on the [credits page](../../src/app/image-credits/page.tsx). Include archive IDs only where a past role supports the association. Use an empty list if evidence is missing.
4. Run the [guide regression tests](../../src/__tests__/career-exploration.test.ts) and the full checks below. In a preview, follow the new URL from search through comparison and back to the board. Check the no-results path on a phone.

## Where information comes from

| Surface | Source and limits |
|---|---|
| Field search and comparison | [Field finder](../../src/components/field-finder.tsx) uses editorial entries. [Comparison](../../src/app/explore/compare/page.tsx) uses shareable URL parameters. A feed outage must leave the guides available. |
| Employers | [Directory builder](../../src/lib/employerDirectory.ts) joins the public company view, [archive](../../data/historical-opportunities.json) and guide organizations by exact name. Similar names, subsidiaries and divisions stay separate. The public company view supplies live counts. The first 1,000 current role associations can inform discipline filters. At that limit the page warns of incomplete coverage. |
| Geography | [Employer search](../../src/lib/employerSearch.ts) uses a curated set of historical city and state pairs. Verify an archived location before adding a city. An employer's headquarters, a remote listing or the state alone cannot establish a regional placement. |
| Board and calendar | The anonymous search function returns up to 200 roles before the local audience filter. The calendar reads up to 200 public roles by deadline. At capacity narrow the search. If this becomes routine, move audience filtering into a paginated public query and retest counts before release. |
| Outages | The [public client](../../src/lib/supabase/public-server.ts) supplies a 3.5-second abort signal per read. Secondary lookups disable retries. Check the public service and schema before changing the timeout. Keep errors distinct from an empty season. |

## Design system

[Shared styles](../../src/app/journeys.css) load after the existing styles. Use the existing serif for headings and system sans for controls. Reserve monospaced labels for short captions. Keep long copy near 64 characters per line and section spacing between 36 and 64 pixels.

| Token | Value | Use |
|---|---|---|
| marine / forest | `#062724` / `#103e35` | Main text, cover and primary actions |
| sea / sun | `#bcf2d6` / `#ffc455` | Emphasis against dark backgrounds |
| ochre / muted | `#79500d` / `#515c56` | Small labels and secondary text on paper |
| rule | `#cfdbd3` | Dividers. Keep interactive boundaries and focus rings stronger. |

Reuse [field cards](../../src/components/field-cards.tsx), the manual [science image selector](../../src/components/science-plate.tsx), [employer marks](../../src/components/employer-logo.tsx) and [mobile navigation](../../src/components/mobile-navigation.tsx). At 980 px the menu replaces the full navigation. At 960 px the guide grid has two columns. At 740 px the cover stacks. At 580 px cards and comparison sections become single column. Retest larger system fonts, keyboard access and reduced motion after layout changes.

## Release and rollback

- [PR #137](https://github.com/austinesparza/csulb-biotech-career-hub/pull/137) is based on [PR #136](https://github.com/austinesparza/csulb-biotech-career-hub/pull/136). Keep both drafts isolated. Review the lifecycle migration and its data decisions separately. Once the base work is approved, merged and its migration verified, retarget the redesign to main. Reconcile any squash history. Inspect the resulting diff and rerun all checks.
- This branch contains a separate dependency update to address the existing audit failure. Next.js and its ESLint preset move from 16.3.8 to 16.5.1. Use the committed lockfile. No new database migration, permission, account, tracking service or environment variable is required by the redesign.
- With preview access, repeat the release test in the [brief](brief.md) on a controlled fixture and verify a public application handoff without submitting. Check the [preview](https://csulb-biotech-career-hub-git-design-c-5ceaf3-csulb-biotech-club.vercel.app/) against the connected data source before seeking production approval.
- Before release, closing the draft leaves production alone. After an authorized release, revert the interface commits in a new review branch or restore the last compatible approved deployment. Retain the lifecycle migration and reviewed data. Keep the dependency fix where compatible. Verify login protection, board results, employer counts and exported dates again.

## Directory and saved employers

- Test the local view at `/companies?past=socal&county=Los+Angeles`. The [county list](../../src/lib/employerSearch.ts) covers named historical worksites only. Check city and county before extending it. Statewide, multiple-location and remote entries stay outside these counts.
- A new employer name requires a source. Add the documented change to [rebrands](../../src/lib/employerDirectory.ts) to support both search names. Keep the original organization on the archival record. A rebrand alone cannot transfer a listing count or combine two recruiting divisions.
- Search and page choices appear in the URL. Saved names use the browser key `career-hub-employers-v1`. They are never included in the shared link. A name that drops out of every public source stays in local storage but will not appear until that exact name returns. Removing the last saved name clears the key when storage is available. Reset clears filters and leaves saves intact.
- Test a new logo in both the card and board layouts. Use a local asset with provenance or the existing text fallback. Check the logo against the employer name, especially after a rebrand.

## Regional comparisons

Edit [regionalProfiles.ts](../../src/lib/regionalProfiles.ts) when a newly archived employer has an attributed Southern California role. Preserve the exact name and archive ID. Use a stable employer page for the work description and a distinct profile ID for the suggested comparison. The question and search titles are editorial suggestions. Never present these as evidence of hiring or accepted degrees.

Use the semester review to open each source in a browser. Test the rendered destinations. The earlier indexed SCAN PDF returned 404, so the profile links to the verified careers page. Cedars-Sinai requires JavaScript to show the research center content. The public directory and comparison pages link to sources without fetching them at runtime. Run the career exploration tests after updating the archive or changing profile IDs.
