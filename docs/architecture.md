# Architecture

## The whole picture

```mermaid
flowchart LR
  V[Visitor] --> P["Pages<br/>/en and /fr"]
  S[Staff] --> A["/admin"]
  P --> R["API routes<br/>app/api"]
  A --> R
  P -. "built ahead of time" .-> F[(Firestore)]
  R --> F
  R --> M["Gmail,<br/>then Resend"]
  P --> C["Cloudinary<br/>photos and videos"]
  A -. "page views, through the API" .-> W[Vercel Web Analytics]
```

Browsers never talk to Firestore. Only the server does, with a service account, and `firestore.rules` blocks everyone else.

## Folders

| Folder | What is in it |
| --- | --- |
| `app/(site)/[lang]/` | Public pages, plus the app manifest and the offline page |
| `app/(admin)/admin/` | The admin page. It has its own root layout |
| `app/api/` | API routes. See [api-and-data.md](api-and-data.md) |
| `components/pages/`, `home/`, `menu/`, `forms/` | What the public pages show |
| `components/admin/` | The admin page: one panel per tab, and `use-*.ts` hooks that load its data |
| `components/layout/` | Header, footer and the change between pages |
| `components/language/` | The language switch and its letter animation |
| `components/ui/` | Small shared parts |
| `lib/` | Everything that is not a component. Files starting with `import "server-only"` cannot be used in the browser |
| `public/sw.js` | The service worker, which only shows the offline page |
| `tests/` | Vitest tests, with `fake-db.ts` standing in for Firestore |
| `scripts/seed-menu.ts` | Fills an empty database with the built-in menu |

## How pages are built and refreshed

Public pages are built ahead of time, in both languages. They are refreshed:

- **at once** when staff save the menu or the settings, because those routes call `revalidatePath("/", "layout")`;
- **within 10 minutes** otherwise (`revalidate = 600` in the site layout). This is what happens after editing Firestore by hand.

If Firestore is missing, empty or cannot be read, the site shows the built-in menu (`lib/fallback-menu.ts`) and default settings instead of an error. **So an old-looking menu on the live site usually means that the database could not be reached.**

## Languages

- The language comes from the address and nowhere else. `useLang()` reads it. Addresses without a language redirect to `/en` in `next.config.ts`.
- Text sits beside the component that shows it: `const COPY = defineCopy({ en: {...}, fr: {...} })`, read with `useCopy(COPY)`. TypeScript complains when the French is missing something.
- Write links with `useLocalePath()`, as in `href("/menu")`.
- The server answers in English. `lib/french-errors.ts` translates those messages for visitors, so **a new error message needs its French there**.
- Switching language changes the address without loading a page (`switch-language.ts`), so half-filled forms and the scroll position stay.
- The admin page is in English only.

## From a saved dish to the menu

1. `readMenu()` loads the dishes from Firestore.
2. `prepareDish()` in `lib/dishes.ts` tidies each one:
   - It fills empty descriptions from `lib/dish-descriptions.ts`. Anything staff typed wins.
   - It hides diet labels that cannot be right, such as Vegetarian on a dish with meat or fish in its name. A pizza only shows Vegetarian when its name says so (vegetable, margherita, cheese or mushroom). **Keep this rule: staff data has been wrong before, and people rely on these labels.**
3. `markMissingPhotos()` asks Cloudinary whether each photo exists, and remembers the answer for an hour. Dishes without one get a drawing (`components/menu/DishArt.tsx`).
4. Dishes appear under the sections in `lib/categories.ts`. **A dish in any other category is not shown.**

`GET /api/menu` returns the dishes as saved, without steps 2 and 3. The admin page needs them that way.

## Changing page

`components/layout/ServingDome.tsx` plays the animation between pages. Links navigate normally, and nothing waits for the animation to start loading:

1. A tapped link starts a trip (`page-trip.ts`). A thin gold thread shows that the tap was heard.
2. When the next page has downloaded, `ServedPage` pauses it. React keeps the old page on screen.
3. The dome covers the screen, the new page takes its place, and the dome lifts.

**Every public page must be wrapped in `<ServedPage>`**, or its content swaps before the dome has covered the old page. Going back, and visitors who ask for less motion, skip the animation.

## Keeping phones fast

These came from real crashes and slow pages on phones, so check a phone before undoing one:

- The menu has over 150 dishes. When it is opened from a link, it shows the first four sections and adds the rest 700 ms later (`MenuBrowser.tsx`).
- Image placeholders do not move. Over 150 moving ones crashed iPhones.
- Videos load only when they are nearly on screen, and their source is cleared when they leave. iPhones otherwise keep them in memory.
- The home page uses CSS animations and the small `useReveal` hook instead of an animation library.
- Forms stay locked until their code has loaded (`FormFields.tsx`). Before that, typed text would be lost or sent in the page address.

## Installing and offline

- `/en/app.webmanifest` and `/fr/app.webmanifest` let phones install the site. The app opens in the language it was installed in.
- `public/sw.js` shows `/en/offline.html` or `/fr/offline.html` when a page cannot be reached. It never stores menus, prices or bookings, and it leaves `/admin` alone.
- When you change which files it keeps, change the `CACHE` name too, so that old copies are deleted.

## Search engines

- `lib/pages.ts`: the title and description of every page.
- `lib/seo.ts`: addresses, language links, share pictures and the structured data for the restaurant and its dishes.
- `app/sitemap.ts` and `app/robots.ts`: built from the list of pages in `lib/visitors.ts`.

## Design

Colours and fonts are set at the top of `app/globals.css`: black (`#0a0a0a`), gold (`gold-500`, `#c5a837`), Geist for text and Playfair Display for accents. Fonts are downloaded during the build, so building needs an internet connection.
