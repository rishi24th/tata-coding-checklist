'use client'

import { useState } from 'react'
import { Icon } from '@/components/Icon'
import SAFETY from '@/content/safety.json'
import { doctorWord } from '@/lib/health'
import { useBuddy, type State } from '@/lib/store'
import { Disclaimer, PrintFoot, PrintHead, Source, ToolHead } from '@/components/tools/ui'

type Room = { id: string; room: string; items: string[] }
const ROOMS = SAFETY.rooms as Room[]
const KEYQ = SAFETY.keyQuestions as { id: string; q: string }[]
const TOTAL = ROOMS.reduce((n, r) => n + r.items.length, 0)

function FixList({ state }: { state: State }) {
  const todo = ROOMS.map((r) => ({ room: r.room, items: r.items.filter((_, i) => !state.safety[`${r.id}-${i}`]) })).filter((r) => r.items.length)
  return (
    <div>
      <PrintHead title="My home safety fix-it list" sub={state.settings.name || undefined} />
      {todo.length ? (
        todo.map((r) => (
          <div key={r.room} className="bf-print-break" style={{ marginBottom: 10 }}>
            <h3 style={{ fontSize: 17, margin: '8px 0 4px' }}>{r.room}</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {r.items.map((it) => (
                <li key={it} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', margin: '4px 0' }}>
                  <span style={{ width: 18, height: 18, border: '2px solid #1B2B29', borderRadius: 4, flex: 'none', marginTop: 2 }} />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))
      ) : (
        <p>Every item is ticked. Check again in a year, or sooner if anything changes.</p>
      )}
      <p style={{ marginTop: 10, fontSize: 12 }}>
        Written in our own words, informed by the CDC “Check for Safety” home fall prevention checklist (stacks.cdc.gov/view/cdc/59197).
      </p>
      <PrintFoot />
    </div>
  )
}

export function Safety() {
  const { state, update, print } = useBuddy()
  const [room, setRoom] = useState(ROOMS[0].id)
  const done = Object.values(state.safety).filter(Boolean).length
  const yes = KEYQ.filter((k) => state.fallQs[k.id] === 'yes').length
  const current = ROOMS.find((r) => r.id === room) ?? ROOMS[0]
  const doc = doctorWord(state.settings.region)

  function tick(id: string) {
    update((s) => ({ ...s, safety: { ...s.safety, [id]: !s.safety[id] } }))
  }

  return (
    <div>
      <ToolHead
        number="07"
        title="Home Safety & Fall-Risk Checklist"
        mood="okay"
        intro="Walk through your home one room at a time and tick what is already safe. Whatever is left becomes your fix-it list, in order. Many fixes cost little or nothing."
      />

      <div className="bf-card mt-8 p-5 sm:p-7">
        <h3 className="bf-h3">Three questions your {doc} may ask</h3>
        <ul className="mt-4 space-y-4">
          {KEYQ.map((k) => (
            <li key={k.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[19px] font-bold">{k.q}</p>
              <div className="flex gap-3" role="group" aria-label={k.q}>
                {(['yes', 'no'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    className="bf-chip !min-w-[96px] justify-center"
                    aria-pressed={state.fallQs[k.id] === a}
                    onClick={() => update((s) => ({ ...s, fallQs: { ...s.fallQs, [k.id]: a } }))}
                  >
                    {state.fallQs[k.id] === a ? <Icon name="check" size={20} /> : null}
                    {a === 'yes' ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
        {yes ? (
          <p className="bf-note bf-warn mt-5" data-testid="fall-advice" role="status">
            You answered yes to {yes} of these. The CDC suggests that anyone who answers yes to any of them talks to their doctor about
            their risk of falling. Add it to your Doctor Visit Prep Sheet. If you have fallen and hurt yourself, or hit your head, get
            medical help.
          </p>
        ) : (
          <p className="mt-5 text-[17px] text-ink-2" data-testid="fall-advice">
            If you answer yes to any of these, talk to your {doc} about your risk of falling.
          </p>
        )}
        <Source ids={['cdcSteadi']} />
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="bf-h3">Room by room</h3>
          <p className="bf-tag !text-[18px]" data-testid="safety-count">
            {done} of {TOTAL} safe
          </p>
        </div>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-sand" aria-hidden="true">
          <div className="h-full rounded-full bg-teal" style={{ width: `${(done / TOTAL) * 100}%` }} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Rooms">
          {ROOMS.map((r) => {
            const n = r.items.filter((_, i) => state.safety[`${r.id}-${i}`]).length
            return (
              <button key={r.id} type="button" className="bf-chip !min-h-[50px] !text-[17px]" aria-pressed={room === r.id} onClick={() => setRoom(r.id)}>
                {r.room} {n}/{r.items.length}
              </button>
            )
          })}
        </div>
        <ul className="mt-5 space-y-1">
          {current.items.map((it, i) => {
            const id = `${current.id}-${i}`
            return (
              <li key={id}>
                <label className="bf-check">
                  <input type="checkbox" checked={Boolean(state.safety[id])} onChange={() => tick(id)} />
                  <span>{it}</span>
                </label>
              </li>
            )
          })}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="bf-btn" onClick={() => print('Home safety fix-it list', <FixList state={state} />)}>
            <Icon name="print" size={22} /> Print my fix-it list
          </button>
        </div>
        <Source ids={['cdcSafety']} />
      </div>
      <Disclaimer>
        <strong>A checklist, not an assessment.</strong> It helps you spot common hazards. It cannot tell you your personal risk. Your{' '}
        {doc} can check your balance, eyesight, feet and medicines, and some areas offer free home safety visits.
      </Disclaimer>
    </div>
  )
}
