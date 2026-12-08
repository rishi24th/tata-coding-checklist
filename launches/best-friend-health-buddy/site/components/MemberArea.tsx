'use client'

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@/components/Icon'
import { PRODUCTS } from '@/lib/offer'
import { downloadText, dayKey } from '@/lib/health'
import { BuddyProvider, STORAGE_KEY, emptyState, useBuddy } from '@/lib/store'
import { CheckIn } from '@/components/tools/CheckIn'
import { BPLog } from '@/components/tools/BPLog'
import { Meds } from '@/components/tools/Meds'
import { Journal } from '@/components/tools/Journal'
import { VisitPrep } from '@/components/tools/VisitPrep'
import { Emergency } from '@/components/tools/Emergency'
import { Safety } from '@/components/tools/Safety'
import { Waist } from '@/components/tools/Waist'

const TOOLS: Record<string, () => ReactNode> = {
  checkin: () => <CheckIn />,
  bp: () => <BPLog />,
  meds: () => <Meds />,
  journal: () => <Journal />,
  visit: () => <VisitPrep />,
  emergency: () => <Emergency />,
  safety: () => <Safety />,
  waist: () => <Waist />,
}

function initialTab() {
  const hash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : ''
  return hash in TOOLS ? hash : 'checkin'
}

function DataPanel() {
  const { state, update, storageOk } = useBuddy()
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')

  function restore(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    file
      .text()
      .then((text) => {
        const parsed = JSON.parse(text)
        if (!parsed || typeof parsed !== 'object' || !('settings' in parsed)) throw new Error('bad')
        if (!window.confirm('Replace everything on this device with the backup? This cannot be undone.')) return
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
        window.location.reload()
      })
      .catch(() => setMsg('That file is not a Best Friend Health Buddy backup.'))
  }

  return (
    <section className="bf-panel mt-12 p-5 sm:p-8" aria-labelledby="data-title">
      <h2 id="data-title" className="bf-h3">
        Your information
      </h2>
      <p className="mt-2 max-w-[820px] text-[18px] text-ink-2">
        Everything you type is saved in this web browser on this device only. Nothing is sent to us. To move to a new device, or to keep
        a safe copy, save a backup file and open it on the other device.
      </p>
      {!storageOk ? (
        <p className="bf-note bf-warn mt-4" role="status">
          This browser is not letting the page save (it may be a private window). Your entries will be lost when you close it.
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="bf-btn-ghost" onClick={() => downloadText(`buddy-backup-${dayKey()}.json`, JSON.stringify(state, null, 2), 'application/json')}>
          <Icon name="download" size={22} /> Save a backup file
        </button>
        <button type="button" className="bf-btn-ghost" onClick={() => fileRef.current?.click()}>
          <Icon name="note" size={22} /> Restore from a backup
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Choose a backup file" onChange={restore} tabIndex={-1} />
        <button
          type="button"
          className="bf-btn-danger !min-h-[58px]"
          onClick={() => {
            if (window.confirm('Erase everything you have typed on this device? This cannot be undone.')) update(() => ({ ...emptyState() }))
          }}
        >
          <Icon name="x" size={20} /> Erase everything
        </button>
      </div>
      {msg ? (
        <p className="mt-3 font-bold text-alert" role="alert">
          {msg}
        </p>
      ) : null}
    </section>
  )
}

export default function MemberArea() {
  const [tab, setTab] = useState(initialTab)
  const [job, setJob] = useState<{ title: string; node: ReactNode } | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const onPrint = useCallback((title: string, node: ReactNode) => setJob({ title, node }), [])

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash in TOOLS) {
        setTab(hash)
        document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!job) return
    const previous = document.title
    document.body.classList.add('is-printing')
    document.title = job.title
    const finish = () => {
      document.body.classList.remove('is-printing')
      document.title = previous
      setJob(null)
    }
    window.addEventListener('afterprint', finish, { once: true })
    const timer = window.setTimeout(() => window.print(), 80)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', finish)
    }
  }, [job])

  function choose(id: string) {
    setTab(id)
    window.history.replaceState(null, '', `#${id}`)
    panelRef.current?.focus({ preventScroll: true })
  }

  const printRoot = typeof document !== 'undefined' ? document.getElementById('print-root') : null

  return (
    <BuddyProvider onPrint={onPrint}>
      <div id="tools" className="scroll-mt-4">
        <div role="tablist" aria-label="Your eight tools" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              id={`tab-${p.id}`}
              aria-selected={tab === p.id}
              aria-controls="tool-panel"
              className="bf-tooltab"
              onClick={() => choose(p.id)}
            >
              <span className="bf-tooltab-num">{p.number}</span>
              {p.short}
            </button>
          ))}
        </div>
        <div
          id="tool-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          tabIndex={-1}
          ref={panelRef}
          className="mt-6 rounded-[36px] bg-paper p-4 shadow-[0_30px_70px_-50px_rgba(70,45,15,.5)] outline-none sm:p-8 lg:p-10"
        >
          {TOOLS[tab]()}
        </div>
      </div>
      <DataPanel />
      {job && printRoot ? createPortal(<div className="bf-print-sheet">{job.node}</div>, printRoot) : null}
    </BuddyProvider>
  )
}
