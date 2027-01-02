# API and data

Requests are checked with the Zod schemas in `lib/validations.ts`. Errors come back as `{ "error": "A sentence that can be shown to people" }`.

## Routes

"Staff" routes start with `requireAdmin(req)` and answer 401 without a valid login.

| Route | Who | What it does |
| --- | --- | --- |
| `GET /api/menu` | Everyone | All dishes as saved |
| `POST /api/menu` | Staff | Adds a dish. Never overwrites one with the same ID |
| `PUT`, `DELETE /api/menu/[id]` | Staff | Changes or removes a dish |
| `POST /api/reservations` | Everyone | Saves a booking as `pending`, then emails the restaurant and the guest |
| `GET /api/reservations` | Staff | The latest 1,000 bookings, or only changes with `?since=` |
| `PUT /api/reservations/[id]` | Staff | Changes the status or private note. Emails the guest when a booking is confirmed or cancelled |
| `DELETE /api/reservations/[id]` | Staff | Deletes a booking for good |
| `POST /api/admin/reservations` | Staff | Adds a phone or walk-in booking, already confirmed |
| `POST /api/contact` | Everyone | Saves a message and emails the restaurant |
| `GET /api/contact`, `DELETE /api/contact/[id]` | Staff | Reads or deletes messages |
| `POST`, `DELETE /api/admin/auth` | Everyone | Logs in or out |
| `PUT /api/admin/passcode` | Staff | Changes the passcode, which logs every device out |
| `GET`, `PUT /api/admin/settings` | Staff | Site settings |
| `GET /api/admin/visitors` | Staff | People on the site now, and page views from Vercel |
| `POST /api/live` | Everyone | A visitor's browser says which page is open. Counts on the live site only |

## Firestore collections

There is no schema file. The types are in `types/index.ts`, `lib/constants.ts` (`MenuItem`) and `lib/validations.ts`. Times such as `createdAt` are ISO strings. Prices are whole FCFA.

| Collection | Documents |
| --- | --- |
| `menu` | One per dish. The document's ID is the dish ID. `image` is a Cloudinary name or a full address |
| `reservations` | One per booking. `status` is `pending`, `confirmed`, `cancelled` or `no_show` |
| `messages` | One per contact form message |
| `settings/site` | Bookings open or closed, customer emails, WhatsApp number, alert address |
| `settings/admin` | The passcode's salted hash. Missing until staff change the passcode |
| `loginAttempts` | Wrong logins, per visitor. The IP address is hashed |
| `live/now` | Pages open now. Holds nothing that identifies a visitor |

On bookings:

- `date` is `YYYY-MM-DD` and `time` is English, like `7:30 PM`, whatever language the guest used.
- `preorder` keeps dish names and prices as they were when the booking was made. Bookings made before it was added only have `preorderedFood` or `guestOrders`. `preorderLines()` reads both kinds.
- `staffNote` is private. Never put it in anything a guest receives.
- Every change must set `updatedAt`. The admin page asks for changes by that time, every 30 seconds.

`restaurantNow()` in `lib/hours.ts` gives the date and time in Buea. Use it instead of the server's own clock.

## Logging in

There is one passcode for all staff. `ADMIN_PASSKEY` works until a passcode is set in the admin Settings tab, and never again after that. A login lasts 7 days in a cookie that scripts cannot read. After five wrong tries, logging in is locked for 5 minutes, then 5 minutes longer for each further wrong try.

## Limits

They are in `lib/rate-limit.ts`, and protect the free plans of Firebase and Gmail.

| Limit | Value | Counted |
| --- | --- | --- |
| Bookings, and messages, per IP address | 10 an hour each | In memory, per server instance |
| Bookings per email address | 3 an hour | From saved bookings |
| Bookings that send emails | 120 a day | Later ones are saved without emails |
| Messages that send emails | 50 a day | Later ones are saved without emails |

Both public forms also have a hidden `contactUrl` field that only bots fill in.

## Emails

`lib/email.ts` tries Gmail first, then Resend. `lib/email-templates.ts` holds the texts. Guests get theirs in the language they booked in.

| When | Who gets one |
| --- | --- |
| A booking arrives | The restaurant, and the guest ("not confirmed yet") |
| Staff confirm or cancel | The guest |
| Staff add a booking and tick the box | The guest |
| A contact message arrives | The restaurant |

A failed email never loses a booking. The admin page shows when a guest's answer could not be sent, and other failures are in Vercel's logs.
