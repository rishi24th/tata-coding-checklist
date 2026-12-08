# Best Friend Health Buddy: research

Short research pass, 2026-10-16, capped at about ten searches and fetches (11 used). Client is a
YouTube channel for seniors (client name not printed anywhere, spelling unconfirmed). Audience:
US/UK adults 50+, many 60-75, managing everyday health, not tech-savvy, many with weaker eyesight.

Starting point: Rishi's earlier senior-health research (2026-09-29, memory note
`senior-health-app-research`) found that health content for this age group is free everywhere
(NHS App, Apple Health, SilverSneakers, endless articles) and that the gap is **adherence**:
doing the thing every day. This bundle is built around that finding. The animated Buddy is the
daily habit engine; every other product feeds it or turns its record into something useful at
the doctor's.

## Transformation sentence

Help adults over 50 who already know what they "should" do for their health move from scattered
readings, missed pills and a blank mind in the doctor's office to a 60-second daily check-in with
a friendly buddy, a clean record of their numbers and one tidy page for every appointment,
without apps to install, accounts to create or any tech skills.

## Demand signals found

| Signal | What it says | Source |
| --- | --- | --- |
| "blood pressure log" gets an estimated ~12,100 monthly searches on Etsy with ~1,899 competing listings (third-party estimate, treat as rough) | People actively buy paper BP logs | [Rankhero keyword overview](https://www.rankhero.com/keywords/blood-pressure-log) |
| Etsy BP logs mostly sell for about $1-4; the fuller ones (PrintAvera, 16 pages) bundle BP + pulse + medication tracker + doctor-visit summary and name seniors and families as the audience; a large-print version exists | Buyers want the log, the meds and the doctor summary together, and large print matters | [Etsy listing 4530916273](https://www.etsy.com/listing/4530916273), [Etsy listing 1130263970](https://www.etsy.com/listing/1130263970), [ScriptByHillary shop](https://www.etsy.com/no-en/shop/ScriptByHillary) |
| Smart pill boxes that remind and alert family cost roughly $200-300, or $40-65 a month | Reminders are a real, paid-for need; a $47 one-time kit is far below that | [The Beacon: devices and services to manage medications](https://thebeaconnewspapers.com/devices-services-to-manage-medications) |
| Caregivers describe pills missed because they were hard to see, a clock placed beside the pill box so a parent can check "did I take today's?", and voice reminders | The pain is remembering and checking, not knowing what to take | [r/caregivers thread](https://r.datuan.dev/r/caregivers/comments/1tx8wup/help/), [Caregivers.com question](https://portal.prod.caregivers.com/questions/get-mom-to-take-her-medications-164379.htm), [GoodRx: elderly parent won't take medication](https://www.goodrx.com/health-topic/senior-health/elderly-parent-wont-take-medication) |
| WHO: failure to take prescribed medicine for chronic diseases is "a massive, world-wide problem" (2003 report; its "about 50%" figure has since been criticised as resting on old studies, so we quote the headline, not the number) | Adherence, not information, is the gap | [WHO news release, 2003](https://www.who.int/news/item/01-07-2003-failure-to-take-prescribed-medicine-for-chronic-diseases-is-a-massive-world-wide-problem), [critique, GMS 2012](https://www.egms.de/static/en/journals/gms/2012-10/000167.shtml) |
| CDC publishes a free "Check for Safety" home fall-prevention checklist for older adults | Home safety is a recognised, practical job; we write our own room-by-room version and cite CDC | [CDC Stacks: Check for Safety](https://stacks.cdc.gov/view/cdc/59197) |

## Reference ranges used inside the tools (cited on every tool and PDF)

- **AHA blood pressure categories:** Normal below 120 and below 80; Elevated 120-129 and below
  80; Stage 1 130-139 or 80-89; Stage 2 140+ or 90+; above 180 and/or above 120 is severe. With
  chest pain, shortness of breath, back pain, numbness, weakness, vision change or difficulty
  speaking, call 911; without symptoms, wait, measure again and contact your health care
  professional. [heart.org/bplevels](https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings)
- **NHS:** high is 135/85 or higher at home (140/90 at a clinic), page reviewed 25 Nov 2025
  ([NHS blood pressure test](https://www.nhs.uk/tests-and-treatments/blood-pressure-test/));
  low is less than 90/60, see a GP if you keep getting dizziness or fainting
  ([NHS low blood pressure](https://www.nhs.uk/conditions/low-blood-pressure-hypotension/));
  call 999 for sudden chest pain that does not go away
  ([NHS high blood pressure](https://www.nhs.uk/conditions/high-blood-pressure-hypertension/)).
- **Waist-to-height ratio (NICE NG246, 2025):** 0.4-0.49 healthy; 0.5-0.59 increased health
  risk; 0.6+ further increased risk; for people with a BMI under 35.
  [NICE NG246](https://www.nice.org.uk/guidance/ng246), summarised at
  [GPnotebook](https://gpnotebook.com/en-GB/pages/obesity/waist-to-height-ratio-whr).
- **Resting pulse:** 60-100 beats a minute is the usual adult range (AHA). Lower can be normal
  for fit people and people on some heart medicines.

## Ten product ideas, scored 1-5

Demand = evidence people want or buy it. Urgency = how soon it matters in their week.
Build = buildable in the browser or as a print-ready PDF to a real standard in this build.
Fit = fit with "a buddy that helps you keep track of your health every day".

| # | Idea | Demand | Urgency | Build | Fit | Total | One-line reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | **Buddy Daily Check-in** (animated character, 60-second check-in, mood face, streak, gentle nudges, weekly summary for the doctor) | 4 | 5 | 4 | 5 | 18 | The adherence engine Rishi asked for; reminders are a paid-for need (smart pill boxes $200-300) |
| 2 | **Blood Pressure & Pulse Log** with AHA/NHS bands and a printable doctor report | 5 | 4 | 5 | 5 | 19 | Highest proven demand (~12k monthly Etsy searches, UNKNOWN exact sales); doctors ask for home readings |
| 3 | **Medicine Schedule & Pill Chart** with a refill-date calculator | 4 | 5 | 5 | 5 | 19 | Caregiver threads show the pain is remembering and checking; paper charts and refills are simple to build well |
| 4 | **Daily Health Journal** (printable + in-page) | 4 | 3 | 5 | 5 | 17 | Rishi asked for it; journals sell well on Etsy (UNKNOWN exact numbers); pairs with the check-in |
| 5 | **Doctor Visit Prep Sheet** ("what to ask my doctor") | 4 | 4 | 5 | 5 | 18 | Etsy bundles include a doctor-visit summary; turns the log into one page for a 10-minute appointment |
| 6 | **Fridge Emergency Info Sheet** | 3 | 4 | 5 | 4 | 16 | Practical, prints in minutes, used by family and paramedics; demand evidence UNKNOWN |
| 7 | **Home Safety & Fall-Risk Checklist** | 4 | 4 | 5 | 4 | 17 | CDC treats falls as a top risk for 65+ and publishes its own checklist; ours is room by room in large print |
| 8 | **Healthy Waist & Weight Check** (waist-to-height calculator + monthly log) | 3 | 3 | 5 | 4 | 15 | A calculator Rishi asked for; uses NICE's simple "waist under half your height" rule instead of BMI alone |
| 9 | Hydration / steps / sleep tracker (standalone) | 3 | 3 | 5 | 3 | 14 | Real need, but it is the same job as the Buddy check-in, so it would duplicate product 1 |
| 10 | 30-day gentle movement plan | 4 | 3 | 3 | 2 | 12 | Strength/balance plans already exist in Rishi's other builds (Steady, Stronger Season); exercise prescription for 60-75s with conditions needs a qualified instructor |

## The eight picked

1. Buddy Daily Check-in (in-page tool, the habit engine)
2. Blood Pressure & Pulse Log (in-page tool + printable log PDF)
3. Medicine Schedule & Pill Chart (in-page tool + printable chart PDF)
4. My Daily Health Journal (in-page journal + 4-week printable PDF)
5. Doctor Visit Prep Sheet (in-page builder + "What to Ask My Doctor" PDF)
6. Fridge Emergency Info Sheet (in-page form that prints + blank PDF)
7. Home Safety & Fall-Risk Checklist (printable PDF + in-page checklist)
8. Healthy Waist & Weight Check (in-page calculator and log)

Sequence: check in daily (1) → record the numbers that matter (2, 3, 8) and how you feel (4) →
turn the record into one page for the doctor (5) → protect against the bad day (6, 7).

**Dropped:** idea 9 (standalone hydration/steps/sleep tracker) because water, movement and sleep
are already three of the Buddy's six check-in questions, so it would duplicate product 1. Idea 10
(30-day movement plan) because it overlaps Rishi's other senior fitness builds and safe exercise
progression for this age group belongs with a qualified instructor, not a PDF.

## Offer name

**Best Friend Health Buddy**, given by Rishi and kept. It says the one thing that makes this
different from free health content: something friendly that asks you every day. The Buddy
character carries the name on every page and PDF.

## Health rules held in every product

- Not medical advice. Every tool and PDF says "talk to your doctor".
- No diagnosis. The Buddy is a tracker and a reminder, not a medical device; it does not
  monitor anyone's health.
- Readings outside the cited ranges show "contact your doctor" or "call 911 / 999" messages, with
  the source of the range named next to the message.
- No testimonials, ratings, user counts or invented statistics.
- Data stays in the buyer's browser (localStorage); nothing is sent anywhere.
