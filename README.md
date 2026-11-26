# GymFlow

Multi-tenant gym management app. One deployment serves many gyms; every row carries a `gymId`
and every query is scoped by the signed-in user's `gymId`.

**Stack:** Next.js 15 (App Router, server actions) · Postgres + Prisma · NextAuth (credentials) ·
Tailwind · lucide-react · framer-motion

## Run it

```bash
npm install
cp .env.example .env        # set DATABASE_URL and NEXTAUTH_SECRET (openssl rand -base64 32)
npx prisma migrate dev --name init
npm run dev
```

Open http://localhost:3000, click **Get started**, and create a gym. Four starter plans are added
automatically.

## What's in the MVP

| Area | What it does |
| --- | --- |
| Auth | Owner signup creates the gym, the owner account and starter plans; email + password login |
| Members | Add (with plan and first payment), search, filter by Active / Expiring / Expired, detail page |
| Plans | Create, archive, restore. Archived plans stay on existing memberships |
| Renewals | Renew from the member page. If the current plan is still running, the new one starts the day after it ends |
| Payments | Partial payments create a balance due; collect dues later; WhatsApp reminder links |
| Check-in | Phone or name lookup, once per day, expired members are blocked with a Renew button |
| Dashboard | Active members, expiring in 7 days, month revenue, today's check-ins, 6-month revenue chart |

## Behaviour to know about

- A membership's `endDate` is its last valid day (inclusive).
- "Expiring" means 7 days or fewer remaining.
- Phone numbers are stored as 10 digits; `+91`, `91` and leading `0` are stripped.
- WhatsApp reminders are `wa.me` links that open a pre-filled chat. Nothing is sent automatically.
- Dates use the server's time zone. Set `TZ=Asia/Kolkata` on your host so "today" matches the gym's day.

## Not built yet (good next steps)

- Staff accounts with restricted roles (the `STAFF` role exists but isn't enforced anywhere)
- Automatic WhatsApp/SMS reminders (WhatsApp Business API or a provider like Gupshup / MSG91)
- Online payments and recurring billing (Razorpay)
- Member editing and deletion, receipts, CSV export
- Subscription billing for your own SaaS (charging gym owners)
- Rate limiting on login and signup
