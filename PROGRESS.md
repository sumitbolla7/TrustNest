# TrustNest progress

- Linked the fictional test catalogue from the live rental search. Houses and private rooms have separate 100-record views with filters and pagination. Sample records are rendered from fixtures and excluded from live listing APIs.

- Added an opt-in loopback catalogue with 100 fictional houses and 100 fictional private rooms for filter and pagination testing.

- Updated the [academic report](docs/academic/final-report.md) with the latest verification results, incident response evidence, Irish resources and remaining production acceptance checks.

## Session incident response

- Added administrator session revocation for active tenants and landlords. It requires confirmation and a reason and increments the account session version without suspending the account.
- The administrator audit view shows the actor, target, reason and outcome. Integration checks cover unauthenticated and non-admin requests, required confirmation, administrator target protection, multiple existing sessions and subsequent sign-in.
- Passed lint, 24 unit tests, production build, HTTP smoke, two isolated MongoDB integration suites, public-market smoke and Edge browser workflows at widths from 360px to 1920px. Verified the revocation and audit flow in Edge. The public property API returned zero approved records at the time of this check. Live provider-backed sign-in, email and image delivery were outside the isolated test configuration.
- Semgrep ran 102 selected rules with zero findings. Updated development-only lockfile entries to resolve the critical cross-spawn advisory and three moderate findings in the glob/minimatch dependency chain. The updated audit reported zero known findings.

## Irish everyday resources

- Grouped each Leap Card, first IRP and PPS Number video with its official action. Added the official IRP document checklist.

- Added Leap Card, first IRP registration and PPS Number guides, with original application links and video walkthroughs.
- Added a grocery basket comparison across five chains and an employment page with source links, gross basic pay and dated wage floors.
- Passed lint, 24 unit tests, production build and HTTP smoke. Mobile Edge verified basket ranking, ties, reset and the arrival and jobs pages. Some source websites block automated HEAD requests. The pages link to the original providers.

## Rental comparison and recommendations

- Added opt-in fictional comparisons and recommendations so both tools can be exercised when the live catalogue has no approved rentals. The live comparison displays an empty state and links to the catalogue and budget calculator.
- Added comparison coverage for live and sample modes, clearing sample selections and linking recommendations into comparison.
- Verified lint, 24 unit tests, production build and public-market smoke with and without isolated MongoDB. The public API reported zero approved rentals before this release.
- Mobile Edge verified preselected samples, clearing every checkbox, resubmitting one selection and opening a comparison from recommendations.

## Phase 14

- Observed zero native rentals in the production API and identified the Vercel MongoDB variable mismatch. The dedicated production database and its counts remain unverified.
- Added official provider discovery and separate administrator-reviewed external references, with freshness checks and source attribution. No genuine individual adverts or photographs were imported.
- Passed local build, HTTP smoke and isolated MongoDB integration covering permissions, duplicate staging, publication and archiving. The NCI directory returned HTTP 403 to the automated link check. See [Phase 14 evidence](docs/PHASE-14.md).
- Verified the protected Vercel preview. GitHub application, static analysis, secret scanning and production audit passed for the implementation commit. Three moderate development dependency findings still fail the full audit.

## Phase 0 — Repository baseline

- Confirmed the local branch is `main` and the configured origin is `https://github.com/sumitbolla7/TrustNest.git`. Initial remote inspection returned no refs.
- Reviewed the App Router pages and handlers, auth flow, models, dependencies, middleware, provider configuration, reference theme and listing fixture.
- Verified the upstream MIT notice and restored it in the repository. Updated product labels and documentation to TrustNest.
- Added secret-file exclusions and replaced sample contact details with reserved example values. The environment template holds placeholders and local URLs. Source and staged files were checked for common credential patterns.
- GitHub push protection identified an inherited Mapbox secret in the standalone property template. Removed it from the unpublished baseline, scanned the staged files for Mapbox tokens and made the template map optional with a configured public token.
- No Firebase integration or URL was found. The database client uses MongoDB and reads its connection string from the environment.
- Confirmed an affected Next.js version against the vendor advisory. See README.md for the findings and security requirements table.
- Functional tests, build verification and automated SAST were deferred. No application was deployed and no production database was accessed.

## Pending

- Review bundled media provenance before distributing the application.
- Confirm whether the original third-party Mapbox token has been revoked.

## Phase 1

- Verified the Phase 0 commit against origin/main. Updated the public brand and added a community services preview.
- Localised rental prices, types, address fields, dates and floor area. Added fictional examples for Dublin, Cork, Galway, Limerick and Waterford.
- Patched the framework and added environment validation, origin checks, request bounds, upload checks, security headers and public listing data minimisation.
- Clean install, lint, eight unit tests, environment check, production build and provider-free HTTP smoke passed. Full dependency audit reported three moderate development-only findings. The production-only audit reported zero.
- Provider-backed sign-in, two-account checks, upload and mapping await isolated credentials. Rate limiting, upload rollback, session revocation and fuller CSP remain open.
- Added GitHub application and security workflows with push, pull request and manual triggers. The security workflow is scheduled at 20:00 Europe/Dublin. Both definitions passed actionlint.
- Verified the local development server on loopback. Disabled automatic framework edits to the repository instructions. The first hosted application and Gitleaks jobs passed. Applied commit SHA pins to the action references reported by Semgrep.
- Hosted checks on `eb3b61b` passed for application validation, Semgrep, Gitleaks and production dependencies. The full audit remains failing because of three moderate findings in the development dependency tree. The next phase requires maintainer approval.

## Phase 3

- Verified Phase 0 and Phase 1 against GitHub main. Found no Phase 2 completion record. Addressed marketplace blockers while retaining Google OAuth and existing protections.
- Added the 26-county marketplace with validated filters, paginated results, rental details, favourites, safety guidance and 30 fictional listings.
- Added indexed property queries, owner-only listing changes, database-backed write limits and re-encoded photo uploads.
- Installed from the lockfile and passed 13 unit tests, lint, build, HTTP smoke, MongoDB integration and Microsoft Edge checks at 390px and 1366px. Verified seed idempotence against a dedicated loopback database.
- On `e99385e`, hosted app checks passed, Semgrep reported zero findings and Gitleaks found no leaks. The production audit passed. Three moderate development-only findings remain.
- Prepared protected Vercel Hobby hosting and left automatic deployments off. Account linking, provider-backed sign-in, HTTPS testing, managed photo delivery and any public release remain pending.

## Phase 5

- Verified the Phase 3 handoff. No Phase 4 completion record was present. Added credentials accounts and role-scoped dashboards, listing moderation, verification, conversations, viewing requests, reports and notifications.
- Production build, lint, 13 unit tests, HTTP smoke and both MongoDB integration suites passed. Edge verified tenant and landlord account flows, photo preview and removal, and administrator approval.
- The loopback demo uses a dedicated development MongoDB database. Resend delivery, Google OAuth, managed Cloudinary upload and protected Vercel HTTPS await separate configuration. Phase 6 awaits approval.
- Verified 14 local public routes and restricted the Google button to the optional Google provider. Hosted CI, Semgrep, Gitleaks and production dependency auditing passed on the Phase 5 implementation commit.

## Phase 6

- Rechecked Phase 5 against the MongoDB regression suite. Added the navy and emerald design system, responsive search, native fullscreen gallery, account updates, dashboard navigation, moderation pagination, messaging sidebar, notifications and SEO directives.
- Local lint, 15 unit tests, production build, HTTP and indexing smoke, MongoDB workflows and Edge checks at all six requested widths passed.
- Replaced the fullscreen gallery after an Edge close-control failure, verified Escape and explicit close, and measured local production navigation. Published the deployment and Phase 6 validation guides. Hosted provider setup and public deployment remain pending.

## Phase 7

- Added 80 directly sourced licensed WebPs, an in-app attribution page and 45 fictional Irish listings. The dedicated loopback seed added 15 records, then matched 45 on repeat. All photo decodes and local HTTP checks passed.
- Verified SEC-01 through SEC-05 locally. Implemented action-specific request allowlists and byte limits, and verified role, session, upload-validation, audit and database behaviour on synthetic data. Hosted provider checks remain pending.
## Phase 8 production preparation

- National College of Ireland academic notice and privacy terms added. Hosted demo mode rejects public tenant and landlord registration and disables Google OAuth. Missing account email is labelled in the interface.
- Node.js 24 installation, lint, 20 unit tests, optimized build, academic-mode HTTP smoke checks and two connected loopback suites passed. Repeat seeding matched all 45 fictional properties without adding duplicates. Targeted history and production dependency checks passed. Three moderate development-tool advisories remain.
- Edge browser checks passed at six viewport widths and exercised the three role workflows.
- No cloud resources were provisioned. Hosted cookies, Atlas connectivity, provider-backed uploads, live email, hosted performance and production smoke tests remain open. The public gate requires explicit maintainer approval. See [Phase 8](docs/PHASE-8.md) and the [production checklist](docs/PRODUCTION-CHECKLIST.md).

## Phase 9 verification and academic handover

- Aligned homepage and navigation with closed signup and hid the landlord action from other signed-in roles. Added a regression assertion for the academic homepage.
- Lint, 20 unit tests, production build, HTTP smoke, both loopback MongoDB suites and six responsive browser widths passed. Verified 80 local WebP responses and captured 13 synthetic website screenshots.
- Production dependency audit passed. The full audit still reports three moderate development-tool advisories. The [academic evidence index](docs/academic/evidence/README.md) records test scope, screenshots and scanner links.
- The official assignment brief, protected preview and public release are pending. The editable [report draft](docs/academic/final-report.md) includes export instructions, and the video remains to be recorded.

## Phase 10 marketplace expansion

- Replaced the green interface with navy, royal blue and champagne gold. Added original logo variants, favicon and social card. All 80 existing credited WebPs served locally. Seven synthetic owner records had no photos at inspection and use labelled illustrations.
- Delivered source-backed discovery, owner onboarding with reviewer feedback, a moderated services directory, administrator county counts, rental comparison and affordability calculation.
- Lint, 20 unit tests, optimized build, HTTP smoke, both isolated MongoDB suites and browser checks at six viewport widths passed. The production dependency audit passed. Three moderate development-tool advisories remain.
- The [Phase 10 implementation record](docs/PHASE-10.md) lists remaining advanced workflows and provider prerequisites. No deployment or paid infrastructure change occurred.
- Added account-scoped saved searches, a BER filter and a step-free access amenity. Saved searches use validated internal catalogue paths and are cleared on account deletion.

## Phase 11 public marketplace

- Added explicit public inventory approval and fixture exclusion, official Irish discovery links, a source-dated RTB snapshot, private rental applications and a browser-only scam checker.
- Production-shaped smoke checks passed with and without isolated MongoDB. The connected suites passed, four generated local accounts signed in, and responsive browser checks passed at six widths.
- No provider credentials were copied or changed. Live sign-in still needs the dedicated database and NextAuth environment configuration. [Authentication handover](docs/AUTHENTICATION.md) and [market research](docs/MARKET-RESEARCH.md) record the setup and source limitations.

## Phase 12

- Diagnosed the empty services directory as zero local service records and missing hosted database configuration. Added nationwide source cards, clear unfiltered defaults, keyword search and table view.
- Added shared public search with category counts, native rental and approved service results, curated source results, recent-search suggestions and grid, list and table displays.
- Verified the owner enquiry board, role and transition checks, participant note exclusion and administrator operations data.

## Phase 13

- Added deterministic rental intent, explained recommendations for recent listings and neighbourhood references covering 26 counties and three towns. Existing protected access and public-market data isolation passed loopback checks.
- Added provider quote participation, private participant timelines and appointment dates. Connected tests exercised owner opt-in, cross-account denial, stale-stage denial, quotation acceptance and scheduling.
