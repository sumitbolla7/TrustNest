# Functional verification

Local production build using Node.js 24 and loopback MongoDB. Accounts and listings are fictional. The listed checks are assertions in the named suites, and the hosted rows remain pending.

| Test ID | Feature | Preconditions | Test Procedure | Expected Result | Actual Result | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F01 | Homepage, search, filters, demo registration gate | Built app without providers | Run npm run test:smoke | Home and search succeed. Closed signup returns 403. Invalid filters return 400. | HTTP assertions passed | Passed | scripts/smoke.mjs |
| F02 | Accounts, passwords, sessions | Local MongoDB | Run npm run test:phase5 | Tenant and landlord register, invalidated sessions fail and account lifecycle persists | Suite passed | Passed | scripts/phase-five-db.mjs |
| F03 | Images, request validation and listing management | Local MongoDB and photo library | Run npm test and npm run test:phase5 | Photos decode, invalid inputs are rejected, owners can manage listings | 20 unit and connected tests passed | Passed | tests/photo-library.test.mjs, tests/security-baseline.test.mjs |
| F04 | Tenant, landlord and administrator workflows | Three roles and synthetic records | Run npm run test:db and npm run test:phase5 | Records persist, private actions are scoped and moderation is audited | Both connected suites passed | Passed | scripts/marketplace-db.mjs, scripts/phase-five-db.mjs |
| F05 | Media storage | External Cloudinary credentials | Verify upload, reload and delete in protected preview | Managed image persists and ownership controls deletion | Local content validation exercised. Provider round trip unavailable. | Blocked | [Production checklist](../PRODUCTION-CHECKLIST.md) |
| F06 | Responsive pages and role actions | Loopback site, Edge and Playwright | Run npm run test:responsive | No horizontal overflow at tested widths. Gallery and role actions respond. | Six widths and three roles passed. | Passed | [Website captures](evidence/website) |
| F07 | Hosted smoke and mobile | Approved public URL | Repeat deployment checklist | Core flows persist and secure cookies work on HTTPS | No assigned URL | Blocked | [Release checklist](../PRODUCTION-CHECKLIST.md) |
| F08 | Dependency, source and secret verification | GitHub CI | Inspect scan results by SHA | Results available for reviewed commit | See scanner evidence | See evidence | [Scanner evidence](evidence/sast/results.md) |

## Reproduction and expected responses

Run `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run test:smoke`. Point `TRUSTNEST_TEST_MONGO` only at a dedicated loopback Mongo daemon and execute both connected suites. Use [Phase 6 setup](../PHASE-6.md) for the browser runner and append `-- --capture-evidence` to capture synthetic data.

The HTTP suite checks rejection of invalid filter conditions (400), unsigned private reads (401), originless mutations (403), and closed registration (403). The connected assertions cover participant isolation, restricted moderation, rejected malformed images and lifecycle changes. The unit suite checks oversized bodies (413), unexpected keys, invalid numeric bounds, malformed county and types and escaped literal search. Browser validation improves usability, while server enforcement remains necessary because the client is outside the trust boundary.

Phase 9 also observed HTTP 200 for the contact, rental safety and photo credits pages, and HTTP 200 with `image/webp` for all 80 local WebP assets. The connected suite observed 403 for a tenant calling the admin route or attempting to create a listing, 404 when a non-participant requested a private conversation, and 401 for invalidated sessions accessing bookmarks.
