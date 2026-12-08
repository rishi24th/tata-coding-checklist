import Link from 'next/link'
import { Buddy, Icon } from '@/components/Icon'
import { OFFER, OFFER_BULLETS, checkoutUrl } from '@/lib/offer'

/** Plain-English money-back promise, shown next to every price. */
export function GuaranteeNote({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const dark = tone === 'dark'
  return (
    <div
      className={`flex items-start gap-4 rounded-[24px] p-5 text-left ${dark ? 'bg-white/10 text-white' : 'border border-line bg-white'}`}
      data-testid="guarantee"
    >
      <span className={`grid h-14 w-14 flex-none place-items-center rounded-full ${dark ? 'bg-white text-teal' : 'bg-mint text-teal'}`}>
        <Icon name="shield" size={28} />
      </span>
      <div>
        <p className="font-display text-[22px] font-semibold leading-tight">{OFFER.guaranteeDays}-day money-back guarantee</p>
        <p className={`mt-1 text-[17px] ${dark ? 'text-white/90' : 'text-ink-2'}`}>
          Use it for a full month. If it isn’t right for you, for any reason, reply to your receipt email within {OFFER.guaranteeDays} days
          and you get every penny back. No forms, no hard feelings.
        </p>
      </div>
    </div>
  )
}

/** The close of the VSL page: price, four bullets, guarantee and a buy button, with the long page one click away. */
export function OfferBlock({ id = 'get-buddy' }: { id?: string }) {
  return (
    <section id={id} className="scroll-mt-6 px-5 pt-16 sm:px-10" aria-labelledby={`${id}-title`}>
      <div className="bf-teal-block mx-auto grid max-w-[1100px] gap-8 px-6 py-10 sm:px-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-14">
        <div className="text-center">
          <span className="mx-auto block w-[170px]">
            <Buddy mood="great" pose="cheer" />
          </span>
          <h2 id={`${id}-title`} className="bf-h2 mt-4 !text-white">
            Get the finished version, <span className="text-[#ffd9bf]">with Buddy.</span>
          </h2>
          <p className="mt-5 font-display text-[5rem] font-semibold leading-none" data-testid="offer-price">
            ${OFFER.price}
          </p>
          <p className="mt-2 text-[19px]">one payment · no subscription · nothing to renew</p>
        </div>
        <div>
          <ul className="space-y-3 text-[19px]">
            {OFFER_BULLETS.map((t) => (
              <li key={t} className="flex gap-3">
                <Icon name="check" size={24} className="mt-0.5 flex-none text-[#ffd9bf]" />
                {t}
              </li>
            ))}
          </ul>
          <a
            href={checkoutUrl()}
            rel="noopener"
            className="bf-btn mt-7 w-full !min-h-[66px] !border-white !bg-white !text-[21px] !text-teal hover:!bg-mint"
          >
            Yes, I want Buddy, ${OFFER.price} <Icon name="arrow" size={22} />
          </a>
          <div className="mt-5">
            <GuaranteeNote tone="dark" />
          </div>
          <p className="mt-5 text-center text-[17px]">
            Want the full details first?{' '}
            <Link href="/" className="font-bold text-white underline">
              See everything that’s inside
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
