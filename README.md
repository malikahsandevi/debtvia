# Debtvia — Loan & Debt Payoff Calculators

A free personal-finance calculator website for a US audience, built to earn
through Google AdSense first and affiliate offers later. **Frontend only:**
no own backend, no server, no database of ours. All math runs in the
browser. Optional accounts use **Firebase** (Auth + Firestore) directly
from the browser SDK.

**Brand:** Debtvia (debt + via — the path out of debt).
Tagline: *Loan & debt payoff calculators.*

**Domain (final, owner decision 2026-12-24):** https://debtvia.web.app
(Firebase Hosting). No custom domain will be purchased; this is the
permanent canonical host everywhere (canonicals, Open Graph, sitemap,
robots, print footer).

**Contact email (hidden, owner decision 2026-12-24):** the address is
never shown as plain text anywhere on the site (Contact, Privacy,
footer, JSON-LD). The Contact page has one "Send us a message" button
(Privacy only links to /contact/) (`components/ContactButton.tsx`) that assembles
the mailto address in the browser only on click, split into pieces in
code so scrapers cannot harvest it from the HTML. To change the
address, edit the pieces in that component.

## What's inside

12 calculators, each its own SEO page with formula, worked example, FAQs,
chart, scrollable schedule table, printable report and shareable URL:

Loan Payoff · Extra Payment · Credit Card Payoff · Debt Snowball ·
Debt Avalanche · Refinance Break-Even · Car Loan Refinance ·
Mortgage Extra Payment · Biweekly Mortgage · Amortization ·
Personal Loan · Auto Loan

Plus: home with search/filter, About, Contact, Methodology, Privacy
Policy, Terms, Disclaimer, Saved Calculations page, 404, sitemap, robots.

Login is **optional**. Calculators work fully without an account (important
for SEO and AdSense). Logged-in users can save calculations to Firestore
under their own user ID and reopen / rename / delete them.

## Competition & differentiation

Bankrate, NerdWallet and Calculator.net own the head keywords ("mortgage
calculator", "car loan calculator") — Debtvia does not fight them there.
Strategy (detail: `docs/SEO-KEYWORDS.md`):

- **Long-tail first:** specific payoff questions the big sites answer
  generically — credit-card payoff time/cost, snowball vs avalanche on the
  user's own debts, refinance break-even including lifetime cost, biweekly
  vs monthly. Best early target: credit-card payoff (~25K/mo, KD ~39 est.).
- **Tool-first pages:** calculator above the fold, then formula, worked
  example, assumptions, FAQ — no advice articles, no invented expertise.
- **Trust as the differentiator (YMYL):** named author on every calculator
  (Ahsan Ali, software developer, explicitly not a licensed financial
  advisor), published formulas, independently verified sample values
  (`docs/CALCULATOR-VERIFICATION.md`), review dates, corrections route.
- **Utility the giants gate:** no sign-up to calculate, inputs never leave
  the browser, printable report, shareable URL, optional saved calculations,
  side-by-side method comparison, 46-language selector. Major languages
  (Spanish, Arabic, Urdu, French, German, Hindi, Portuguese, Italian, Dutch,
  Turkish, Russian, Japanese, Korean, Chinese) translate the full visible
  copy — nav, home, calculators, inputs, results, FAQ answers, articles and
  static pages. Full-page machine translation uses Google Translate, loaded
  lazily only when a language is selected and driven by our own picker
  (Google banner/box hidden, choice persisted, English restores the
  original). RTL only for Arabic, Urdu, Persian and Hebrew.
- **Honest limits:** new site, no traffic history, head terms out of reach
  for now; growth comes from long-tail rankings + Search Console data over
  30/60/90 days, then AdSense. No fake reviews, ratings or statistics, ever.

## Stack

**Next.js (App Router) + React + TypeScript + Tailwind CSS + Lucide icons.**
Every page is statically generated at build time (`output: 'export'` in
`next.config.ts`), so the deployed site is plain HTML/CSS/JS — fast first
paint, each calculator its own indexable page, zero server cost. Server
components by default; client components only for calculator interactivity,
home search/filter, FAQ accordions and Firebase auth. No API routes, no
server actions, no backend of ours.

## Project structure

```
app/               routes: home, calculators/[slug], trust pages, saved,
                   not-found, sitemap.ts, robots.ts, globals.css (Tailwind)
components/        Header, Footer, Calculator, HomeExplorer, AuthProvider,
                   SavedList, Faq, CalcCard, icons
lib/content.ts     calculator catalogue: fields, copy, FAQs
lib/finance.ts     math engine (pure, tested)
lib/compute.ts     per-calculator result builders
lib/firebase-config.ts  Firebase web config (project debtvia, set 2026-12-24)
.firebaserc         Firebase CLI default project (debtvia)
lib/site.ts        SITE_URL (https://debtvia.web.app, final) + brand constants
public/assets/     og.png, favicon.svg
tests/             automated math tests (node --test)
out/               static export (generated, what gets hosted; not in git)
firestore.rules    owner-only Firestore security rules
firebase.json      Firebase Hosting + Firestore config
screenshots/       verification screenshots (not deployed, not in git)
```

## Run locally

```bash
npm install
npm run dev                             # http://localhost:3000
npm test                                # math tests (17 tests)
npm run build                           # static export → out/
npm run preview                         # serve out/ on :8931
```

Node 20+ recommended.

## Remaining steps

The site is live at https://debtvia.web.app (final domain — no custom
domain purchase, no mailbox to create; the contact address stays
hidden behind the message button — see above).

1. **GitHub auto-deploy** — finish the GitHub email verification so
   `firebase init hosting:github` completes and every push to `main`
   deploys to Firebase Hosting automatically (until then, deploy
   manually with `firebase deploy --only hosting`).
2. **Google Search Console** — add https://debtvia.web.app, submit
   https://debtvia.web.app/sitemap.xml, request indexing.
3. **AdSense later** — apply once traffic is steady (see sequence
   below).

## Firebase setup (accounts + saved calculations + hosting)

The Firebase project **debtvia** was created by the owner on
2026-12-24 and its web config is already integrated in
`lib/firebase-config.ts` (projectId `debtvia`). The login form is
therefore real, not "Accounts coming soon". Firebase **Analytics is
intentionally not initialized** — there is no `getAnalytics` call
anywhere; `measurementId` sits in the config object only, exactly as
issued, so no extra tracking runs (the Privacy Policy says so).
The Firebase web `apiKey` is a **public identifier, not a secret**;
security comes from Firestore rules + authorized domains.

Remaining console steps (owner, in this order):

1. **Authentication** → Get started → enable **Google** and
   **Email/Password** providers.
2. **Authentication → Settings → Authorized domains** → add
   `debtvia.vercel.app` and `debtvia.web.app` (the `*.firebaseapp.com`
   auth domain is added automatically).
3. **Firestore Database** → Create database → production mode →
   pick a US region (e.g. `nam5` / `us-central`).
4. Deploy the owner-only security rules from this repo:
   `firebase deploy --only firestore:rules`
   (or paste `firestore.rules` into Firestore → Rules → Publish).
   This makes saved calculations readable/writable only by their
   owner (`request.auth.uid == userId`).
5. Test: open the site, Log in with Google, save a calculation, check
   it appears under **Saved**, reopen and delete it.

Free tier (Spark plan, no card) is enough for a long time: Auth is
free, and Firestore's free quota covers far more saved calculations
than a new site will see. Hitting a limit stops the service — it
never auto-charges.

### Local-first storage + Firebase request budget (2026-12-25)

Owner rule: as much data as possible stays on the device, and Firebase
requests are kept to a minimum (`lib/local.ts`):

- **Calculator inputs** auto-save to `localStorage` per calculator
  (debounced) and restore on revisit. URL share params win over local
  inputs. Recently used calculators (home strip) and recent searches
  (search dropdown) are local only.
- **Saved calculations** are cached in `localStorage`
  (`debtvia-saved-cache:<uid>`). The Saved page shows the cache
  instantly and reads Firestore **at most once per browser session**
  to sync. Save/rename/delete update the cache in place — no re-reads.
  Profile saved-count comes from the cache (Firestore read only when
  no cache exists, which then fills it). Sign-out clears the cache.
- **Auth hint** (`debtvia-auth-hint`: name/email/avatar) renders the
  signed-in header instantly. The Firebase **Auth SDK loads only**
  when a hint exists, on `/saved`/`/profile`, or when login/save is
  opened; the **Firestore SDK loads only** when saved data is read or
  written. Signed-out calculator browsing makes **zero** Firebase
  requests (verified by network log). No polling, no listeners
  (`onSnapshot` is not used anywhere).
- **Clear local data** on the Profile page wipes on-device calculator
  data (inputs, recents, searches, saved cache); account data,
  language/theme and the session are untouched.

Firestore call inventory: saved-list `getDocs` ≤1/session (0 when the
cache is already synced), profile count `getDocs` only on first-ever
visit, `addDoc` per explicit save, `updateDoc` per rename,
`deleteDoc` per delete, account deletion deletes by cached IDs
(`getDocs` only if no cache). Auth: one `onAuthStateChanged`
subscription when the SDK loads, plus explicit sign-in/out/profile/
password actions.

## Deploy

The deployable output is `out/` (Next.js static export, trailing-slash
folder URLs). Build command everywhere: `npm run build` · Output
directory: `out`.

### Firebase Hosting (owner's chosen host, set up 2026-12-24)

`firebase.json` is configured for this: public dir `out`,
`trailingSlash: true` + `cleanUrls: false` to match the Next.js
export, immutable caching for `/_next/static/**`, no-cache HTML,
security headers (nosniff, referrer policy, SAMEORIGIN framing,
camera/mic/geolocation off — none of these block the Adsterra native
ads), and Firebase automatically serves `out/404.html` for unknown
paths. `.firebaserc` pins the default project to `debtvia`.

Exact owner deploy steps (run on a machine logged in as the owner):

```bash
npm install -g firebase-tools   # once
firebase login                  # owner's Google account
npm run build
firebase deploy --only hosting
```

Live URLs: **https://debtvia.web.app** (final canonical domain) and
https://debtvia.firebaseapp.com (same site, Firebase default twin —
cannot be removed; all links/canonicals use web.app).

### Vercel (current live host — keeps working)

The site is live at https://debtvia.vercel.app/ (Vercel project
`debtvia`, auto-deploys on push to `main`). Moving to Firebase
Hosting does not break it: both can serve the same `out/` build.
Vercel stays live as a mirror; the canonical host for search engines
is debtvia.web.app (SITE_URL), so there is a single canonical host.

**Adsterra note:** both `debtvia.vercel.app` and `debtvia.web.app`
are listed in Adsterra with their own ad units; the site picks the
matching set by hostname (see "Adsterra advertising" below).

## Search Console + AdSense sequence

1. The site is live on its final domain https://debtvia.web.app.
2. **Google Search Console:** add the URL-prefix property
   https://debtvia.web.app, verify ownership, submit
   `https://debtvia.web.app/sitemap.xml`, then request indexing for
   the home page and the 12 calculator pages.
3. Let the site collect a few weeks of real usage. Check Search Console
   for impressions/queries; fix any coverage errors.
4. **AdSense:** apply at https://adsense.google.com with debtvia.web.app.
   The site already has the pages reviewers look for (About, Contact,
   Privacy, Terms, Disclaimer, Methodology) and original tool content.
   Approval is Google's decision and is never guaranteed; thin or
   duplicate content is the usual rejection reason, which is why every
   calculator page carries unique explanations and examples.
5. After approval: add the AdSense script, place ads away from calculator
   controls (never next to buttons users must click), add `ads.txt` with
   the publisher ID Google gives you, and re-check Core Web Vitals.
6. Affiliate offers (loan/credit marketplaces) come only after real
   traffic exists, must be clearly labeled, and must never change
   calculator results.

No earnings are promised anywhere in this plan. Finance keywords pay well
per click, but ranking takes months of consistent work.

## SEO plan — first 90 days

Full keyword research, keyword-to-page map, competitor patterns and
calculator gaps: [docs/SEO-KEYWORDS.md](docs/SEO-KEYWORDS.md).
Canonical host is https://debtvia.web.app (SITE_URL in lib/site.ts);
sitemap excludes /profile/ and /saved/ (both noindex).

Strategy: long-tail first. Head terms like "mortgage calculator"
(~3.7M US searches/month, difficulty ~92) and "car loan calculator"
(550K, difficulty ~81) are owned by Bankrate/Zillow/NerdWallet. Debtvia
starts where a new domain can actually rank: payoff, extra-payment,
snowball/avalanche, refinance break-even and similar specific tools.

- **Days 1–30:** Live on debtvia.web.app. Search Console + sitemap.
  Firebase accounts live. Share calculators where genuinely helpful
  (Reddit personal-finance threads, Quora answers with the tool linked
  only when it answers the question). Watch which pages get impressions.
- **Days 31–60:** Add 6–10 long-tail variant pages off the winners
  (e.g. "mortgage calculator with extra payments", "credit card payoff
  with minimum payments", "debt snowball vs avalanche"), each a real
  tool variant, not thin duplicates. Internal-link them into the cluster.
  Apply for AdSense once traffic is steady.
- **Days 61–90:** Programmatic amount pages only where they add value
  (e.g. "$20,000 car loan payment" tables generated from the same tested
  math, with unique explanation). First affiliate test on the highest-
  traffic calculator. Review Search Console queries monthly; double down
  on pages with impressions but low clicks (title/meta improvements).

## Rules this site follows

- No fake reviews, ratings, statistics or expert credentials.
- No financial-advice articles at launch; tools + methodology only
  (finance is a YMYL category — trust pages carry the weight).
- Calculator results are never influenced by ads or affiliates.
- User numbers stay in the browser unless the user logs in and
  explicitly saves a calculation.

## Google Tag Manager (installed 2026-12-24)

- **Container ID:** `GTM-5QCSC69D` (owner's container).
- **Installed in:** `app/layout.tsx` — the `gtm.js?id=GTM-5QCSC69D`
  script (async) + `dataLayer`/`gtag('js', …)` init immediately inside
  `<head>`, and the standard `<noscript>` iframe immediately after
  `<body>` opens. Root layout = every page, exactly one tag per page.
- No other analytics is hard-coded; measurement tags (e.g. GA4) are
  managed inside the GTM container. Firebase Analytics stays off.
- Disclosed in the Privacy Policy (cookies/analytics section).
- To change/remove: edit the two spots in `app/layout.tsx` only.

## Adsterra advertising (live since 2026-12-24)

Everything needed to run/change/remove the ads is saved here — the
Adsterra dashboard does not need to be opened for normal site work.
**Adult ads are OFF on every unit. No popunder/social bar/push.**

- **Dashboard:** https://beta.publishers.adsterra.com/websites
  (owner's account; both websites Approved)

### Websites and units

**debtvia.vercel.app — Website ID 6310587**

| Placement | Format | Ad unit ID | Key |
|---|---|---|---|
| Native (UNUSED since 2026-12-25, kept for reference) | Native Banner 4:1 | 33073077 | `0e5b645a5ca13339f0744afec7a76993` |
| Left rail | Banner 160x600 | 33074072 | `9fa743ddfb100f7b6bd5acfebba13828` |
| Right rail | Banner 160x300 | 33074073 | `65484fb476319e1af213e3e38873c851` |
| Leaderboard | Banner 728x90 | 33074074 | `942f406d395d13fdaa56d0b04881d69a` |
| Box | Banner 300x250 | 33074075 | `2bd5bc0c6f18a5d898a81a3592539d44` |

**debtvia.web.app — Website ID 6310734**

| Placement | Format | Ad unit ID | Key |
|---|---|---|---|
| Native (UNUSED since 2026-12-25, kept for reference) | Native Banner 4:1 | 33074033 | `94c3bfd61839d445ae3843c436735530` |
| Left rail | Banner 160x600 | 33074208 | `a57a4f9a4b82cbc8914615f0bc0f03f7` |
| Right rail | Banner 160x300 | 33074209 | `9dbefc71811a84842cc2146921999026` |
| Leaderboard | Banner 728x90 | 33074210 | `ddbeb2095febf26ffc30f9554dc83e23` |
| Box | Banner 300x250 | 33074211 | `1145b964c228c04b4010bfb964b8ad28` |

**Native ads were removed everywhere on 2026-12-25** (owner: cards kept rendering text-only). Every former native slot now serves the 728x90 leaderboard banner (300x250 box unit on mobile), isolated in its own srcdoc iframe like every banner. Native unit IDs/keys above are kept only as a record.

### Exact ad code patterns

Banner (each unit isolated in its own srcdoc iframe in code, so the
global `atOptions` never clashes between units on the same page):

```html
<script>
  atOptions = { 'key': '<KEY>', 'format': 'iframe', 'height': <H>, 'width': <W>, 'params': {} };
</script>
<script src="https://bauval.org/22/<KEY>"></script>
```

### How it is integrated

- `components/AdBanner.tsx` holds both unit sets. **Hostname logic:**
  `debtvia.web.app` / `debtvia.firebaseapp.com` load the web.app set;
  every other host (debtvia.vercel.app, localhost, previews) loads
  the vercel set.
- Every slot lazy-loads via IntersectionObserver (400px before it
  enters the viewport), reserves its exact size (no layout jump),
  shows an "Advertisement" label, and is hidden in print / never in
  the print report. The same unit never appears twice on one page.
- **Placements (owner 2026-12-25: 5-8 ads per page, banners only):**
  left rail 160x600 + right rail 160x300 on wide desktop only
  (>=1550px, below hero, sticky, stop before footer) on every page.
  In-content banners (728x90, 300x250 box on mobile, never header/
  hero/footer, never adjacent): Home 5 (after hero, mid calculator
  grid, after grid, before FAQ, after FAQ); calculator pages 5
  (above schedule, in how-it-works, before FAQ, after FAQ, after
  related); About/Methodology/Privacy 5 (above content, 3 between
  sections, below content); Terms 4; Contact/Disclaimer 3;
  Saved/Profile 3 plus Saved in-feed box after every 6 records;
  404: 2. Desktop totals incl. rails: 7/7/7/6/5/5/4. The same
  leaderboard/box unit repeats across slots in isolated iframes;
  Adsterra fill of every repeat is not guaranteed.
- **Change a unit:** replace its key/ID in the matching set in
  `components/AdBanner.tsx` and update the tables above.
- **Remove ads:** delete the `<AdSlot>` / `<AdBanner>` / `<AdRails>`
  placements and the component; also update the Privacy Policy
  advertising section (`app/privacy-policy/page.tsx`), which
  discloses Adsterra cookies/scripts.
- **ads.txt:** not required for this setup and the issued codes
  contain no seller/publisher ID to publish. If Adsterra ever asks,
  the seller ID is only inside the dashboard — do not invent one;
  copy it from there into `public/ads.txt`.
- **Consent:** no separate cookie-consent banner; the Privacy Policy
  discloses Adsterra cookies and opt-out. If EEA/UK traffic becomes
  significant, add a consent banner and update the policy.
- **Domain is final:** debtvia.web.app (no custom domain), already
  listed in Adsterra with its own unit set. Calculator results are
  never influenced by ads.

