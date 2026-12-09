# Best Friend Health Buddy launch state

Status: built, deployed to Vercel production, QA green against the live URL. Checkout is live (Rishi's Stripe
payment link). Last updated 2026-12-08 (pre-launch appraisal changes + VSL v2 video, see the section below).

Owner / client: Rishi's student (YouTube channel for seniors). The client's name is not printed anywhere on the
site or PDFs (spelling unconfirmed).

## Live links

| Page | URL |
| --- | --- |
| VSL | https://best-friend-health-buddy.vercel.app/vsl |
| Landing | https://best-friend-health-buddy.vercel.app |
| Thank-you and delivery | https://best-friend-health-buddy.vercel.app/thank-you |

Customer access code in production: stored in `.secrets/access-code.txt` (owner-only permissions) and in the
Vercel env `VAULT_ACCESS_CODE` (Production). Verified live on 2026-10-16: `POST /api/access` returned
`{"ok":true}`. Format `BUDDY-XXXX-XXXX`, case-insensitive, unlocks /thank-you for 30 days per device. Session
secret in `.secrets/session-secret.txt` and `VAULT_SESSION_SECRET`.

Vercel project: `best-friend-health-buddy` (team rishis-projects-4e5e30dc), framework Next.js (`site/vercel.json`).
Deploy: `cd site && vercel deploy --prod --yes --force --scope rishis-projects-4e5e30dc`.
Note: `vercel link` overwrote `site/.env.local`; the local values were re-written from `.secrets/`.

## Offer

- Transformation: help adults over 50 who already know what they "should" do for their health move from scattered
  readings, missed pills and a blank mind at the doctor's to a 60-second daily check-in with a friendly buddy, a
  clean record of their numbers and one tidy page for every appointment, without apps, accounts or tech skills.
- Price: **$47 one-time**, read from the live Stripe payment link (it shows "BestFriend Health, US$47.00", live
  mode). Value stack $326 (sum of the individual values below, labelled "if sold separately"). /vsl shows no price.
- Checkout: every Buy Now goes to https://buy.stripe.com/eVq7sN64LdIU8gSbZj4ZG00 (default in `site/lib/offer.ts`,
  overridable with `NEXT_PUBLIC_CHECKOUT_URL`).
- Research and the 10 scored ideas: `research/RESEARCH.md`.

## Products shipped

| # | Product ($ value) | Job | Format | Where |
| --- | --- | --- | --- | --- |
| 01 | Buddy Daily Check-in ($67) | Keep up every day | Animated SVG buddy (blinks, waves, reacts to each answer, cheers with hearts), first-run setup (name, US/UK/other), 6 questions one at a time (mood face, medicines, water, movement, sleep, talked with someone) + note, streak ring + best/total, 7-day face strip, gentle nudges (missed days, short sleep, missed meds, low mood with 988 / Samaritans, loneliness, water, refill due, severe BP), printable weekly doctor summary, CSV, .ics daily calendar reminder | /thank-you tab 01 |
| 02 | Blood Pressure & Pulse Log ($47) | What do my numbers mean | Tool: readings with AHA or NHS bands, low/very-high and pulse messages with 911/999 and named source, 7/30-day averages, validated 2-series chart, printable doctor report, CSV; 8-page paper log PDF | tab 02; `bfhb-blood-pressure-pulse-log.pdf` |
| 03 | Medicine Schedule & Pill Chart ($47) | Did I take it, when do I reorder | Tool: med list by time slot, daily dose ticks, 7-day tally, refill-date calculator with lead days, printable weekly pill chart; 7-page PDF (list, 4 weekly charts, refill tracker) | tab 03; `bfhb-pill-chart.pdf` |
| 04 | My Daily Health Journal ($37) | How have I really been | Tool: daily prompts, mood, "for my doctor" flag (feeds 05), history, .txt export; 36-page PDF (30-day check-in sheet, 28 daily pages, 4 look-backs, summary) | tab 04; `bfhb-daily-health-journal.pdf` |
| 05 | Doctor Visit Prep Sheet ($37) | What do I say in 10 minutes | Builder: appointment, top 3 concerns, symptoms, 60-question bank, auto-pulls meds + 14-day BP + check-ins + journal notes, prints one page; after-visit notes; 8-page PDF (three-line card, question bank, sheets, cut-out cards) | tab 05; `bfhb-what-to-ask-my-doctor.pdf` |
| 06 | Fridge Emergency Info Sheet ($27) | Will helpers know what matters | Form that prints a bold fridge page + wallet cards, fills medicines from 03, no ID numbers; 3-page blank PDF | tab 06; `bfhb-fridge-emergency-sheet.pdf` |
| 07 | Home Safety & Fall-Risk Checklist ($37) | What could trip me up | Tool: CDC STEADI three questions with advice, 41 room-by-room checks in 8 rooms, printable fix-it list; 8-page PDF | tab 07; `bfhb-home-safety-checklist.pdf` |
| 08 | Healthy Waist & Weight Check ($27) | Is my waist healthy for my height | Calculator: waist-to-height ratio on NICE NG246 bands, ft/in or cm, gauge, monthly waist/weight log with change | tab 08 |

Files: `products/build_pdfs.mjs` builds all six PDFs into `site/public/downloads/` (HTML printed by system Chrome,
fails on any page overflow), renders every page to `qa/pdf-renders/` (70 pages, all checked; print-density pass
done) and the first-page previews to `site/public/previews/*.webp`. `products/sync_vsl.py` turns
`docs/vsl-script.md` into `site/content/vsl.json`. Shared content: `site/content/questions.json`,
`site/content/safety.json`, Buddy art `site/lib/buddy-svg.mjs` (used by site and PDFs).

## VSL

`docs/vsl-script.md`, value-first format, **2,019 spoken words** (~13.5 min, `docs/vsl-wordcount.txt`): hook (the car
park / "did I take it?"), the problem (it's the day, not you; WHO quote), technique 1 the kettle check-in, technique 2
two-and-two BP readings (AHA/NHS, 180/120 rule with 911/999), technique 3 list-tick-count, a Claude section with three
spoken prompts + the three safety rules, the reveal (the three-line card handed over in the first minute, Singh Ospina
et al. 2019), one pitch at the end with the disclaimer spoken and no price. Belief ladder, comparison matrix, FAQ,
who-should-not-buy and assumptions below the script.

## Design direction

ref-C structure (no colour reference). Entry for the skill ledger: `docs/design-ledger-entry.md`. Summary:

- Layout spine: floating app frame with top bar (no side rail), Buddy peeking over three white cards, check-in bar; band stack + bento grid below
- Shape system: circular motifs (Buddy, mood faces, number tokens, streak rings), pill buttons, 28px cards
- Surface treatment: cream canvas, paper frame, warm shadows, peach/mint glows, deep-teal duotone blocks
- Type: Fredoka display + Atkinson Hyperlegible Next body at 19px (self-hosted)
- Colour architecture: warm neutral (cream/sand) with a cool deep-teal accent and a coral heart; body text AAA
- Signature element: Buddy and the five-face mood row, on every page and PDF

## Truth and safety rules held

- No testimonials, ratings, review counts, user numbers or press logos; reviews section explicitly empty; the
  press-logo strip is a strip of what's inside.
- Every range names its source next to the result (AHA, NHS, NICE, CDC); statistics link to WHO 2003 and Singh
  Ospina 2019.
- "Not medical advice / talk to your doctor" on every tool, PDF, the landing page, the VSL and the footer. Buddy is
  described as a tracker and reminder, not a medical device, and "does not monitor your health" is said plainly.
- Readings above 180/120, below 90/60 or pulse outside 50-120 show contact-your-doctor and call-911/999 messages.
- Tools store data in localStorage only (one key, `best-friend-health-buddy:v1`), with backup/restore/erase. No AI
  calls, no backend data, no ID numbers asked for. Zero paid API spend; all art hand-made SVG (`docs/CREDITS.md`).

## Owner connections still required

| Connection | Value or decision | Current behaviour |
| --- | --- | --- |
| Stripe redirect | Payment link → After payment → "Don't show confirmation page" → redirect to `https://best-friend-health-buddy.vercel.app/thank-you` | Buyers land on Stripe's receipt with no link to the members page |
| Access code delivery | Give buyers `BUDDY-…` code (see `.secrets/access-code.txt`), e.g. in the welcome/receipt email | Buyers reaching /thank-you can't unlock without it |
| Stripe product name | Stripe shows "BestFriend Health"; site says "Best Friend Health Buddy" | Optional rename in Stripe for consistency |
| VSL video | `NEXT_PUBLIC_VSL_VIDEO_URL` (YouTube link; privacy-enhanced embed) | "Video coming soon" frame + the full written lesson |
| Support email | `NEXT_PUBLIC_SUPPORT_EMAIL` | Pages say support isn't set up; point buyers to the Stripe receipt contact |
| Refund terms | Owner decision | Pages say refunds are handled by the seller |

After setting any `NEXT_PUBLIC_*` variable, redeploy with `--force`.

## Verification

- `npx tsc --noEmit` clean, `eslint` clean (one img-element warning), `next build` clean.
- `qa/browser-qa.mjs` against production (`qa/prod-run.log`, `qa/browser-qa-report.json`): exit 0. 31 boolean checks
  true, 0 console/page errors, zero horizontal overflow at 390 (all three routes + all eight unlocked tool tabs),
  720, 1024 and 1440; one h1 per page; no missing images, empty links, unlabeled controls or unnamed buttons; skip link
  first; CTA above the fold; speech bubble clear of CTAs at 1024; wrong code refused, right code accepted; every tool
  exercised for a real outcome (check-in + streak, .ics download, weekly print, BP NHS/severe/AHA categories, BP report
  print, meds tick + refill warning, pill chart print, journal save, visit sheet pulls meds/BP/journal, emergency sheet
  print, safety advice + count, waist ratio 0.52 band), state persists after reload; all 6 PDFs 200 + application/pdf;
  all Buy Now links = the Stripe link; landing shows $47 and $326; /vsl has no price and no Stripe link.
- curl on 2026-10-16: `/`, `/vsl`, `/thank-you` 200; six downloads 200 `application/pdf`; `/api/access` with the
  production code → `{"ok":true}`, wrong code → refused.


## 2026-12-08 update: pre-launch appraisal changes

Applied everything from the student's two appraisals (pasted by Rishi):

- **/vsl:** Claude section removed from the free lesson (now a members-only bonus, `components/ClaudeBonus.tsx`,
  source `docs/claude-bonus.md`). New bridge section "The card works. Here is where it stops." (script section six).
  The page now closes with an offer block (`components/OfferBlock.tsx`): $47, 4 bullets, buy button, 30-day
  guarantee, link to the full page. The "works with a pen and a card" objection copy is rewritten.
- **Landing:** $326 value anchor and per-tool $ values removed (fictional reference price). 30-day money-back
  guarantee next to every price + FAQ. New "Buying for Mum or Dad?" gift section and "Why I made this" founder
  note (`FOUNDER` in `lib/offer.ts`, signed "Sean"; **Sean should check the wording**).
- **Footer / members:** "Support email: not set up yet" is gone; support = reply to the Stripe receipt (or
  `NEXT_PUBLIC_SUPPORT_EMAIL` when set).
- **Code delivery (built, needs Rishi to switch on):** `GET /api/stripe-return?session_id={CHECKOUT_SESSION_ID}`
  verifies a paid $47 USD Checkout Session with `STRIPE_SECRET_KEY` and unlocks /thank-you with no code. To turn
  it on: (1) Stripe → restricted key with *Checkout Sessions: Read* → Vercel env `STRIPE_SECRET_KEY` (Production),
  (2) Payment link → After payment → redirect to
  `https://best-friend-health-buddy.vercel.app/api/stripe-return?session_id={CHECKOUT_SESSION_ID}`, (3) redeploy.
  Without the key the route falls back to the code gate.
- **VSL video v2:** `docs/vsl-script.md` v2 (2,802 spoken words; v1 kept as `docs/vsl-script-v1-2026-10-16.md`).
  Animated Remotion film in `vsl-video/`: Gemini free-tier TTS voice *Sulafat* (Rs 0), Buddy narrates with
  lip-flap from `public/envelope.json`, 66 scenes anchored to spoken phrases (`tools/check_phrases.py` verifies),
  self-made music pad (`tools/music.py`, cleared method), rendered 2560x1440. Hosted on Google Drive, embedded via
  `NEXT_PUBLIC_VSL_VIDEO_URL` (Drive `/view` links are turned into `/preview` embeds).
  **Live since 2026-12-09:** Drive file `1ka4LonFKK5fNbGKUxtgJC4H02LQoWXO0` is "Anyone with the link: Viewer";
  Vercel env `NEXT_PUBLIC_VSL_VIDEO_URL` = its `/view` URL (Production). Checked in a fresh logged-out browser:
  /vsl plays it (16:15). Drive can rate-limit playback on heavy traffic; move to YouTube unlisted before ads.
  Rebuild: `tools/gemini_tts.py` → `tools/envelope.py` → `tools/music.py <secs>` → `npx remotion render src/index.ts VSL out/x.mp4 --scale=1.33333334`.
- Still not done: domain, support email address, Stripe redirect + key (above), a real test purchase.
