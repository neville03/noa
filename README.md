# Noa

The manager in your pocket for performers and athletes, built by BVR.

Two sides in one Next.js app:

| Side | Who | Where | Modules |
| --- | --- | --- | --- |
| **Creatives** | Talent (musicians, dancers, comedians, athletes) | `/app` | Today, Opportunities, Website, Merch, Settings |
| **Admin (BVR console)** | BVR staff | `/admin` | Overview, Talent, Opportunities, Merch orders, Advertising, Staff |
| **Public site** | Anyone | `/<handle>` | The talent's website with a booking form and merch shop |

Other modules from the prototype (bookings, pay links, earnings, goals, roles, marketplace, team, drawer, press kit) are left out of v1 on purpose and will come later.

## Creative modules

- **Today**: a daily summary from Noa, key numbers, "Noa noticed" nudges (new requests, strong matches, unfinished site, empty shop, low prices), booking requests from the website form (reply on WhatsApp, mark replied, booked or declined), best opportunities, recent merch orders, and a sponsored banner.
- **Opportunities**: opportunities curated by BVR, scored against the talent's category, speciality, styles and city. Filter, sort, save, hide, and apply with a drafted application. Sponsored cards from advertisers appear in the feed.
- **Website**: theme, headline, story, photo gallery (upload, set cover, remove), section toggles, highlights, testimonials, publish or hide, with a live preview.
- **Merch**: design studio for tees, hoodies and caps (text or logo, colours, lettering, price, live share calculation), publish to the website shop, and order tracking.
- **Settings**: profile, talent and styles (used for matching), web address, payout number, WhatsApp, photo, packages and prices, socials, password.

## Admin modules

- **Overview**: BVR revenue (merch margin plus ads), talent counts and activity, merch sales, website visits, requests and applications, sign-ups by month, talent by category.
- **Talent**: search and filter all talent, see their activity, open their site, pause or restore an account (a paused account can't sign in and its site goes offline).
- **Opportunities**: create, edit, publish, archive and delete opportunities, with reach (how many talent match and how many match strongly), saves and applications.
- **Merch orders**: fulfilment queue for the print partner. Move orders through Paid → Printing → On the way → Delivered, or cancel.
- **Advertising**: campaigns with placement (Today banner, Opportunities feed), audience, image, link, rate, approve and end. Impressions and clicks are counted.
- **Staff**: add BVR staff accounts.

## Stack

Next.js 15 (App Router, server actions) · React 19 · TypeScript · Prisma · SQLite locally (switch to Postgres for production) · cookie sessions signed with `jose` · `bcryptjs` passwords · plain CSS carried over from the prototype's design system (`app/styles/noa.css`).

## Getting started

```bash
npm install
cp .env.example .env        # then set SESSION_SECRET to a long random string
npm run setup               # creates the database and loads example data
npm run dev                 # http://localhost:3000
```

Example logins (password `noa-demo-2026`):

- `admin@noa.ug`: BVR console
- `isaac@noa.ug`: performer (singer and guitarist)
- `ivan@noa.ug`: athlete (basketball)

`npm run db:seed` loads the example data only into an empty database. `npm run db:reset` wipes everything and reloads it.

The database is picked from `DATABASE_URL`: a `file:` URL uses SQLite, a `postgres://` or `postgresql://` URL uses Postgres (`scripts/select-db.mjs` sets the Prisma provider before each build).

## Deploying to Vercel

1. In Vercel, **Add New → Project** and import this GitHub repo. Leave the framework as Next.js.
2. Before deploying, add a Postgres database: **Storage → Create Database → Neon** (or Prisma Postgres) and connect it to the project. This sets `DATABASE_URL`.
3. Under **Settings → Environment Variables**, add `SESSION_SECRET` (any long random string, e.g. from `openssl rand -base64 32`) and `NEXT_PUBLIC_SITE_URL` (the site's URL, no trailing slash).
4. Deploy. The build (`npm run vercel-build`) creates the tables and loads the example data the first time only; later deploys keep your data.

## Project layout

```
app/
  page.tsx                landing page
  login/, join/           sign in and 3-step onboarding
  app/                    creative side (layout checks the user is a creative)
    actions.ts            all creative server actions
    today/ opportunities/ website/ merch/ settings/
  admin/                  BVR console (layout checks the user is an admin)
    actions.ts            all admin server actions
  [handle]/               public talent website, booking form, merch checkout
  go/[id]/                ad click tracking redirect
components/               shell, icons, merch mock-up, public site renderer, UI bits
lib/                      auth, session, db, catalogues, matching, formatting
prisma/schema.prisma      data model
prisma/seed.ts            example data
middleware.ts             route gate for /app and /admin
```

## Before going to production

- **Database**: deploys use `prisma db push` to create and update tables. Before real users, switch to `prisma migrate` so schema changes are reviewed and reversible, and remove the example accounts (or change their passwords).
- **Images**: photos, logos and ad images are resized in the browser and stored as data URLs in the database. Move them to object storage (S3, R2 or similar) before real traffic.
- **Payments**: the merch checkout records the order and says the team will confirm payment. Mobile money collection (MTN/Airtel) and payouts to talent still need to be connected.
- **Messaging**: "WhatsApp me 85%+ matches" is stored as a preference; nothing sends alerts yet. Replies to booking requests open WhatsApp with a drafted message.
- **Opportunities**: curated by staff in the console. A crawler can write into the same `Opportunity` table later.
- **Abuse**: the public booking form has a honeypot field but no rate limiting yet.
- **Email**: there is no password reset or email verification yet.
