# API contract

Reviewed: 2026-12-21. This documents current source behavior, including inconsistencies. It is not a proposed redesign or a runtime-tested guarantee.

## Conventions and authentication

- Base URL: the application's origin; all routes below include `/api`. There is no API version prefix.
- Send JSON bodies with `Content-Type: application/json`. No multipart upload endpoint exists.
- Most responses use `{ "success": true, ... }` or `{ "success": false, "message": "..." }`. A `message` is included in successful mutations, but normally omitted from GET responses.
- Unless specified, success is HTTP 200. Create operations noted below return 201. GET logout returns a redirect instead of JSON.
- Every database-backed operation can return 500 on database, cast, parsing, or unexpected validation errors. Body validation is mostly manual truthiness checks; invalid JSON and malformed ObjectIds generally reach the 500 handler, not a standardized 400 response.
- Prisma IDs serialize as strings, dates as ISO timestamps, and JSON fields as objects/arrays. Responses preserve the existing `_id` compatibility shape and may include `__v`-style compatibility fields only where present; they are not normalized DTOs.
- List endpoints return complete matching arrays; there are no page, limit, cursor, or total-page parameters. The public product list alone adds `count`.
- Authenticated requests use the `token` cookie set by registration/login. Sessions last seven days. Cookie attributes: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production. There is no Bearer-token contract or refresh endpoint.
- `/api/admin/*` requires an admin session (the owner role); `/api/vendor/*` requires a vendor session; `/api/staff/*` requires a staff session. Roles are exclusive. Middleware supplies downstream identity headers; clients should not supply those headers as credentials.
- Protected endpoints return 401 for missing/invalid/expired sessions and 403 for the wrong role. These common failures apply to every admin/vendor/staff operation below in addition to its listed errors.
- `/api/auth/me` is intended as the current-session endpoint. It also trusts an incoming identity header in the current implementation despite being outside the protected matcher; that trust boundary needs correction. Use the session cookie for normal integration.
- Role changes do not invalidate or reissue previously created session tokens. Protected-route authorization uses the role in the existing token.

Typical error response:

```json
{ "success": false, "message": "Product not found." }
```

In the tables, response objects show exact top-level data keys; names such as `Product` refer to the shapes below. `message` means a descriptive string. No documented PUT operation should be assumed to have uniform replacement semantics: each one behaves as specified.

## Shared response/data shapes

These TypeScript-style shapes describe normal stored documents, not strict request validators. `Doc` metadata is present on persisted root documents; populated references can be null after referenced records are deleted.

```ts
type Id = string;
type JsonValue = null | boolean | number | string | JsonValue[]
  | { [key: string]: JsonValue };
type Doc = { _id: Id; createdAt: string; updatedAt: string; __v?: number };
type Role = 'admin' | 'vendor' | 'staff';
type Condition = 'like_new' | 'good' | 'fair';
type SubmissionStatus = 'draft' | 'submitted' | 'under_review'
  | 'approved' | 'rejected' | 'needs_changes';
type ReviewStatus = 'under_review' | 'needs_changes' | 'rejected' | 'approved';
type OrderStatus = 'pending' | 'confirmed' | 'ready' | 'delivered' | 'cancelled';

type VendorDetails = {
  businessName: string; phone: string; address: string; isVerified: boolean;
};
type User = Doc & {
  name: string; email: string; role: Role; vendorDetails?: VendorDetails;
}; // passwordHash is excluded by user/profile response handlers
type UserSummary = {
  id: Id; name: string; email: string; role: Role; vendorDetails?: VendorDetails;
}; // registration, login, profile PUT, admin user PUT

type Category = Doc & {
  name: string; slug: string; image: string; displayOrder: number; isActive: boolean;
};
type CategoryRef = { _id: Id; name: string; slug: string; image?: string };
type BrandRef = { _id: Id; name: string; slug: string; image?: string };
type VendorRef = {
  _id: Id; name: string; email?: string; vendorDetails?: VendorDetails;
};
type Brand = Doc & {
  name: string; slug: string; categories: (Id | CategoryRef | null)[];
  image: string; isActive: boolean;
};
type SchemaField = {
  _id?: Id;
  name: string; label: string;
  type: 'text' | 'textarea' | 'number' | 'dropdown' | 'checkbox' | 'radio'
    | 'switch' | 'date' | 'image' | 'file' | 'multiselect' | 'tags';
  placeholder?: string; required: boolean; options?: string[];
  defaultValue?: JsonValue; displayOrder: number; helpText?: string;
  isConditional?: boolean; groupName?: string;
  conditions?: {
    _id?: Id; dependsOn: string;
    operator: 'equals' | 'not_equals' | 'contains'; value: JsonValue;
  }[];
};
type CategorySchema = Doc & { categoryId: Id; fields: SchemaField[] };
type EmptyCategorySchema = { categoryId: Id; fields: [] };
type FieldTemplate = Doc & { name: string; description: string; fields: SchemaField[] };
type ApprovalLog = {
  _id?: Id; status: SubmissionStatus; updatedBy: Id;
  updatedAt: string; comment: string;
};
type VendorProduct = Doc & {
  vendorId: Id | VendorRef | null;
  categoryId: Id | CategoryRef | null;
  brandId: Id | BrandRef | null;
  status: SubmissionStatus; expectedPrice: number;
  dynamicValues: Record<string, JsonValue>; images: string[];
  visitLocation: string | null; preferredVisitDate: string; preferredVisitTime: string;
  remarks: string; approvalHistory: ApprovalLog[];
};
type Product = Doc & {
  vendorProductId: Id; vendorId: Id | VendorRef | null;
  categoryId: Id | CategoryRef | null; brandId: Id | BrandRef | null;
  name: string; slug: string; sellingPrice: number; expectedPrice: number;
  dynamicValues: Record<string, JsonValue>; images: string[];
  status: 'active' | 'inactive'; isFeatured: boolean; inventory: number;
  warranty: string; condition: Condition;
  seo?: { title: string; description: string };
};
type BuyerInfo = { name: string; email: string; phone: string; address: string };
type OrderProductRef = {
  _id: Id; name: string; slug: string; images: string[];
  sellingPrice: number; condition: Condition;
};
type Order = Doc & {
  buyerInfo: BuyerInfo;
  items: { _id?: Id; productId: Id | OrderProductRef | null;
    price: number; quantity: number }[];
  totalAmount: number; status: OrderStatus;
};
type HomepageContent = Doc & {
  heroSlides: { _id?: Id; title: string; subtitle: string;
    ctaText: string; ctaLink: string; image: string }[];
  featuredCategories: Id[]; featuredProducts: Id[];
  services: { _id?: Id; title: string; description: string; iconName: string }[];
  faqs: { _id?: Id; question: string; answer: string }[];
  testimonials: { _id?: Id; name: string; role: string; comment: string;
    rating: number; avatarUrl?: string }[];
  announcement: { text: string; isActive: boolean; link?: string };
};
type Settings = Doc & {
  siteName: string; contactEmail: string; contactPhone: string;
  whatsappNumber: string; businessAddress: string;
  platformFeePercent: number; maintenanceMode: boolean;
};
```

Field schema defaults: `required=false`, `displayOrder=0`, `groupName="General"`, `isConditional=false`, empty placeholder/help text, and condition operator `equals`. `name`, `label`, and `type` are required by the application schema. Submission writes validate required fields, numeric values, and dropdown/radio options against the selected category schema.

## Authentication: 5 operations

| Method and path | Access | Input | Success | Additional errors |
| --- | --- | --- | --- | --- |
| `POST /api/auth/register` | Public | Required: `name`, `email`, `password`, `businessName`, `phone` strings. Optional: `address` string | 201 `{success:true,user:UserSummary,message}`; sets session cookie | 400 missing required values or email already registered |
| `POST /api/auth/login` | Public | Required: `email`, `password` strings | 200 `{success:true,user:UserSummary,message}`; sets session cookie | 400 missing values; 401 invalid credentials |
| `GET /api/auth/me` | Current session intended | Cookie, no body | 200 `{success:true,user:User}` | 401 not authenticated; 404 user missing |
| `POST /api/auth/logout` | Public | No body | 200 `{success:true,message}`; deletes cookie | No route-level error handler |
| `GET /api/auth/logout` | Public | No body | 307 redirect to `/auth/login` at `NEXT_PUBLIC_APP_URL` or `http://localhost:3000`; deletes cookie | No JSON contract |

Registration always creates a vendor with `isVerified=false`; clients cannot register an admin by sending a role. Address defaults to an empty string. The server checks required values but has no explicit email-format or password-length validation. Do not infer UI validators are enforced by these handlers. If no admin account exists and `OWNER_EMAIL` plus `OWNER_PASSWORD` (minimum 12 characters) are configured server-side, the login handler creates the first admin/owner account before checking credentials. Remove the bootstrap password after creation.

## Public catalog, enquiries, contact, newsletter and site status: 6 operations

### `GET /api/products`

Access: public. Success: `{success:true,count:number,products:Product[]}`. Only `active` products are included.

| Optional query | Behavior |
| --- | --- |
| `search` | Case-insensitive product-name search in the Prisma/MySQL repository |
| `category` | Resolves slug first, otherwise accepts a 24-character hex ID; unrecognized non-ID slug is ignored |
| `brand` | Same resolution behavior as category |
| `condition` | Exact condition match; expected values `like_new`, `good`, `fair`; no explicit enum rejection |
| `minPrice` | Inclusive lower bound on `sellingPrice`, converted using `Number` |
| `maxPrice` | Inclusive upper bound on `sellingPrice`, converted using `Number` |
| `sort` | `price_asc`, `price_desc`; any other value/omission sorts newest first |
| `featured` | Only the exact string `true` restricts to featured products; `false` does not filter out featured products |

Populates category and brand with `_id,name,slug,image`; vendor with `_id,name,vendorDetails`. It returns the rest of the Product document without a projection, including `expectedPrice` and internal reference IDs. `vendorDetails` includes business contact/address fields. The catalog query filters active products; inventory is enforced when an enquiry is submitted.

The `/products` server page does not call this API: it uses regex name search, slug-only category/brand resolution, and does not implement the `featured` query. API and page search results can differ.

### `GET /api/products/{slug}`

Access: public. Required path: product slug.

- 200: `{success:true,product:Product,schemaFields:SchemaField[]}`.
- 404: product missing or inactive.
- Uses the same reference projections as the public list. An absent category schema produces `schemaFields:[]`.
- Related products and support settings are queried by the server-rendered detail page; they are not included here.
- A deleted populated category can cause the handler to fail with 500 while accessing its ID.

### `POST /api/enquiry`

Access: public. Request:

```json
{
  "buyerInfo": {
    "name": "Example Buyer",
    "email": "buyer@example.com",
    "phone": "9876543210",
    "address": "Example delivery address"
  },
  "productId": "507f1f77bcf86cd799439011",
  "quantity": 1
}
```

- Required: `buyerInfo` with all four truthy fields and `productId`. Quantity is optional.
- Quantity becomes `Number(quantity)` when truthy and positive, otherwise 1. Integer-only quantities are not enforced.
- 201: `{success:true,order:Order,message}`. The created order has one item, copies its price from the current product, sets `totalAmount = sellingPrice * quantity`, and uses `status:"pending"`.
- 400: missing buyer fields/product ID. 404: product missing or inactive.
- The server checks available inventory and reserves/decrements it in the same MySQL transaction that creates the order. There is no payment, email, SMS, or vendor notification integration; follow-up remains manual.

### `POST /api/contact`

Access: public. Request body: `{name:string,email:string,subject:string,message:string}`. All fields are required. On success it creates a `ContactMessage` record and returns HTTP 201 `{success:true,messageId:string,message}`. Invalid/missing fields return 400; persistence failures return 500.

### `POST /api/newsletter`

Access: public. Request body: `{email:string}`. The email is normalized to lowercase and validated with a basic email pattern. Success upserts an active `NewsletterSubscriber` and returns HTTP 201 `{success:true,message}`. Invalid email returns 400; persistence failures return 500.

### `GET /api/site-status`

Access: public. Returns `{success:true,maintenanceMode:boolean,siteName:string}`. The route fails open with `maintenanceMode:false` if the settings lookup is unavailable. The client maintenance guard uses this endpoint for public pages; admin, vendor and authentication workspaces bypass the guard.

## Owner and staff task operations: 9 operations

The existing `admin` account is the owner/control role for this workflow. Owner requests require the admin session; staff requests require the staff session created by an owner. Website actions are represented by a task with an explicit `actionType` such as `catalog_review`, `product_data`, `inventory_check`, `order_follow_up`, `vendor_onboarding`, `customer_support`, or `general`.

| Method and path | Access | Input | Success |
| --- | --- | --- | --- |
| `GET /api/admin/staff` | Owner | None | `{success:true,staff:StaffSummary[]}` |
| `POST /api/admin/staff` | Owner | `{name,email,password}`; password minimum is 6 characters | 201 `{success:true,staff:StaffSummary,message}`; duplicate email is 409 |
| `GET /api/admin/tasks` | Owner | None | `{success:true,tasks:Task[]}` including assignee, creator and report history |
| `POST /api/admin/tasks` | Owner | `{title,assignedToId,description?,actionType?,priority?,dueDate?}` | 201 `{success:true,task:Task,message}`; assignee must have role `staff` |
| `PUT /api/admin/tasks/{id}` | Owner | Any of `title`, `description`, `actionType`, `status`, `priority`, `dueDate`, `assignedToId` | `{success:true,task:Task}` |
| `DELETE /api/admin/tasks/{id}` | Owner | None | `{success:true,message}`; task reports are cascaded |
| `GET /api/admin/reports` | Owner | None | `{success:true,reports:TaskReport[]}`; newest 200 reports |
| `GET /api/staff/tasks` | Staff | None | `{success:true,tasks:Task[]}` scoped to the logged-in staff user |
| `PUT /api/staff/tasks/{id}` | Staff | `{status,note?,minutesSpent?}` | `{success:true,updatedTask,createdReport,message}`; task must belong to the logged-in staff user |

`Task.status` is one of `assigned`, `in_progress`, `completed`, `blocked`, `cancelled`; priority is `low`, `medium`, `high`, or `urgent`. A staff update atomically changes the task and appends a `TaskReport`, so the owner has an auditable history rather than only the latest status.

## Vendor APIs: 7 operations

All require the vendor role. Submission GET/PUT queries are scoped to the current vendor; an item owned by someone else yields 404.

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/vendor/profile` | None | `{success:true,user:User}` | 404 profile missing |
| `PUT /api/vendor/profile` | Optional `name`, `businessName`, `phone`, `address` strings | `{success:true,user:UserSummary,message}` | 404 profile missing |
| `GET /api/vendor/product-config` | Required query `categoryId` | `{success:true,schema:CategorySchema\|EmptyCategorySchema,brands:Brand[]}` | 400 missing category ID |
| `GET /api/vendor/submissions` | None | `{success:true,submissions:VendorProduct[]}` | Common failures only |
| `POST /api/vendor/submissions` | Submission payload below | 201 `{success:true,submission:VendorProduct,message}` | 400 missing category, brand, expected price, or visit details |
| `GET /api/vendor/submissions/{id}` | Required path submission ID | `{success:true,submission:VendorProduct}` | 404 missing/not owned |
| `PUT /api/vendor/submissions/{id}` | Required path ID; editable submission fields below | `{success:true,submission:VendorProduct,message}` | 404 missing/not owned; 400 current status not draft/needs_changes or missing visit details on resubmission |

Profile PUT changes name/business name/phone only when truthy. Address changes when provided, including an empty string. It does not change email, password, role, or verification. The session token is not reissued.

Product configuration returns active brands whose `categories` array includes `categoryId`, sorted by name, with unpopulated category IDs. Missing schema returns `{categoryId,fields:[]}`. It does not verify that the category exists or is active.

Submission list sorts by `createdAt` descending. List and single GET populate category/brand `_id,name,slug`; create/update responses retain reference IDs. `vendorId` and history `updatedBy` remain IDs.

Submission payload:

```ts
{
  categoryId: Id;                  // required on POST
  brandId: Id;                     // required on POST
  expectedPrice: number;           // required property on POST; Number(...) conversion
  dynamicValues?: Record<string, JsonValue>;
  images?: string[];               // external URLs or data URLs
  remarks?: string;
  visitLocation: string;           // required on POST; editable on PUT
  preferredVisitDate: string;      // required on POST; YYYY-MM-DD
  preferredVisitTime: string;      // required on POST; HH:mm
}
```

POST defaults `dynamicValues={}`, `images=[]`, `remarks=""` and always creates a `submitted` listing. Visit location, preferred date, and preferred time are required. It appends an initial history entry attributed to the vendor.

PUT permits only current `draft`/`needs_changes` submissions. Truthy category/brand values replace references; provided expectedPrice is converted to a number; truthy dynamicValues/images replace the entire fields; provided remarks may clear remarks. Only `status:"submitted"` changes status; other values retain the current status. A status change adds a history entry. Visit location/date/time are required when resubmitting and may be edited on PUT.

Neither operation validates dynamicValues against CategorySchema, requires an image, checks positive price, checks category/brand existence or mapping, or requires a verified vendor. New-submission UI checks are stricter. The edit UI currently uses admin-only configuration routes instead of the vendor configuration endpoint, so its data loading fails for vendor sessions.

## Admin PIM APIs: 13 operations

All require the admin role.

### Categories

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/categories` | None | `{success:true,categories:Category[]}`, sorted displayOrder/name ascending | Common failures only |
| `POST /api/admin/categories` | Category payload | 201 `{success:true,category:Category,message}` | 400 missing name/slug or duplicate slug |
| `PUT /api/admin/categories/{id}` | Path ID + category payload | `{success:true,category:Category,message}` | 400 missing name/slug or duplicate slug; 404 missing category |
| `DELETE /api/admin/categories/{id}` | Path ID | `{success:true,message}` | 404 missing category |

Payload: `{name:string,slug:string,image?:string,displayOrder?:number,isActive?:boolean}`. Both POST and PUT require truthy name/slug. Omitted image resets to `""`, displayOrder to 0, and isActive to true, including on PUT. Number/Boolean coercion is applied. All categories are listed, including inactive ones. Delete affects only the category record; it does not repair dependent schemas, brands, submissions, or products.

### Brands

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/brands` | None | `{success:true,brands:Brand[]}`, sorted name ascending | Common failures only |
| `POST /api/admin/brands` | Brand payload | 201 `{success:true,brand:Brand,message}` | 400 missing name/slug or duplicate slug |
| `PUT /api/admin/brands/{id}` | Path ID + brand payload | `{success:true,brand:Brand,message}` | 400 missing name/slug or duplicate slug; 404 missing brand |
| `DELETE /api/admin/brands/{id}` | Path ID | `{success:true,message}` | 404 missing brand |

Payload: `{name:string,slug:string,categories?:Id[],image?:string,isActive?:boolean}`. Both POST and PUT require name/slug. Omitted categories resets to `[]`, image to `""`, and isActive to true. GET includes inactive brands and populates categories with `_id,name,slug`; writes return IDs. Category existence and mapping integrity are not checked. Deletion does not cascade.

### Category schemas

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/schemas` | Required query `categoryId` | `{success:true,schema:CategorySchema\|EmptyCategorySchema}` | 400 missing category ID |
| `POST /api/admin/schemas` | `{categoryId:Id,fields:SchemaField[]}` | `{success:true,schema:CategorySchema,message}` | 400 missing category ID or fields not an array |

GET returns `{categoryId,fields:[]}` if no schema exists. POST sorts fields by `(displayOrder || 0)`, replaces the fields array, and upserts one schema for that category. Even creation returns 200. There is no schema DELETE handler. The route does not verify category existence, unique field names, conditional dependency validity, or full field definitions before upsert.

### Field templates

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/templates` | None | `{success:true,templates:FieldTemplate[]}`, sorted name ascending | Common failures only |
| `POST /api/admin/templates` | `{name:string,description?:string,fields:SchemaField[]}` | 201 `{success:true,template:FieldTemplate,message}` | 400 missing name/non-array fields or duplicate name |
| `DELETE /api/admin/templates/{id}` | Path ID | `{success:true,message}` | 404 missing template |

Creation defaults description to `""` and sorts fields by displayOrder. Model validation can reject malformed fields as 500. There is no PUT or single-template GET. Applying a template is a UI copy followed by category-schema POST; there is no template-application endpoint or ongoing inheritance.

## Admin review/catalog APIs: 5 operations

### `GET /api/admin/vendor-submissions`

Optional query: `status`. If supplied and truthy, performs an exact status match; otherwise excludes drafts. `status=all` is not a special value and normally yields no matches. An explicit `status=draft` can list drafts.

200: `{success:true,submissions:VendorProduct[]}`, sorted `updatedAt` descending. Populates vendor `_id,name,email,vendorDetails`, category `_id,name,slug`, brand `_id,name,slug`.

### `PUT /api/admin/vendor-submissions/{id}`

Request:

```ts
{
  status: ReviewStatus;
  comment?: string;
  name?: string;              // required when approved
  sellingPrice?: number;      // required/truthy when approved
  condition?: Condition;      // required/truthy when approved
  warranty?: string;
  isFeatured?: boolean;
  inventory?: number;
}
```

- 200: `{success:true,submission:VendorProduct,product:Product|null,message}` with unpopulated references.
- 400: invalid/missing review status, or missing truthy name/sellingPrice/condition for approval. 404: submission missing.
- Saves the submission status and a history entry first, including admin ID and provided comment or a generated status message.
- When approved, upserts a Product by `vendorProductId`, copies vendor/category/brand, expectedPrice, dynamicValues and images, and sets provided retail details. Defaults: `status="active"`, `isFeatured=false`, `inventory=1`, `warranty="No Warranty"`.
- Generates the slug from lowercase, hyphenated name plus the final six digits of the current millisecond timestamp. Every approval regenerates it. Uniqueness is enforced by the database, not guaranteed by that suffix.
- Generates SEO title/description; converts price/inventory with `Number` and featured with `Boolean`.
- For every non-approved review status, deletes the associated public Product and returns `product:null`.
- No prior-status transition rule or transaction spans submission and product changes. A later product failure can leave the submission saved even when the response is 500.

### Catalog maintenance

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/products` | None | `{success:true,products:Product[]}`, newest first | Common failures only |
| `PUT /api/admin/products/{id}` | Path ID; optional fields below | `{success:true,product:Product,message}` | 404 missing product |
| `DELETE /api/admin/products/{id}` | Path ID | `{success:true,message}` | 404 missing product |

GET includes active/inactive products, populating vendor `_id,name,email,vendorDetails`, category/brand `_id,name,slug`.

PUT fields: `name`, `sellingPrice`, `status`, `isFeatured`, `inventory`, `warranty`, `condition`, `seo:{title,description}`. Name/status/condition/seo update when truthy; sellingPrice/inventory are converted when not undefined; isFeatured is Boolean-coerced; warranty updates when provided. Other fields, including slug, images, dynamicValues, references, and expectedPrice, are ignored. There are no explicit enum/range checks and no `runValidators:true` option.

PUT does not update VendorProduct or regenerate slug/SEO from a new name. DELETE removes only Product, leaving the submission and order references intact.

## Admin orders/users APIs: 4 operations

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/orders` | None | `{success:true,orders:Order[]}`, newest first | Common failures only |
| `PUT /api/admin/orders/{id}` | `{status:OrderStatus}` | `{success:true,order:Order,message}` | 400 invalid/missing status; 404 missing order |
| `GET /api/admin/users` | None | `{success:true,users:User[]}`, sorted role then name | Common failures only |
| `PUT /api/admin/users/{id}` | `{role?:Role,isVerified?:boolean}` | `{success:true,user:UserSummary,message}` | 404 missing user; invalid model role can produce 500 |

Order GET populates item product references with `_id,name,slug,images,sellingPrice,condition`. Order PUT returns unpopulated product IDs and permits any valid status without transition restrictions. Neither operation changes inventory or sends notifications.

User GET excludes passwordHash. User PUT applies a truthy role, Boolean-coerces a supplied verification value if vendorDetails exists, and saves the user. It does not issue a new token, revoke sessions, enforce a last-admin rule, or change other profile fields. Verification controls in the current admin UI send only `isVerified`.

## Admin CMS/settings APIs: 4 operations

| Method and path | Input | Success | Additional errors |
| --- | --- | --- | --- |
| `GET /api/admin/cms` | None | `{success:true,content:HomepageContent}` | Common failures only |
| `POST /api/admin/cms` | CMS payload below | `{success:true,content:HomepageContent,message}` | No explicit 400 checks |
| `GET /api/admin/settings` | None | `{success:true,settings:Settings}` | Common failures only |
| `POST /api/admin/settings` | Settings payload below | `{success:true,settings:Settings,message}` | No explicit 400 checks |

Both resources use `findOne({})` and `findOneAndUpdate({},...,{upsert:true,new:true})`. There is no unique singleton key. GET creates a default document when absent, so these GETs can write to the database. Both POSTs return 200 even on creation.

CMS accepts these HomepageContent fields: `heroSlides`, `featuredCategories`, `featuredProducts`, `services`, `faqs`, `testimonials`, `announcement`. Supplied arrays replace arrays; this is not an item-level merge. Send complete intended sections. No handler-level required fields or array/item validation is performed, and update validators are not enabled. Testimonial rating 1–5 is a model constraint, not reliably checked by this update handler.

An empty CMS document has empty arrays and an inactive empty announcement. Hero item defaults are subtitle/image `""`, CTA text `"Shop Now"`, CTA link `"/products"`; service icon defaults to `"Truck"`; testimonial defaults are role `"Verified Buyer"`, rating 5, avatar `""`. The public homepage renders all hero slides through its carousel and honors non-empty CMS featured category/product selections.

Settings payload:

```ts
{
  siteName?: string;
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;
  businessAddress?: string;
  platformFeePercent?: number;
}
```

The handler validates platformFeePercent between 0 and 100 and accepts maintenanceMode. The storefront reads maintenanceMode through `/api/site-status`; admin and vendor workspaces remain available. When an approval request omits sellingPrice, the review API calculates one from expectedPrice and platformFeePercent. Defaults include siteName `ReMarket`, platformFeePercent 0, maintenanceMode false, and sample contact details.

## Seed utility: 2 operations

| Method and path | Access/input | Success | Failure |
| --- | --- | --- | --- |
| `GET /api/seed` | Currently public; no input | `{success:true,message}` | 500 `{success:false,message,error}` |
| `POST /api/seed` | Currently public; no input; delegates to GET | `{success:true,message}` | Same as GET |

**Destructive administrative utility:** these handlers require an admin session and clear/recreate users, categories, brands, category schemas, field templates, vendor submissions, products, homepage content, settings, orders, contact messages, and newsletter subscribers. Seeded data includes sample admin/vendor accounts, five categories, five brands, four field templates, five category schemas, five submissions, three public products, homepage content, and settings. Credential values are intentionally not documented. This route was not invoked during this review.

## Example integration sequence

Use an isolated test database for write operations. IDs below are illustrative; use actual IDs returned by the application.

```js
// Vendor session: same-origin fetch stores the HttpOnly session cookie.
const login = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'vendor@example.com', password: '<password>' })
}).then(r => r.json());

// Category IDs are supplied by the server-rendered vendor page.
const config = await fetch(
  '/api/vendor/product-config?categoryId=507f1f77bcf86cd799439012'
).then(r => r.json());

const submission = await fetch('/api/vendor/submissions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    categoryId: '507f1f77bcf86cd799439012',
    brandId: '507f1f77bcf86cd799439013',
    expectedPrice: 250,
    dynamicValues: { model: 'Example device', storage: '128GB' },
    images: ['https://example.com/device.jpg'],
    remarks: 'Includes charger',
    status: 'submitted'
  })
}).then(r => r.json());

// After separate admin review/approval, public catalog access needs no session.
const catalog = await fetch(
  '/api/products?category=smartphones&condition=good&sort=price_asc'
).then(r => r.json());
```

There are no separate public categories, brands, homepage, or settings JSON endpoints; public/server pages read those models directly. There are also no payment, cart, upload, password-reset, buyer-order-history, or vendor-order endpoints. Unsupported methods have no custom contract and are handled by the Next.js framework.

## Source map

- [All route handlers](../app/api)
- [Role middleware](../middleware.ts) and [session helper](../lib/auth.ts)
- [Database models](../models) and [connection helper](../lib/db.ts)
- [Client workflows](../components/shared) and [dynamic form behavior](../components/pim/DynamicForm.tsx)
- [Feature availability](FEATURES.md) and [project summary](PROJECT_SUMMARY.md)
