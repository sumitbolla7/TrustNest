# TrustNest platform audit

Reviewed 29 November 2026. The source tree includes separate public catalogue, discovery, account, role dashboard, administration and marketplace APIs. Tests use an isolated loopback database. The public Vercel alias still serves the earlier release and the Phase 11 public-market mode was available on a protected preview.

| Feature | Status | Evidence or limitation |
| --- | --- | --- |
| Local services | Partially working | Both inspected loopback databases contained zero service records. Public Vercel lacks the database variable the app reads. The service filter defaults are blank and the nationwide sources are independent of MongoDB. Approved local records appeared in the connected suite. |
| Native rental catalogue and imagery | Working locally | Seeded samples are labelled. Existing photos decode and missing uploads have a labelled fallback. Live paid storage is externally blocked. |
| External listings, jobs and resources | Working as outbound discovery | Exact provider search URLs. No authorized inventory feeds. |
| Credential authentication | Working locally | Four provisioned accounts exercised the role destinations in Phase 11. Vercel lacks the expected database and NextAuth variables. |
| Google and recovery email | Externally blocked | Existing NextAuth v4 provider and account flows require provider credentials. |
| Customer and owner dashboards | Partially working | Account-scoped bookmarks, searches, applications, messages and viewings. Owner approval is implemented. Dedicated tasks and calendar are pending. |
| Administration | Partially working | Users, listing review, verification, service moderation and audit activity. The wider CRM, CMS and support modules are incomplete. |
| Provider dashboard | Missing at audit baseline | Service applications existed, but no destination showed the signed-in applicant their submission status. |
| Biography of source data | Working | Research and image credits distinguish native, curated and fictional data. |
