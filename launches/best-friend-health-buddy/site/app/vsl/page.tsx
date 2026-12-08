import type { Metadata } from 'next'
import { Buddy, Icon } from '@/components/Icon'
import { SiteFooter, TopBar } from '@/components/SiteChrome'
import VSL from '@/content/vsl.json'
import { OfferBlock } from '@/components/OfferBlock'
import { OFFER, SOURCES, vslEmbedUrl } from '@/lib/offer'

export const metadata: Metadata = {
  title: 'Free video: three simple ways to keep on top of your health',
  description:
    'Three techniques you can start tomorrow morning: the kettle check-in, two-and-two blood pressure readings and list-tick-count for medicines, plus the three-line card for every doctor visit.',
}

const OBJECTIONS = [
  {
    q: '“I’m no good with computers.”',
    a: 'Buddy asks one question at a time, with big buttons, and there is no account, password or app to download. If you can open a web page, you can use it, and a family member can set it up with you in about ten minutes.',
  },
  {
    q: '“Is this going to tell me I’m ill?”',
    a: 'No. Nothing here diagnoses anything. The tools show where a reading sits on a published chart, name the source, and tell you plainly when to contact your doctor or call for help.',
  },
  {
    q: '“I’ve tried keeping a log before and gave up.”',
    a: 'Most logs ask too much. The kettle check-in is sixty seconds, tied to something you already do every morning. Miss a day and you simply carry on the next.',
  },
]

/** Length of the narrated VSL, shown in the eyebrow. */
const VIDEO_MINUTES = 17

export default function VslPage() {
  const embed = vslEmbedUrl()
  return (
    <>
      <main id="main-content">
        <div className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-8 lg:pt-7">
          <div className="bf-frame mx-auto max-w-[1360px] pb-10 sm:pb-14">
            <div className="bf-glow -left-24 -top-24 h-[380px] w-[420px] bg-[#cfeee6] opacity-80" aria-hidden="true" />
            <div className="bf-glow -bottom-24 -right-24 h-[380px] w-[420px] bg-[#ffd9bf] opacity-60" aria-hidden="true" />
            <TopBar page="vsl" cta={{ href: '/', label: 'See what’s inside' }} />
            <section className="relative px-4 pt-10 sm:px-8 lg:px-[120px] lg:pt-14" aria-labelledby="vsl-title">
              <p className="bf-eyebrow">
                <span className="bf-eyebrow-dot">
                  <Icon name="play" size={14} />
                </span>
                Free video, about {VIDEO_MINUTES} minutes
              </p>
              <h1 id="vsl-title" className="bf-h1 mt-5 max-w-[980px]">
                <span className="bf-hi">“Did I take it?”</span> Three simple ways to keep on top of your health, a minute a day.
              </h1>
              <p className="bf-lead mt-5 max-w-[780px]">
                For anyone over 50 who knows what they should be doing and finds the keeping-up hard. Watch the video, or read the whole lesson
                below, including the honest part about where the paper version stops working.
              </p>

              <div className="relative mt-10 md:mt-[124px] lg:mt-[150px]">
                <div className="pointer-events-none absolute -top-[95px] right-8 z-10 hidden w-[130px] md:block lg:-top-[125px] lg:w-[166px]">
                  <Buddy mood="good" pose="peek" />
                </div>
                <div className="overflow-hidden rounded-[32px] border border-line bg-white shadow-[0_30px_60px_-40px_rgba(70,45,15,.6)]">
                  {embed ? (
                    <div className="relative aspect-video w-full">
                      <iframe
                        src={embed}
                        title="Best Friend Health Buddy: the free video"
                        className="absolute inset-0 h-full w-full"
                        allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div className="relative grid aspect-video w-full place-items-center bg-[radial-gradient(circle_at_30%_30%,#e0f2ee,transparent_60%),radial-gradient(circle_at_80%_70%,#fde6dd,transparent_55%)] p-6">
                      <div className="flex max-w-[560px] flex-col items-center text-center">
                        <span className="grid h-20 w-20 place-items-center rounded-full bg-teal text-white shadow-lg sm:h-24 sm:w-24">
                          <Icon name="play" size={38} />
                        </span>
                        <p className="mt-5 font-display text-[clamp(1.5rem,3vw,2.2rem)] font-semibold leading-tight">Video coming soon</p>
                        <p className="mt-2 text-[18px] text-ink-2">The full lesson is written out below, so you can read it now.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#get-buddy" className="bf-btn !min-h-[62px] !px-9 !text-[20px]">
                  Get Buddy, ${OFFER.price} <Icon name="arrow" size={22} />
                </a>
                <a href="#lesson" className="bf-btn-ghost !min-h-[62px]">
                  <Icon name="book" size={22} /> Read the lesson
                </a>
              </div>
            </section>
          </div>
        </div>

        <article id="lesson" className="scroll-mt-6 px-5 pt-16 sm:px-10" aria-labelledby="lesson-title">
          <div className="mx-auto max-w-[860px]">
            <h2 id="lesson-title" className="bf-h2">
              The lesson, <span className="bf-hi">written out.</span>
            </h2>
            <div className="mt-6 space-y-5 text-[20px] leading-relaxed text-ink">
              {VSL.hook.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            {VSL.sections.map((section) => (
              <section key={section.key} className="mt-12" aria-labelledby={`s-${section.key}`}>
                <p className="bf-tag bf-tag-coral">{section.label}</p>
                <h3 id={`s-${section.key}`} className="bf-h2 mt-3 !text-[clamp(1.8rem,3vw,2.4rem)]">
                  {section.title}
                </h3>
                <div className="mt-5 space-y-5 text-[20px] leading-relaxed text-ink">
                  {section.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
            <p className="mt-10 text-[16px] text-ink-2">
              Sources:{' '}
              <a className="font-bold text-teal underline" href={SOURCES.who.href} rel="noopener">
                World Health Organization (2003)
              </a>
              ;{' '}
              <a className="font-bold text-teal underline" href={SOURCES.aha.href} rel="noopener">
                American Heart Association, blood pressure readings
              </a>
              ;{' '}
              <a className="font-bold text-teal underline" href={SOURCES.nhsHigh.href} rel="noopener">
                NHS, blood pressure test
              </a>
              ;{' '}
              <a className="font-bold text-teal underline" href="https://pubmed.ncbi.nlm.nih.gov/29968051/" rel="noopener">
                Singh Ospina et al., Journal of General Internal Medicine, 2019
              </a>
              .
            </p>
          </div>
        </article>

        <section className="px-5 pt-16 sm:px-10" aria-labelledby="mech-title">
          <div className="bf-teal-block mx-auto max-w-[1100px] px-6 py-10 sm:px-12 lg:py-14">
            <h2 id="mech-title" className="bf-h2 !text-white">
              How the pieces fit: <span className="text-[#ffd9bf]">a minute a day, one page a visit.</span>
            </h2>
            <ol className="mt-8 grid gap-5 md:grid-cols-3">
              {[
                ['The kettle check-in', 'A daily habit riding on one you already have, so you don’t rely on memory.'],
                ['Two and two, list tick count', 'A written record of readings and doses that you, and your doctor, can trust.'],
                ['The three-line card', 'Your priorities in the first minute of the appointment, not the car park afterwards.'],
              ].map(([t, b], i) => (
                <li key={t} className="rounded-[28px] bg-white/10 p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-white font-display text-[1.4rem] font-semibold text-teal">{i + 1}</span>
                  <h3 className="mt-4 font-display text-[23px] font-semibold">{t}</h3>
                  <p className="mt-2 text-[18px]">{b}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-5 pt-16 sm:px-10" aria-labelledby="obj-title">
          <div className="mx-auto max-w-[1100px]">
            <h2 id="obj-title" className="bf-h2">Three honest worries</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {OBJECTIONS.map((o) => (
                <div key={o.q} className="bf-card p-6">
                  <h3 className="bf-h3 !text-[1.4rem]">{o.q}</h3>
                  <p className="mt-3 text-[18px] text-ink-2">{o.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <OfferBlock />

        <p className="mx-auto mt-8 max-w-[680px] px-5 text-center text-[16px] text-ink-2">
          Not medical advice. Best Friend Health Buddy is a tracker and reminder kit. It is not a medical device and does not monitor your
          health. Always follow your doctor’s advice.
        </p>
      </main>
      <SiteFooter />
    </>
  )
}
