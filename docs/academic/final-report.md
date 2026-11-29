# TrustNest: Secure Irish Rental Marketplace

**National College of Ireland**

**Secure Web Development**

**Student name:** [Complete before submission]

**Student ID:** [Complete before submission]

**Lecturer:** [Complete before submission]

**Submission date:** [Complete before submission]

This is a provisional draft. Confirm the structure against the official assessment brief before submission.

## Contents

1. [Executive summary](#1-executive-summary)
2. [Security requirements](#2-security-requirements)
3. [System design and architecture](#3-system-design-and-architecture)
4. [Implementation](#4-implementation)
5. [Functional and security testing](#5-functional-and-security-testing)
6. [Conclusion and future development](#6-conclusion-and-future-development)
7. [References and appendices](#references-and-appendices)

### List of figures

Figures 1–6 in [Architecture](architecture.md) show deployment, context and detailed data flows, document relationships, authentication and the moderation lifecycle. Appendix E includes genuine website captures.

### List of tables

Table 1 records security acceptance criteria below. Appendices A–D contain requirements traceability, functional results, STRIDE threats and vulnerability findings.

## 1. Executive summary

TrustNest demonstrates an Irish rental marketplace with searchable county, town and price data, private coordination between tenants and landlords, and administrator moderation. The problem addressed is the need to discover accommodation while reducing inappropriate disclosure, fraudulent listings and unauthorised changes. The project models these problems with fictional listings and illustrative imagery. It does not collect rent, deposits or identity documents.

The application uses Next.js and React for presentation and HTTP handlers, NextAuth v4 for credentials and sessions, and MongoDB with Mongoose for persistence. Local production builds and connected workflows verified rental search, saved properties, ownership, conversations, viewings and moderation. The release requires hosted verification of provider integration and explicit approval.

## 2. Security requirements

**Table 1. Core requirements and acceptance criteria.**

| ID | Objective and associated threat | Acceptance criterion |
| --- | --- | --- |
| SEC-01 | Protect credentials against takeover and leakage | Store salted hashes and reject invalid credentials and expired account links |
| SEC-02 | Prevent horizontal and vertical escalation | Enforce database roles and ownership or participation on each protected operation |
| SEC-03 | Limit replay and stale sessions | Expire sessions, revoke older credentials and confirm hosted cookie attributes |
| SEC-04 | Prevent injection, unsafe writes and resource exhaustion | Bound bodies, reject or discard unexpected data according to endpoint contracts and query only allowlisted fields |
| SEC-05 | Reduce accidental disclosure and configuration failures | Exclude and scan credentials, return generic failures and validate configured origins |

The [requirements matrix](requirements-traceability.md) maps these controls and additional implemented requirements to code, expected behaviour, observed results and evidence. OWASP ASVS [1] informs the requirement structure. This draft records the tested project controls.

## 3. System design and architecture

Next.js keeps page rendering and mutation handlers in the same repository and origin, reducing deployment coordination and cross-origin configuration. The browser is outside the trust boundary. The server resolves credentials, validates requests and interacts with databases and managed providers. Figure 1 describes the intended Vercel and Atlas topology. Figures 2–3 show information flow across that boundary. Figure 4 represents MongoDB document references. Listing search uses compound indexes for frequently queried fields and bounded result pages [3].

TrustNest stores user credentials and roles separately from listings. Conversations reference their participants and property. Viewing requests, notifications, reports and audit events use separate collections. Public list projections omit private contact fields and exact address data. The [STRIDE analysis](threat-model.md) covers spoofing, tampering, repudiation, disclosure, denial of service and privilege escalation.

## 4. Implementation

### Authentication and sessions

The credentials handler uses `normalEmail` and `verifyPassword` from `utils/passwords.mjs`. Scrypt protects stored credentials. A per-identifier bucket limits attempted logins. The session callback uses `sessionVersion` and suspended status to invalidate older sessions after a password or account change. The one-day maximum age and HTTPS-cookie configuration belong to NextAuth [2]. Hosted Secure-cookie evidence remains outstanding.

### Authorization

`utils/getSessionUser.js` resolves the user behind protected actions. For listing edits and deletions, the route filters by the authenticated owner. The editing predicate includes `owner: userId` and excludes demo listings. The workspace route checks conversation membership and related object state. The administrator route restricts privileged transitions and records actor and action in audit events.

### Input allowlisting

`readJsonObject` in `utils/requestBody.mjs` bounds body bytes, verifies content type and checks action-specific keys. `utils/listingInput.mjs` parses recognised values and constructs explicitly shaped data for writes. `utils/catalogue.js` constructs the query from validated fields and uses `literalSearch` for free text. Browser forms improve usability. Server checks apply to direct HTTP clients as well.

### Marketplace, reporting and images

Landlords create drafts or submit pending listings. Approved listings can appear in the catalogue. Administrators can change landlord-verification and report status. Tenants use their workspace for coordination and status updates. The image route checks file size and format and decodes and re-encodes raster data before the Cloudinary boundary. Bundled photos have recorded creators, licences and alterations [7].

## 5. Functional and security testing

Unit tests target malformed values, field allowlists, parsing and photo integrity. The HTTP smoke suite checks provider-free pages and rejected requests. Integrated tests use a dedicated loopback MongoDB daemon and synthetic records to verify persistence and role separation. A browser suite exercises desktop and mobile workflows. See the [functional matrix](functional-testing.md) for results.

Semgrep [4] analyses the source under JavaScript and OWASP rules. Gitleaks scans committed history with redaction. npm audit tracks dependency advisories separately. The [scanner evidence](evidence/sast/results.md) identifies versions, scope and limits. The [vulnerability register](vulnerability-register.md) records the historical credential remediation and open development-tool advisories. The hosted deployment gate includes write-abuse monitoring and access verification [5]. ZAP and hosted smoke were unavailable during preparation.

## 6. Conclusion and future development

The project demonstrates database-backed rental workflows and a reproducible local security baseline. The tests show the value of checking object-level access and preserving assertions when request parsing changes. Deployment still requires scoped Atlas credentials, verified managed media, protected preview results and public release approval. Future scope includes jobs, tradespeople, local services, student support and community contacts.

**For the student to complete:** explain individual decisions and lessons using your own experience, confirm contribution claims against GitHub history, and confirm course requirements before submission. The original foundation and its required attribution are recorded in the repository [6].

## References and appendices

See the [IEEE references](references.md).

- Appendix A. [Requirements traceability](requirements-traceability.md)
- Appendix B. [Functional testing](functional-testing.md)
- Appendix C. [Architecture and trust boundaries](architecture.md) and [STRIDE](threat-model.md)
- Appendix D. [Vulnerability register](vulnerability-register.md) and [scanner evidence](evidence/sast/results.md)
- Appendix E. [Screenshot evidence and capture instructions](evidence/README.md)
- Appendix F. [Assessment checklist](assessment-checklist.md) and [video script](video-script.md)

## Export

Use this Markdown file as the editable master. Render the Mermaid blocks in GitHub, save the diagrams as images using a local Mermaid renderer, then insert them and the selected screenshots in a document editor. With Pandoc installed, convert the reviewed Markdown using `pandoc final-report.md -o final-report.docx`. Insert any final diagrams and appendices in Word or LibreOffice, update the contents page, and use its PDF export. Review page breaks, references and links in both outputs.
