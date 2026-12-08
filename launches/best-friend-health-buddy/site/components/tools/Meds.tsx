'use client'

import { useState, type FormEvent } from 'react'
import { Icon } from '@/components/Icon'
import { addDays, dayKey, fmtFull, fmtLong, fmtShort, fmtWeekday, lastDays, uid } from '@/lib/health'
import { SLOTS, dosesFor, useBuddy, type Med, type Slot, type State } from '@/lib/store'
import { runOut } from '@/components/tools/CheckIn'
import { Disclaimer, EmptyState, PrintFoot, PrintHead, ToolHead } from '@/components/tools/ui'

const FOOD = ['With food', 'On an empty stomach', 'With or without food', 'Not sure, ask the pharmacist']

function PillChart({ state, start }: { state: State; start: string }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const box = { width: 22, height: 22, border: '2px solid #1B2B29', borderRadius: 5, display: 'inline-block' }
  return (
    <div>
      <PrintHead title="My weekly pill chart" sub={`${state.settings.name ? state.settings.name + ' · ' : ''}Week starting ${fmtFull(start)}`} />
      <table style={{ fontSize: 13 }}>
        <thead>
          <tr>
            <th style={{ width: '30%' }}>Medicine and dose</th>
            <th>Time</th>
            {days.map((d) => (
              <th key={d} style={{ textAlign: 'center' }}>
                {fmtWeekday(d)}
                <br />
                {fmtShort(d)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SLOTS.flatMap((slot) =>
            state.meds
              .filter((m) => m.slots.includes(slot.id))
              .map((m) => (
                <tr key={`${m.id}-${slot.id}`}>
                  <td>
                    <strong>{m.name}</strong>
                    {m.dose ? ` · ${m.dose}` : ''}
                    {m.food ? <div style={{ fontSize: 11 }}>{m.food}</div> : null}
                  </td>
                  <td>{slot.label}</td>
                  {days.map((d) => (
                    <td key={d} style={{ textAlign: 'center' }}>
                      <span style={box} />
                    </td>
                  ))}
                </tr>
              )),
          )}
        </tbody>
      </table>
      <p style={{ marginTop: 10, fontSize: 12 }}>Tick each box when you take the dose. Keep this chart next to your pills or on the fridge.</p>
      <PrintFoot />
    </div>
  )
}

export function Meds() {
  const { state, update, print } = useBuddy()
  const today = dayKey()
  const [name, setName] = useState('')
  const [dose, setDose] = useState('')
  const [purpose, setPurpose] = useState('')
  const [slots, setSlots] = useState<Slot[]>(['morning'])
  const [food, setFood] = useState('')
  const [perDay, setPerDay] = useState('')
  const [left, setLeft] = useState('')
  const [error, setError] = useState('')
  const [lead, setLead] = useState(7)

  const doses = dosesFor(state.meds)
  const log = state.medLog[today] ?? {}
  const taken = doses.filter((d) => log[d.key]).length

  function toggleSlot(slot: Slot) {
    setSlots((s) => (s.includes(slot) ? s.filter((x) => x !== slot) : [...s, slot]))
  }

  function add(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return setError('Please type the name of the medicine, as it is written on the box.')
    if (!slots.length) return setError('Pick at least one time of day.')
    const per = perDay ? Number(perDay) : slots.length
    const pills = left ? Number(left) : undefined
    if (!Number.isFinite(per) || per <= 0 || per > 30) return setError('Tablets a day should be a number between 1 and 30.')
    if (pills !== undefined && (!Number.isFinite(pills) || pills < 0 || pills > 2000)) return setError('Tablets left should be a number between 0 and 2000.')
    setError('')
    const med: Med = { id: uid(), name: name.trim(), dose: dose.trim(), purpose: purpose.trim(), slots, food, perDay: per, pillsLeft: pills, countedOn: pills !== undefined ? today : undefined }
    update((s) => ({ ...s, meds: [...s.meds, med] }))
    setName('')
    setDose('')
    setPurpose('')
    setSlots(['morning'])
    setFood('')
    setPerDay('')
    setLeft('')
  }

  function tick(key: string) {
    update((s) => {
      const day = { ...(s.medLog[today] ?? {}) }
      day[key] = !day[key]
      return { ...s, medLog: { ...s.medLog, [today]: day } }
    })
  }

  function recount(med: Med) {
    const value = window.prompt(`How many ${med.name} tablets do you have left today?`, String(med.pillsLeft ?? ''))
    if (value === null) return
    const n = Number(value)
    if (!Number.isFinite(n) || n < 0) return
    update((s) => ({ ...s, meds: s.meds.map((m) => (m.id === med.id ? { ...m, pillsLeft: n, countedOn: today } : m)) }))
  }

  function remove(med: Med) {
    if (!window.confirm(`Remove ${med.name} from your list? Your ticks stay in the history.`)) return
    update((s) => ({ ...s, meds: s.meds.filter((m) => m.id !== med.id) }))
  }

  const week = lastDays(7, today)
  const weekTaken = week.map((d) => {
    const l = state.medLog[d] ?? {}
    return { d, n: doses.filter((x) => l[x.key]).length }
  })

  return (
    <div>
      <ToolHead
        number="03"
        title="Medicine Schedule & Pill Chart"
        mood="good"
        intro="List your medicines once. Each day, tick the doses as you take them. Buddy works out when you will run out, so you can order a refill in time."
      />

      {/* today */}
      <div className="bf-card mt-8 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="bf-h3">Today, {fmtLong(today)}</h3>
          <p className="bf-tag !text-[18px]" data-testid="doses-today">
            {taken} of {doses.length} doses taken
          </p>
        </div>
        {doses.length ? (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {SLOTS.map((slot) => {
              const list = doses.filter((d) => d.slot === slot.id)
              if (!list.length) return null
              return (
                <div key={slot.id} className="rounded-[22px] bg-cream p-4">
                  <p className="font-display text-[21px] font-semibold">{slot.label}</p>
                  <ul className="mt-3 space-y-3">
                    {list.map((d) => (
                      <li key={d.key}>
                        <button
                          type="button"
                          className={`flex min-h-[60px] w-full items-center gap-4 rounded-[18px] border-2 px-4 text-left text-[18px] ${log[d.key] ? 'border-teal bg-teal text-white' : 'border-line bg-white text-ink'}`}
                          aria-pressed={Boolean(log[d.key])}
                          onClick={() => tick(d.key)}
                        >
                          <span className={`grid h-9 w-9 flex-none place-items-center rounded-full border-2 ${log[d.key] ? 'border-white bg-white text-teal' : 'border-field'}`}>
                            {log[d.key] ? <Icon name="check" size={22} /> : null}
                          </span>
                          <span>
                            <strong>{d.med.name}</strong>
                            {d.med.dose ? ` · ${d.med.dose}` : ''}
                            <span className="sr-only">{log[d.key] ? ', taken' : ', not taken yet'}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState>Add your first medicine below. Copy the name and dose from the box or the pharmacy label.</EmptyState>
          </div>
        )}
        {doses.length ? (
          <ul className="mt-6 flex flex-wrap gap-3" aria-label="Doses taken in the last seven days">
            {weekTaken.map((w) => (
              <li key={w.d} className="rounded-[16px] bg-sand px-3 py-2 text-center text-[16px]">
                <span className="block font-bold">{fmtWeekday(w.d)}</span>
                {w.n}/{doses.length}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* add */}
      <form onSubmit={add} className="bf-card mt-6 p-5 sm:p-7" noValidate>
        <h3 className="bf-h3">Add a medicine</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="med-name" className="bf-label">
              Name of the medicine
            </label>
            <input id="med-name" className="bf-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="As written on the box" />
          </div>
          <div>
            <label htmlFor="med-dose" className="bf-label">
              Dose (optional)
            </label>
            <input id="med-dose" className="bf-field" value={dose} onChange={(e) => setDose(e.target.value)} placeholder="e.g. 10 mg, 1 tablet" />
          </div>
          <div>
            <label htmlFor="med-purpose" className="bf-label">
              What it’s for (optional)
            </label>
            <input id="med-purpose" className="bf-field" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. blood pressure" />
          </div>
          <div>
            <label htmlFor="med-food" className="bf-label">
              Food (optional)
            </label>
            <select id="med-food" className="bf-field" value={food} onChange={(e) => setFood(e.target.value)}>
              <option value="">Not noted</option>
              {FOOD.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>
        <fieldset className="mt-5">
          <legend className="bf-label">When do you take it?</legend>
          <div className="flex flex-wrap gap-3">
            {SLOTS.map((slot) => (
              <button key={slot.id} type="button" className="bf-chip" aria-pressed={slots.includes(slot.id)} onClick={() => toggleSlot(slot.id)}>
                {slots.includes(slot.id) ? <Icon name="check" size={22} /> : null}
                {slot.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="med-perday" className="bf-label">
              Tablets a day (optional)
            </label>
            <input id="med-perday" className="bf-field" inputMode="decimal" value={perDay} onChange={(e) => setPerDay(e.target.value.replace(/[^0-9.]/g, ''))} placeholder={`Leave empty for ${slots.length || 1}`} />
          </div>
          <div>
            <label htmlFor="med-left" className="bf-label">
              Tablets left today (for the refill date)
            </label>
            <input id="med-left" className="bf-field" inputMode="numeric" value={left} onChange={(e) => setLeft(e.target.value.replace(/[^0-9]/g, ''))} placeholder="Count them, or leave empty" />
          </div>
        </div>
        {error ? (
          <p className="bf-note bf-alert mt-4 font-bold" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="bf-btn mt-5">
          <Icon name="plus" size={22} /> Add to my list
        </button>
      </form>

      {/* list + refill */}
      {state.meds.length ? (
        <div className="bf-card mt-6 p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="bf-h3">My medicines and refill dates</h3>
            <div>
              <label htmlFor="med-lead" className="bf-label">
                Order refills this many days early
              </label>
              <select id="med-lead" className="bf-field !w-auto" value={lead} onChange={(e) => setLead(Number(e.target.value))}>
                {[3, 5, 7, 10, 14].map((n) => (
                  <option key={n} value={n}>
                    {n} days
                  </option>
                ))}
              </select>
            </div>
          </div>
          <ul className="mt-5 space-y-4" data-testid="med-list">
            {state.meds.map((med) => {
              const run = runOut(med.pillsLeft, med.perDay, med.countedOn)
              const order = run ? addDays(run, -lead) : null
              const soon = order ? order <= today : false
              return (
                <li key={med.id} className="rounded-[22px] border-2 border-line p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-[22px] font-semibold">
                        {med.name}
                        {med.dose ? <span className="font-sans text-[18px] font-normal text-ink-2"> · {med.dose}</span> : null}
                      </p>
                      <p className="text-[17px] text-ink-2">
                        {med.slots.map((s) => SLOTS.find((x) => x.id === s)?.label).join(', ')}
                        {med.purpose ? ` · for ${med.purpose}` : ''}
                        {med.food ? ` · ${med.food.toLowerCase()}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="bf-btn-ghost bf-btn-sm" onClick={() => recount(med)}>
                        Count my tablets
                      </button>
                      <button type="button" className="bf-btn-danger" onClick={() => remove(med)} aria-label={`Remove ${med.name}`}>
                        <Icon name="x" size={20} /> Remove
                      </button>
                    </div>
                  </div>
                  {run && order ? (
                    <p className={`bf-note mt-3 ${soon ? 'bf-warn' : 'bf-ok'}`} data-testid="refill-date">
                      {med.pillsLeft} tablets on {fmtShort(med.countedOn as string)} at {med.perDay} a day last until about <strong>{fmtLong(run)}</strong>.{' '}
                      {soon ? <strong>Order your refill now.</strong> : <>Order a refill by <strong>{fmtLong(order)}</strong>.</>}
                    </p>
                  ) : (
                    <p className="mt-3 text-[17px] text-ink-2">Press “Count my tablets” to see the date you will run out.</p>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="bf-btn" onClick={() => print('Weekly pill chart', <PillChart state={state} start={today} />)}>
              <Icon name="print" size={22} /> Print my weekly pill chart
            </button>
          </div>
        </div>
      ) : null}

      <Disclaimer>
        <strong>This list records what you type. It does not check doses, timing or interactions between medicines.</strong> Never
        change, stop or double up a medicine without asking your doctor or pharmacist. If you miss a dose, follow the leaflet in the box
        or ask your pharmacist.
      </Disclaimer>
    </div>
  )
}
