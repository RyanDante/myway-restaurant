This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Checking changes

```bash
npm run check   # lint, types and tests
npm run build   # production build
```

GitHub runs the same checks on every pull request (`.github/workflows/ci.yml`). The tests use an in-memory
database and a fake mail server, so they never touch real bookings or send email.

## Where to change things

- Opening hours: `lib/hours.ts` (used by every page, the booking form and search engines)
- Website address: `SITE_URL` in `lib/constants.ts`
- Bookings open or closed, customer emails, WhatsApp number, alert address: the admin Settings tab
- Page titles and descriptions in search engines: `lib/pages.ts`
- Dish descriptions: the admin Menu tab. Dishes left blank there use `lib/dish-descriptions.ts`
- Text in English and French: next to where it is used, in each component's `COPY`
- Google Search Console and Bing Webmaster Tools: put their codes in `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` in Vercel, then redeploy
- Admin passcode: the admin Settings tab. `ADMIN_PASSKEY` only works until one is set there; to reset a forgotten one, delete `settings/admin` in Firestore

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

##

create me a private admin dashboard that has its own special route so i can access, monitor traffic and configure options, and heavily manage the menu tabs, and requests from the other features tailored to this website
