# ODORA Parfums

Luxury perfume storefront and admin dashboard built with Next.js 15, TypeScript, Prisma, PostgreSQL, Tailwind CSS and shadcn/ui.

## Local development

```bash
npm install
npm run db:generate
npm run dev
```

The local environment uses preview catalogue data because the Coolify database hostname is private. Admin credentials live only in `.env.local`.

## Coolify deployment

Configure the application on the same Coolify network as PostgreSQL, then set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET`, and `USE_DEMO_DATA=false`.

Apply the schema and initial catalogue from a Coolify terminal or release command:

```bash
npm run db:migrate
npm run db:seed
```

The container listens on port `3000`. `/api/health` reports application and database health.
