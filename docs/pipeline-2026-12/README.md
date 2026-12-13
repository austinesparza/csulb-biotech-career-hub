# Opportunity ingestion review | 12 December 2026

## What needs attention first

1. **Recover governed discovery.** At 21:38 UTC the preceding 30 days in the production cycle log showed 28 completed cycles, all carrying GitHub Actions worker IDs. All 28 recorded discovery, nested verification and model extraction as disabled. The cycles reported 764 sightings and four review tasks. Completion alone says nothing about discovery. The all-time snapshot contained 70 leads (58 with an official source found, eight LinkedIn only, four unresolved), last updated in September, and zero posting verifications.
2. **Establish source permissions.** Two enabled Greenhouse feeds accounted for the sightings. Ginkgo had 19 runs with 316 sightings and zero new records. Xaira had 19 runs with 448 sightings and two new records. Neither recorded a failure. The last successes were December 11. These counts include repeated sightings. Flagship Pioneering remains paused and institution restricted. Neither active source has a separate page verification scope. Feed matching can still identify an existing requisition. A tenant entry grants no fetch rights.
3. **Check the primary schedule.** Compare [Vercel](../../vercel.json) at 14:00 UTC with [recovery](../../.github/workflows/pipeline-recovery.yml) at 14:15. No primary worker was identifiable in that sample. Inspect deployment cron logs, runtime and authentication before attributing this to a missing schedule. Both workers must avoid duplicate search spend. Use one search worker during the pilot.
4. **Check configuration independently.** [Cycle code](../../src/lib/pipeline-cycle.ts) tests literal true strings. Recovery passed discovery settings but omitted the verification switch and forced model extraction off. This branch wires verification and batch size with no default activation. Disabled reports establish that stages were skipped. They cannot establish the contents of GitHub or Vercel secrets, storage rights, available quota or provider health. Review preexisting variables before merging.

Read-only evidence came from the cycle reports and job_sources, source_fetch_runs, discovery_leads, posting_verifications, source_postings, source_posting_versions, opportunity_source_links, opportunities and public_opportunities. Follow a feed ID through its posting, versions and linked draft to the public view. Xaira 5225658007 had one version. Ginkgo 5033171007, 5033167007 and 5022683007 each had two. All four were approved and public. A fifth intern record with three versions was rejected and stayed private. No cause of rejection is inferred. This trace covers the feeds, not a fresh audit of every listing.

## Coverage and limits

[Planning inventory](coverage.csv) contains 185 employer rows, 41 tenant rows including a new AbbVie identity, and 19 unmatched historical names. Rows are source leads and can overlap. Exact-name joins intentionally leave aliases unresolved. Priority 1 includes 16 rows. Start with regional program overlap, research centers and national programs. Regional hints use the recorded CA city list excluding Bakersfield, Santa Maria and Carpinteria. Verify actual job geography separately. Rebuild with `node scripts/source-coverage.cjs > docs/pipeline-2026-12/coverage.csv`.

| Source | Demonstrated | Remaining constraint |
| --- | --- | --- |
| Greenhouse | Two public board responses captured and replayed, total count checked | Board membership alone cannot prove that a student can submit |
| SmartRecruiters | Ten AbbVie internship pages inspected, tenant and numeric ID recognized with or without slugs | No approved bulk feed or automatic page access added |
| Lever | Public URL variants, bounded offset pagination, duplicate-page rejection on fixtures | No approved live tenant run |
| Ashby | URLs and two JS shells, existing JSON fixture adapter | Shells give no application evidence |
| Workday | Reused audited examples and tenant parser | Refusals remain unresolved, no browser fallback on access controls |
| Employer sites and USAJOBS | Static conditional GET with same-source URL and hash check, truncated API results fail | Storage-backed 304 replay and live credentialed routes still need staging |

The lane planner previously used the first three hosts indefinitely. It now visits nine in three full passes at three scoped searches per lane visit. Employer queries on shared portals include the employer. Results still depend on the provider. The existing search client spaces concurrent calls. Configured Lever pages start at skip zero and limit 1 to 1000, wait one second between pages and stop at ten pages or 8 MB. Preserve the ordered raw strings for multiple pages. One 1.5 second retry is allowed for public API 502/503/504. A failed continuation cannot yield a complete feed. Narrow large queries and check worker duration before expansion.

Prefer structured feed fields for IDs, employer, title and location. Keep the source version and raw payload private. Scientific lanes and audience buckets are suggestions. Review the underlying eligibility sentence, pay unit, arrangement, term and employer-stated cutoff. An expense allowance alone does not prove pay. Static prose alone leaves availability unknown. A feed source check records feed presence. Only a separate officer decision can publish. Undergraduate and PhD restrictions remain attached for review in the broad student workflow. Institution restrictions still exclude. Existing master's-specific evaluations retain their narrower default.

## Evaluation protocol

[Board sample](boards.json) preserves the 32 public IDs, titles, URLs and locations from two HTTP 200 Greenhouse responses. A human-readable title review labeled five internships by ID and 27 other jobs. Other jobs are negatives only for internship classification. [URL sample](urls.json) adds ten SmartRecruiters, five Lever and five Ashby URLs, including a board and a duplicate application route. URL-only cases test identity. [Existing officer audit](../audits/2026-12-12-opportunities.csv) supplies dated evidence including an explicit closure, four past deadlines, blocked pages and conflicting evidence. Do not use these as perpetual status labels.

Holdout uses Ginkgo plus a separate ten URLs. No identical requisition crosses the split. This is a retrospective split of inspected data with shared vendors, not a blinded estimate. Compare identical reduced inputs with parent bd785103396c8dac8e2d05f26376ea1ae71d5326. The ten HTML/HTTP tests are constructed failure cases and are reported separately.

| Measure | Parent | Review |
| --- | ---: | ---: |
| Correct URL IDs, development | 24/25 | 25/25 |
| Correct URL IDs, held out | 22/26 | 26/26 |
| Correct among returned IDs, both | 46/46 | 51/51 |
| ID, title and location all exact | 32/32 | 32/32 |
| Internship recall, precision | 5/5, 5/5 | 5/5, 5/5 |
| Constructed page states correct | 5/10 | 10/10 |
| False closed states among nine nonclosures | 2/9 | 0/9 |
| False Apply signals among nine negatives | 3/9 | 0/9 |

Both versions group the Lever variant and separate same-title QTAS postings. Production verification completeness in the observed lead pool was zero recorded verifications for 70 leads. No new live confirmations were written. Raw board replay also recovered all 32 records and all five paid internships. Two graduate-titled roles require separate eligibility review. No salary-range accuracy estimate is implied. The legacy evaluation retains its own historical arms and reports 70/86 query-reachable roles, a simulation. Neither search-engine recall nor an increase in live openings has been established.

Two board GETs transferred 333,350 body bytes. Offline runs use zero network, model or search calls. Ginkgo full-payload replay through the in-memory repository produced 16 postings and versions, four drafts and six review tasks. Replaying after a simulated rejection produced zero additional tasks or records and retained the rejection. The verification decision recognized the duplicate. SQL review and publication boundaries ran separately on local PostgreSQL via PGlite with stubbed auth/storage. This is not a hosted worker run. The parent produced the same six tasks in the single-board replay. Officer time, paid provider cost and comparative model performance remain unmeasured. Test a model only on a separately labeled ambiguous set with storage authorization and a spending cap.

## Follow-up on application evidence

A second comparison against dc2de7d3c25cd05aae34826ed4c24b85aff64498 uses [18 constructed controls](../../scripts/bench-application-controls.cjs) on a fixed job URL. The first implementation passed 4/18. The revised implementation passed 18/18. These adversarial cases measure specific regressions, not general accuracy. The legacy synthetic evaluation now represents an explicit Apply label with an in-page form instead of an unbound /apply link. The negative suite retains that generic link and expects uncertainty. No underlying employer labels were changed.

The earlier regular expression missed hidden ancestors and accepted unrelated destinations. The new parse5 dependency parses markup offline without executing scripts or following links. The checker excludes hidden or inert sections, requires recognizable control labels, and checks link origin and requisition evidence. Static markup cannot establish computed CSS visibility or JavaScript behavior. A button can still lead nowhere. Cross-domain handoffs, bare application links and unusual labels can require manual confirmation. Officers should follow the official route to the matching form without submitting an application.

The HTTP client checks tenant and approved path before each verification request. An external renderer must independently enforce its network policy. The worker checks its reported redirect history and drops evidence that left scope. Keep rendering off unless these restrictions can be enforced. A renderer response with no final URL cannot establish closure or application availability.

## Reproduce and operate

Use Node 22 or compatible, with dependencies installed in each checkout. Run from the review checkout.

```sh
npm ci --ignore-scripts
CHECK_BENCH=1 node --conditions=react-server --import tsx scripts/bench-sources.cjs
CHECK_BENCH=1 node --conditions=react-server --import tsx scripts/bench-application-controls.cjs
npm run verify:eval
npm test
npm run test:pipeline
npm run test:schema
npm run typecheck
npm run lint
git worktree add --detach ../hub-parent bd785103396c8dac8e2d05f26376ea1ae71d5326
bench="$PWD/scripts/bench-sources.cjs"
(cd ../hub-parent && npm ci --ignore-scripts && node --conditions=react-server --import tsx "$bench")
```

Optional private replay uses BOARD_DIR with ginkgobioworks.json and xairatherapeutics.json, from the Greenhouse boards API jobs endpoint with content=true. The original SHA-256 values in that order were b9d31d6953a6029ebffde97b78cc014c91739fcdb7eda0d102fd832a306db679 and f285a41bc0e4f2b319fda2e221f59b89682bf710f19d6aea45cada637b90527b. Fresh boards will drift. Set LOCAL_GREENHOUSE_FIXTURE to the original Ginkgo path for the persistence test. Full employer descriptions are excluded from git.

1. Start with an isolated database and private storage. Use NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY for that environment only. Keep external sync and publishing disabled. Check the employer's official career link, tenant ownership, terms, dated robots review, allowed paths, redirects, rate and hiring restrictions. Store the review and run [private source test](../../scripts/run-private-source-test.ts) in isolation. Compare totals and samples with the official page. Add negative cases before enabling a source.
2. Separately authorize search. Require BRAVE_SEARCH_API_KEY, confirmed retention rights via BRAVE_SEARCH_STORAGE_RIGHTS_CONFIRMED=true and DISCOVERY_SEARCH_ENABLED=true. Pilot one worker with limited results. For page checks configure config_json.requisition_verification with enabled, tenant_key, hosts and path_prefixes using the [scope builder](../../src/lib/pipeline/verification-runner.ts). After approval set POSTING_VERIFICATION_ENABLED=true and POSTING_VERIFICATION_BATCH_SIZE=1. Leave optional renderers and models off initially.
3. Inspect discovery_json and its verification object per cycle. Disabled means skipped, empty means no work returned, deferred means budget-limited, blocked means governance prevented all checks. Review partial and failed cycles immediately. Compare considered, fetched, recorded, deferred, skippedRecent, reviewTasks, outcomes and source totals. A 404 is removal evidence only. Resolve conflicts manually. A readable Apply control signals a candidate, never a completed submission. Confirm the same employer and requisition, check deadlines, then approve or reject privately.
4. Stop on unexpected publication, lost decisions, a drop to zero from an active source, access refusal or duplicate growth. Disable the affected source and both opt-ins in every worker, let in-flight work finish, inspect logs and preserve history. Revert the code commit if necessary. No schema migration is required by this change. Resume one tenant at a time after officer approval.

## Closure evidence | December 13

A closed page describes the role on that page. Before assigning a closed outcome to a lead, require consistent employer attribution and job identity. An unrelated title or conflicting requisition stays unresolved. When the title is uninformative, the page must identify the matching requisition. A blocked or missing page remains inconclusive. Unresolved results stay in the private verification archive and do not change a public record.

Four new negative controls failed against 7608feb and passed after the change. They cover a different title, an unrelated expired date, an unproven employer and missing job identity. A fifth control retained a correctly matched employer closure.

Run `npm run test:pipeline` and `npm run verify:eval`. On the fixed offline set the fully enabled simulation identified 7 of 7 known closures, with zero false closures among 35 assessed negative examples. Four of 39 readable negative examples were never assessed. The recorded production configuration assessed none of those examples, so the false closure rate is unavailable. No new source permission or worker activation is implied.

The seven closures and 26 review candidates in the simulation were unchanged from the earlier code on the fixed set. The new cases are targeted regression tests, not an independent estimate of live accuracy.
