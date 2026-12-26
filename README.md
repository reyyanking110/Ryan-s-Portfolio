# Reyyan Graphix Designz — Portfolio & Client Portal

A Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 web app with
Supabase Auth/Postgres, protected client dashboard, admin console, live
inquiry updates (Realtime), and installable PWA support (Serwist).

## Features

- **Public site** — hero, DB-driven selected work with project detail
  pages (`/projects/[slug]`), about, services, channel card, and a
  contact/inquiry form.
- **Client portal** — sign up / log in (`/signup`, `/login`), dashboard
  (`/dashboard`) to send and track inquiries with live status updates,
  profile (`/profile`) and settings (`/settings`).
- **Admin console** (`/admin`, role-gated) — inquiry inbox with status
  pipeline, internal notes, status history, and project/service CRUD.
- **API** — `POST /api/inquiries` (validated guest + signed-in
  submissions), `GET /api/health`.
- **PWA** — manifest + Serwist service worker with offline precache,
  runtime caching, and `/offline` fallback.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

Scripts: `dev`, `build`, `start`, `lint`, `typecheck`,
`format` / `format:check`, `test:smoke` (run against a production
server: `npm run build && npm run start -- -p 3100 && npm run test:smoke`).

## Environment variables

| Variable                               | Required | Notes                                                     |
| -------------------------------------- | -------- | --------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | yes      | Project URL                                               |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes      | Publishable (`sb_publishable_…`) key                      |
| `SUPABASE_SECRET_KEY`                  | yes      | Server-only secret/service key — never expose client-side |
| `NEXT_PUBLIC_SITE_URL`                 | yes      | Public origin, e.g. `http://localhost:3000`               |

## Supabase

> **Shared project note:** this app currently runs on the existing
> **EduPilot-Staging** Supabase project (free-tier org limit is 2 active
> projects). Its tables are namespaced by purpose (`profiles`,
> `projects`, `services`, `inquiries`, …) and don't collide with the
> `irg_*` tables. To move to a dedicated project later: create one,
> run `supabase/migrations/20261225000000_initial_schema.sql` against
> it, copy the new keys into `.env.local` / Vercel env vars, and add
> your origins to that project's Auth redirect allow-list.

Schema (migration in `supabase/migrations/`):

- `profiles` — one row per auth user, `role` (`client`/`admin`); a
  trigger blocks non-admins from changing roles.
- `projects`, `services` — public content; only published/active rows
  are readable by visitors (RLS).
- `inquiries` — guest (name+email, CHECK-enforced) or signed-in
  (`user_id`) submissions; status starts at `new` and only admins can
  change it (guard trigger). Every status change is written to
  `inquiry_status_history`.
- `inquiry_notes` — admin-only internal notes.
- Realtime is enabled on `inquiries` + `inquiry_status_history`.

### Becoming admin

1. Sign up at `/signup` and confirm your email.
2. In the Supabase SQL editor (or via your admin tooling):

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

3. Visit `/admin`.

### Auth redirects

Add these to the project's Auth → URL Configuration allow-list:
`http://localhost:3000/**`, `https://ryangraphix.vercel.app/**`, and
your Vercel preview pattern (`https://*-*.vercel.app/**`). The
confirmation email links back through `/auth/callback`.

## Routes

| Path                                 | Access      | Description                        |
| ------------------------------------ | ----------- | ---------------------------------- |
| `/`                                  | public      | Homepage                           |
| `/projects/[slug]`                   | public      | Project detail                     |
| `/login`, `/signup`                  | guest       | Auth                               |
| `/dashboard`                         | signed-in   | My inquiries + new inquiry form    |
| `/dashboard/inquiries/[id]`          | owner/admin | Inquiry detail + progress timeline |
| `/profile`, `/settings`              | signed-in   | Display name, password, session    |
| `/admin`                             | admin       | Inbox with status filters          |
| `/admin/inquiries/[id]`              | admin       | Pipeline, notes, history, delete   |
| `/admin/projects`, `/admin/services` | admin       | Content CRUD                       |
| `/api/inquiries`, `/api/health`      | —           | Route handlers                     |

Route protection runs in `src/proxy.ts` (Next 16's middleware
replacement): it refreshes the Supabase session and redirects
signed-out visitors from protected paths to `/login?next=…`. Every
server action/layout re-checks auth (`src/lib/auth.ts`) and Postgres
RLS enforces the same rules in the database.

## PWA

Serwist (`@serwist/next`) compiles `src/app/sw.ts` to `public/sw.js`
during production builds (disabled in dev). It precaches the app
shell and prerendered pages, runtime-caches with the recommended
Next.js strategies, and falls back to `/offline`. The installable
manifest lives at `public/manifest.webmanifest` with brand icons.

## Deployment (Vercel)

1. Import the repo; framework preset **Next.js**.
2. Add the four environment variables above for Production + Preview.
3. Production domain: `ryangraphix.vercel.app` (already in the Supabase
   redirect allow-list).

## Structure

```
src/
  app/            routes: (public) site, (app) portal, admin, api, auth
  components/     ui/ primitives, layout/ shell, features/
  lib/
    supabase/     browser/server/proxy clients + database.types.ts
    data/         the only layer that talks to Supabase tables
    auth.ts       getCurrentProfile / requireAuth / requireAdmin
    validations.ts  zod schemas shared by forms, actions, API
  proxy.ts        session refresh + protected-route guard
supabase/migrations/  initial schema + seed
```
