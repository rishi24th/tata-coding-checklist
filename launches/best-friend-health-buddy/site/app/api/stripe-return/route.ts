import { NextResponse } from 'next/server'
import { createSessionToken, sessionMaxAge } from '@/lib/auth'
import { OFFER } from '@/lib/offer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Stripe Payment Link "after payment" redirect target:
 *   https://best-friend-health-buddy.vercel.app/api/stripe-return?session_id={CHECKOUT_SESSION_ID}
 * With STRIPE_SECRET_KEY set (a restricted key with Checkout Sessions: Read is enough), a paid $47 session unlocks
 * the members area on this device, so buyers never need the access code. Without the key, or for an unpaid or
 * different session, it falls back to the access-code gate.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const fallback = NextResponse.redirect(new URL('/thank-you#gate', url.origin), 303)
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  const sessionId = url.searchParams.get('session_id') ?? ''
  if (!key || !/^cs_(live|test)_[A-Za-z0-9]{10,}$/.test(sessionId)) return fallback

  try {
    const res = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
    })
    if (!res.ok) return fallback
    const session = (await res.json()) as { payment_status?: string; amount_total?: number; currency?: string }
    const paid = session.payment_status === 'paid' || session.payment_status === 'no_payment_required'
    const rightProduct = session.currency === 'usd' && session.amount_total === OFFER.price * 100
    if (!paid || !rightProduct) return fallback
  } catch {
    return fallback
  }

  const token = createSessionToken()
  if (!token) return fallback
  const response = NextResponse.redirect(new URL('/thank-you', url.origin), 303)
  response.cookies.set('bfhb_access', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionMaxAge,
  })
  return response
}
