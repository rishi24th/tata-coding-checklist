import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { AccessGate } from '@/components/AccessGate'
import { Buddy, Icon } from '@/components/Icon'
import { MemberLoader } from '@/components/MemberLoader'
import { SiteFooter, TopBar } from '@/components/SiteChrome'
import { accessConfigured, verifySessionToken } from '@/lib/auth'
import { ClaudeBonus } from '@/components/ClaudeBonus'
import { ALL_FILES, OFFER, PRODUCTS, supportEmail } from '@/lib/offer'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Members area',
  description: 'Access and delivery for Best Friend Health Buddy.',
  robots: { index: false, follow: false },
}

const START = [
  {
    href: '#checkin',
    title: 'Do today’s check-in with Buddy',
    why: 'Sixty seconds. Tell Buddy your name and where you live, then answer six quick questions. This is the habit everything else builds on.',
  },
  {
    href: '#meds',
    title: 'Add your medicines',
    why: 'Copy them from the boxes once. From tomorrow you just tick each dose, and Buddy tells you when to order a refill.',
  },
  {
    href: '#bp',
    title: 'Log a blood pressure reading',
    why: 'If you have a home monitor, take a reading and type it in. Over a few weeks it becomes a report your doctor can use.',
  },
]

export default async function ThankYouPage() {
  const cookieStore = await cookies()
  const authorized = verifySessionToken(cookieStore.get('bfhb_access')?.value)
  const configured = accessConfigured()
  const support = supportEmail()

  return (
    <>
      <main id="main-content">
        <div className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-8 lg:pt-7">
          <div className="bf-frame mx-auto max-w-[1360px] pb-10">
            <div className="bf-glow -right-24 -top-24 h-[380px] w-[380px] bg-[#ffd9bf] opacity-70" aria-hidden="true" />
            <TopBar page="members" />
            <section className="relative px-4 pt-10 sm:px-8 lg:px-[100px]" aria-labelledby="ty-title">
              <div className="grid items-end gap-8 xl:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                  <p className="bf-eyebrow">
                    <span className="bf-eyebrow-dot">
                      <Icon name={authorized ? 'check' : 'lock'} size={15} />
                    </span>
                    {authorized ? 'You’re in' : 'Members area'}
                  </p>
                  <h1 id="ty-title" className="bf-h1 mt-5 max-w-[860px]">
                    {authorized ? (
                      <>
                        <span className="bf-hi">Welcome in.</span> Let’s start with today’s check-in.
                      </>
                    ) : (
                      <>
                        <span className="bf-hi">Thank you.</span> Your buddy is one code away.
                      </>
                    )}
                  </h1>
                  <p className="bf-lead mt-5 max-w-[720px]">
                    {authorized
                      ? 'Eight tools below and six printable files further down. Everything you type stays in this browser. No tool asks for a password, a bank detail or an ID number.'
                      : 'Enter the access code that came with your purchase to open all eight tools and the six printable files.'}
                  </p>
                </div>
                <div className="hidden items-end gap-2 xl:flex" aria-hidden="true">
                  <p className="bf-bubble bf-bubble-side mb-[120px] whitespace-nowrap">{authorized ? 'Hello again!' : 'Got your code?'}</p>
                  <span className="w-[190px]">
                    <Buddy mood="great" pose="wave" />
                  </span>
                </div>
              </div>

              {!authorized ? (
                <div id="gate" className="mt-10 scroll-mt-6">
                  <AccessGate configured={configured} />
                </div>
              ) : (
                <div className="mt-10" aria-labelledby="start-title" role="region">
                  <h2 id="start-title" className="bf-h2">
                    Start here, <span className="bf-hi">in this order.</span>
                  </h2>
                  <ol className="mt-6 grid gap-4 lg:grid-cols-3">
                    {START.map((step, index) => (
                      <li key={step.title}>
                        <a href={step.href} className="bf-card bf-lift flex h-full flex-col p-6 no-underline">
                          <span className="grid h-14 w-14 place-items-center rounded-full bg-teal font-display text-[1.6rem] font-semibold text-white">
                            {index + 1}
                          </span>
                          <h3 className="bf-h3 mt-4">{step.title}</h3>
                          <p className="mt-2 text-[18px] text-ink-2">{step.why}</p>
                          <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[18px] font-bold text-teal">
                            Open it <Icon name="arrow" size={20} />
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-4 text-[18px] text-ink-2">
                    Then, when you have ten quiet minutes: fill in the fridge emergency sheet, and walk round the home with the safety checklist.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="px-3 sm:px-5 lg:px-8">
          <div className="mx-auto max-w-[1360px]">
            {!authorized ? (
              <section className="mt-16 px-2 sm:px-6" aria-labelledby="behind-title">
                <h2 id="behind-title" className="bf-h2 text-center">
                  What’s behind <span className="bf-hi">the code</span>
                </h2>
                <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  {PRODUCTS.map((product) => (
                    <li key={product.id} className="bf-card flex flex-col p-6">
                      <div className="flex items-center justify-between">
                        <span className="grid h-14 w-14 place-items-center rounded-full bg-mint text-teal">
                          <Icon name={product.icon} size={product.icon === 'buddy' ? 46 : 28} />
                        </span>
                        <span className="bf-num text-[1.4rem] text-coral-ink">{product.number}</span>
                      </div>
                      <h3 className="bf-h3 mt-4 !text-[1.4rem]">{product.name}</h3>
                      <p className="mt-2 text-[17px] text-ink-2">{product.format}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <>
                <section className="mt-14 px-1 sm:px-4" aria-label="Your eight tools">
                  <MemberLoader />
                </section>

                <section id="downloads" className="mt-16 scroll-mt-6 px-1 sm:px-4" aria-labelledby="dl-title">
                  <h2 id="dl-title" className="bf-h2">
                    Print these <span className="bf-hi">for the fridge and your folder.</span>
                  </h2>
                  <p className="mt-3 max-w-[760px] text-[19px] text-ink-2">
                    Large-print PDFs, US Letter size. On A4 paper, choose “Fit to page” in the print window. Print as many copies as you like
                    for your own use.
                  </p>
                  <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {ALL_FILES.map((file) => (
                      <li key={file.href} className="bf-card flex flex-col p-5">
                        {file.preview ? (
                          <img
                            src={file.preview}
                            alt={`First page of ${file.label}`}
                            width={816}
                            height={1056}
                            loading="lazy"
                            className="h-auto w-full rounded-[18px] border border-line"
                          />
                        ) : null}
                        <p className="mt-4 text-[16px] font-bold text-coral-ink">
                          {file.number} · {file.product}
                        </p>
                        <h3 className="bf-h3 mt-1 !text-[1.35rem]">{file.label}</h3>
                        <p className="mt-1 text-[17px] text-ink-2">{file.kind}</p>
                        <a href={file.href} download className="bf-btn mt-auto w-full !mt-5">
                          <Icon name="download" size={22} /> Download the PDF
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>

                <ClaudeBonus />
              </>
            )}

            <section id="help" className="mt-16 scroll-mt-6 px-1 sm:px-4" aria-labelledby="help-title">
              <h2 id="help-title" className="bf-h2">
                Help, privacy and the small print
              </h2>
              <div className="mt-6 grid gap-5 lg:grid-cols-2">
                <div className="bf-card p-6">
                  <h3 className="bf-h3">Using it every day</h3>
                  <ul className="mt-3 list-disc space-y-2 pl-6 text-[18px]">
                    <li>Bookmark this page, or on a phone or tablet choose “Add to Home Screen” from the share or browser menu, so Buddy is one tap away.</li>
                    <li>Use the same device and browser each day: your entries are saved there.</li>
                    <li>For a daily reminder, use “Add to my calendar” in the Buddy check-in.</li>
                    <li>Text too small? Hold Ctrl (Windows) or Cmd (Mac) and press + to make the whole page bigger.</li>
                  </ul>
                </div>
                <div className="bf-card p-6">
                  <h3 className="bf-h3">Your information</h3>
                  <p className="mt-3 text-[18px]">
                    Everything you type is stored in your own browser on your own device (local storage). It is not sent to us or anyone else,
                    and we cannot see it. Clearing your browser data erases it, so save a backup file now and then. The access code is checked on
                    our server and a cookie keeps you signed in on this device for 30 days.
                  </p>
                </div>
                <div className="bf-card p-6">
                  <h3 className="bf-h3">Limits: please read</h3>
                  <p className="mt-3 text-[18px]">
                    Best Friend Health Buddy is a record-keeping and reminder kit. It is not medical advice, does not diagnose, and is not a medical
                    device. It does not monitor your health or alert anyone. Ranges shown in the tools come from the American Heart Association,
                    the NHS, NICE and the CDC and are named next to each result. Your doctor may set different targets for you; follow theirs. In an
                    emergency call 911 (US), 999 (UK) or your local emergency number.
                  </p>
                </div>
                <div className="bf-card p-6">
                  <h3 className="bf-h3">Your {OFFER.guaranteeDays}-day guarantee and support</h3>
                  <p className="mt-3 text-[18px]">
                    You are covered by a {OFFER.guaranteeDays}-day money-back guarantee. If it isn’t right for you, for any reason, ask within{' '}
                    {OFFER.guaranteeDays} days of buying and you get your money back.
                  </p>
                  <p className="mt-3 text-[18px]">
                    {support ? (
                      <>
                        Questions, problems or refund requests: email{' '}
                        <a className="font-bold text-teal underline" href={`mailto:${support}`}>
                          {support}
                        </a>
                        .
                      </>
                    ) : (
                      <>For questions, problems or a refund, simply reply to your Stripe receipt email.</>
                    )}
                  </p>
                  <p className="mt-3 text-[18px]">Personal use only. Please don’t share the access code or resell the files.</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
