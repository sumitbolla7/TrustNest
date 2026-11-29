# STRIDE threat model

| Threat | Asset and entry point | Boundary and impact | Implemented mitigation | Residual risk | Requirement and evidence |
| --- | --- | --- | --- | --- | --- |
| Spoofing | Login and reset | Browser to account endpoint. Account takeover. | Scrypt, per-email rate buckets, hashed expiring tokens, NextAuth CSRF. | Distributed guessing across identifiers and unverified hosted email. | SEC-01, connected tests |
| Tampering | Listing updates and filters | Browser to API and MongoDB. Changed ownership, privileged status or query scope. | Typed allowlists, escaped search, explicit write fields, owner predicates. | New endpoints need matching validation. | SEC-04, unit and HTTP tests |
| Repudiation | Moderator decisions | Administrator to application. Lost accountability. | Actor and decision recorded in audit events. | Database operators can modify records and retention is pending. | SEC-06, connected tests |
| Information disclosure | Messages, account fields and configuration | Private database response to browser. Exposure of private content. | Session checks, participant predicates, public projections and environment exclusions. | Hosted log handling and retention require review. | SEC-02/05, isolation and scan checks |
| Denial of service | Writes, uploads and public catalogue | Untrusted browser to compute and data stores. Exhausted resources. | Body and decode bounds, pagination, selected MongoDB throttles. | Public traffic and quota abuse need hosted controls. | SEC-04/07, smoke and connected tests |
| Elevation of privilege | Admin and landlord APIs | Session to privileged route. Unauthorised moderation or listing changes. | Database role recheck, resource predicates and isolated admin bootstrap. | Privileged credentials still require operational protection. | SEC-02/03, connected tests |
