import { NextResponse } from 'next/server'
import { accessConfigured, codeMatches, createSessionToken, sessionMaxAge } from '@/lib/auth'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!accessConfigured()) {
    return NextResponse.json(
      { ok: false, message: 'Access is not configured on this site yet, so no code can work. Please contact the seller.' },
      { status: 503 },
    )
  }

  const body = (await request.json().catch(() => null)) as { code?: unknown } | null
  const provided = typeof body?.code === 'string' ? body.code.trim() : ''

  if (!provided) {
    return NextResponse.json({ ok: false, message: 'Type or paste the access code from your receipt first.' }, { status: 400 })
  }

  if (!codeMatches(provided)) {
    return NextResponse.json(
      { ok: false, message: 'That code was not recognised. Check the receipt email and try again, letter for letter.' },
      { status: 401 },
    )
  }

  const token = createSessionToken()
  if (!token) {
    return NextResponse.json({ ok: false, message: 'Access is not configured on this site yet.' }, { status: 503 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set('bfhb_access', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionMaxAge,
  })
  return response
}
