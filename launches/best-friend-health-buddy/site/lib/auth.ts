import { createHmac, timingSafeEqual } from 'node:crypto'

const SESSION_HOURS = 24 * 30

function digest(value: string, secret: string) {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

function equal(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

export function accessConfigured() {
  return Boolean(process.env.VAULT_ACCESS_CODE && process.env.VAULT_SESSION_SECRET)
}

export function codeMatches(candidate: string) {
  const expected = process.env.VAULT_ACCESS_CODE
  const secret = process.env.VAULT_SESSION_SECRET
  if (!expected || !secret) return false
  return equal(digest(candidate.trim().toUpperCase(), secret), digest(expected.trim().toUpperCase(), secret))
}

export function createSessionToken(now = Date.now()) {
  const secret = process.env.VAULT_SESSION_SECRET
  const code = process.env.VAULT_ACCESS_CODE
  if (!secret || !code) return null
  const expires = now + SESSION_HOURS * 60 * 60 * 1000
  const payload = `buddy.${expires}`
  return `${payload}.${digest(`${payload}.${code}`, secret)}`
}

export function verifySessionToken(token?: string) {
  const secret = process.env.VAULT_SESSION_SECRET
  const code = process.env.VAULT_ACCESS_CODE
  if (!token || !secret || !code) return false
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [scope, expires, signature] = parts
  if (scope !== 'buddy') return false
  const expiresAt = Number(expires)
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false
  return equal(signature, digest(`${scope}.${expires}.${code}`, secret))
}

export const sessionMaxAge = SESSION_HOURS * 60 * 60
