import Link from 'next/link'
import { HeroBuddy } from '@/components/HeroBuddy'
import { Buddy, Icon, MoodFace } from '@/components/Icon'
import { BuyLink, SiteFooter, TopBar } from '@/components/SiteChrome'
import { GuaranteeNote } from '@/components/OfferBlock'
import { FOUNDER, OFFER, PRODUCTS, SOURCES, checkoutUrl } from '@/lib/offer'
import type { IconName } from '@/lib/offer'

const DAILY: { icon: IconName; q: string }[] = [
  { icon: 'heart', q: 'How are you feeling today?' },
  { icon: 'pill', q: 'Did you take your medicines?' },
  { icon: 'water', q: 'How many glasses of water so far?' },
  { icon: 'walk', q: 'Did you move today?' },
  { icon: 'moon', q: 'How did you sleep last night?' },
  { icon: 'chat', q: 'Did you talk with someone today?' },
]

const SAMPLE = [
  { d: 'Mon', mood: 'good', meds: 'All', water: 6, move: 20, sleep: 7 },
  { d: 'Tue', mood: 'great', meds: 'All', water: 7, move: 30, sleep: 7.5 },
  { d: 'Wed', mood: 'okay', meds: 'Some', water: 4, move: 10, sleep: 5.5 },
  { d: 'Thu', mood: 'good', meds: 'All', water: 6, move: 25, sleep: 7 },
  { d: 'Fri', mood: 'low', meds: 'All', water: 5, move: 0, sleep: 6 },
]

const FAQ = [
  {
    q: 'Is this medical advice?',
    a: 'No. Best Friend Health Buddy helps you keep records and remember the small daily things. It does not diagnose anything and it does not replace your doctor, nurse or pharmacist. Where a tool shows a range, such as blood pressure categories, it names the source (the American Heart Association or the NHS) and tells you when to contact your doctor or call for help.',
  },
  {
    q: 'Does Buddy watch over me or call for help?',
    a: 'No, and it is important to be clear about that. Buddy is a friendly tracker and reminder on your screen. It only knows what you type in. It does not connect to devices, does not monitor your health and cannot contact anyone. If you feel unwell, call your doctor, and in an emergency call 911 in the US or 999 in the UK.',
  },
  {
    q: 'I am not good with computers. Will I manage?',
    a: 'It was made with that in mind. Large text, big buttons, one question at a time, and no account or password to remember. If you can open a web page, you can use it. Many people ask a son, daughter or friend to set it up the first time, which takes about ten minutes.',
  },
  {
    q: 'Do I need to download an app?',
    a: 'No. Everything opens in your web browser on a computer, tablet or phone. You can add the page to your home screen or bookmarks so it is one tap away.',
  },
  {
    q: 'Where is my information kept?',
    a: 'Only in the web browser on your own device. Nothing you type is sent to us or anyone else. That also means it does not move between devices by itself, so the tools let you print or save a copy. If you clear your browser data, the entries are removed.',
  },
  {
    q: 'I live in the UK. Does it still work for me?',
    a: 'Yes. Choose the United Kingdom once and the blood pressure log uses the NHS home-reading threshold, emergency messages say 999, and the printouts work on A4 paper with “Fit to page”.',
  },
  {
    q: 'Can I print things for my fridge and my doctor?',
    a: 'Yes. The weekly summary, the blood pressure report, the pill chart, the doctor visit sheet and the emergency sheet all print as large, clear pages. Six more printable files are included as PDFs.',
  },
  {
    q: 'Is it a subscription?',
    a: `No. It is a single payment of $${OFFER.price} through Stripe. There is nothing to cancel.`,
  },
  {
    q: 'What if it isn’t right for me?',
    a: `You are covered by a ${OFFER.guaranteeDays}-day money-back guarantee. Use it for a full month. If it isn’t right for you, for any reason, reply to your Stripe receipt email within ${OFFER.guaranteeDays} days and you get your money back.`,
  },
  {
    q: 'Can I buy it for my mum or dad?',
    a: 'Yes, and many people do. Buy it yourself, then sit down together and set it up in about ten minutes: their name, their country and their medicines. From then on Buddy works on their own device, with no account or password for them to remember.',
  },
]

function TodayCard() {
  const rows: { icon: IconName; t: string; done: boolean }[] = [
    { icon: 'pill', t: 'Morning tablets taken', done: true },
    { icon: 'water', t: 'Water: 4 of 8 glasses', done: false },
    { icon: 'heart', t: 'Blood pressure logged', done: true },
    { icon: 'walk', t: 'Walk: 20 minutes', done: true },
  ]
  return (
    <div className="bf-card mt-2 hidden p-5 xl:block" aria-label="Example of a day in Buddy">
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-[22px] font-semibold">My day so far</p>
        <span className="bf-tag bf-tag-coral !text-[15px]">Example</span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="bf-ring !h-[84px] !w-[84px]" style={{ ['--p' as string]: 75 }}>
          <div className="bf-ring-inner !h-[64px] !w-[64px]">
            <span className="bf-num text-[1.6rem] text-ink">5</span>
          </div>
        </div>
        <p className="text-[17px] font-bold leading-snug text-ink-2">5-day check-in streak</p>
      </div>
      <ul className="mt-4 space-y-2">
        {rows.map((r) => (
          <li key={r.t} className="flex items-center gap-3 text-[17px]">
            <span className={`grid h-9 w-9 flex-none place-items-center rounded-full ${r.done ? 'bg-teal text-white' : 'bg-sand text-teal'}`}>
              <Icon name={r.done ? 'check' : r.icon} size={18} />
            </span>
            {r.t}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home() {
  const checkout = checkoutUrl()
  return (
    <>
      <main id="main-content">
        <div className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-8 lg:pt-7">
          <div className="bf-frame mx-auto max-w-[1360px] pb-8 sm:pb-12">
            <div className="bf-glow -right-24 -top-24 h-[420px] w-[420px] bg-[#ffd9bf] opacity-70" aria-hidden="true" />
            <div className="bf-glow -bottom-32 -left-24 h-[420px] w-[460px] bg-[#cfeee6] opacity-80" aria-hidden="true" />
            <TopBar page="home" cta={{ href: checkout, label: 'Buy Now', external: true }} />

            <section className="relative px-4 pt-10 sm:px-8 lg:px-[120px] lg:pt-16" aria-labelledby="hero-title">
              <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start xl:gap-12">
              <div className="max-w-[860px] bf-rise">
                <p className="bf-eyebrow">
                  <span className="bf-eyebrow-dot">
                    <Icon name="heart" size={15} />
                  </span>
                  For adults 50, 60, 70 and beyond
                </p>
                <h1 id="hero-title" className="bf-h1 mt-5">
                  <span className="bf-hi">Hi there.</span> Ready for your <span className="whitespace-nowrap">60-second</span> health <span className="whitespace-nowrap">check-in?</span>
                </h1>
                <p className="bf-lead mt-6 max-w-[760px]">
                  Best Friend Health Buddy is a friendly animated buddy plus seven simple tools that help you keep track of your
                  blood pressure, medicines, sleep, water and doctor visits. A minute a day. No app to install and no account to
                  create.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <BuyLink label={`Buy Now, $${OFFER.price}`} />
                  <Link href="/vsl" className="bf-btn-ghost !min-h-[62px]">
                    <Icon name="play" size={20} />
                    Watch the free video first
                  </Link>
                </div>
                <p className="mt-4 text-[17px] text-ink-2">
                  One-time payment, {OFFER.guaranteeDays}-day money-back guarantee. Opens in your web browser on a computer, tablet or phone.
                </p>
              </div>
              <TodayCard />
              </div>
              <HeroBuddy />
            </section>
          </div>
        </div>

        {/* honest strip in place of a press-logo row */}
        <section id="inside" className="scroll-mt-6 px-5 pt-16 sm:px-10" aria-labelledby="inside-title">
          <div className="mx-auto max-w-[1200px]">
            <h2 id="inside-title" className="text-center font-display text-[24px] font-semibold text-ink-2">
              Eight simple tools, one friendly buddy
            </h2>
            <ul className="mt-6 flex flex-wrap justify-center gap-3">
              {PRODUCTS.map((p) => (
                <li key={p.id}>
                  <a
                    href={`#p-${p.id}`}
                    className="inline-flex min-h-[54px] items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-5 text-[17px] font-bold text-ink no-underline"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-mint text-teal">
                      <Icon name={p.icon} size={p.icon === 'buddy' ? 34 : 21} />
                    </span>
                    {p.short}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* the shift */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="shift-title">
          <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
            <div>
              <h2 id="shift-title" className="bf-h2">
                You already know what to do. <span className="bf-hi">The hard part is every day.</span>
              </h2>
              <div className="mt-6 space-y-5 text-[19px] text-ink-2">
                <p>
                  Health advice for people over 50 is everywhere, and most of it is free. Drink water. Take your tablets. Walk a
                  little. Check your blood pressure. Write it down. You have heard it all before.
                </p>
                <p>
                  What is hard is remembering, on an ordinary Tuesday, whether you took the morning pill. Finding last month’s
                  readings when the doctor asks. Remembering the three things you meant to mention, once you are sitting in the
                  appointment.
                </p>
                <p>
                  You are not alone in that. The World Health Organization has described people not taking medicine prescribed for
                  long-term conditions as a{' '}
                  <a className="font-bold text-teal underline" href={SOURCES.who.href} rel="noopener">
                    “massive, world-wide problem”
                  </a>
                  . More information does not fix it. A small daily habit, a record you can trust and one page for the doctor
                  does.
                </p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bf-card p-6">
                <p className="bf-tag bf-tag-coral">Most weeks now</p>
                <ul className="mt-4 space-y-3 text-[18px]">
                  {['Readings on scraps of paper', '“Did I take it this morning?”', 'Refills remembered the day they run out', 'Blank mind at the doctor’s', 'No one asks how you are'].map(
                    (t) => (
                      <li key={t} className="flex gap-3">
                        <Icon name="x" size={22} className="mt-1 flex-none text-coral-ink" />
                        {t}
                      </li>
                    ),
                  )}
                </ul>
              </div>
              <div className="bf-card border-2 !border-teal p-6">
                <p className="bf-tag">With Buddy</p>
                <ul className="mt-4 space-y-3 text-[18px]">
                  {['Every reading in one place', 'Each dose ticked when you take it', 'The refill date worked out for you', 'One tidy page for every visit', 'A friendly face that asks, every day'].map(
                    (t) => (
                      <li key={t} className="flex gap-3">
                        <Icon name="check" size={22} className="mt-1 flex-none text-teal" />
                        {t}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* meet buddy */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="buddy-title">
          <div className="bf-panel mx-auto max-w-[1200px] p-6 sm:p-10 lg:p-14">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div>
                <div className="flex items-end gap-4">
                  <span className="w-[150px] flex-none sm:w-[180px]">
                    <Buddy mood="great" pose="wave" title="Buddy waving hello" />
                  </span>
                  <p className="bf-bubble mb-[120px] hidden sm:block">Same time tomorrow?</p>
                </div>
                <h2 id="buddy-title" className="bf-h2 mt-6">
                  Meet Buddy. <span className="bf-hi">Sixty seconds a day.</span>
                </h2>
                <p className="mt-5 text-[19px] text-ink-2">
                  Buddy is a round, cheerful character with a heart on its tummy. It blinks, waves, reacts to your answers and
                  celebrates your streak. Each day it asks six quick questions, one at a time, with big buttons.
                </p>
                <ul className="mt-6 grid gap-3">
                  {DAILY.map((item, index) => (
                    <li key={item.q} className="flex items-center gap-4 rounded-[20px] bg-white px-4 py-3 text-[18px] font-bold">
                      <span className="grid h-11 w-11 flex-none place-items-center rounded-full bg-teal text-white">
                        <Icon name={item.icon} size={22} />
                      </span>
                      <span>
                        <span className="sr-only">Question {index + 1}: </span>
                        {item.q}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 rounded-[20px] border-2 border-teal bg-white p-4 text-[18px]">
                  <strong>Plain truth:</strong> Buddy is a tracker and a reminder, not a medical device. It does not monitor your
                  health. It only knows what you tell it, and it always points you to your doctor.
                </p>
              </div>
              <div className="space-y-5">
                <div className="bf-card p-6">
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="bf-ring" style={{ ['--p' as string]: 71 }}>
                      <div className="bf-ring-inner">
                        <span className="bf-num text-[2.4rem] text-ink">5</span>
                        <span className="text-[15px] font-bold text-ink-2">day streak</span>
                      </div>
                    </div>
                    <div className="min-w-[220px] flex-1">
                      <p className="bf-tag">Example streak</p>
                      <p className="mt-3 font-display text-[22px] font-semibold leading-snug">
                        Miss a day? Buddy says “Welcome back. Today counts.” No guilt, no lost progress.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bf-card p-6">
                  <p className="bf-tag bf-tag-coral">Example gentle nudges</p>
                  <ul className="mt-4 space-y-3 text-[18px]">
                    <li className="flex gap-3">
                      <Icon name="moon" size={22} className="mt-1 flex-none text-teal" /> “You slept under 6 hours three nights
                      this week. Worth mentioning to your doctor if it keeps happening.”
                    </li>
                    <li className="flex gap-3">
                      <Icon name="pill" size={22} className="mt-1 flex-none text-teal" /> “Your blood pressure tablets run out on
                      Friday. Order a refill today?”
                    </li>
                    <li className="flex gap-3">
                      <Icon name="chat" size={22} className="mt-1 flex-none text-teal" /> “Not much chat this week. Who could you
                      call today? A short call counts.”
                    </li>
                  </ul>
                </div>
                <div className="bf-card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-teal px-6 py-4 text-white">
                    <p className="font-display text-[21px] font-semibold">Weekly summary for my doctor</p>
                    <p className="text-[16px] font-bold">Example, demo data</p>
                  </div>
                  <div className="overflow-x-auto p-4">
                    <table className="bf-table min-w-[480px]">
                      <caption className="sr-only">Example weekly summary with demo data</caption>
                      <thead>
                        <tr>
                          <th scope="col">Day</th>
                          <th scope="col">Mood</th>
                          <th scope="col">Medicines</th>
                          <th scope="col">Water</th>
                          <th scope="col">Moved</th>
                          <th scope="col">Sleep</th>
                        </tr>
                      </thead>
                      <tbody>
                        {SAMPLE.map((row) => (
                          <tr key={row.d}>
                            <td className="font-bold">{row.d}</td>
                            <td>
                              <MoodFace id={row.mood} size={30} />
                              <span className="sr-only">{row.mood}</span>
                            </td>
                            <td>{row.meds}</td>
                            <td>{row.water} glasses</td>
                            <td>{row.move} min</td>
                            <td>{row.sleep} h</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* the eight tools */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="tools-title">
          <div className="mx-auto max-w-[1200px]">
            <p className="bf-eyebrow">
              <span className="bf-eyebrow-dot">8</span> What you get
            </p>
            <h2 id="tools-title" className="bf-h2 mt-4 max-w-[820px]">
              Eight tools that each answer <span className="bf-hi">one real question.</span>
            </h2>
            <p className="bf-lead mt-4 max-w-[760px]">
              They work together. What you record in one shows up where you need it, like your readings and medicines on the page
              you take to the doctor.
            </p>
            <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {PRODUCTS.map((p, index) => (
                <li
                  key={p.id}
                  id={`p-${p.id}`}
                  className={`bf-card bf-lift flex scroll-mt-6 flex-col p-6 lg:p-7 ${index === 0 ? 'md:col-span-2 lg:col-span-2 lg:flex-row lg:gap-8' : ''}`}
                >
                  {index === 0 ? (
                    <span className="mx-auto w-[150px] flex-none lg:mx-0 lg:w-[200px]">
                      <Buddy mood="good" pose="wave" />
                    </span>
                  ) : null}
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-teal">
                        <Icon name={p.icon} size={p.icon === 'buddy' ? 46 : 28} />
                      </span>
                      <span className="bf-num text-[1.6rem] text-coral-ink">{p.number}</span>
                    </div>
                    <h3 className="bf-h3 mt-4">{p.name}</h3>
                    <p className="mt-2 text-[18px] font-bold italic text-teal">“{p.question}”</p>
                    <p className="mt-3 text-[18px] text-ink-2">{p.outcome}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-5">
                      <span className="bf-tag">{p.format}</span>
                      <span className="bf-tag bf-tag-coral">{p.minutes}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* mechanism */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="how-title">
          <div className="bf-teal-block mx-auto max-w-[1200px] px-6 py-12 sm:px-12 lg:py-16">
            <h2 id="how-title" className="bf-h2 !text-white">
              Why it works: <span className="text-[#ffd9bf]">small, daily, then one page.</span>
            </h2>
            <ol className="mt-10 grid gap-6 lg:grid-cols-3">
              {[
                {
                  t: 'Check in for a minute',
                  b: 'Same time each day, after breakfast or with your morning tea. Buddy asks, you tap. A habit tied to something you already do is far easier to keep.',
                },
                {
                  t: 'Your record builds itself',
                  b: 'Every tap becomes part of a clean record: readings, doses, sleep, mood. No more scraps of paper or trying to remember last Tuesday.',
                },
                {
                  t: 'Bring one page to the doctor',
                  b: 'Before an appointment, the visit sheet pulls in your averages, medicines and notes. Ten minutes with your doctor goes much further.',
                },
              ].map((step, index) => (
                <li key={step.t} className="rounded-[28px] bg-white/10 p-6">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white font-display text-[1.6rem] font-semibold text-teal">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 font-display text-[24px] font-semibold">{step.t}</h3>
                  <p className="mt-2 text-[18px] text-white">{step.b}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 max-w-[860px] text-[18px] text-white">
              And for the day you hope never comes: the fridge emergency sheet and the home safety checklist are there to protect
              you, done once and kept up to date.
            </p>
          </div>
        </section>

        {/* made for eyes over 50 */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="eyes-title">
          <div className="mx-auto max-w-[1200px]">
            <h2 id="eyes-title" className="bf-h2 max-w-[820px]">
              Made for eyes and hands <span className="bf-hi">over 50.</span>
            </h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { i: 'eye' as IconName, t: 'Big, clear text', b: 'Body text is set in Atkinson Hyperlegible, a typeface designed by the Braille Institute for readers with low vision.' },
                { i: 'check' as IconName, t: 'Big buttons', b: 'Every button is large and easy to tap, one question at a time. Nothing small or fiddly.' },
                { i: 'print' as IconName, t: 'Print anything', b: 'Summaries, charts and sheets print as large, clear pages for the fridge, your folder or the doctor.' },
                { i: 'lock' as IconName, t: 'No account, no password', b: 'Nothing to sign up for. Your entries stay on your own device and are never sent to us.' },
              ].map((f) => (
                <li key={f.t} className="bf-card p-6">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-coral-tint text-coral-ink">
                    <Icon name={f.i} size={28} />
                  </span>
                  <h3 className="bf-h3 mt-4">{f.t}</h3>
                  <p className="mt-2 text-[18px] text-ink-2">{f.b}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* safety */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="safety-title">
          <div className="mx-auto grid max-w-[1200px] gap-8 rounded-[36px] border-2 border-teal bg-white p-6 sm:p-10 lg:grid-cols-[auto_1fr] lg:items-center">
            <span className="mx-auto w-[150px] lg:w-[190px]">
              <Buddy mood="okay" pose="stand" />
            </span>
            <div>
              <h2 id="safety-title" className="bf-h2">What Buddy will never do</h2>
              <ul className="mt-5 grid gap-3 text-[18px] sm:grid-cols-2">
                {[
                  'Diagnose anything, or tell you to change a medicine.',
                  'Pretend to monitor your health. It only knows what you type.',
                  'Hide a worrying number. Readings outside the usual ranges say “contact your doctor” or “call 911 / 999” in plain words.',
                  'Use a range without naming where it came from: the American Heart Association, the NHS or NICE.',
                  'Ask for passwords, bank details or ID numbers.',
                  'Send your information anywhere. It stays on your device.',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icon name="shield" size={24} className="mt-0.5 flex-none text-teal" />
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[17px] text-ink-2">
                Sources used in the tools:{' '}
                <a className="font-bold text-teal underline" href={SOURCES.aha.href} rel="noopener">
                  American Heart Association
                </a>
                ,{' '}
                <a className="font-bold text-teal underline" href={SOURCES.nhsHigh.href} rel="noopener">
                  NHS
                </a>
                ,{' '}
                <a className="font-bold text-teal underline" href={SOURCES.nice.href} rel="noopener">
                  NICE
                </a>{' '}
                and{' '}
                <a className="font-bold text-teal underline" href={SOURCES.cdcSafety.href} rel="noopener">
                  CDC
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* fit / not fit */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="fit-title">
          <div className="mx-auto max-w-[1200px]">
            <h2 id="fit-title" className="bf-h2">Is it right for you?</h2>
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              <div className="bf-card p-6 sm:p-8">
                <h3 className="bf-h3">A good fit if you</h3>
                <ul className="mt-4 space-y-3 text-[18px]">
                  {[
                    'are over 50 and look after one or more everyday health things: blood pressure, several medicines, sleep, weight',
                    'like a friendly nudge more than a lecture',
                    'want your numbers in one place, ready for the doctor',
                    'prefer large print and paper you can stick on the fridge',
                    'are buying for a parent and want something simple they can use alone',
                  ].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Icon name="check" size={22} className="mt-1 flex-none text-teal" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bf-card p-6 sm:p-8">
                <h3 className="bf-h3">Not the right fit if you</h3>
                <ul className="mt-4 space-y-3 text-[18px]">
                  {[
                    'need someone to check on you or alert family automatically. Look at a monitored alarm or a smart pill dispenser instead.',
                    'want an exercise programme or diet plan. This is a tracking and reminder kit.',
                    'need medical advice about a specific condition. Please talk to your doctor or pharmacist.',
                    'want your records to sync across several devices by themselves. This kit keeps everything on one device.',
                  ].map((t) => (
                    <li key={t} className="flex gap-3">
                      <Icon name="x" size={22} className="mt-1 flex-none text-coral-ink" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* gift buyers: adult children */}
        <section id="gift" className="scroll-mt-6 px-5 pt-20 sm:px-10" aria-labelledby="gift-title">
          <div className="bf-frame mx-auto grid max-w-[1200px] gap-8 px-6 py-10 sm:px-12 lg:grid-cols-[auto_1fr] lg:items-center">
            <span className="mx-auto w-[170px]">
              <Buddy mood="great" pose="wave" />
            </span>
            <div>
              <p className="bf-tag bf-tag-coral">Buying for Mum or Dad?</p>
              <h2 id="gift-title" className="bf-h2 mt-3">
                Give them <span className="bf-hi">a friend who remembers.</span>
              </h2>
              <p className="bf-lead mt-4 max-w-[760px]">
                If you worry from a distance, this is for you too. It makes a thoughtful present for Christmas, a birthday or any ordinary
                Tuesday.
              </p>
              <ul className="mt-5 grid gap-3 text-[18px] md:grid-cols-3">
                {[
                  'Set it up together over a cup of tea, in about ten minutes.',
                  'No account, password or app for them to remember. Big text, one question at a time.',
                  'Next time you ask “have you been taking your tablets?”, there’s an honest answer.',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icon name="check" size={22} className="mt-1 flex-none text-teal" />
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <BuyLink label={`Buy it for them, $${OFFER.price}`} />
                <p className="text-[16px] text-ink-2">Covered by the same {OFFER.guaranteeDays}-day money-back guarantee.</p>
              </div>
            </div>
          </div>
        </section>

        {/* founder */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="founder-title">
          <div className="mx-auto max-w-[900px]">
            <h2 id="founder-title" className="bf-h2">
              Why I made this
            </h2>
            <div className="bf-card mt-6 p-6 sm:p-10">
              <div className="space-y-4 text-[19px] leading-relaxed text-ink">
                {FOUNDER.paragraphs.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
              <p className="mt-6 font-display text-[24px] font-semibold">{FOUNDER.name}</p>
              <p className="text-[17px] text-ink-2">{FOUNDER.role}</p>
            </div>
          </div>
        </section>

        {/* reviews: honestly empty */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="reviews-title">
          <div className="mx-auto max-w-[1200px] rounded-[32px] border-2 border-dashed border-[#c9b9a1] p-6 text-center sm:p-10">
            <h2 id="reviews-title" className="bf-h3">Reviews</h2>
            <p className="mx-auto mt-3 max-w-[720px] text-[18px] text-ink-2">
              This is the first release, so there are no reviews yet, and we will not invent any. After a few weeks of use we
              will ask buyers two questions: did you check in more often, and did the visit sheet help at the doctor’s?
            </p>
          </div>
        </section>

        {/* offer */}
        <section id="offer" className="scroll-mt-6 px-5 pt-20 sm:px-10" aria-labelledby="offer-title">
          <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="bf-card p-6 sm:p-10">
              <h2 id="offer-title" className="bf-h2">Everything you get</h2>
              <ul className="mt-6 divide-y divide-line">
                {PRODUCTS.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-4 py-3.5 text-[18px]">
                    <span className="flex items-center gap-3">
                      <span className="bf-num w-9 flex-none text-coral-ink">{p.number}</span>
                      <span className="font-bold">{p.name}</span>
                    </span>
                    <Icon name="check" size={22} className="flex-none text-teal" />
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t-2 border-ink pt-4 text-[18px] text-ink-2">
                Plus six large-print PDFs to print: the blood pressure log, pill chart, 4-week journal, doctor question guide, fridge
                emergency sheet and home safety checklist.
              </p>
              <div className="mt-6">
                <GuaranteeNote />
              </div>
            </div>
            <div className="bf-teal-block flex flex-col p-6 sm:p-10">
              <span className="mx-auto w-[160px]">
                <Buddy mood="great" pose="cheer" />
              </span>
              <p className="mt-4 text-center text-[19px] font-bold">Today, everything for</p>
              <p className="text-center font-display text-[5rem] font-semibold leading-none">${OFFER.price}</p>
              <p className="mt-2 text-center text-[19px]">
                one-time payment · {OFFER.guaranteeDays}-day money-back guarantee
              </p>
              <ul className="mx-auto mt-6 space-y-2 text-[18px]">
                {['All 8 tools, ready in your browser', '6 printable PDF files', 'No subscription, nothing to cancel', `${OFFER.guaranteeDays}-day money-back guarantee`, 'Secure checkout by Stripe'].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icon name="check" size={22} className="mt-1 flex-none text-[#ffd9bf]" />
                    {t}
                  </li>
                ))}
              </ul>
              <a href={checkout} rel="noopener" className="bf-btn mt-8 w-full !border-white !bg-white !text-[20px] !text-teal hover:!bg-mint">
                Buy Now <Icon name="arrow" size={22} />
              </a>
              <p className="mt-4 text-center text-[16px] text-white">
                After payment you get access to the members page with everything inside.
              </p>
            </div>
          </div>
        </section>

        {/* faq */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="faq-title">
          <div className="mx-auto max-w-[900px]">
            <h2 id="faq-title" className="bf-h2 text-center">Questions people ask</h2>
            <div className="mt-8 divide-y divide-line rounded-[28px] bg-white px-5 sm:px-8">
              {FAQ.map((item) => (
                <details key={item.q} className="bf-faq">
                  <summary>
                    {item.q}
                    <span className="bf-plus grid h-10 w-10 flex-none place-items-center rounded-full bg-mint text-teal">
                      <Icon name="plus" size={22} />
                    </span>
                  </summary>
                  <p className="pb-5 text-[18px] text-ink-2">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* close */}
        <section className="px-5 pt-20 sm:px-10" aria-labelledby="close-title">
          <div className="bf-frame mx-auto flex max-w-[1100px] flex-col items-center px-6 py-12 text-center sm:px-12">
            <span className="w-[170px]">
              <Buddy mood="great" pose="wave" />
            </span>
            <h2 id="close-title" className="bf-h2 mt-4 max-w-[760px]">
              One minute a day. <span className="bf-hi">A friend who remembers.</span>
            </h2>
            <p className="bf-lead mt-4 max-w-[700px]">{OFFER.transformation}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <BuyLink label={`Buy Now, $${OFFER.price}`} />
              <Link href="/vsl" className="bf-btn-ghost !min-h-[62px]">
                <Icon name="play" size={20} /> Watch the free video
              </Link>
            </div>
            <p className="mt-5 max-w-[640px] text-[16px] text-ink-2">
              Not medical advice. Best Friend Health Buddy is a tracker and reminder kit. Always follow your doctor’s advice.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
