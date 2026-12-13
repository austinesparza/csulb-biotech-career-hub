# Career Hub 2.0 | Design review

CSULB Biotechnology Club · December 12, 2026 · [Draft change #137](https://github.com/austinesparza/csulb-biotech-career-hub/pull/137)

[Updated brief](brief.md) · [Tests and limitations](validation.md) · [Officer guide](maintenance.md) · [Vercel preview](https://csulb-biotech-career-hub-git-design-c-5ceaf3-csulb-biotech-club.vercel.app/)

**Start with a student who knows a technique but has never heard a job title.** Choose Explore careers, search for “microscopy” and open Cancer & oncology. Compare the work with diagnostics. Then find an organization, read a past title and choose a project to try. The same route works when the current board has no results.

For a local example, choose **Past roles in Southern California** on the homepage. Search for Long Beach and expand the earlier role at SCAN Health Plan. The city belongs to that historical role. The directory makes no claim about a current opening there.

## What changed and why

The live site, repository and anonymous data interfaces were inspected before redesign. The [lifecycle audit](../audits/2026-12-12-lifecycle.md) covers the original 16 public records. All comparisons below use the same **simulated** reviewed dataset, with 11 listed roles at nine employers. The lifecycle corrections still need their own release and officer decisions.

| Priority | Observed problem | Decision and evidence |
|---|---|---|
| 1 · Discovery | The [original six discipline links](https://github.com/austinesparza/csulb-biotech-career-hub/blob/a061f2e49b96c2499f8f9a8cf9a369e61bf489e0/src/app/page.tsx#L170-L195) led straight to searches. A student with no matching posting got no introduction to the work. | [Guides](../../src/lib/fields.ts) now cover all 11 board disciplines. Search supports skills, kinds of work and job titles. Each guide gives two role examples, a practice project, a comparison and an organization to investigate. |
| 1 · Trust | The [original directory](https://github.com/austinesparza/csulb-biotech-career-hub/blob/a061f2e49b96c2499f8f9a8cf9a369e61bf489e0/src/app/companies/company-directory.tsx#L49-L97) opened on current employers. The archive counted the missing-employer placeholder as a company. | The [directory](../../src/lib/employerDirectory.ts) separates employer identity, historical evidence and current counts. All 51 titles survive. Eleven without an attributable employer stay in their own section. With zero listings, 36 organizations remain discoverable. |
| 1 · Accessibility | In the baseline, the accessible home link differed from its visible name and several small labels lacked contrast. An expanded board test also found links obscured by the sticky header. | The [masthead](../../src/app/layout.tsx) uses its visible name. Darker labels and normal document flow keep controls readable. The mobile menu supports Escape and returns focus to its trigger. |
| 1 · Applications | A date alone left the noon Eastern cutoff out of the desktop month grid. A failed feed could look like a quiet season. | [Planning](../../src/app/calendar/page.tsx) separates known dates, unknown deadlines and service failures. Reminders keep the employer time in the event description. A confirmed date does not establish current availability. |
| 2 · Search | A board reset was easy to miss with active results. Repeating the form on a phone placed the results below the first screen. | [Board controls](../../src/app/internships/page.tsx) retain the student level on submit, offer a persistent reset, jump to results, and give students a return link. The original anonymous search function still ranks results. |
| 2 · Visual hierarchy | The home page emphasized totals that varied with recruiting volume. Repeated logos offered little help understanding how employers differed. | Credited microscopy introduces the science. Interest filters lead to questions, roles and employers. Ruled directory rows show available context and separate links for research and current listings. |
| 2 · Scale and continuity | Loading all history or waiting through repeated feed failures made exploration slower. | The [directory component](../../src/app/companies/company-directory.tsx) searches the full returned dataset while revealing 15 employers at a time. Public reads have a 3.5-second request budget. Static guide and archive content remains available during a feed error. |

## Design decisions

A listings-first homepage gave experienced applicants a short route, but its introductory content depended on the number of openings. A separate education microsite would have required students to learn two navigation systems. The selected layout places the field guide and board together with one direct action for each. It keeps the club mark, warm paper, editorial serif and existing science credits.

The board keeps expandable rows so students can scan eligibility, pay and timing across roles without losing their filters. Field comparisons use aligned columns on wide screens and complete sections on phones. Only the image controls change the cover figure. No animation timer, new account system or new tracking was added.

The calendar keeps downloadable reminders and an existing Google Calendar link. A personal application tracker would need a retention policy, reliable cross-device storage and officer support. A bookmarkable comparison and device-only search preferences cover the current use case with less maintenance.

## Annotated comparisons

These are real Chromium captures of local production builds. Select any image for full resolution. Desktop captures use a 1440 × 1420 window. Phone captures use 390 × 1220 to include context below the initial fold. The interaction checks also used 844-pixel-tall screens. [Image attributions](../../src/app/image-credits/page.tsx) are retained.

### 1. Home

Both entry points are visible before the first scroll. The old totals strip gives way to a question a beginner can answer by choosing the work they enjoy. On a phone, the image sits below the actions and its caption links to a guide.

| Before | Redesign |
|---|---|
| ![Desktop home with a circular microscopy image and counts](images/before-1440-home.jpg) | ![Desktop field guide with two entry points and interest filters](images/after-1440-home.jpg) |
| ![Phone homepage with the opportunity pitch](images/before-390-home.jpg) | ![Phone field guide with reader-controlled images](images/after-390-home.jpg) |

### 2. Employers

The baseline initially showed nine employers in this simulation. The new directory finds 45, including 36 with no current listing in this fixture. The history filter finds 13 organizations with recorded Southern California sites. These sets overlap. The screen shows the first 15 matches and offers more below them. Select Southern California and narrow the history by county. Save employers in this browser and revisit them under Saved. Reset clears filters and keeps the shortlist.

| Before | Redesign |
|---|---|
| ![Desktop company cards limited to current openings](images/before-1440-companies.jpg) | ![Desktop directory with field filters and historical locations](images/after-1440-companies.jpg) |
| ![Phone directory with totals before the filters](images/before-390-companies.jpg) | ![Phone search with separate history and board controls](images/after-390-companies.jpg) |

### 3. Opportunity board

The same roles and order appear in each pair. The revised form exposes Clear filters and a related guide. The record keeps the employer destination near the title. The expandable evidence includes enrollment and work authorization when supplied.

| Before | Redesign |
|---|---|
| ![Desktop board with search and level selector](images/before-1440-internships.jpg) | ![Desktop board with clear action and career context](images/after-1440-internships.jpg) |
| ![Original phone filters](images/before-390-internships.jpg) | ![Phone filters and level selector above the first result](images/after-390-internships.jpg) |

### 4. Deadlines

The next known date and time now appear before export controls. A single reviewed deadline is visible here. Ten undated records remain available below the planner. Their dates do not appear in files or month cells.

| Before | Redesign |
|---|---|
| ![Desktop calendar without a cutoff summary](images/before-1440-calendar.jpg) | ![Desktop calendar showing the next verified date and cutoff](images/after-1440-calendar.jpg) |
| ![Original phone calendar](images/before-390-calendar.jpg) | ![Phone calendar with the time zone before the reminders](images/after-390-calendar.jpg) |

### 5. New career resources

The neuroscience guide demonstrates what a person might do in a job. The comparison puts genomics beside bioinformatics and gives students concrete terms to use in searches. Examples are editorial. Only the board reports current listings.

| Guide | Comparison |
|---|---|
| ![Neuroscience research tasks, projects and employers](images/after-1440-explore-neuro.jpg) | ![Genomics and bioinformatics compared side by side](images/after-1440-explore-compare.jpg) |
| ![Phone guide organized around the work](images/after-390-explore-neuro.jpg) | ![Phone comparison with labeled selectors and stacked sections](images/after-390-explore-compare.jpg) |

### Regional comparisons

Open `/companies/compare` to compare Zymo Research with Labcorp, or use Compare employers from any of the 13 local profiles. The page works without a recruiting feed. The source explains the employer's work, while the club archive supplies the earlier role and location. The two suggested titles are starting points for independent searches.

[Phone comparison](images/comparison-390.jpg) · [Desktop comparison](images/comparison-1440.jpg)
