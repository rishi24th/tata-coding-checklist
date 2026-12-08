import Link from 'next/link'
import { Icon, Buddy } from '@/components/Icon'
import { OFFER, checkoutUrl, supportEmail } from '@/lib/offer'

type Cta = { href: string; label: string; external?: boolean }

export function TopBar({ page, cta }: { page: 'home' | 'vsl' | 'members'; cta?: Cta }) {
  const links = [
    { href: '/vsl', label: 'Free video', key: 'vsl' },
    { href: '/#inside', label: 'What’s inside', key: 'home' },
    { href: '/thank-you', label: 'Members', key: 'members' },
  ]
  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6 lg:px-10">
      <Link
        href="/"
        className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 no-underline shadow-[0_10px_24px_-20px_rgba(70,45,15,.6)]"
        aria-label="Best Friend Health Buddy, home"
      >
        <span className="grid h-11 w-11 place-items-center rounded-full bg-mint">
          <Buddy mood="good" className="w-9" animate={false} />
        </span>
        <span className="font-display text-[18px] font-semibold leading-tight text-ink sm:text-[19px]">
          Best Friend <span className="hidden min-[420px]:inline">Health Buddy</span>
        </span>
      </Link>
      <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
        {links.map((link) => (
          <Link
            key={link.key}
            href={link.href}
            aria-current={link.key === page ? 'page' : undefined}
            className={`inline-flex min-h-[48px] items-center whitespace-nowrap rounded-full px-4 text-[18px] font-bold no-underline ${
              link.key === page ? 'bg-sand text-ink' : 'text-ink-2 hover:bg-sand'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {cta ? (
        <a href={cta.href} className="bf-btn bf-btn-sm" rel={cta.external ? 'noopener' : undefined}>
          {cta.label}
          <Icon name="arrow" size={20} />
        </a>
      ) : (
        <span className="hidden w-[140px] sm:block" aria-hidden="true" />
      )}
    </header>
  )
}

export function SiteFooter() {
  const support = supportEmail()
  const year = 2026
  return (
    <footer className="mt-20 bg-[#15302d] px-5 py-14 text-white sm:px-10">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white">
              <Buddy mood="good" className="w-11" animate={false} />
            </span>
            <p className="font-display text-[24px] font-semibold">Best Friend Health Buddy</p>
          </div>
          <p className="mt-4 max-w-[440px] text-[18px] text-white/90">
            A friendly daily check-in, simple trackers and printable sheets for adults over 50.
          </p>
        </div>
        <div>
          <h2 className="font-display text-[21px] font-semibold">Important</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-white/90">
            Best Friend Health Buddy is a record-keeping and reminder kit. It is not medical advice, does not diagnose
            anything and is not a medical device. It does not monitor your health or contact anyone for you. Always follow
            your doctor’s advice. In an emergency call 911 (US), 999 (UK) or your local emergency number.
          </p>
        </div>
        <div>
          <h2 className="font-display text-[21px] font-semibold">Help and terms</h2>
          <ul className="mt-3 space-y-2 text-[17px] text-white/90">
            <li>
              {support ? (
                <>
                  Support:{' '}
                  <a className="font-bold text-white underline" href={`mailto:${support}`}>
                    {support}
                  </a>
                </>
              ) : (
                'Questions or help: reply to your Stripe receipt email.'
              )}
            </li>
            <li>Payment is a one-time charge, processed securely by Stripe.</li>
            <li>{OFFER.guaranteeDays}-day money-back guarantee, no questions asked.</li>
            <li>Your entries stay in your own browser. Nothing you type is sent to us.</li>
            <li>
              <Link className="font-bold text-white underline" href="/thank-you#help">
                Refunds, privacy and limits
              </Link>
            </li>
            <li>© {year} Best Friend Health Buddy</li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

export function BuyLink({ label = 'Buy Now', wide = false, size = 'lg' }: { label?: string; wide?: boolean; size?: 'lg' | 'sm' }) {
  return (
    <a
      href={checkoutUrl()}
      rel="noopener"
      className={`bf-btn ${size === 'sm' ? 'bf-btn-sm' : '!min-h-[62px] !px-9 !text-[20px]'} ${wide ? 'w-full' : ''}`}
    >
      {label}
      <Icon name="arrow" size={22} />
    </a>
  )
}
