# Career Hub 2.0 | CSULB Biotechnology Club

## Assignment and release standard

Give students a way to explore biotechnology careers throughout the academic year. Someone who has enjoyed a class but has never heard a job title should be able to compare the work behind two fields, identify employers worth following and choose a practical next step. A returning applicant should still reach the searchable board in one action.

**Release test.** Set the current opportunity feed to zero. On a phone, start at the homepage with an interest such as microscopy. Find a field, compare it with another one, inspect a real organization, and leave with a role title and a way to prepare. No step may require a live job, a login or a private record. Repeat with the feed unavailable. Explain the difference between those two states.

[Live hub](https://csulb-biotech-career-hub.vercel.app/) · [Repository](https://github.com/austinesparza/csulb-biotech-career-hub) · [Lifecycle work](https://github.com/austinesparza/csulb-biotech-career-hub/pull/136)

## Priorities

| Proposed effort | Outcome |
|---|---|
| 35% career exploration and employers | Connect interests to the work, role vocabulary, related fields, organizations, and evidence from earlier recruiting cycles. |
| 20% opportunity discovery and planning | Keep search fast. Make eligibility, uncertainty and deadlines legible. Preserve filter context. Provide useful alternatives after empty searches. |
| 20% visual identity and design system | Build an original, publication-quality scientific identity from credited imagery, considered typography and shared responsive components. |
| 15% inclusive interaction | Design for touch, keyboard, screen readers and zoom. Test at 320, 390, 768, 1024 and 1440 CSS pixels. |
| 10% performance and stewardship | Bound queries and client payloads. Make corrections, future additions and rollback straightforward. |

These weights guide tradeoffs. Accessibility and accurate publication are requirements across the whole release.

## Who the design serves

- A first-year student can begin with an activity or method and learn the vocabulary used by hiring teams.
- An experienced undergraduate can evaluate a paid internship against explicit enrollment requirements.
- A graduate student can compare technically related roles and sort relevant listings by deadline.
- A recent graduate can identify positions worth researching and check whether continued enrollment is required.
- Officers can maintain a guide without duplicating job records or changing the publication workflow.

## Audit and implementation plan

1. Capture desktop and phone baselines. Inspect the public views, search function, archive, calendar and outstanding changes. Distinguish content gaps from interface defects.
2. Explore two approaches. A listings-first home preserves familiarity, but a student without a job title still has to start with a search. A field guide alongside a direct board link supports both tasks. Select the second approach and use the existing public publication boundary.
3. Deliver the guide index and comparison, discipline pages, employer discovery and two-way navigation with the board. Use original plain-language examples, traceable sources and dated archive references. Keep uncertainty visible and avoid inferring qualifications from keywords.
4. Refine the shared navigation, hierarchy, imagery, application help, calendar, forms and empty states. Maintain the existing officer interface unless the review finds a concrete stewardship issue. Favor shareable links and existing local preferences over new accounts.
5. Test the build against empty, partial, representative and large fixtures. Compare direct interactions and automated accessibility findings with the baseline. Report limits of simulations separately from student feedback. Include annotated visual comparisons, a maintenance guide, the preview and review instructions.

## Technical boundaries

Use Next.js, public Supabase views and the existing officer approval rules. Work in a separate branch based on PR #136. Keep the ingestion process, authentication, historical evidence, analytics exclusions and private officer records intact. Use only public or synthetic records for local evaluation. No production changes or merge without approval. Document any dependency updates separately. Future work should be justified by observed student needs.

## Opportunity board follow-up

At 390 × 844 CSS pixels, show the first role title without scrolling on the default board when listings are available. Keep search and level selection visible. Group secondary controls under Filters & sort on phones and show applied choices individually. Students should be able to remove a sort without losing their search or level.

Link discipline labels to the relevant career guide. Keep methods and job functions as plain text when no discipline supports the link. Verify the return trip with browser Back. Keep eligibility, deadline uncertainty and pay next to the employer link. Preserve the source details disclosure and the option to visit the application calendar.

## Employer directory follow-up

A student who wants to stay near Long Beach should be able to find employers with past roles in Los Angeles County, see a specific title and save the organization for later. Preserve the difference between a historical worksite and where an employer is hiring today. A career field describes a connection to the organization. It does not guarantee the subject of every listed job.

A student should be able to revisit the same directory filters after reading a field guide. Let students keep a shortlist in the current browser without creating an account. If storage is unavailable, explain the limitation before they leave the page.

## Regional employer comparisons

A student interested in genetics should be able to distinguish work at a research tools company from work in a clinical laboratory. Start with Zymo Research and Labcorp. Each organization should have one traceable local example, two suggested job titles and an interview question that helps students investigate the work. Keep these comparisons independent of hiring activity. A source about an organization does not establish the duties or requirements of a specific internship.
