# TrustNest feature inventory

Reviewed on 1 December 2026. Working status here refers to local verification unless a hosted environment is named. See [the platform audit](PLATFORM-AUDIT.md) and [Phase 13 handover](PHASE-13.md).

| Area | Status | Evidence or blocker |
| --- | --- | --- |
| Homepage and property photos | Fully working | Local hero and gallery browser checks and 80 credited WebP responses. Owner records without an upload use a labelled illustration. |
| Native property search, filters and display modes | Fully working | Grid, list and table are active, along with comparison and saved searches. |
| Public inventory separation | Fully working | Production-shaped regression excludes the local fixtures, unstaged listings and legacy approvals. Protected preview available. |
| External property and employment portals | Partially working | Verified provider browse links. No authorized feeds for individual external listings or jobs. |
| Services directory | Partially working | Nine nationwide directories and county, category and keyword filters. Two inspected local databases contained zero business submissions. Published business records require real review. |
| Marketplace search | Partially working | Multi-category query, counts, pagination, recent-search suggestions and results table. Deterministic rental intent parses recognised county, town, type, bedroom and budget conditions. |
| Rental recommendations | Fully working within documented scope | Ranks a bounded recent candidate set against evidenced listing attributes and lists match reasons. |
| Neighbourhood discovery | Partially working | 26 county pages and three town pages link to filtered rentals and official resources. Detailed points of interest and hosted maps are pending. |
| Administrator and owner pipeline | Partially working | Admin moderation and dated totals, owner-scoped enquiry board and validated stage transitions. Dedicated enterprise pipeline builder and automation are pending. |
| Customer and owner workspaces | Partially working | Existing account, listing, messaging, viewing, application and notification flows. Tasks and appointment calendar are pending. |
| Service provider workspace | Partially working | A tenant or landlord can see their submissions, opt approved businesses into quotes, and manage participant-scoped requests. Portfolio media and claims are pending. |
| Email/password authentication | Fully working | Loopback database and private generated credentials. |
| Hosted authentication, OAuth and recovery email | External configuration required | Live environment lacks the database and auth variables the app reads. Google and Resend setup is documented. |
| Managed image uploads | External configuration required | Validated local JPEG and PNG processing. Cloudinary round trip requires credentials. |
| Support and content management | Missing | No CMS, support tickets or agent workspace. |
