# Available features

Reviewed: 2026-12-21. Status is based on source inspection. **Implemented** means the code contains the UI/backend flow; it does not imply runtime verification. **API only** means no corresponding control was found in the UI. **Partial** and **placeholder** identify limits that affect usage.

## Visitor and buyer features

| Feature | Status | Behavior and limits | Main source |
| --- | --- | --- | --- |
| Homepage announcement | Implemented | Configurable text, optional link, and active flag | [Homepage](../app/page.tsx) |
| Hero banner | Implemented | CMS-managed multi-slide carousel with automatic rotation, dots, CTA and image controls | [Hero carousel](../components/shared/HeroCarousel.tsx), [CMS](../components/shared/AdminCmsClient.tsx) |
| Category navigation | Implemented | Up to 10 active categories, ordered by display order/name | [Homepage](../app/page.tsx) |
| Featured/latest listings | Implemented | Up to 4 active featured products and 8 newest active products | [Homepage](../app/page.tsx) |
| Service cards, FAQs, testimonials | Implemented | Database-backed content; FAQs expand using native details elements | [Homepage](../app/page.tsx) |
| Product search | Implemented | Web page and API search product names against MySQL-backed Prisma queries | [Catalog page](../app/products/page.tsx), [API](../app/api/products/route.ts) |
| Category, brand, condition filters | Implemented | Sidebar links and URL parameters are available across desktop and mobile layouts | [Catalog page](../app/products/page.tsx) |
| Price range | Implemented | Visible min/max price controls submit with the other active filters | [Catalog page](../app/products/page.tsx) |
| Sorting and filter removal | Implemented | Newest, ascending price, descending price; active filter chips and clear-all | [Catalog page](../app/products/page.tsx) |
| Product details | Implemented | Image thumbnail selection, price, condition, warranty, seller information, grouped specifications | [Detail component](../components/shared/ProductDetailClient.tsx) |
| Related listings | Implemented | Up to 4 other active products in the same category; server page only | [Detail page](../app/products/[slug]/page.tsx) |
| Purchase enquiry | Implemented | Guest enters name, email, phone, address; creates a pending order; UI always sends quantity 1 | [Detail component](../components/shared/ProductDetailClient.tsx), [API](../app/api/enquiry/route.ts) |
| WhatsApp enquiry | Implemented | Opens a prefilled link to the configured platform support number | [Detail component](../components/shared/ProductDetailClient.tsx) |
| About page | Implemented | Static informational content | [About](../app/about/page.tsx) |
| Contact form | Implemented | Persists validated messages through `/api/contact`; support delivery remains a separate outbound integration | [Contact](../app/contact/page.tsx), [API](../app/api/contact/route.ts) |
| Newsletter signup | Implemented | Persists/upserts normalized subscribers through `/api/newsletter` | [Newsletter form](../components/shared/NewsletterForm.tsx), [API](../app/api/newsletter/route.ts) |
| Responsive navigation | Implemented | Desktop navigation, mobile menu/bottom navigation, account links | [Layout components](../components/layout) |

## Accounts and vendor workspace

| Feature | Status | Behavior and limits | Main source |
| --- | --- | --- | --- |
| Vendor registration | Implemented | Name, email, password, business name, phone, optional address; automatically starts session; initially unverified | [Register API](../app/api/auth/register/route.ts) |
| Login/logout/session restoration | Implemented | Admin/vendor/staff login UI, cookie session, current-user refresh, logout | [Auth context](../context/AuthContext.tsx), [Auth APIs](../app/api/auth) |
| Role-specific route access | Implemented | Admin (owner), vendor, and staff routes/APIs are exclusive | [Middleware](../middleware.ts) |
| Owner-created staff accounts | Implemented | Owner creates password-protected staff users from the Tasks & Reports panel; staff cannot self-register | [Staff API](../app/api/admin/staff/route.ts), [Tasks panel](../components/shared/AdminTasksClient.tsx) |
| Owner task assignment | Implemented | Owner defines a named website action, instructions, priority and due date, then assigns it to one staff user | [Tasks panel](../components/shared/AdminTasksClient.tsx), [Task API](../app/api/admin/tasks/route.ts) |
| Staff task workspace | Implemented | Staff sees only assigned tasks and can update status and submit progress notes/time spent | [Staff workspace](../components/shared/StaffTasksClient.tsx), [Staff API](../app/api/staff/tasks) |
| Owner action reports | Implemented | Owner sees task status, assignee, report history, notes, timestamps and minutes spent | [Tasks panel](../components/shared/AdminTasksClient.tsx), [Reports API](../app/api/admin/reports/route.ts) |
| Vendor metrics | Implemented | Counts drafts, submitted, approved, and needs-changes submissions for the current vendor | [Dashboard](../app/vendor/page.tsx) |
| Submit a device | Implemented | Choose active category, load schema/mapped active brands, enter expected price, remarks, images, dynamic specifications | [Submit component](../components/shared/VendorSubmitClient.tsx) |
| Dynamic input validation | Implemented | Client-side Zod plus server-side required/type/option validation against the category schema | [Dynamic form](../components/pim/DynamicForm.tsx), [Submission API](../app/api/vendor/submissions/route.ts) |
| Images | Implemented with limits | URL entry or local image selection/drag-drop converted to base64; stored in JSON, no object-storage upload endpoint | [Image input](../components/ui/ImageUpload.tsx) |
| Save draft | Implemented | Dynamic submission form has separate submit-for-review and save-draft actions | [Submit component](../components/shared/VendorSubmitClient.tsx) |
| Submission list and review history | Implemented | Own submissions with status badges, details drawer, remarks and approval logs | [Submissions component](../components/shared/VendorSubmissionsClient.tsx) |
| Edit/resubmit | Implemented | Edit drawer now loads the vendor-scoped product configuration and backend validates ownership/status | [Submissions component](../components/shared/VendorSubmissionsClient.tsx), [API](../app/api/vendor/submissions/[id]/route.ts) |
| Business profile editing | Implemented | Name, business name, phone, address; email/verification are not editable here | [Profile component](../components/shared/VendorProfileForm.tsx) |

There is no buyer registration role, vendor order-management screen, vendor sales report, earnings ledger, or payout flow. Vendor verification is a stored flag and UI indicator, not a submission eligibility requirement.

## Administrator features

| Feature | Status | Behavior and limits | Main source |
| --- | --- | --- | --- |
| Dashboard | Implemented | Active products, submitted reviews, total enquiries, vendors, latest 5 submitted reviews | [Dashboard](../app/admin/page.tsx) |
| Category management | Implemented | Create/edit/delete name, slug, image URL, display order, active flag | [PIM workspace](../components/shared/PimWorkspaceClient.tsx) |
| Brand management | Implemented | Create/edit/delete brand and map to multiple categories | [PIM workspace](../components/shared/PimWorkspaceClient.tsx) |
| Category field builder | Implemented | Add/remove fields, groups, order, required flag, options, placeholder, help text; same-name addition replaces a field | [PIM workspace](../components/shared/PimWorkspaceClient.tsx) |
| Conditional fields | Implemented | Builder exposes equals, not-equals and contains operators; renderer evaluates the saved rules | [PIM workspace](../components/shared/PimWorkspaceClient.tsx), [Dynamic form](../components/pim/DynamicForm.tsx) |
| Template application | Implemented | Existing template replaces local schema fields; separate Save action persists changes | [PIM workspace](../components/shared/PimWorkspaceClient.tsx) |
| Template creation/deletion | Implemented | PIM workspace saves the current field set as a named template and provides deletion controls | [PIM workspace](../components/shared/PimWorkspaceClient.tsx), [Template APIs](../app/api/admin/templates) |
| Submission review | Implemented | Filter list, inspect specifications/images/history, comment, mark under review/needs changes/rejected/approved | [Review component](../components/shared/AdminSubmissionsClient.tsx) |
| Publish approved listing | Implemented | Sets title, retail price, condition, warranty, featured flag; copies vendor data into public product | [Review API](../app/api/admin/vendor-submissions/[id]/route.ts) |
| Retail markup suggestion | Implemented | UI suggests rounded expected price multiplied by 1.1; admin can change it; unrelated to stored platform fee | [Review component](../components/shared/AdminSubmissionsClient.tsx) |
| Catalog activation/featuring/deletion | Implemented | Admin product table toggles active/featured and deletes listings | [Products component](../components/shared/AdminProductsClient.tsx) |
| Broader product editing | API only | Name, selling price, inventory, warranty, condition, SEO also accepted by product update API | [Product API](../app/api/admin/products/[id]/route.ts) |
| Enquiry/order management | Implemented | Buyer/item details and manual pending/confirmed/ready/delivered/cancelled status changes | [Orders component](../components/shared/AdminOrdersClient.tsx) |
| User directory and verification | Implemented | View users and toggle vendor verification | [Users component](../components/shared/AdminUsersClient.tsx) |
| Tasks & reports panel | Implemented | Owner creates staff, assigns clearly-defined operational actions, changes task status, and oversees staff reports | [Owner panel](../app/admin/tasks/page.tsx) |
| User role changes | API only | Update user role; existing session claims are not refreshed by that operation | [Users API](../app/api/admin/users/[id]/route.ts) |
| Homepage CMS | Implemented | Edit announcement, add/remove hero slides, manage services, FAQs, testimonials and featured selections | [CMS component](../components/shared/AdminCmsClient.tsx) |
| Service/featured content configuration | Implemented | CMS controls edit services and select featured categories/products; homepage queries honor those selections | [CMS component](../components/shared/AdminCmsClient.tsx), [Homepage](../app/page.tsx) |
| Global settings | Implemented | Saves contact details, platform fee and maintenance mode; maintenance guard protects the public storefront while leaving workspaces available | [Settings component](../components/shared/AdminSettingsForm.tsx), [Maintenance guard](../components/providers/MaintenanceGuard.tsx) |

The schema model supports 12 field types: `text`, `textarea`, `number`, `dropdown`, `checkbox`, `radio`, `switch`, `date`, `image`, `file`, `multiselect`, `tags`. The field-builder dropdown exposes 11, omitting `file`. The renderer treats `file` as an image input, so arbitrary document uploads are not implemented. Image input limits are client-side only.

## Page map

| Page | Audience | Purpose |
| --- | --- | --- |
| `/` | Public | Homepage/catalog discovery |
| `/products` | Public | Search/filter/sort catalog |
| `/products/[slug]` | Public | Product details and enquiry |
| `/about` | Public | Company information |
| `/contact` | Public | Contact information and persisted contact form |
| `/auth/login` | Public | Login; optional `role` query parameter selects UI mode |
| `/auth/register` | Public | Vendor onboarding |
| `/vendor` | Vendor | Submission metrics |
| `/vendor/submit` | Vendor | New submission |
| `/vendor/submissions` | Vendor | Own submissions and edit/detail drawer |
| `/vendor/profile` | Vendor | Profile settings |
| `/admin` | Admin | Operational metrics |
| `/admin/pim` | Admin | Categories, brands, category schemas, template application |
| `/admin/vendor-submissions` | Admin | Review queue |
| `/admin/products` | Admin | Public listing controls |
| `/admin/orders` | Admin | Enquiries and fulfilment status |
| `/admin/users` | Admin | User directory/vendor verification |
| `/admin/tasks` | Admin/Owner | Create staff accounts, assign website actions, and oversee reports |
| `/admin/cms` | Admin | Homepage content |
| `/admin/settings` | Admin | Store settings |
| `/staff` | Staff | View assigned tasks and submit action reports |

A custom not-found screen is also present; it is not counted as a page route.

## Workflow rules and known boundaries

- Submission statuses: `draft`, `submitted`, `under_review`, `approved`, `rejected`, `needs_changes`. Vendors can edit only drafts and items needing changes. Admin review accepts any of its four review statuses without checking the previous status.
- Approval creates/updates the listing with `active` status. Any other review status deletes its associated public listing. Reapproval regenerates the slug and can create a new product ID if the old listing was deleted.
- Order statuses: `pending`, `confirmed`, `ready`, `delivered`, `cancelled`. The API permits any allowed status without enforcing a transition sequence.
- Enquiries reserve/decrement inventory transactionally, and cancelling/reopening orders restores or reserves stock. There is still no payment, email, SMS, or vendor notification integration.
- No pagination exists in list APIs or main list pages. Dashboard/homepage limits are fixed local query limits.
- Category/brand/product deletes have no cascade/reference guards. A deleted category can break detail code that dereferences populated category data; deleted products can leave orders with missing product references.
- Product pages emit stored SEO title/description through `generateMetadata`, with the root metadata as the global fallback.
- The seed utility replaces users, categories, brands, schemas, templates, submissions, products, homepage content, and settings. It does not clear orders. Its public endpoint is an operational issue, not a normal storefront feature.

See [API contract](API_CONTRACT.md) for exact request/response behavior and [summary](PROJECT_SUMMARY.md) for the architecture and review scope.
