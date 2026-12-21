# Alpha

Adaptive practice for investment-banking interview technicals.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `AUTH_SECRET` (generate with `openssl rand -base64 32`), `AUTH_URL=http://localhost:3000`,
and both Upstash Redis credentials before testing accounts. Never commit secrets.
Open [localhost:3000](http://localhost:3000).

## Accounts

- `/signup`: enter email and request a ten-minute confirmation link.
- `/verify`: confirm email, then create a password. Verification issues a ten-minute
  HTTP-only setup credential. Only saving the password grants access to Alpha.
- `/signin`: email/password sign-in. No repeat confirmation email.
- `/forgot-password` and `/reset-password`: thirty-minute single-use password recovery.
- Google remains available when its OAuth credentials are configured. Google users
  do not need an Alpha password. They can add one after recent Google sign-in.
- Password changes require the current password. Reset/change invalidates existing
  sessions on every device. New passwords use 15–128 characters and versioned scrypt
  hashes. Existing password hashes remain compatible.

Redis stores account records, hashed single-use credentials, and rate-limit counters.
Account writes and credential consumption use atomic compare-and-set scripts.
Email links carry tokens in URL fragments so web-server access logs never receive them.
Sessions remain Auth.js JWT cookies, checked against the durable account version.
Existing password-only records migrate during login. Old JWT sessions and old magic
links are no longer accepted; users without a password complete signup once.
Practice progress remains in browser localStorage, not synced across devices.

## Vercel and real email setup

1. Import this repository into Vercel.
2. Provision Upstash Redis through the Vercel integration or Upstash dashboard.
   Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel and locally.
   Treat it as durable account storage, not an expendable cache. Do not flush it or
   configure account eviction. Keep test and production databases separate.
3. Acquire a domain and verify its sending subdomain (for example `auth.example.com`)
   in Resend by adding the DNS records Resend supplies. A verified sender domain is
   required before emailing arbitrary public users.
4. Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM`, for example
   `Alpha <login@auth.example.com>`, from that same Resend account. Disable domain
   click tracking for authentication email so verification links are not rewritten.
5. Set a strong `AUTH_SECRET` and `AUTH_URL` to the canonical public HTTPS origin.
   Configure Google OAuth's authorized redirect URI as
   `<origin>/api/auth/callback/google` if Google login is enabled.
6. Redeploy, create a fresh test account, verify actual inbox delivery, set a password,
   sign out/in, and test recovery. Never report email delivery as verified from local
   development links alone.

Production fails closed when email or storage configuration is missing. With both
Resend settings blank in development, the UI explicitly says no email was sent and
shows a local verification/reset link. It never automatically follows that link.
Missing Redis is an error in every environment. Server logs record failed operation
names without token values or request bodies. Watch auth failures and Resend delivery
status after deployment.

## Verification

```bash
npm test
npm run lint
npm run build
```

Redis integration tests are skipped in an ordinary `npm test` run. To run them against
an isolated real Redis instance without cloud credentials:

```bash
python3 -m pip install redislite
python3 scripts/test-auth-redis.py -- npm test
```

The helper runs a disposable Redis server and loopback-only Upstash REST bridge,
then removes their data. It is test infrastructure, never deployment infrastructure.
For browser checks against that same disposable store:

```bash
python3 scripts/test-auth-redis.py -- npm run dev -- --port 3000
# In another terminal:
python3 scripts/test-auth-browser.py
```

The browser test needs Python Playwright and its Chromium browser. Do not run it
against live user data. Google OAuth and public inbox delivery need separately
configured external accounts and are not simulated by these tests.
