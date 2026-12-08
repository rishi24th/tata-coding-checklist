'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Buddy, Icon } from '@/components/Icon'

export function AccessGate({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading'>('idle')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!code.trim()) {
      setMessage('Type or paste the access code from your purchase first.')
      return
    }
    setStatus('loading')
    setMessage('')
    try {
      const response = await fetch('/api/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string }
      if (response.ok && data.ok) {
        router.refresh()
        return
      }
      setMessage(data.message ?? 'That code was not recognised. Check the receipt email and try again.')
    } catch {
      setMessage('We could not reach the server. Check your internet connection and try again.')
    }
    setStatus('idle')
  }

  return (
    <div className="bf-card mx-auto max-w-[760px] p-6 sm:p-10">
      <div className="flex items-center gap-4">
        <span className="w-[92px] flex-none sm:w-[110px]">
          <Buddy mood="good" pose="wave" />
        </span>
        <div>
          <p className="bf-tag">
            <Icon name="lock" size={18} /> Members area
          </p>
          <h2 className="bf-h3 mt-3 !text-[clamp(1.7rem,3.4vw,2.2rem)]">Enter your access code</h2>
        </div>
      </div>
      <p className="mt-5 text-[19px] text-ink-2">
        Your code came with your purchase. It looks like <strong className="text-ink">BUDDY-XXXX-XXXX</strong>. Capital or small
        letters both work. It opens everything on this device for 30 days, and you can type it again any time.
      </p>
      {!configured ? (
        <p className="bf-note bf-warn mt-5" role="status">
          Access is not set up on this site yet, so no code will work. The seller sets it before the first sale.
        </p>
      ) : null}
      <form onSubmit={submit} className="mt-6" noValidate>
        <label htmlFor="access-code" className="bf-label">
          Access code
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="access-code"
            name="access-code"
            className="bf-field flex-1 !text-[20px] tracking-wide"
            type="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="Paste your code here"
            value={code}
            onChange={(event) => setCode(event.target.value)}
          />
          <button type="submit" className="bf-btn" disabled={status === 'loading'}>
            <Icon name="key" size={22} />
            {status === 'loading' ? 'Checking' : 'Unlock my buddy'}
          </button>
        </div>
        {message ? (
          <p className="bf-note bf-alert mt-4 font-bold" role="alert">
            {message}
          </p>
        ) : null}
      </form>
      <p className="mt-6 text-[17px] text-ink-2">
        No account, password or email needed. The code is checked on the server and is never stored in your browser.
      </p>
    </div>
  )
}
