# CryptoCoinFX

An independently branded, responsive simulated trading application built with Next.js, TypeScript, Tailwind CSS, Lucide React, and Framer Motion.

## Implemented foundation and dashboard

- Next.js App Router foundation
- Responsive dark fintech shell
- Original CryptoCoinFX logo and design tokens
- Desktop and mobile navigation
- Demo/real mode indicator
- Theme control
- Simulated balance and Lightweight Charts candlestick visualization
- Bounded chart area with responsive resize/fit behavior
- Desktop chart, trading controls, and activity panels separated into clear columns
- Tablet/mobile layouts stack panels without allowing the chart to spill into controls
- BUY/SELL selection, stake controls, presets, and durations
- Simulated trade history and demo wallet panel
- Trade chat, top movers, dialogs, and mobile bottom sheets
- `/` and `/dashboard` routes

## Authentication and platform oversight

- Auth.js credentials login with secure, HTTP-only session cookies and JWT sessions
- Passwords hashed with bcrypt; registration validates and normalizes email
- Single-use, expiring email-verification and password-reset links delivered through Resend
- Profile updates and password changes; password changes invalidate existing sessions
- Database-backed limits for sign-in, registration, verification resend, and reset requests
- PostgreSQL/Prisma user, session, provider-account, trade, support-ticket, and audit models
- Suspended accounts are denied access, including users with existing sessions
- `/dashboard` requires an active authenticated user
- `/admin` requires the `SUPER_ADMIN` role on the server
- Super admins can search recent accounts, suspend/restore non-super-admin users, and manage email verification status
- Admin account changes are written to the audit log; balances and financial records cannot be edited from this console
- Super-admin bootstrap is an explicit CLI seed using environment variables; no default password is committed

Email verification and recovery require a Resend API key and verified sender domain. Rate limits use the PostgreSQL database; enable the hosting provider's request controls as an additional production layer. MFA is not yet implemented.

## Database and local setup

1. Install/configure PostgreSQL and create an application database.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to your Neon pooled connection string and `DIRECT_URL` to the corresponding direct connection string (without `-pooler` in the hostname). Also set a unique `AUTH_SECRET` and `AUTH_URL`. Configure `RESEND_API_KEY` and `EMAIL_FROM` with a sender domain verified by Resend.
3. Set `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` temporarily in `.env` for initial bootstrap. Use a unique password with at least 12 characters.
4. Apply the schema:

```bash
npm run db:generate
npm run db:migrate -- --name init
```

5. Create the initial super-admin account:

```bash
npm run db:seed
```
6. Remove `SUPER_ADMIN_PASSWORD` from `.env` after the seed succeeds.
7. Start the app with `npm run dev`. Register at `/register`, verify the address from the emailed link, and sign in at `/login`. Account settings are at `/account`; password recovery starts at `/forgot-password`. Access the protected console at `/admin` using the provisioned super-admin account.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Metadata streaming is disabled in `next.config.ts` so the streamed metadata wrapper does not produce hydration warnings when browser extensions modify the DOM before hydration. This makes metadata render before the page stream begins.

Real trading, wallet transactions, and persistent/realtime chat are deferred to later phases. No real-money or live-market functionality is enabled.
