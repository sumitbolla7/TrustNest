# Phase 13 handover

## Carried-forward work

Verified the existing service and property directories, local authentication, owner enquiry CRM and administrator operations. The enquiry board has three views, explicit transition validation, private notes and linked viewing and application milestones. Its connected regression verifies owner writes, tenant-visible stages and the exclusion of private notes from participant responses.

## Marketplace discovery

Search recognises Irish county names, selected towns, rental type, bedroom counts and budget phrases. It preserves unrecognised property keywords and uses allowlisted filters on MongoDB queries. Trade searches distinguish approved business submissions from nationwide sources. Jobs search returns source websites pending authorized vacancies.

The recommendation page ranks the 60 most recent public catalogue candidates and displays the actual matched attributes. Users edit and clear preferences in the URL. No preferences are saved to the database. Neighbourhood discovery covers the 26 counties plus Athlone, Drogheda and Dundalk and links to filtered listings and [official sources](../config/locations.mjs). No journey times or ratings are calculated.

## External blockers

Vercel still lacks `MONGODB_URI`, `NEXTAUTH_URL` and `NEXTAUTH_SECRET`. OAuth, email and managed uploads require their own provider settings. External accommodation and job portals remain exact discovery links pending redistribution permission. The public production alias remains on the previous release.

## Service quotations

Approved native providers can opt into quotations and manage requests at `/provider`. Customers submit a private request and track it at `/dashboard/quotes`. The workspace handler uses the existing origin, auth, input and write-limit controls, participant predicates and expected-stage updates. MongoDB stores integer euro cents, preferred and scheduled dates, and a bounded activity history. Connected tests exercised opt-in, wrong-owner denial, stale-stage denial, customer acceptance and appointment scheduling. [Provider guide](SERVICE-PROVIDER-GUIDE.md)

## Next implementation task

Implement durable owner follow-up reminders from the enquiry pipeline. Start with a per-enquiry reminder record uniquely keyed by owner and due date, then add an idempotent runner that creates one in-app notification per due reminder. Test two consecutive runner executions against a dedicated loopback database. Tasks, an appointment calendar, support tickets and CMS remain pending after that task.
