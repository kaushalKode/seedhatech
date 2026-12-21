# Project summary

Reviewed: 2026-12-21. This describes the checked-in source, not a live deployment or a successful end-to-end test.

SeedhaTech is a used-electronics marketplace with a configurable product information management (PIM) system. Vendors submit devices with category-specific specifications. Administrators (the owner role) review submissions, set retail details, publish approved products, create staff users, assign operational website tasks, and review staff action reports. Visitors browse the catalog and submit purchase enquiries, which are stored as orders for administrators to process manually.

The main implemented workflow is:

```mermaid
flowchart LR
  A[Admin configures categories, brands and fields] --> B[Vendor submits device]
  B --> C[Admin reviews submission]
  C --> D[Requests changes or rejects]
  D -->|Changes requested| B
  C -->|Approves and sets retail details| E[Public product listing]
  E --> F[Guest sends purchase enquiry]
  F --> G[Pending order]
  G --> H[Admin updates order status]
```

This is an enquiry-based marketplace MVP. It has no implemented cart, online payment, customer account, vendor payout, or shipping-provider integration.

## Documentation

- [Feature list](FEATURES.md): role-based capabilities, all pages, implementation status, and gaps.
- [API contract](API_CONTRACT.md): implemented HTTP operations across the API paths, including owner/staff task assignment and reporting.

## Technical structure

| Area | Current implementation |
| --- | --- |
| Application | Next.js 15.5.22 App Router, React 19.1.0, TypeScript |
| Styling and UI | Tailwind CSS 4, Lucide icons, shared drawers/modals/toasts |
| Persistence | MySQL through Prisma 6; checked-in schema and initial SQL migration |
| Authentication | Cookie-based JWT sessions; owner/admin, vendor and staff roles; bcrypt password hashing |
| Forms | React Hook Form and Zod; dynamic category-based forms |
| Reads | Server pages and API routes use the Prisma-backed repository adapters |
| Writes | Client components call Next.js API route handlers |
| Media | External image URLs or browser-generated base64 data URLs saved in documents |
| Surface area | 21 page routes, 37 API paths, 55 explicit HTTP handlers |

`app/` contains pages and APIs, `components/shared/` contains workflow screens, `components/pim/` renders dynamic forms, `prisma/` defines the MySQL schema/migration, `models/` exposes the Prisma-backed legacy-shaped repository adapters used by existing pages, `context/` manages browser authentication state, and `lib/` contains database, authentication, compatibility, and seed helpers. This is a single application rather than separate frontend/backend services.

## Core data relationships

| Model | Purpose and links |
| --- | --- |
| User | Admin/vendor identity and vendor business profile |
| Category | Catalog grouping and display ordering |
| Brand | Brand linked to multiple categories |
| CategorySchema | One dynamic specification schema per category |
| FieldTemplate | Reusable field definitions copied into category schemas |
| VendorProduct | Vendor submission, expected price, media, specifications, and review history |
| Product | Published listing linked to one submission, its vendor, category, and brand |
| Order | Buyer contact details, item price snapshots, quantity, total, and fulfilment status |
| HomepageContent | Homepage banners, services, FAQs, testimonials, and stored featured selections |
| Settings | Store/contact configuration and stored platform-fee/maintenance values |
| Task | Owner-defined website action assigned to one staff user, with status/priority/due date |
| TaskReport | Staff progress note, status, time spent and timestamp visible to the owner |

Submission data and public product data are separate. Approval copies submission data into a public listing. Subsequent edits are not automatically synchronized in both directions.

## Main findings

1. **The core catalog/review/enquiry flow is represented in both UI and backend.** Buyer enquiries are stored, but no notification service sends them to vendors automatically.
2. **The previously partial workflow paths are now wired.** Draft saving and vendor resubmission use vendor-scoped configuration, dynamic submissions are validated on the server, contact/newsletter data is persisted, CMS controls drive homepage selections, and inventory is reserved/restored with order state changes.
3. **The application remains an enquiry-based MVP.** Payments, outbound email/SMS, vendor notifications, shipping integrations, buyer accounts, and payout accounting are outside the current implementation.
4. **Product SEO metadata is now emitted from each product's stored SEO fields, with a generated fallback when those fields are empty.**
5. **The seed endpoint resets data.** It now requires an admin session and also clears orders, contact messages and newsletter subscribers. Use it only with a development database.

## Configuration and verification scope

The source references `DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, and `NODE_ENV`. `DATABASE_URL` is required by Prisma. `NEXT_PUBLIC_APP_URL` determines the GET logout redirect origin, defaulting to localhost. Environment-file values were not read or included in these documents.

The package exposes `dev`, `build`, `start`, and `lint` scripts. There is no configured test script or test suite in the reviewed source. The available lint command was run during this review and currently reports 145 errors and 79 warnings, primarily existing `no-explicit-any`, JSX entity-escaping, and unused-variable findings. `next.config.ts` ignores TypeScript and ESLint failures during builds, so a successful build alone would not establish type/lint correctness.

This review traced pages, components, all API handlers, middleware, Prisma schema/migration, repository adapters, and relevant helpers. Route coverage and local documentation links were checked mechanically. TypeScript compilation and the Next.js production build pass. No MySQL mutation, seed operation, or live API test was run because the configured local MySQL credentials were not verified. Earlier build/seed claims in `walkthrough.md` were not treated as current verification.
