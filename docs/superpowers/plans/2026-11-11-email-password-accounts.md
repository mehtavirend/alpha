# Email verification and password accounts

Approved plan: email signup -> single-use verification -> mandatory password -> full session.
Returning users use passwords; Google remains independent. Redis stores accounts/tokens;
Resend delivers verification and reset links. Progress remains browser-local.

## Tasks
- [x] Inspect existing implementation and baseline tests (115 pass).
- [x] Harden password hashes and auth input validation; regression tests pass.
- [x] Add atomic Redis account/token operations and integration tests.
- [x] Replace magic authentication with setup tickets, password login, verified Google, versioned sessions.
- [x] Implement signup/setup/recovery routes, origin checks, rate limits, protected server layouts.
- [x] Update signup/signin/verification/recovery/settings UI and marketing links.
- [x] Test browser flows, full suite, lint, build, and review.
- [ ] Configure external services when available; document any remaining blockers.

## Decisions and constraints
- Feature branch in current checkout preserves user's pre-existing package-lock.json edit.
- No real email delivery credentials, Redis credentials, Vercel connection, or sender domain available initially.
- No credentials or token values in logs. Development links explicitly labelled, never auto-followed.
- Ten-minute signup/setup credentials; thirty-minute reset tokens; sixty-second completion tickets.
- Passwords: 15–128 characters for new values; existing hashes continue working.
- Atomic compare-and-set scripts consume tokens with account writes; no partial registration or lost update.
- Tokens bind purpose and account session version. Password reset/change revokes existing sessions.
- Run real Redis integration tests via temporary local test server, not production data.

## Verification evidence
- Full suite against real disposable Redis: 132 passed, zero skipped/failed.
- Playwright desktop/mobile: signup, explicit local link, non-consuming GET, mandatory
  setup, refresh/resume, failed-save blocking, callback preservation, automatic login,
  password login, current-password check, reset replay rejection, old-session revocation,
  Settings password change, origin checks, retired magic login, oversized requests,
  forged-cookie rejection, mobile overflow, and browser error checks passed.
- Independent security/correctness review: one legacy password-length regression fixed
  with a failing-then-passing 300-character legacy-hash test; follow-up review clean.
- Email tokens moved to URL fragments after inspecting access logs; no raw token in HTTP URLs.
- Final lint/type check and production build passed.
- Production runtime with missing Redis: signup/setup both return 503, no dev link, no session cookie.

## Remaining external setup
No live services provisioned and no deployment performed. Vercel is not connected;
Redis/Resend credentials and sender domain are unavailable. README and .env.example
provide exact setup steps. Actual public email delivery and Google OAuth require
live accounts and remain unverified. Temporary Redis/browser test accounts are disposable.
