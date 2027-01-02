# Handover

For the owner: how to give another engineer what they need, safely. This repository is public, so **never put a real password or key in it**, in an issue or in a pull request.

## 1. Give access to the accounts

Invite the engineer with their own email address wherever you can. You can then remove them later without changing any passwords.

| Account | What it is for | What to give |
| --- | --- | --- |
| GitHub | The code | Collaborator on the repository |
| Vercel | Hosting, live settings, logs | Team member. Depending on your plan, this may cost extra |
| Firebase | Menu, bookings, messages | Add them under Project settings > Users and permissions |
| Cloudinary | Photos and videos | Add them as a user |
| Gmail | Sends the booking emails | **Do not share the account's password** |
| Resend | Backup for emails | Team member |
| Domain | The web address, once you have one | Access at the company you buy it from |
| `/admin` | The staff page | Type them a temporary passcode, and change it afterwards |

## 2. Pass on the settings

`.env.local` is the list of secrets. It is not in the repository, so downloading the code does not include it. `.env.example` is the same list without the values, and is safe to share.

**Send `.env.local` only if the engineer really needs the live system.** To build and test, they can use their own Firebase project ([how](operations.md#a-safe-database-for-development)).

If you do send it:

- Use a password manager's sharing feature, or a link that works once and expires. Do not use WhatsApp, email or a shared folder.
- Leave out `VERCEL_ANALYTICS_TOKEN`. It can control the Vercel account it came from. The engineer can make their own.
- Leave out anything that is not in `.env.example`. The code does not use it.

Anyone holding these three has full use of what they open:

| Setting | What it opens |
| --- | --- |
| `FIREBASE_PRIVATE_KEY` | Every booking, message and dish, including guests' names, phone numbers and emails |
| `GMAIL_APP_PASSWORD` | The Gmail account: reading and sending its mail |
| `ADMIN_PASSKEY` | The admin page, until a passcode has been set there |

Guests' details are personal. Agree with the engineer that they will not copy them or pass them on.

## 3. When the work is finished

1. Remove the engineer from each account above.
2. Change every secret they were sent.
3. Change the admin passcode in Settings. This logs every device out.

## Changing a secret

Create the new one, put it in Vercel and in your `.env.local`, redeploy, check that the site works, and only then delete the old one.

| Secret | Where |
| --- | --- |
| `FIREBASE_PRIVATE_KEY` | Google Cloud console > IAM & Admin > Service accounts > Keys |
| `GMAIL_APP_PASSWORD` | https://myaccount.google.com/apppasswords |
| `RESEND_API_KEY` | resend.com > API Keys |
| `VERCEL_ANALYTICS_TOKEN` | Vercel > Account Settings > Tokens |
| Admin passcode | `/admin` > Settings |

## Checklist for the engineer

- [ ] The site runs on my computer without any settings (`npm run dev`)
- [ ] `npm run check` and `npm run build` pass
- [ ] I have my own Firebase project for development
- [ ] I have read [architecture.md](architecture.md)
- [ ] I can open the project in Vercel and see its logs
- [ ] I know how to [undo a bad release](operations.md#going-live)
