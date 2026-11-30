# Marketplace CRM

The owner enquiry workspace reuses MongoDB Conversation records. An enquiry stage is separate from the conversation's messaging status. The owner can use the board, table or list, search by owned property's title, filter by stage or page through records. Stage totals use a scoped MongoDB aggregation.

The workspace POST handler checks same origin, session, landlord role, ownership and the expected previous stage. It validates transitions against `utils/crm.mjs`, persists priority and follow-up, and records the latest 30 timeline entries. Moving to a viewing or application milestone requires the corresponding record. Other stage decisions reflect internal enquiry tracking. They do not create bookings or tenancies.

The tenant sees the stage of their conversation through the existing dashboard. The participant API projects public-to-participant fields and excludes owner notes, priority and follow-up. Administrator operations shows aggregate counts over a selected UTC date range and does not read message bodies or application statements.

Listing, verification, service and scam-report decisions still use the existing protected and audited administrator queues. This release has one editable CRM board. Separate support, external record and application boards, staff assignment and drag-and-drop are pending.
