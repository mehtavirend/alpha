# Alpha

**Investment banking interview practice with line-by-line feedback.**

[Worked example](#where-did-the-cash-come-from) · [How review works](#how-alpha-chooses-what-to-review) · [Contributors](#contributors) · [Run locally](#run-locally) · [Tests](#verification)

You can get net income right and still get cash flow wrong. We built Alpha so students could see exactly where their work went off track and practice the same idea with a different question.

We piloted Alpha with 15+ students. The app runs on Next.js and React, with grading and review logic written in TypeScript.

The [curriculum](src/content/curriculum-completeness.test.ts) covers **600 questions across 60 levels** in accounting, valuation, discounted cash flow, mergers and acquisitions, leveraged buyouts, and restructuring.

## Where did the cash come from?

In [Accounting, level 6](src/content/modules/accounting/index.ts#L1119-L1135), a company records \$24 of stock-based compensation at a 25% tax rate. How much does cash change?

Here’s how Alpha would grade three lines from a sample answer.

| Line | Student answer | Expected change | Result |
| --- | ---: | ---: | --- |
| Net income | −\$18 | −\$18 | Correct |
| Stock compensation add-back | +\$24 | +\$24 | Correct |
| Net change in cash | +\$24 | **+\$6** | Review |

The expense reduced net income by \$18. Adding back the \$24 noncash charge leaves a **\$6 increase in cash** from the tax benefit. The student remembered the add-back and forgot to start with the change in net income.

The [grader](src/lib/grade.ts#L123-L133) returns a result for each line and marks the whole model correct only when every line passes. [Model tests](src/lib/modelQuestion.test.ts) check that a single wrong entry leaves the other results intact.

## How Alpha chooses what to review

1. **Track what the student knows.** The [mastery model](src/lib/mastery.ts#L46-L89) weighs each answer by difficulty. A correct answer on a difficult question carries more weight than one on an easy question. An exponential decay function lowers strong scores over time without changing the record of past attempts.
2. **Build a drill.** The [session builder](src/lib/adaptive.ts#L155-L236) gives unresolved mistakes first priority in a 12-question set. It sorts by weakest concept, breaking ties with the oldest mistake.
3. **Test the idea again.** The [review queue](src/lib/reviewQueue.ts) looks for another question on the same concept at a similar difficulty. A student who remembers “+\$6” still has to work out how the statements connect when the numbers change.

## Contributors

- [Viren Mehta](https://github.com/virenmehta10) built [three-statement modeling questions](https://github.com/mehtavirend/alpha/commit/618f80856ab889a6d33ce1c29c9eaf28a0ae1be7), [adaptive review variants](https://github.com/mehtavirend/alpha/commit/fb995e1e1a68827b247c3532412b9d75a312d2c2), [curriculum validation](https://github.com/mehtavirend/alpha/commit/1b3c5a3da636873fd0417d6c4f6cc7081b542d1b), and [account recovery](https://github.com/mehtavirend/alpha/commit/40c789b28a0c46d77b4070f416cc1a23ad6c9646).
- [@raymax10](https://github.com/raymax10) added [billing and account settings](https://github.com/mehtavirend/alpha/commit/415ef4af7116d383443639ad9aa8e4fe28e646b8).
- [@finnurthor07](https://github.com/finnurthor07) [reviewed and corrected questions](https://github.com/mehtavirend/alpha/commit/a32d64402b70cc8d12ace0e2d3f6aecea6a856d2).

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `AUTH_SECRET` (generate with `openssl rand -base64 32`), `AUTH_URL=http://localhost:3000`,
and both Upstash Redis credentials before testing accounts. Never commit secrets.
Open [localhost:3000](http://localhost:3000).

Practice progress is stored in the current browser with Zustand and `localStorage`. Accounts use Auth.js and Upstash Redis. You can run the grading, curriculum, and review tests without configuring an account.

<details>
<summary>Account flows, email delivery, and deployment</summary>

### Accounts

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
links are no longer accepted. Users without a password complete signup once.

### Vercel and real email setup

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

</details>

## Verification

The tests cover [answer grading](src/lib/modelQuestion.test.ts), [curriculum completeness](src/content/curriculum-completeness.test.ts), [drill selection](src/lib/adaptive.test.ts), and [how missed questions return](src/lib/reviewQueue.test.ts).

```bash
npm test
npm run lint
npm run build
```

<details>
<summary>Optional Redis and browser integration tests</summary>

An ordinary `npm test` run skips Redis integration tests. Use the helper below to run them against an isolated Redis instance without cloud credentials.

```bash
python3 -m pip install redislite
python3 scripts/test-auth-redis.py -- npm test
```

The helper runs a disposable Redis server and loopback-only Upstash REST bridge,
then removes their data. It is test infrastructure only.
Run browser checks against that same disposable store in two terminals.

```bash
python3 scripts/test-auth-redis.py -- npm run dev -- --port 3000
# In another terminal:
python3 scripts/test-auth-browser.py
```

The browser test needs Python Playwright and its Chromium browser. Do not run it
against live user data. Google OAuth and public inbox delivery need separately
configured external accounts and are not simulated by these tests.

</details>
