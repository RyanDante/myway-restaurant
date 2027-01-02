# Operations

## Going live

1. Merging to `main` starts a production deployment on Vercel.
2. Pull requests get a preview link.
3. Vercel does not read `.env.local`. Settings live in **Vercel > Project > Settings > Environment Variables**. After changing one, redeploy.

**To undo a bad release:**

1. In Vercel, open Deployments, choose the last good one, then Instant Rollback. Free (Hobby) accounts can only go back to the one just before.
2. Revert the bad commit on `main`.
3. **Promote the new deployment in Vercel.** After a rollback, merges to `main` stop going live by themselves until you do this.

A rollback does not change the database.

`firestore.rules` is not deployed automatically. Paste changes into **Firebase console > Firestore > Rules**.

## A safe database for development

1. Create a new project at https://console.firebase.google.com and add a Firestore database.
2. In **Project settings > Service accounts**, generate a private key.
3. Put that project's ID, `client_email` and `private_key` in your `.env.local`.
4. Check that `NEXT_PUBLIC_FIREBASE_PROJECT_ID` is **your** project, then run `npx tsx scripts/seed-menu.ts` to fill in the menu.

> [!CAUTION]
> The seed script replaces every dish that has the same ID. On the live database, that would wipe out the prices, photos and descriptions staff have changed. It does not ask first.

Leave the Gmail and Resend settings blank, and no emails are sent.

## Common changes

**In the admin page, with no code:** dishes, prices, sold out, bookings open or closed, customer emails, WhatsApp number, alert address and passcode.

**In the code:**

| To change | Edit |
| --- | --- |
| Opening hours | `OPENING_HOURS` in `lib/hours.ts`, and the times guests can book in `RESERVATION_SLOTS` in `lib/constants.ts`. These also say the hours or days in words: `components/home/FAQSection.tsx`, `lib/pages.ts`, and the list of open days in `bookingFigures` in `lib/bookings.ts` |
| Phone number | `RESTAURANT_INFO` in `lib/constants.ts`, then search the project for the old number. Error messages repeat it, and `lib/french-errors.ts` must match them exactly |
| Address, social links, services | `lib/constants.ts` |
| Website address (new domain) | `SITE_URL` in `lib/constants.ts`, after adding the domain in Vercel |
| Page titles and descriptions | `lib/pages.ts` |
| Menu sections | `lib/categories.ts` |
| Gallery pictures | `components/pages/GalleryContent.tsx` |
| Email texts | `lib/email-templates.ts` |
| Google and Bing verification | `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` in Vercel |

**To add a dish photo:** upload it to Cloudinary, copy its public ID, and type that in the dish's Photo field. The site notices within the hour.

**To add a public page:**

1. Create `app/(site)/[lang]/your-page/page.tsx`, with its content inside `<ServedPage>`.
2. Add it to `PAGE_NAMES` in `lib/visitors.ts`. TypeScript then points at the texts still missing in `lib/pages.ts` and `lib/page-change.ts`. The sitemap follows by itself.

## Recovery

| Problem | What to do |
| --- | --- |
| Forgotten admin passcode | Delete the `settings/admin` document in Firestore. `ADMIN_PASSKEY` then works again. Set a new passcode straight away |
| Locked out after wrong tries | Wait, or delete the documents in `loginAttempts` |
| A key or password leaked | Revoke it where it was made, create a new one, update it in Vercel and redeploy. See [handover.md](handover.md#changing-a-secret) |
| A dish or booking was deleted | The website keeps no copies. Check whether backups are turned on in the Firebase console |

## Troubleshooting

| What you see | Likely cause |
| --- | --- |
| Old menu or prices on the live site | The database could not be read, so the built-in menu is showing. Look for "Failed to query menu" in Vercel's logs |
| "Firebase not configured" | One of the three Firebase settings is missing, or still holds a placeholder |
| The private key is refused | Keep the double quotes around it and its `\n` marks in `.env.local` |
| No emails | Look in the logs for "failed to send". Gmail needs an app password, which stops working when the account's password changes |
| Resend only reaches one address | `RESEND_FROM_EMAIL` is blank, or its domain is not verified |
| A dish is missing from the menu | Its category is not in `lib/categories.ts` |
| A dish shows a drawing | There is no photo with that name on Cloudinary, or it was uploaded less than an hour ago |
| "Page views" is empty in the admin page | `VERCEL_ANALYTICS_TOKEN` is missing or has expired |
| The live visitor count stays at 0 on your computer | It only counts on the live site |
| A change made by hand in Firestore is not showing | Wait up to 10 minutes, or save any setting in the admin page |

## Known leftovers

None of these affect visitors. They are safe starting points for a tidy-up:

- `pg` and `@types/pg` are installed but not used. An early plan had PostgreSQL.
- `public/menu_images/`, `public/videos/` and `public/images/` (over 100 MB) are originals. The site loads its copies from Cloudinary. Make sure the originals are kept somewhere before removing them.
- `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg` and `window.svg` came with the Next.js template.
- The `Review` and `NewsletterSubscription` types in `types/index.ts` belong to features that were not built.
- Limits per IP address are kept in memory, so each server instance counts separately.
