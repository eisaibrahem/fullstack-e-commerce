# Full-stack e-commerce

A complete e-commerce application built end to end: a NestJS API on PostgreSQL with Prisma, and a Next.js storefront plus admin panel that consumes it.

![NestJS](https://img.shields.io/badge/NestJS-12-e0234e) ![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2d3748) ![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

A reference build: real auth, real cart, real orders, real admin, not a tutorial clone with the API stubbed out.

## What it does

- **Auth**: register and log in with hashed passwords and JWT access tokens; a guard protects every non-public route.
- **Catalogue**: products with price, stock and image; listing and detail endpoints.
- **Cart**: one cart per user, with cart items joined to products and totals computed server-side.
- **Orders**: checkout turns a cart into an order and order items, snapshotting the price at purchase time.
- **Admin**: product management screens behind a role check.
- **API docs**: Swagger generated from the controllers and DTOs, available at `/api` when the server runs.

## Repository layout

```
backend-nest/     NestJS API, Prisma, JWT auth, Swagger
  prisma/         schema.prisma, migrations, seed
  src/            auth, users, products, cart, orders, prisma, middleware
frontend-next/    Next.js storefront and admin
  app/            products, cart, orders, login, register, admin/products
GOALS.md          the build plan the project was implemented against
```

## Stack

| Layer | Choice |
| --- | --- |
| API | NestJS 12, `@nestjs/config`, `@nestjs/jwt`, `@nestjs/swagger` |
| Data | PostgreSQL (Neon) with Prisma; migrations committed to the repo |
| Validation | `class-validator` DTOs behind a global `ValidationPipe` (`whitelist`, `transform`) |
| Tests | Vitest unit and e2e specs, `oxlint` |
| Packaging | Dockerfile + `docker-compose.yml` |
| Frontend | Next.js 16.3 (App Router), React 19.2, Redux Toolkit, Tailwind CSS v4, shadcn-style UI, axios |

## Engineering notes

**Money as `Decimal(10,2)`, never a float.** Prices and order totals are Postgres decimals in Prisma, so a total is exact at every step of the calculation.

**Order items copy the price they were bought at.** `OrderItem.price` is written at checkout instead of being read back from `Product`, so a later price change never rewrites history.

**The server refuses to start without its secrets.** `main.ts` asserts `DATABASE_URL` and `JWT_SECRET` before bootstrapping and normalises `CORS_ORIGIN` (trimmed, trailing slashes removed, sensible localhost default), the two failures that otherwise show up as confusing 500s in production.

**One response shape.** A `TransformInterceptor` wraps every successful response, so the frontend's Redux thunks parse one envelope instead of special-casing each endpoint.

**Prisma deployed, not just run locally.** `binaryTargets` includes `rhel-openssl-3.0.x` and the build runs `prisma generate && nest build`, which is what makes the API run on a serverless host without a native-engine error.

## Run it locally

**API**

```bash
cd backend-nest
npm install
cp .env.example .env        # DATABASE_URL, JWT_SECRET
npx prisma migrate dev
npm run seed                # optional sample data
npm run start:dev           # http://localhost:3001, Swagger at /api
```

**Frontend**

```bash
cd frontend-next
npm install
npm run dev                 # http://localhost:3000
```

Set the API base URL in the frontend's environment, then register an account and place an order end to end.

---

Built by [Eisa Ibrahem](https://github.com/eisaibrahem).
