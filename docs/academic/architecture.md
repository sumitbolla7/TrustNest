# System design

The Next.js App Router serves React pages and same-origin JSON and multipart APIs. NextAuth v4 issues encrypted JWT sessions. MongoDB stores account and workflow state. Mongoose validates document shape, defines indexes and reuses a connection per warm process. Bundled WebP images serve the fictional catalogue. Configured deployments pass validated JPEG/PNG uploads to Cloudinary and optionally send account email through Resend. The Vercel and Atlas topology is planned.

## Figure 1. Deployment and trust boundaries

```mermaid
flowchart LR
  B[Untrusted browser] -->|HTTPS on Vercel| N[Next.js pages and API]
  N --> A[NextAuth and role checks]
  A -->|Scoped credentials over TLS on Atlas| D[(MongoDB)]
  N -->|Server-side credentials| C[Cloudinary]
  N -->|Server-side credentials| E[Optional Resend]
  G[GitHub and CI] -->|Reviewed manual preview| N
```

## Figure 2. Level 0 data flow

```mermaid
flowchart LR
  T[Tenant] -->|Search and requests| SYS((TrustNest))
  L[Landlord] -->|Listings and replies| SYS
  A[Administrator] -->|Moderation decisions| SYS
  SYS -->|Results and status| T
  SYS -->|Enquiries and status| L
  SYS -->|Queues and audit records| A
```

## Figure 3. Level 1 data flow

```mermaid
flowchart LR
  B[Browser] --> A[1 Account and session]
  B --> C[2 Catalogue and listing manager]
  B --> W[3 Tenant and landlord workflows]
  B --> M[4 Administrator moderation]
  A --> U[(Users and write counters)]
  C --> P[(Properties)]
  C --> I[Cloudinary]
  W --> X[(Conversations, requests, reports and notifications)]
  M --> U
  M --> P
  M --> X
  M --> Y[(Audit events)]
```

## Figure 4. Logical relationships

```mermaid
erDiagram
  USER ||--o{ PROPERTY : owns
  USER }o--o{ PROPERTY : bookmarks
  PROPERTY ||--o{ CONVERSATION : concerns
  CONVERSATION ||--o{ VIEWINGREQUEST : coordinates
  USER ||--o{ NOTIFICATION : receives
  PROPERTY ||--o{ SCAMREPORT : concerns
  USER ||--o{ AUDITEVENT : acts
```

These links describe application references. Demo properties can lack an owner. The MongoDB engine does not enforce foreign keys. Review `models/Property.js`, `models/User.js` and `models/Marketplace.js` for exact fields and indexes.

## Figure 5. Authentication and authorization

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as NextAuth
  participant R as Protected handler
  participant D as MongoDB
  B->>A: Credential form and CSRF token
  A->>D: Check rate bucket and retrieve account
  A->>A: Verify password and account eligibility
  A-->>B: Session cookie on success
  B->>R: Request with session
  R->>A: Resolve session
  A->>D: Reload role and session version
  R->>D: Query by object ID and permitted owner or participant
  R-->>B: Response or denial
```

## Figure 6. Listing, verification and report workflows

```mermaid
flowchart LR
  D[Landlord draft] --> P[Pending listing] --> M[Admin review] --> A[Active listing]
  L[Landlord verification request] --> V[Admin decision] --> U[Account status]
  T[Tenant scam report] --> Q[Moderation queue] --> R[Review outcome]
  M --> E[(Audit events)]
  V --> E
  R --> E
```

A same-origin web application avoids maintaining separate browser and API deployments. MongoDB supports embedded listing attributes and indexed references for cross-account workflows. Storage and email credentials stay behind the server boundary. See [requirements](requirements-traceability.md) for validation at each boundary.
