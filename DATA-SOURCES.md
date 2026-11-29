# TrustNest data sources

| Source class | Current implementation |
| --- | --- |
| TrustNest owner submissions | MongoDB `properties`, screened through the moderator queue. Address and contact fields are excluded from public catalogue results. |
| Demonstration listings | 45 fictional fixtures in `config/demoListings.mjs`. Both catalogue fixtures and their guarded MongoDB equivalents carry demo labels. See [image credits](IMAGE_CREDITS.md). |
| Commercial providers | Outbound discovery links to [Daft.ie](https://www.daft.ie/homes-to-rent), [Rent.ie](https://www.rent.ie/) and [MyHome.ie](https://www.myhome.ie/). No authorized feed or republication permission is configured. |
| Official and charitable resources | Source cards for RTB, SEAI, Eircode, Threshold, Citizens Information, Garda, JobsIreland, Transport for Ireland, HSE and gov.ie. NCI accommodation guidance and government careers have dedicated entry points. |
| Service submissions | Applicant-supplied records in `localservices`. Public pages show only approved records. Approval indicates moderation, and the business website handles contact. |

Market insights use original [RTB reports](https://rtb.ie/data-insights/). Job applications stay on original provider sites. Published figures and individual vacancies are not mirrored. TrustNest does not sell placements or represent a provider partnership.

The checked date is the review date of the destination, not the update time of its underlying information. On Nov. 29, 2026 all three commercial providers returned HTTP 200. The local HEAD check confirmed JobsIreland and Transport for Ireland. Some official providers returned 403 to automated requests or timed out. Where official content could be confirmed separately, the card shows the review date. Citizens Information and the gov.ie homepage retain an unconfirmed automated reachability label.

Run `node scripts/check-discovery-links.mjs` for a manual review. It sends HEAD only to repository-configured HTTPS URLs on an exact domain allowlist. Redirects are reported and never followed by the script. The application does not accept a URL for server-side fetching. Approve provider additions in a reviewed source change.
