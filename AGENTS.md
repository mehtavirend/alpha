# Alpha

Adaptive practice app for investment-banking interview technicals. Six modules (Accounting, Valuation, DCF, M&A, LBO, Restructuring) are broken into ten levels each; every level is a ten-question session that grades answers, updates a per-concept mastery model, and feeds an adaptive recommender that decides what to serve next.

Content is authored as typed TypeScript and practice progress lives in `localStorage`. Authentication accounts, one-time credentials, rate limits, and billing entitlements live in Upstash Redis. Practice progress remains browser-local.

## Tech stack

| Piece | Choice |
| --- | --- |
| Framework | Next.js 15.5 (App Router), React 19 |
| Language | TypeScript 5 (strict), path alias `@/*` → `src/*` |
| Styling | Tailwind CSS v4 (`@import "tailwindcss"` + `@theme inline`), CSS custom properties in `src/app/globals.css` |
| State | Zustand 5 with `persist` middleware → `localStorage` key `alpha-progress-v2` |
| Auth | Auth.js / `next-auth@5` (JWT sessions, no adapter), Google OAuth + verified email/password accounts |
| Animation | `motion` (Framer Motion successor) + hand-rolled CSS keyframes in `globals.css` |
| Fonts | `next/font/google`, Newsreader (display), IBM Plex Sans (UI), IBM Plex Mono (data) |
| Lint | ESLint 9 flat config (`eslint-config-next`) |

Tests use Node's built-in test runner through `tsx`. No component library is installed, all UI is local (`src/components/ui/primitives.tsx`).

## Run and test

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build; also the type check that matters
npm run start    # serve the production build
npm run lint     # eslint
npm test         # all unit, curriculum, and authoring-contract tests
npm run audit:originality -- /absolute/path/reference.docx
```

Verification is `npm test`, `npm run lint`, `npm run build`, the originality audit when reference material informed taxonomy, plus driving the app in a browser. For browser checks use the `webapp-testing` skill against `npm run dev` on port 3000. `src/app/session/[levelId]/page.tsx` is forced dynamic because it performs a server-side entitlement check before rendering a level.

Progress is in `localStorage`. To reset state during testing, either use the Reset control at the bottom of `/progress` or clear the `alpha-progress-v2` key.

## Routes

| Route | File | What it does |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Marketing home. Announcement strip, nav, centred hero, `HeroPreview` as the product shot, then four sections paced by ground: What it does (desk), How it works (full-bleed white), Modules (desk), and a navy closing CTA. It stays reachable while signed in because the app wordmark points here; `auth()` swaps every call to action to address the existing account instead of asking it to sign up again. |
| `/signin` | `src/app/signin/page.tsx` | Split sign-in: auth panel left, inert product preview (`PreviewRail`) right. |
| `/verify` | `src/app/verify/page.tsx` | Confirms a single-use email token and requires password setup before issuing a session. |
| `/terms`, `/privacy` | `src/app/{terms,privacy}/page.tsx` | Honest stubs, they say the document is not written yet rather than inventing one. |
| `/pricing` | `src/app/pricing/page.tsx` | Three tiers: Free, Annual ($20/mo billed at $240/yr), Monthly ($35/mo). Signed in it renders **inside `AppShell`**, so switching to it swaps the body without changing the frame; signed out it stands alone with `PricingNav`. |
| `/learn` | `src/app/learn/page.tsx` | "Path", an "Up next" sheet, then one `ModuleRow` per module listing its ten levels stacked vertically. No marketing hero and no mastery chart: this is a logged-in home, and the mastery visualization belongs on Drill. |
| `/practice` | `src/app/practice/page.tsx` | "Drill". Opens on the weakest-concepts mastery sheet, then a fixed 12-question adaptive set showing missed-question count, queue position and target concepts, then the full mastery record. Renders `SessionPlayer` inline (no route change). |
| `/progress` | `src/app/progress/page.tsx` | "Record". Per-module breakdown of levels + concept football fields, totals, and Reset. |
| `/session/[levelId]` | `src/app/session/[levelId]/page.tsx` | Server component; resolves and gates the level, then hands it to `LevelExperience`. The default phase is the lesson reader; `?phase=questions` opens or restores the quiz. |

**The homepage paces by ground, not by dividers.** `Section` takes a `tone` of `desk` or `sheet`, and a full-bleed white band between two desk sections divides them better than any drawn rule, which is why the old diamond `Divider` is gone. `SectionHead` gives every section an eyebrow using the same words as its nav anchor, so the nav and the page read as one thing. Each module card in the Modules section carries its own `accent` as a top rule and a `Free` pill driven by `FREE_MODULES`. It states no counts: levels and questions move as the curriculum grows, and a number that goes stale on a marketing page is worse than no number. `page.tsx` is a server component, so it imports `cx` from `@/lib/cx` and never from the `primitives` re-export.

`AppShell` (`src/components/shell/AppShell.tsx`) wraps `/learn`, `/practice`, `/progress` and the signed-in view of `/pricing` with the sticky header (wordmark linking to `/`, then Learn / Drill / Pricing centred, then Sign out), the footer, and, below `md`, a fixed bottom tab bar. There is no Resume button: the recommendation already leads the Learn page, so a second copy in the chrome was one route in two places. Session routes deliberately do **not** use `AppShell`: a running session replaces the chrome with its own header, roster and action bar.

## Authentication

Auth.js JWT sessions are validated against durable Upstash Redis accounts on every server session read.

- Email signup: `/signup` -> ten-minute single-use confirmation -> `/verify` -> mandatory password creation -> full session.
- Verification grants only a ten-minute HTTP-only setup credential. No app access until password save succeeds. No skip or storage-failure bypass.
- Returning users use `/signin` with email/password. Google stays independent and requires verified provider email.
- Recovery: `/forgot-password` issues a thirty-minute single-use reset token. `/reset-password` saves a new password and invalidates every old session.
- `src/lib/account-flow.ts` owns hashed tokens, atomic compare-and-set writes, account migration, and Redis rate limits. Passwords use versioned scrypt hashes; legacy hashes still verify.
- `src/lib/account-routes.ts` handles signup/setup/reset/change routes with same-origin checks and bounded JSON bodies. The old magic-link API returns 410; no magic Credentials provider remains.
- `src/auth.ts` accepts password credentials and sixty-second setup completion tickets. JWTs carry auth method, authenticated time, and account session version. Missing/legacy/revoked claims fail closed.
- Protected server layouts verify actual sessions. Middleware checks cookie presence only as an early redirect, never as final authorization.
- New passwords require 15–128 characters. Settings changes require current password; Google-only users need Google authentication within five minutes to add a password.
- No secrets or raw tokens in logs. Development-only links are explicitly labelled and never automatically followed.

Required configuration: `AUTH_SECRET`, `AUTH_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Production also requires `RESEND_API_KEY` and `AUTH_EMAIL_FROM` on a verified domain. Both email settings may be blank only in development. Optional Google variables remain `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`; callback URI is `<origin>/api/auth/callback/google`.

Account records retain `account:<normalized-email>` keys. Old password records migrate on login; existing email-only users complete signup. Old JWTs require sign-in again. Practice data and entitlement keys are preserved.

Use `python3 scripts/test-auth-redis.py -- npm test` for real Redis integration tests and `scripts/test-auth-browser.py` against the disposable-store dev server for end-to-end auth checks. See README for setup. Public inbox delivery and Google OAuth still need live-service verification.

## Entitlements

`src/lib/plan.ts` is the whole model. A `Plan` is `"free"` or `"pro"`; `FREE_MODULES` is `["accounting"]`, and everything else belongs to Pro. Accounting is free because it is the module every interview opens with, and because nobody can judge the adaptive model without using it on real material.

- **Where the plan comes from:** `planFor()` in `src/auth.ts` reads a comma-separated `PRO_EMAILS` allowlist and writes the result onto the JWT and the session. There is no billing integration, so this is the single function to replace when checkout is wired up.
- **Where it is read:** `usePlan()` (`src/components/auth/Providers.tsx`) in client pages, `session.user.plan` in server components. `SessionProvider` is mounted in the root layout.
- **Where it is enforced:** `src/app/session/[levelId]/page.tsx` checks `isModuleUnlocked` on the server and redirects to `/pricing`. That route sets `export const dynamic = "force-dynamic"` and has no `generateStaticParams`: prerendering a page whose output depends on the session would either bake in a redirect for every locked module or serve paid content statically, and it fails the build outright. The UI gate on `/learn` is presentation only; the route guard is what actually holds, and both must stay.
- **What it changes:** `rankLevels`, `conceptSignals`, `weakConcepts` and `buildPracticeSession` all take an optional `allowedModules` set, so the recommender never points at a locked level and drills never draw on locked material. Level and question counts on `/learn` and `/progress` describe only what the account can open.
- A cleared level's best score is a `ScoreBadge`, banded the way the student will be graded: red under 60, brass through the sixties to the eighties, green from 90. `Current`, `Locked` and `Not started` take the same boxed shape so the column reads as one control rather than four loose strings.
- Locked modules render as `LockedModule`: a compact row with name, description, level and question totals, and one quiet Unlock link to `/pricing`. No level structure or question content. Five full unlock cards read as an upsell wall, five rows read as the rest of the curriculum, which is what they are.
- **Temporary review access:** signed-in pricing actions call `POST /api/review-access`, which sets an HTTP-only `alpha-review-access` cookie. Development accepts it automatically; production accepts it only when `ENABLE_REVIEW_ACCESS=true`. The root provider promotes the effective client plan to Pro, the session route applies the same override on the server, and `/learn` makes every level selectable so reviewers can inspect lessons without completing prerequisites. This is a review shortcut, not billing state.

**Checkout is not connected.** Durable Pro accounts still come from `PRO_EMAILS`; the review cookie is temporary inspection access only.

## The core loop

```
Path (/learn)                      module sheet -> level tiles
   |  recommendNext() fills the "Up next" sheet, or the student picks a tile
   v
LevelDetail panel                  summary, concepts, best run, Start
   v
/session/[levelId]                 LevelExperience
   |                               LessonReader: Fundamental concepts
   |                               -> Interview applications
   |                               -> Interview applications
   |                               -> locked quiz roster
   |  Start questions writes ?phase=questions so refresh preserves the phase
   v
SessionPlayer
   |
   |  useSession(questions, levelId, "level")
   |    answering -> submit -> feedback -> advance -> answering ...
   |    each question appears once: queueMicrotask(recordAnswer(..., "level"))
   |      -> applyAnswer() updates ConceptMastery for every concept on the question
   |      -> a miss opens or updates its persistent ReviewItem
   v
phase === "done"
   |  completeLevel(levelId, accuracy) -> best score, best stars, XP on first clear
   v
SessionResults                     first-try / added to review / bonus / time,
   |                               this-level concept results + current mastery,
   |                               next recommendation
   v
back to /learn  (unlocks the next level, shifts the recommendation)
```

### Session mechanics (`src/lib/useSession.ts`)

- Three phases: `answering` → `feedback` → (`answering` | `done`).
- **Every question appears once.** `outcomes[questionId]` is written once; accuracy, mastery, and XP all read from that permanent pass.
- **Misses leave the level.** A wrong level answer opens a `ReviewItem`. A wrong review answer keeps it open, and a correct review answer removes it.
- `combo` counts consecutive correct answers (resets on a miss); `bestCombo` is tracked in state.
- `outcomes` is exposed so the roster and results can render the permanent per-question state.
- **An unfinished quiz survives leaving the page.** `src/lib/sessionDraft.ts` defines a serializable `SessionDraft` (question ids, index, phase, in-progress answer, graded result, outcomes, combo, XP) and the store persists it under `sessionDrafts[draftKey(levelId)]`. `useSession` restores a draft once after hydration and saves after every meaningful transition. `isResumableDraft` requires the identical ordered question ids, so a curriculum edit invalidates the draft instead of resuming into the wrong questions. Restoration never calls `recordAnswer`: a restored feedback phase would otherwise grade the same answer twice. Completing the level clears the draft.
- Keyboard flow lives in `SessionPlayer`: digit keys select/toggle choice and multi options, `Enter` submits during `answering` and advances during `feedback`.
- Animation note in `SessionPlayer`: entrance-only, no `AnimatePresence` around the question card. An exit animation would gate the next question on an animation frame, and a throttled/background tab can stall that indefinitely, the session looks frozen. Don't reintroduce one.

## Content schema

Authored in `src/content/`, typed by `src/content/types.ts`, assembled and indexed by `src/content/index.ts`. Content is TypeScript so curriculum mistakes are compile errors.

```
Curriculum
└── Module        id, name, tagline, description, accent (hex), icon (glyph)
    ├── Concept[] id, moduleId, name, blurb        ← mastery is tracked per concept
    └── Level[]   id, moduleId, index (1-based), title, summary, difficulty
        └── Question[]
```

Current size: 6 modules, 55 concepts, 60 levels, 600 questions.

| Module | Levels | Concepts | Questions | Accent |
| --- | --- | --- | --- | --- |
| accounting | 10 | 9 | 100 | `#0e7a52` |
| valuation | 10 | 7 | 100 | `#60a5fa` |
| dcf | 10 | 10 | 100 | `#f59e0b` |
| ma | 10 | 9 | 100 | `#a78bfa` |
| lbo | 10 | 10 | 100 | `#f472b6` |
| restructuring | 10 | 10 | 100 | `#dc6b2f` |

`accent` is rendered as the rule at the top of each module sheet, the fill of a cleared level marker, and the module progress meter. Every module progresses from core mechanics to applied interview work. Questions nine and ten of every level are advanced or interview difficulty, at least two of the final four questions use an applied format, and every module's tenth level contains at least four grouped models.

Module order in `MODULES` (`src/content/index.ts`) *is* the recommended path: Accounting first because everything leans on it, then Valuation, DCF, M&A, LBO, and Restructuring. Restructuring sits last because it applies valuation and capital-structure mechanics after the original financing stops working.

### Question kinds

Every question carries `id`, `concepts[]` (first entry is primary), `difficulty`, `prompt`, `explanation`, optional `context` and `hint`. The discriminant is `kind`:

| `kind` | Shape | Count | Grading |
| --- | --- | --- | --- |
| `choice` | `options[]` (each with optional `rebuttal`), `answerId` | 193 | Exact id match |
| `multi` | `options[]`, `answerIds[]` | 56 | All-or-nothing, no partial credit; `parts` marks per-option correctness |
| `numeric` | `answer`, `tolerance` (default 0.01), `unit`, `format` | 203 | Absolute tolerance |
| `order` | `steps[]` **authored in correct order** | 41 | Position-by-position; display order comes from `seededShuffle` |
| `impact` | `lines[]` of `{ id, label, answer, tolerance }`, `mode: "delta" \| "direction" \| "value"` | 48 | Every line must match |
| `model` | grouped `sections[]`, each containing workbook-style `lines[]` | 59 | Every line across every section must match |

`impact` is a compact multi-line mechanics question. `mode` picks the input affordance: `delta` uses a direction toggle plus magnitude, `direction` uses the toggle only with -1/0/1 answers, and `value` accepts a signed numeric answer per line. `model` expands that interaction into named workbook sections for three-statement, valuation, transaction, debt, returns, liquidity, and recovery cases.

`difficulty` is `fundamentals | core | advanced | interview`, with `DIFFICULTY_WEIGHT` = 1 / 1.15 / 1.35 / 1.6. That weight drives both XP and how far an answer moves the mastery estimate.

`rebuttal` on a wrong option is the teaching payload, it names the misconception and is shown in the feedback bar. Author them.

### Grading (`src/lib/grade.ts`)

`AnswerValue` is a discriminated union parallel to `Question["kind"]`. `emptyAnswer()` builds the blank, `isAnswerComplete()` gates the submit button, `grade()` returns `{ correct, parts? }` where `parts` maps sub-element id → correct, used to highlight exactly which line/step/option was wrong. `rebuttalFor()` pulls the rebuttal for the specific wrong pick.

### Deterministic shuffle (`src/lib/shuffle.ts`)

`seededShuffle(items, seed)`, FNV-1a hash + mulberry32. Order-question steps must scramble the same way on server and client and across re-renders, or the list jumps under the cursor. Seed from the question id. If the shuffle returns the original order it swaps the ends once.

## Adaptive model

Three files, layered:

### 1. `src/lib/mastery.ts`, per-concept estimate

`ConceptMastery = { conceptId, strength, attempts, correct, lastSeen }`.

- `strength` is an exponentially-weighted estimate of P(correct), **not** raw accuracy. Starts at `INITIAL_STRENGTH = 0.3`.
- `applyAnswer()`: `strength += α · (target − strength)`.
  - `α = learningRate(attempts) = max(0.18, 0.45 / (1 + attempts·0.18))`: early answers move it a lot, later answers are small corrections.
  - `target = targetFor(correct, difficulty)`, where `hardness = (weight − 1) / 0.6` maps difficulty to 0..1. Correct → `0.85 + 0.15·hardness`; wrong → `0.35·hardness`. So nailing an interview question is strong evidence for, and missing a fundamentals question is strong evidence against.
- **Decay is applied at read time, never written.** `effectiveStrength(m, now)` applies `retention = exp(−days / 30)` toward a `DECAY_FLOOR` of 0.4. Stored history is never rewritten, so a student returning after a month sees honest numbers without their record being mutated.
- `confidence(m) = 1 − exp(−attempts/3)`: how much to trust the estimate (two attempts is a guess, six is a read).
- `band()` → `unseen | shaky | developing | solid | mastered` at cutoffs 0.45 / 0.65 / 0.85, with `BAND_LABEL` and `BAND_COLOR` lookups.

### 2. `src/lib/progression.ts`, unlock and status

- **Unlock rule:** level `index === 1` of every module is open from day one (a student two weeks from a superday can jump straight to LBO). Every later level unlocks when the previous level in the same module has `completions > 0`.
- `levelStatus()` → `locked | available | started | complete | perfect`. Any recorded completion is complete; `perfect` means 3 stars. Historical low scores still unlock the next level.
- `moduleStats()` gives `{ total, cleared, stars, maxStars, ratio }` for the module headers.

### 3. `src/lib/adaptive.ts`, the recommender

`rankLevels({ mastery, levels })` scores unlocked levels with zero completions and sorts descending. `recommendNext()` takes the top one:

| Case | Score | `kind` | Reason shown |
| --- | --- | --- | --- |
| Not yet completed | `100 − curriculumIndex·1.5`; `−18` if prerequisite concepts are shaky (`sampled > 0 && mean < 0.45`) | `next` | Continue the curriculum or build the next layer carefully |

Then decay pressure applies to every case: `score += (1 − mean)·20` when the level has any sampled concepts. `mean` is `levelStrength()`, the mean `effectiveStrength` over the level's concepts, ignoring untouched ones, defaulting to 0.5 when nothing is sampled.

Completed levels are never recommended. Concept decay still affects mastery and weakness-review ordering, so reinforcement happens without replaying a curriculum result.

Also here:
- `conceptSignals(mastery)`: every concept with strength + band, including unseen ones (backfilled with a safe blank).
- `weakConcepts(mastery, limit)`: attempted concepts only, weakest first. Powers the Learn page rail and `/practice`.
- `buildPracticeSession(mastery, reviewQueue, recentlyCorrect, size)`: fixed at `DRILL_SIZE` (12). Open misses come first, ordered by weakest primary concept and oldest miss, then questions on the weakest concepts, then a ranked remainder of every eligible unlocked question so a set always reaches 12 when 12 exist. It de-duplicates and respects module entitlements. Slicing a batch never removes anything from the persisted bank. It also returns `openMissesInSet` and `openMissesRemaining`, so a student with a hundred open misses sees what this set clears rather than a queue that appears to shrink at random.

## Progress store (`src/store/progress.ts`)

Zustand + `persist`, key `alpha-progress-v2`. Shape: `xp`, `streakDays`, `lastActiveDay`, `activeDays[]` (capped at 365), `dailyGoal`, `levels: Record<levelId, LevelProgress>`, `mastery: Record<conceptId, ConceptMastery>`, `reviewQueue: Record<questionId, ReviewItem>`, `answerLog: AnswerRecord[]` (capped at 500), `sessionDrafts: Record<draftKey, SessionDraft>`, `hydrated`.

- `recordAnswer(question, levelId, correct, source)`: updates mastery for **every** concept on the question, transitions the review bank from explicit `level | review` source, adds `XP_PER_CORRECT (10) × difficultyWeight` when correct, appends to the answer log, and touches the streak.
- XP is stored in points and **displayed in dollars**: `BONUS_PER_XP = 10`, so a correct fundamentals answer banks $100 and the UI shows `bonus(xp * BONUS_PER_XP)`. "Bonus banked" is the app's unit of earned work.
- `completeLevel(levelId, accuracy)` returns `{ xpEarned, stars }`. **A level can be retaken as often as the student wants**, because practice that can only happen once is not practice. Each run increments `completions`, writes `lastAccuracy`, and keeps the maximum of `bestAccuracy` and `stars`, so a worse retake never erases a good result. `starsFor()`: 3 at ≥99.9%, 2 at ≥80%, 1 at ≥60%. `XP_LEVEL_BONUS (25)` and any perfect bonus are paid only on the first clear, so replaying improves the mastery estimate without farming the bonus.
- Streak: day-keyed (`YYYY-MM-DD`); a gap of exactly 1 day increments, anything else resets to 1.
- `partialize` strips `hydrated`, persisting it would make a reload think it had already rehydrated.
- Persist version 2 reconstructs unresolved historical misses from the latest bounded answer-log state, backfills an empty queue when needed, and normalizes old replay counts to one. `onRehydrateStorage` also backfills mastery entries for concepts added since the save was written. **Adding concepts to the curriculum is safe; renaming concept ids orphans history.**

### Hydration rule

Progress lives in `localStorage`, so the first client render must match the server's empty state. Any component reading the store gates on `useHydrated()` from `src/components/ui/primitives.tsx` and renders a placeholder/zero until it flips. Skipping this produces hydration mismatches, the Learn page hero, stat cells, and nav counters all follow the pattern.

## UI layer

### The design system, "Pitchbook"

Content lives on white **sheets** floating on a warm **desk**. Tokens are CSS variables in `globals.css`, re-exported to Tailwind via `@theme inline`.

| Token | Hex | Job |
| --- | --- | --- |
| `--desk` / `--sheet` | `#efede8` / `#ffffff` | Ground and page |
| `--rule` / `--rule-2` | `#dfdad1` / `#c9c3b8` | Structure |
| `--ink` / `--ink-2` / `--ink-3` | `#101720` / `#4a5666` / `#5f6976` | Type, all three clear 4.5:1 on both grounds |
| `--navy` | `#14315c` | Primary button, brand, structural accent |
| `--input` | `#1f5fd0` | **What the student supplied**, selected options, typed figures |
| `--linked` | `#0e7a52` | Correct, mastered, linked |
| `--flag` | `#b3261e` | Wrong, stale |
| `--brass` | `#7e560c` | Earned, bonus, streak, interview-difficulty tag |

**Color is never decorative.** The blue/green/red split is the model-formatting convention the questions themselves are about: blue is a hardcoded input, green is a link, red is a flag. Adding a colour means adding a rule.

Type has three roles and one rule: **the serif asks, the sans answers, the mono counts**. `.serif` (Newsreader) is for prompts, level titles and result headlines; IBM Plex Sans is body and every control; `.mono` (IBM Plex Mono, tabular) is every figure.

`cx` lives in `src/lib/cx.ts`, not in `primitives.tsx`, and is re-exported from there for convenience. A plain function exported from a `"use client"` file becomes a client reference and throws when a server component calls it, which is exactly what `/pricing` hit.

**Nothing in this app is set in all capitals.** Section labels use `.label` (Newsreader italic, sentence case) and inline meta uses `.meta` (mono, sentence case). Both replaced the tracked-out uppercase eyebrow that every generated interface reaches for. Source strings are written in sentence case, so there is no `uppercase` utility left anywhere to strip.

**No em dashes in copy.** Not in UI strings, question explanations, emails, comments, or this file. Use a comma, a colon, or a full stop. A standalone dash glyph (the "no change" toggle, an empty stat) uses an en dash.

`src/components/ui/primitives.tsx` holds the kit: `cx`, `useHydrated`, `bonus`, `formatClock`, `Label`, `Sheet`, `Meter`, `Grade` (three-mark level rating), `Button` (`primary | outline | ghost | quiet` × `sm | md | lg`), `Tag`, `FootballField`, and the `ArrowRight` / `Check` / `Cross` / `Lock` glyphs.

`Button` has an `inverse` variant (white on navy) for use inside the account header. Reach for a variant rather than passing `className="bg-white text-[var(--navy)]"`: two colour utilities of equal specificity resolve by stylesheet order, not by the order you wrote them, so the override loses at random. That is what turned the account header's primary button into white text on a white background.

`Tag` tones are `neutral | quiet | navy | input | linked | flag | brass | solid`, and they distinguish rather than decorate. The three tags on a question card answer different questions and so carry different colours: format is quiet, concept is navy, and difficulty climbs green (fundamentals) to blue (core) to brass (analytical) to filled navy (interview).

**`FootballField` is the signature component.** It is a valuation range chart repurposed for the mastery model: bar = the plausible range (width driven by `confidence()`), tick = the point estimate, optional ghost mark = the estimate before this session. It appears on the Path page (weakest concepts), the results screen (movement) and the Record page (whole book). It is the reason `confidence()` exists.

### Marketing motion (`src/components/marketing/`)

- `Reveal`: fades a block up the first time it enters the viewport, then disconnects the observer so scrolling back does not replay it. Takes a `delay` for staggering. Also staggers the module sheets on `/learn`.
- `TypedHeadline`: types the hero line out on load. The full sentence is always in the DOM in an `sr-only` span, and an invisible copy reserves the final height so nothing below shifts while characters land.
- `TypedHeadline` takes `startOnView` for section headings, which hold until the heading scrolls into view, and `as` to render an `h2`.
- `AnchorScroll`: intercepts in-page anchor clicks and centres the target in the viewport when it fits, falling back to a top alignment under the header when it does not. The browser's native behaviour parks a short section at the top of the screen with dead space beneath it. Section ids sit on the inner content wrapper, not the padded `<section>`, so the measured height is the content.
- Both no-op under `prefers-reduced-motion`, and `.reveal` returns to `opacity: 1` there, so a suppressed entrance can never leave content invisible. `html { scroll-behavior: smooth }` makes anchor links travel rather than jump, and is switched off under the same query.

**Levels run down the page, not across it.** `ModuleRow` renders a single-column `<ol>` of full-width `LevelRow`s joined by a connector rule, with the selected level's detail expanding directly beneath its own row. Ten stacked rows read as a course with a beginning and an end; four across a grid read as a widget.

**The mastery sheet lives on Drill, not Learn.** The weakest-concepts sheet opens `/practice`, above the drill hero, because it is the evidence for the recommendation the hero then makes. Drill's own bottom table stays: the top sheet is the six weakest concepts and the argument, the bottom table is the whole record.

`UpNext` (`src/components/learn/UpNext.tsx`) is the only surface on Learn that is not a white sheet: the page is curriculum rendered on paper, so the one action worth taking inverts to navy. It shows the module, level number, question count, title and the level's own `summary`, then the button. It deliberately shows the level summary rather than the recommender's `reason`, because every level carries a summary of roughly the same length while the reasons vary in tone and usefulness.

`/practice` is linked from the chrome as **Drill**. `/progress` still works but is reachable by URL only, until it earns a place in the navigation.

Session components:
- `LevelExperience`: level-only wrapper that builds the lesson and hands it to `SessionPlayer`. `SessionPlayer` owns the continuous chapter-to-quiz stage machine and writes `?phase=questions` with `history.replaceState`, so the shell never remounts when the quiz starts. Adaptive review sessions bypass the lesson stages and still open directly in `SessionPlayer`.
- `LessonReader`: exactly two teaching sections for every level, followed by a locked quiz roster in the persistent left outline. Fundamental concepts goes straight from the page title into a stack of concept briefs. Interview applications presents three case records: a worked case built from the authored example, a follow-up on the underlying logic, and a pressure test on verification. Each is a navy prompt band over a model answer that opens with a bold `Sample Response:`. There are no label columns beside either: a numbered gutter next to a heading that is already in order is furniture.
- **A concept brief is five labelled blocks, not a definition.** `buildConceptSection` in `src/content/lessons.ts` renders `ConceptTeaching` as **What it is** (`definition`), **How it works** (`mechanics`), **In an interview** (`interviewUse`), **Worked example** (`example`, on a tinted `--sheet-2` panel), and **Watch for** (`commonMistake`). `interviewUse` and `commonMistake` were authored long before anything rendered them. `explanation` stays on the section as all five blocks joined, because term annotation and the originality audit both read a concept as one body of prose.
- **Every concept carries a worked example with real figures.** `ConceptTeaching.example` is keyed in a separate `EXAMPLES` map typed `Record<keyof typeof BASE_TEACHING, string>`, so a missing example is a compile error rather than a concept that teaches without ever showing a number. A test asserts each one contains a digit.
- **Marked terms are jargon, never the level's own concepts.** A concept's heading and its **What it is** block sit inches apart, so a tooltip repeating the definition is noise. `src/content/glossary.ts` holds `JARGON`, and `jargonFor()` keeps only entries the page actually uses, minus anything whose name is contained in one of the level's concept names. MoIC gets marked inside Returns sensitivities; "Equity Value" does not get marked inside Enterprise vs. Equity Value. `annotateFirstTerms` matches whole words only: without the boundaries, EBIT splits the middle out of EBITDA.
- **The tooltip opens below the term, and nothing clips it.** Anchored above, a term on a first line opened into the card's own edge. The concept stack and example cards round their children instead of using `overflow-hidden`, and the tooltip is scoped to `group/term` rather than the bare `group` the section already uses for its hover rule, which was opening every tooltip in a card at once.
- **A defined term inverts on the navy band.** The light-ground marking (dark ink, `--input-line` underline) disappears against navy, so `DefinedTerm` takes a `dark` flag and switches to white type with a white underline. A marking that is technically correct and unreadable is not a marking.
- **Diagrams appear on the opening level of a module and nowhere else.** `LessonPage.diagram` is filled from the module guide only when `level.index === 1`. The picture is worth drawing once, where the module's pieces are introduced. Repeating it on all ten levels turns it into wallpaper.
- `LevelShell`'s left rail renders each stage as its own bordered card rather than rows sharing one rule, so the outline reads as three components. `lockedStages` comes from the furthest stage `SessionPlayer` has actually reached, so Interview applications carries a lock until Fundamental concepts is passed, exactly as Quiz already did.
- The quiz outline lists `Question 01` through `Question 10`. It carries no second number badge beside each row: the label already numbers the question.
- A level title is a display heading, not a noun phrase, so generated example prompts quote it rather than dropping it into a sentence. `"After your initial the three statements answer"` is what happens otherwise.
- **Lessons are authored per level, not per module.** `src/content/levelGuides.ts` holds a `LEVEL_GUIDES` entry for each level in accounting, valuation, DCF, M&A and LBO, supplying the level focus and original worked example. `src/content/lessons.ts` converts that material into the two-section article and falls back to the module guide in `GUIDES` where no level entry exists, which is currently restructuring only. A test asserts that no two levels in the authored modules open with the same foundation paragraph, so a generic lesson cannot quietly reappear.
- **Every level closes on a hinted question.** `src/content/hints.ts` maps each level id to a hint aimed at the method the lesson taught rather than the answer, and `src/content/index.ts` attaches it to the final question during assembly. An authored hint on the question always wins. Attaching centrally means it works regardless of whether a module writes questions as literals or through factory helpers.
- `SessionPlayer`: breadcrumb header with elapsed clock, a left **roster** of the level's one-pass questions, the question sheet, a rising `FeedbackSheet`, and a bottom action bar (progress · counter · Check/Continue). Keyboard: letters or digits select, Enter checks then advances. It redirects completed level URLs after hydration and snapshots mastery at session start (`beforeRef`) so results can show movement.
- `FeedbackSheet`: correctness and the graded correct answer are available to every account. Pro sees one paragraph in one typeface, built by `feedbackProse()` from the rebuttal, explanation and hint in that order; a part already contained in what came before is dropped, because authored rebuttals routinely restate the whole explanation. Red when wrong, ink when right. Three stacked type treatments read as three unrelated notes, and it is one answer to one question. Free sees a compact explanation entitlement panel linking to pricing.
- `QuestionCard`: tag row (kind / concept / difficulty), then one continuous serif question. Context and prompt share the same typography so a scenario and its instruction read as one question.
- `inputs.tsx`: `ChoiceInput`, `MultiInput`, `NumericInput`, `OrderInput`, `ImpactInput`, `ModelInput`. Each renders its own correct/incorrect state from `GradeResult.parts`. Workbook units stay attached to the value field, including currency prefixes, rather than floating as separate row content.
- `SessionResults`: crumb rule, headline by accuracy, four stat cells (first-try / added to review / banked / time), a concept table separating this level's correct count from the longer-term mastery estimate, and two actions: the next level and back to the path. Do not label lifetime mastery counters as a level result. The score column is green on a clean sweep, red only on a blank, and plain ink for a partial: colouring 2 of 3 red reads as "you got none of these".
- **No weakness-review action on a level surface.** The queue aggregates misses from every level, so offering it from one level's detail panel or results screen implies a scope it does not have. Drill is reached from the navigation and from the Learn page's mastery sheet, which are the surfaces that actually describe the whole record.
- Hints are opt-in and Pro-only. `hintFor(question)` prefers the authored level hint and otherwise returns the first sentence of the primary concept's `mechanics`: the rule that decides the answer, stated without giving it. `commonMistake` was tried here first and read as a warning about some other question, because a misconception is not a method. A free account sees a lock and that the hint exists, rather than a control that looks broken.

## Conventions

- Content and lib modules carry doc comments explaining *why* a rule exists (the one-pass rule, review transitions, read-time decay, idempotent completion, the entrance-only animation). Keep that density when editing, those comments are load-bearing.
- Colors and type sizes are written inline as `text-[14.5px]` / `text-[var(--ink-2)]` rather than through a Tailwind scale. Match the surrounding file rather than introducing a scale halfway.
- **The component classes in `globals.css` (`.serif`, `.mono`, `.label`, `.sheet`) live inside `@layer components`.** They must stay there: unlayered CSS outranks Tailwind's utility layer, so moving them out silently breaks every `font-semibold` on a `.serif` element and every `border-l-[var(--flag)]` on a `.sheet`.
- Responsive is a requirement, not a pass: breakpoints at 390 / 768 / 1024 / 1440, bottom tab bar below `md`, no horizontal scroll.
- `"use client"` on anything touching the store, `motion`, or hooks. Only `src/app/session/[levelId]/page.tsx` and `layout.tsx` are server components.
- Adding a module: create `src/content/modules/<id>/index.ts`, add the id to `ModuleId` in `types.ts`, import and append it to `MODULES` in `index.ts`. Everything downstream, including indices, counts, mastery backfill, recommender, and entitlement filtering, derives from that array.
