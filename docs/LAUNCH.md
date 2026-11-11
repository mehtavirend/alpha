# Launch checklist

Target: launch on 2026-11-01. Written 2026-10-31. Tick items off as they are done.

## State at end of 2026-10-31

- [ ] **Six question fixes are uncommitted.** They sit on top of Finnur's "Reviewed and fixed questions" commit (`a32d644`), which failed 3 of 115 tests. The fixes lengthen two valuation hints (`val-b2-q10`, `val-b5-q10`), regroup the `val-b10-q7` model into two sections of two lines, and extend three M&A explanations (`ma-3-q8`, `ma-10-q4`, `ma-10-q5`). No answers changed. With them, all 115 tests, lint, and build pass. Commit and push to `raymax10/Alpha` first.
- GitHub credentials are saved in the macOS Keychain, so pull and push work from Claude Code.

## Must have

### 1. Hosting (Vercel), about 30 min
- [ ] Import `raymax10/Alpha` into Vercel. Standard Next.js, no config needed.
- [ ] Connect the domain. Do this early: DNS can take hours.

### 2. Redis (Upstash), about 10 min
- [ ] Vercel → Storage → add Upstash Redis. It sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- Without it, payments succeed but never unlock Pro.

### 3. Email sign-in (Resend), about 30 min plus DNS
- [ ] Create a Resend account and verify the domain.
- [ ] Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM` (for example `Alpha <login@yourdomain.com>`).
- Production refuses to send sign-in links without both, so nobody can sign in by email until this is done.

### 4. Stripe live mode, about 1 hour plus possible review
- [ ] Activate live payments (business and bank details). Start early, review can take time.
- [ ] One product, two recurring prices: $240/year and $35/month. They must match `PRICING` in `src/lib/plan.ts`.
- [ ] Webhook to `https://yourdomain.com/api/stripe/webhook` with `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
- [ ] Set `STRIPE_SECRET_KEY` (`sk_live_…`), `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ANNUAL`, `STRIPE_PRICE_MONTHLY`.
- [ ] Enable the customer portal in Stripe settings so users can cancel.

### 5. Core settings
- [ ] `AUTH_SECRET`: a fresh one from `npx auth secret`, not the local one.
- [ ] `AUTH_URL`: `https://yourdomain.com`
- [ ] **`ENABLE_REVIEW_ACCESS` unset or `false`.** If `true`, any signed-in user gets every module free from the Free tier button.

### 6. Terms of service and privacy policy (the real blocker)
- [ ] Replace the stubs in `src/app/terms/page.tsx` and `src/app/privacy/page.tsx`. Stripe expects terms, privacy, and a refund or cancellation policy on a live site, and Google sign-in needs a privacy link.
- Claude can draft both from what the app actually does (email-only accounts, progress in the browser, Stripe billing). Have them reviewed when possible.

## Nice to have
- [ ] Google sign-in: OAuth client with redirect `https://yourdomain.com/api/auth/callback/google`, set `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`, and publish the consent screen to production (otherwise only test users can sign in).
- [ ] Vercel Analytics.
- [ ] Responsive pass in a browser at 390px before sharing the link.

## Known limits, fine for launch
- Progress lives in `localStorage`. Switching devices or clearing browser data loses it. Say so in an FAQ or on pricing; server-side progress sync is the first post-launch project.
- Sign-in links stay reusable for their 10-minute life.

## Smoke test after deploy
- [ ] Buy the Annual plan with a real card, confirm Pro unlocks.
- [ ] Cancel in the billing portal, confirm Pro locks again.
- [ ] Refund yourself in Stripe.
