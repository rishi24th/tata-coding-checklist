'use client'

import { useState } from 'react'
import { Icon } from '@/components/Icon'
import QUESTIONS from '@/content/questions.json'
import { addDays, average, dayKey, fmtFull, fmtShort, lastDays } from '@/lib/health'
import { SLOTS, useBuddy, type State, type Symptom, type Visit } from '@/lib/store'
import { Disclaimer, PrintFoot, PrintHead, ToolHead } from '@/components/tools/ui'

const BANK = QUESTIONS as { topic: string; items: string[] }[]
const qText = (id: string) => {
  const [t, i] = id.split('-').map(Number)
  return BANK[t]?.items[i] ?? ''
}

function summary(state: State) {
  const today = dayKey()
  const from = addDays(today, -13)
  const bp = state.bp.filter((r) => r.date >= from)
  const days = lastDays(14, today).map((d) => state.checkins[d]).filter((c) => c?.savedAt)
  const sleep = average(days.filter((c) => c?.sleepHours !== undefined).map((c) => c!.sleepHours as number))
  const low = days.filter((c) => c?.mood === 'low' || c?.mood === 'rough').length
  const missed = days.filter((c) => c?.meds === 'some' || c?.meds === 'notyet').length
  return {
    bp: bp.length
      ? `${bp.length} home readings in the last 14 days, average ${average(bp.map((r) => r.sys))}/${average(bp.map((r) => r.dia))}${
          bp.some((r) => r.pulse) ? `, pulse ${average(bp.filter((r) => r.pulse).map((r) => r.pulse as number))}` : ''
        }. Highest ${Math.max(...bp.map((r) => r.sys))}/${bp.find((r) => r.sys === Math.max(...bp.map((x) => x.sys)))?.dia}.`
      : '',
    checkins: days.length
      ? `${days.length} daily check-ins in the last 14 days.${sleep !== null ? ` Average sleep ${sleep} hours.` : ''} Low or rough days: ${low}. Days with missed or late medicines: ${missed}.`
      : '',
    journal: state.journal.filter((j) => j.forDoctor && j.worry).slice(-6),
  }
}

function VisitSheet({ state }: { state: State }) {
  const v = state.visit
  const s = summary(state)
  const concerns = v.concerns.filter((c) => c.trim())
  return (
    <div>
      <PrintHead
        title="My visit sheet"
        sub={[state.settings.name, v.date ? fmtFull(v.date) : '', v.time, v.withWho ? `with ${v.withWho}` : ''].filter(Boolean).join(' · ')}
      />
      {v.reason ? (
        <p>
          <strong>Reason for the visit:</strong> {v.reason}
        </p>
      ) : null}
      {concerns.length ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>The things I most want to talk about</h3>
          <ol style={{ margin: '0 0 0 20px' }}>
            {concerns.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </>
      ) : null}
      {v.symptoms.length ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>Symptoms</h3>
          <table>
            <thead>
              <tr>
                <th>What</th>
                <th>Since when</th>
                <th>How often</th>
                <th>Better or worse with</th>
              </tr>
            </thead>
            <tbody>
              {v.symptoms.map((x, i) => (
                <tr key={i}>
                  <td>{x.what}</td>
                  <td>{x.since}</td>
                  <td>{x.often}</td>
                  <td>{x.better}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
      {v.includeMeds && state.meds.length ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>My medicines</h3>
          <ul style={{ margin: '0 0 0 20px' }}>
            {state.meds.map((m) => (
              <li key={m.id}>
                {m.name}
                {m.dose ? `, ${m.dose}` : ''} ({m.slots.map((sl) => SLOTS.find((x) => x.id === sl)?.label.toLowerCase()).join(', ')})
                {m.purpose ? `, for ${m.purpose}` : ''}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {(v.includeBp && s.bp) || (v.includeCheckins && s.checkins) ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>From my records</h3>
          {v.includeBp && s.bp ? <p>Blood pressure: {s.bp}</p> : null}
          {v.includeCheckins && s.checkins ? <p>Daily check-ins: {s.checkins}</p> : null}
        </>
      ) : null}
      {v.includeJournal && s.journal.length ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>Notes from my journal</h3>
          <ul style={{ margin: '0 0 0 20px' }}>
            {s.journal.map((j) => (
              <li key={j.id}>
                {fmtShort(j.date)}: {j.worry}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {v.questions.length ? (
        <>
          <h3 style={{ fontSize: 17, margin: '12px 0 4px' }}>My questions</h3>
          <ol style={{ margin: '0 0 0 20px' }}>
            {v.questions.map((q) => (
              <li key={q} style={{ marginBottom: 14 }}>
                {qText(q)}
              </li>
            ))}
          </ol>
        </>
      ) : null}
      <h3 style={{ fontSize: 17, margin: '14px 0 4px' }}>What the doctor said (write it down during the visit)</h3>
      <div style={{ height: 120, border: '1px solid #6F7F7B', borderRadius: 8 }} />
      <PrintFoot />
    </div>
  )
}

export function VisitPrep() {
  const { state, update, print } = useBuddy()
  const v = state.visit
  const [openTopic, setOpenTopic] = useState(0)
  const s = summary(state)

  function set<K extends keyof Visit>(key: K, value: Visit[K]) {
    update((st) => ({ ...st, visit: { ...st.visit, [key]: value } }))
  }
  function setConcern(i: number, value: string) {
    const next = [...v.concerns]
    next[i] = value
    set('concerns', next)
  }
  function setSymptom(i: number, key: keyof Symptom, value: string) {
    set('symptoms', v.symptoms.map((x, idx) => (idx === i ? { ...x, [key]: value } : x)))
  }
  function toggleQ(id: string) {
    set('questions', v.questions.includes(id) ? v.questions.filter((q) => q !== id) : [...v.questions, id])
  }
  function clearAll() {
    if (!window.confirm('Start a fresh sheet for your next visit? This clears the concerns, symptoms, questions and after-visit notes.')) return
    update((st) => ({
      ...st,
      visit: { ...st.visit, date: '', time: '', withWho: '', reason: '', concerns: ['', '', ''], symptoms: [], questions: [], said: '', medChanges: '', nextSteps: '' },
    }))
  }

  return (
    <div>
      <ToolHead
        number="05"
        title="Doctor Visit Prep Sheet"
        mood="good"
        intro="Ten minutes before your appointment, fill this in. Buddy adds your medicines, your recent readings and your journal notes, then prints one tidy page to hand over or read from."
      />

      <div className="bf-card mt-8 p-5 sm:p-7">
        <h3 className="bf-h3">1. The appointment</h3>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="v-date" className="bf-label">
              Date
            </label>
            <input id="v-date" type="date" className="bf-field" value={v.date} onChange={(e) => set('date', e.target.value)} />
          </div>
          <div>
            <label htmlFor="v-time" className="bf-label">
              Time
            </label>
            <input id="v-time" type="time" className="bf-field" value={v.time} onChange={(e) => set('time', e.target.value)} />
          </div>
          <div>
            <label htmlFor="v-who" className="bf-label">
              Who with
            </label>
            <input id="v-who" className="bf-field" value={v.withWho} onChange={(e) => set('withWho', e.target.value)} placeholder="e.g. Dr Patel, practice nurse" />
          </div>
          <div>
            <label htmlFor="v-reason" className="bf-label">
              Main reason for the visit
            </label>
            <input id="v-reason" className="bf-field" value={v.reason} onChange={(e) => set('reason', e.target.value)} placeholder="e.g. blood pressure review" />
          </div>
        </div>
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">2. My top three things to talk about</h3>
        <p className="mt-2 text-[18px] text-ink-2">Put the most important first. If time runs short, you will have covered it.</p>
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <label htmlFor={`v-c${i}`} className="bf-label">
                Thing {i + 1}
              </label>
              <input id={`v-c${i}`} className="bf-field" value={v.concerns[i] ?? ''} onChange={(e) => setConcern(i, e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">3. Symptoms (optional)</h3>
        <p className="mt-2 text-[18px] text-ink-2">Doctors usually ask: what is it, since when, how often, and what makes it better or worse.</p>
        <div className="mt-4 space-y-5">
          {v.symptoms.map((x, i) => (
            <fieldset key={i} className="rounded-[20px] bg-cream p-4">
              <legend className="sr-only">Symptom {i + 1}</legend>
              <div className="grid gap-3 md:grid-cols-2">
                {(
                  [
                    ['what', 'What is it?'],
                    ['since', 'Since when?'],
                    ['often', 'How often?'],
                    ['better', 'What makes it better or worse?'],
                  ] as [keyof Symptom, string][]
                ).map(([key, label]) => (
                  <div key={key}>
                    <label htmlFor={`v-s${i}-${key}`} className="bf-label">
                      {label}
                    </label>
                    <input id={`v-s${i}-${key}`} className="bf-field" value={x[key]} onChange={(e) => setSymptom(i, key, e.target.value)} />
                  </div>
                ))}
              </div>
              <button type="button" className="bf-btn-danger mt-3" onClick={() => set('symptoms', v.symptoms.filter((_, idx) => idx !== i))}>
                <Icon name="x" size={20} /> Remove this symptom
              </button>
            </fieldset>
          ))}
        </div>
        {v.symptoms.length < 4 ? (
          <button type="button" className="bf-btn-ghost mt-4" onClick={() => set('symptoms', [...v.symptoms, { what: '', since: '', often: '', better: '' }])}>
            <Icon name="plus" size={22} /> Add a symptom
          </button>
        ) : null}
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">4. Pick your questions</h3>
        <p className="mt-2 text-[18px] text-ink-2">
          Tick the ones you want to ask. Three or four is plenty for one visit. <span data-testid="q-count">{v.questions.length} picked.</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Question topics">
          {BANK.map((t, i) => (
            <button key={t.topic} type="button" className="bf-chip !min-h-[50px] !text-[17px]" aria-pressed={openTopic === i} onClick={() => setOpenTopic(i)}>
              {t.topic}
            </button>
          ))}
        </div>
        <ul className="mt-4 grid gap-1 md:grid-cols-2">
          {BANK[openTopic].items.map((q, i) => {
            const id = `${openTopic}-${i}`
            return (
              <li key={id}>
                <label className="bf-check">
                  <input type="checkbox" checked={v.questions.includes(id)} onChange={() => toggleQ(id)} />
                  <span>{q}</span>
                </label>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">5. Add from my other tools</h3>
        <div className="mt-3 space-y-1">
          <label className="bf-check">
            <input type="checkbox" checked={v.includeMeds} onChange={(e) => set('includeMeds', e.target.checked)} />
            <span>My medicines list ({state.meds.length ? `${state.meds.length} medicines` : 'none added yet'})</span>
          </label>
          <label className="bf-check">
            <input type="checkbox" checked={v.includeBp} onChange={(e) => set('includeBp', e.target.checked)} />
            <span>My blood pressure, last 14 days {s.bp ? '' : '(no readings yet)'}</span>
          </label>
          <label className="bf-check">
            <input type="checkbox" checked={v.includeCheckins} onChange={(e) => set('includeCheckins', e.target.checked)} />
            <span>My daily check-ins, last 14 days {s.checkins ? '' : '(none yet)'}</span>
          </label>
          <label className="bf-check">
            <input type="checkbox" checked={v.includeJournal} onChange={(e) => set('includeJournal', e.target.checked)} />
            <span>Journal notes I marked “for my doctor” ({s.journal.length})</span>
          </label>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="bf-btn" onClick={() => print('My visit sheet', <VisitSheet state={state} />)}>
            <Icon name="print" size={22} /> Print my visit sheet
          </button>
          <button type="button" className="bf-btn-ghost" onClick={clearAll}>
            Start a fresh sheet
          </button>
        </div>
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">6. After the visit</h3>
        <p className="mt-2 text-[18px] text-ink-2">Write it down while it’s fresh, so you don’t have to remember.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="v-said" className="bf-label">
              What the doctor said
            </label>
            <textarea id="v-said" className="bf-field" value={v.said} onChange={(e) => set('said', e.target.value)} />
          </div>
          <div>
            <label htmlFor="v-medch" className="bf-label">
              Changes to my medicines
            </label>
            <textarea id="v-medch" className="bf-field" value={v.medChanges} onChange={(e) => set('medChanges', e.target.value)} />
          </div>
          <div>
            <label htmlFor="v-next" className="bf-label">
              Next steps, tests, next appointment
            </label>
            <textarea id="v-next" className="bf-field" value={v.nextSteps} onChange={(e) => set('nextSteps', e.target.value)} />
          </div>
        </div>
        <p className="mt-3 text-[17px] text-ink-2">If a medicine changed, update your list in the Medicines tab too.</p>
      </div>
      <Disclaimer />
    </div>
  )
}
