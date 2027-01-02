# MyWay Restaurant

The website and admin page of MyWay, a restaurant in Molyko, Buea, Cameroon.

- **Live site:** https://myway-restaurant.vercel.app (every push to `main` goes live)
- **Visitors** read the menu, pre-order, book a table and send messages, in English (`/en`) or French (`/fr`). The site can be installed as an app.
- **Staff** use `/admin` to answer bookings, edit the menu, read messages, see visitor numbers and change settings.

| Part | What is used |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling and motion | Tailwind CSS 4, CSS animations, Framer Motion, GSAP (admin page only) |
| Data | Firebase Firestore, reached only from the server |
| Email | Gmail over SMTP, with Resend as backup |
| Photos and videos | Cloudinary |
| Hosting and page views | Vercel, Vercel Web Analytics |
| Tests | Vitest |

## Start here

You need Node.js 24 (the version GitHub's checks use) and npm.

```bash
git clone https://github.com/RyanDante/myway-restaurant.git
cd myway-restaurant
npm install
npm run dev
```

Open http://localhost:3000. **This works without any settings.** The site then uses its built-in menu, and bookings cannot be saved.

To use the database, emails and admin page, copy `.env.example` to `.env.local` and fill it in. The file explains each value.

> [!CAUTION]
> **The owner's `.env.local` points at the live database and the real email account.** With it, a test booking on your computer is a real booking and sends real emails, and the admin page changes the real menu. Use [your own Firebase project](docs/operations.md#a-safe-database-for-development) for development.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run check` | Lint, types and tests. Run it before every pull request |
| `npm run build` | Production build |
| `npm start` | Serves the production build. The service worker only runs here and on the live site |
| `npx tsx scripts/seed-menu.ts` | **Overwrites dishes in the database** with the built-in menu. [Read this first](docs/operations.md#a-safe-database-for-development) |

The tests use an in-memory database and a fake mail server, so they never touch real bookings or send email. GitHub runs the same checks and the build on every pull request (`.github/workflows/ci.yml`).

## Documentation

| Read | For |
| --- | --- |
| [docs/architecture.md](docs/architecture.md) | How the code is organised, and the parts that surprise people |
| [docs/api-and-data.md](docs/api-and-data.md) | API routes, database collections, limits and emails |
| [docs/operations.md](docs/operations.md) | Deploying, common changes, recovery and troubleshooting |
| [docs/handover.md](docs/handover.md) | Accounts to share, and how to pass on the secrets safely |
| [.env.example](.env.example) | Every setting, and where to get it |

`structure/` holds the plans from before the site was built. Much of it was never built that way, so trust `docs/` and the code.

## Working on the code

1. Branch from an up-to-date `main`.
2. This Next.js version differs from older ones. Read the guide in `node_modules/next/dist/docs/` before using an API you have not used here (see `AGENTS.md`).
3. Run `npm run check` and `npm run build`.
4. Open a pull request. Vercel adds a preview link to it. Previews may use the live database, so do not submit test bookings there.
5. Merging to `main` puts the change live.
