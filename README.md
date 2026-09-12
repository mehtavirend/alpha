# Alpha

Adaptive practice for investment-banking interview technicals.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`AUTH_SECRET` is required. Generate it with:

```bash
npx auth secret
```

## Real email sign-in

Alpha uses passwordless sign-in. A user enters an email address, receives a
ten-minute confirmation link, and clicking the link creates their signed
session and opens `/learn`.

1. Create a Resend account and API key.
2. Add and verify a domain in Resend. This is required to send to users other
   than the address that owns the Resend account.
3. Add these values to `.env.local`:

```dotenv
AUTH_URL=http://localhost:3000
RESEND_API_KEY=re_your_key
AUTH_EMAIL_FROM="Alpha <login@auth.yourdomain.com>"
```

The sender must use a domain verified in the same Resend account as the API
key. Restart the development server after changing environment variables.

When both Resend variables are blank in development, the sign-in screen shows
a clearly labelled local verification link. It never claims an email was sent.
Production fails closed unless both variables are configured.

This version has no database. Identity is represented by a signed session and
learning progress is stored in that browser's `localStorage`. Persistent
cross-device accounts, single-use links, billing, and account recovery require
a database and an Auth.js adapter.

## Verification

```bash
npm test
npm run lint
npm run build
```
