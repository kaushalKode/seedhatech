# SeedhaTech

SeedhaTech is a Next.js recommerce storefront for inspected pre-owned smartphones, gaming consoles, and cameras across Delhi NCR and North India. It includes vendor submissions, configurable product schemas, owner review, public catalog search, enquiries, and manual order processing.

The application now uses MySQL through Prisma. MongoDB/Mongoose are no longer part of the runtime or dependency graph.

## Local setup

1. Create a MySQL database named `used_electronics_pim` (or choose another name).
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `JWT_SECRET`, and `NEXT_PUBLIC_APP_URL`.
   Set `OWNER_EMAIL` and a unique `OWNER_PASSWORD` (at least 12 characters) before first login. When no admin exists, the server creates the owner from these server-only values during the first login request. Remove `OWNER_PASSWORD` from the environment after the owner is created.
3. Install dependencies:

```bash
npm install
```

4. Generate the Prisma client and apply the initial schema:

```bash
npm run prisma:generate
npx prisma migrate deploy
```

5. Seed a development database through the protected admin seed route after logging in, or run:

```bash
npm run prisma:seed
```

The seed recreates marketplace sample data. Use it only with a development database.

## Development and checks

```bash
npm run dev
npm run build
npm run lint
npx tsc --noEmit
```

The checked-in SQL migration is at `prisma/migrations/0001_init/migration.sql`, and the Prisma schema is at `prisma/schema.prisma`.

## Documentation

- [Feature map](docs/FEATURES.md)
- [API contract](docs/API_CONTRACT.md)
- [Project summary](docs/PROJECT_SUMMARY.md)
