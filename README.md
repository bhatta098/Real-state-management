# BrokerHub

Property listing search app — Next.js frontend, REST API, Postgres via Prisma.

Built this to cover the brief: filter/keyword search, detail pages, role-based admin view, paginated results, and URL-persistent filter state. Runs as a single Next.js project (API routes + frontend together).

## Stack

- Next.js 16, TypeScript, App Router
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- Vitest

---

## Running locally

You'll need Node 20+ and a Postgres instance running somewhere.

```bash
npm install
cp .env.example .env
```

Edit `.env` — there are two variables:

- `DATABASE_URL` — your Postgres connection string (e.g. `postgresql://user:pass@localhost:5432/brokerhub`)
- `ADMIN_API_KEY` — any secret string; this is what gates the admin role

Apply migrations then seed:

```bash
npm run db:migrate
npm run db:seed
```

Start the dev server:

```bash
npm run dev
```

Default port is 3000. If that's in use Next.js will try 3001, 3002, etc.

---

## Seeding

`npm run db:seed` clears existing rows and inserts 2 agents + 18 listings across Kathmandu, Bhaktapur, Lalitpur, Pokhara, and Chitwan.

Need to start from scratch?

```bash
npx prisma migrate reset   # drops DB, re-runs migrations, re-seeds
```

---

## API

### `GET /api/listings`

All params optional:

| Param           | Example                                       |
| --------------- | --------------------------------------------- |
| `suburb`        | `Kathmandu`                                   |
| `price_min`     | `5000000`                                     |
| `price_max`     | `20000000`                                    |
| `beds`          | `3`                                           |
| `baths`         | `2`                                           |
| `property_type` | `house` / `apartment` / `villa` / `townhouse` |
| `keyword`       | `garden view`                                 |
| `sort_by`       | `price`, `createdAt`, `bedrooms`              |
| `sort_order`    | `asc`, `desc`                                 |
| `page`          | `2`                                           |
| `page_size`     | `12` (max 50)                                 |

Basic search:

```bash
curl 'http://localhost:3000/api/listings?suburb=Kathmandu&price_min=5000000&beds=2'
```

With sort:

```bash
curl 'http://localhost:3000/api/listings?property_type=apartment&price_max=12000000&sort_by=price&sort_order=asc'
```

Keyword search:

```bash
curl 'http://localhost:3000/api/listings?keyword=mountain+view&page=1&page_size=6'
```

With admin key (response includes `internalStatusNotes`):

```bash
curl 'http://localhost:3000/api/listings?suburb=Pokhara' \
  -H 'Authorization: Bearer your-admin-key-here'
```

### `GET /api/listings/:id`

```bash
curl 'http://localhost:3000/api/listings/<id>'
```

Admin version (includes internal notes):

```bash
curl 'http://localhost:3000/api/listings/<id>' \
  -H 'Authorization: Bearer your-admin-key-here'
```

### `POST /api/admin/login`

Sets an httpOnly `admin_token` cookie (8 hour expiry). Mainly useful for browser testing.

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/admin/login \
  -H 'Content-Type: application/json' \
  -d '{"key":"your-admin-key-here"}'
```

Then pass the cookie along:

```bash
curl -b cookies.txt 'http://localhost:3000/api/listings?suburb=Kathmandu'
```

Clear the session:

```bash
curl -c cookies.txt -b cookies.txt -X DELETE http://localhost:3000/api/admin/login
```

---

## Tests

```bash
npm test
```

23 tests across three files — service filter logic, API response shape/status codes, and auth. Repository layer is mocked so tests run without a live DB.

```bash
npm test -- --reporter=verbose
```

---

## Project structure

```
app/api/           HTTP layer — parse request, call service, return JSON
lib/               Business logic + DB access
  listings-service.ts    filter parsing, validation, response shaping
  listings-repository.ts Prisma queries
  auth.ts                admin credential check
prisma/            Schema, migrations, seed script
components/        Search page + detail page UI
tests/             Vitest test suites
```
