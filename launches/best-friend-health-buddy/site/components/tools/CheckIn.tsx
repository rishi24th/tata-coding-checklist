'use client'

import { useMemo, useState } from 'react'
import { Buddy, Icon, MoodFace } from '@/components/Icon'
import { MOODS } from '@/lib/buddy-svg.mjs'
import {
  addDays,
  average,
  classifyBp,
  csvCell,
  dayKey,
  downloadText,
  emergencyNumber,
  fmtFull,
  fmtLong,
  fmtShort,
  fmtWeekday,
  lastDays,
  type Region,
} from '@/lib/health'
import { streakInfo, useBuddy, type CheckIn as CheckInT, type MoodId, type State } from '@/lib/store'
import { Choices, Disclaimer, PrintFoot, PrintHead, Source, Stepper } from '@/components/tools/ui'

const STEPS = ['mood', 'meds', 'water', 'move', 'sleep', 'talk', 'note'] as const
type Step = (typeof STEPS)[number]

const MEDS_LABEL: Record<string, string> = { all: 'All taken', some: 'Some', notyet: 'Not yet', none: 'No medicines' }
const TALK_LABEL: Record<string, string> = { yes: 'Yes', notyet: 'Not yet' }
const SLEEP_LABEL: Record<string, string> = { well: 'Slept well', okay: 'Okay', poorly: 'Poorly' }

function reaction(step: Step, draft: CheckInT, name: string): { say: string; mood: string } {
  const hi = name ? `, ${name}` : ''
  switch (step) {
    case 'mood': {
      const m = MOODS.find((x) => x.id === draft.mood)
      return m ? { say: m.say, mood: m.buddy } : { say: `Hello${hi}. How are you feeling today?`, mood: 'good' }
    }
    case 'meds':
      if (draft.meds === 'all') return { say: 'Well done. That’s an important tick.', mood: 'great' }
      if (draft.meds === 'some') return { say: 'Thanks for being honest. Follow your doctor’s advice about a missed dose.', mood: 'okay' }
      if (draft.meds === 'notyet') return { say: 'No problem. Is now a good time to take them? I’ll wait.', mood: 'good' }
      if (draft.meds === 'none') return { say: 'Okay, nothing to track there.', mood: 'good' }
      return { say: 'Did you take your medicines today?', mood: 'good' }
    case 'water':
      if ((draft.water ?? 0) >= 6) return { say: 'Lovely. Keep sipping through the day.', mood: 'great' }
      if ((draft.water ?? 0) >= 1) return { say: 'A glass now would be a good idea, unless your doctor limits your fluids.', mood: 'good' }
      return { say: 'How many glasses of water or other drinks so far?', mood: 'good' }
    case 'move':
      if ((draft.move ?? 0) >= 20) return { say: 'Great moving today.', mood: 'great' }
      if ((draft.move ?? 0) > 0) return { say: 'Every bit counts.', mood: 'good' }
      return { say: 'Did you move today? A walk around the house counts too.', mood: 'good' }
    case 'sleep':
      if (draft.sleepHours !== undefined && draft.sleepHours < 6) return { say: 'A short night. Go easy on yourself today.', mood: 'sleepy' }
      if (draft.sleepQuality === 'well') return { say: 'Good sleep makes everything easier.', mood: 'great' }
      return { say: 'How did you sleep last night?', mood: 'sleepy' }
    case 'talk':
      if (draft.talked === 'yes') return { say: 'Good. Time with people is good for us.', mood: 'great' }
      if (draft.talked === 'notyet') return { say: 'Who could you call today? A short call counts.', mood: 'good' }
      return { say: 'Did you talk with someone today, in person or on the phone?', mood: 'good' }
    default:
      return { say: 'Anything you want to remember about today? This is optional.', mood: 'good' }
  }
}

export function nudgesFor(state: State, today: string) {
  const region: Region = state.settings.region
  const days = lastDays(7, today)
  const week = days.map((d) => state.checkins[d]).filter((c): c is CheckInT => Boolean(c?.savedAt))
  const out: { icon: 'moon' | 'pill' | 'chat' | 'water' | 'heart' | 'star'; text: string }[] = []
  const yesterday = addDays(today, -1)
  const anyBefore = Object.keys(state.checkins).some((k) => k < yesterday && state.checkins[k]?.savedAt)
  if (!state.checkins[yesterday]?.savedAt && anyBefore) out.push({ icon: 'star', text: 'Welcome back. Missing a day is fine. Today counts.' })
  const shortNights = week.filter((c) => c.sleepHours !== undefined && c.sleepHours < 6).length
  if (shortNights >= 3) out.push({ icon: 'moon', text: `You slept under 6 hours on ${shortNights} nights this week. Worth mentioning to your doctor if it keeps happening.` })
  const missed = week.filter((c) => c.meds === 'some' || c.meds === 'notyet').length
  if (missed >= 2) out.push({ icon: 'pill', text: `Medicines were missed or late on ${missed} days this week. A pill chart on the fridge or a phone alarm can help. If the timing is hard, ask your pharmacist.` })
  const low = week.filter((c) => c.mood === 'low' || c.mood === 'rough').length
  if (low >= 3) {
    const line = region === 'uk' ? 'Samaritans on 116 123' : region === 'us' ? 'the 988 Suicide & Crisis Lifeline (call or text 988)' : 'a local helpline'
    out.push({ icon: 'heart', text: `You marked ${low} low or rough days this week. Talking with someone you trust, or your doctor, can help. If you ever feel you cannot cope, contact ${line}.` })
  }
  const quiet = week.filter((c) => c.talked === 'notyet').length
  if (quiet >= 4) out.push({ icon: 'chat', text: 'Not much chat this week. Who could you call today? A short call counts.' })
  const water = average(week.map((c) => c.water ?? 0))
  if (week.length >= 3 && water !== null && water < 4) out.push({ icon: 'water', text: `Your water has averaged ${water} glasses a day. The NHS suggests 6 to 8, unless your doctor has told you to limit fluids.` })
  for (const med of state.meds) {
    const run = runOut(med.pillsLeft, med.perDay, med.countedOn)
    if (run && run <= addDays(today, 7)) out.push({ icon: 'pill', text: `${med.name} runs out around ${fmtShort(run)}. Order a refill soon.` })
  }
  const severe = state.bp.filter((r) => days.includes(r.date) && classifyBp(r.sys, r.dia, state.settings.bands, region).urgent)
  if (severe.length) out.push({ icon: 'heart', text: `You logged ${severe.length === 1 ? 'a reading' : `${severe.length} readings`} above 180/120 this week. If you have not already, contact your doctor. With chest pain, breathlessness, weakness or trouble speaking, call ${emergencyNumber(region)}.` })
  return out
}

export function runOut(pillsLeft?: number, perDay?: number, countedOn?: string) {
  if (!pillsLeft || !perDay || !countedOn || perDay <= 0) return null
  return addDays(countedOn, Math.floor(pillsLeft / perDay))
}

function icsFor(time: string, origin: string) {
  const [h, m] = time.split(':')
  const start = dayKey().replace(/-/g, '')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Best Friend Health Buddy//EN',
    'BEGIN:VEVENT',
    `UID:bfhb-daily-${stamp}@best-friend-health-buddy`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${start}T${h}${m}00`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    'SUMMARY:Check in with Buddy (60 seconds)',
    `DESCRIPTION:Open Best Friend Health Buddy and do your daily check-in: ${origin}/thank-you`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Check in with Buddy',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

export function WeeklySheet({ state, today }: { state: State; today: string }) {
  const days = lastDays(7, today)
  const readings = state.bp.filter((r) => days.includes(r.date))
  const sys = average(readings.map((r) => r.sys))
  const dia = average(readings.map((r) => r.dia))
  const pulse = average(readings.filter((r) => r.pulse).map((r) => r.pulse as number))
  const notes = days.map((d) => ({ d, n: state.checkins[d]?.note })).filter((x) => x.n)
  return (
    <div>
      <PrintHead
        title="My week: summary for my doctor"
        sub={`${state.settings.name ? state.settings.name + ' · ' : ''}${fmtFull(days[0])} to ${fmtFull(days[6])}`}
      />
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Mood</th>
            <th>Medicines</th>
            <th>Water</th>
            <th>Moved</th>
            <th>Sleep</th>
            <th>Talked</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => {
            const c = state.checkins[d]
            return (
              <tr key={d}>
                <td>{fmtWeekday(d)} {fmtShort(d)}</td>
                <td>{c?.mood ? MOODS.find((m) => m.id === c.mood)?.label : '–'}</td>
                <td>{c?.meds ? MEDS_LABEL[c.meds] : '–'}</td>
                <td>{c?.water !== undefined ? `${c.water} glasses` : '–'}</td>
                <td>{c?.move !== undefined ? `${c.move} min` : '–'}</td>
                <td>{c?.sleepHours !== undefined ? `${c.sleepHours} h${c.sleepQuality ? `, ${SLEEP_LABEL[c.sleepQuality].toLowerCase()}` : ''}` : '–'}</td>
                <td>{c?.talked ? TALK_LABEL[c.talked] : '–'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p style={{ marginTop: 12 }}>
        <strong>Blood pressure this week:</strong>{' '}
        {readings.length
          ? `${readings.length} reading${readings.length > 1 ? 's' : ''}, average ${sys}/${dia}${pulse ? `, pulse ${pulse}` : ''}.`
          : 'no readings logged.'}
      </p>
      {state.meds.length ? (
        <p style={{ marginTop: 6 }}>
          <strong>My medicines:</strong> {state.meds.map((m) => `${m.name}${m.dose ? ` (${m.dose})` : ''}`).join('; ')}
        </p>
      ) : null}
      {notes.length ? (
        <div style={{ marginTop: 8 }}>
          <strong>My notes:</strong>
          <ul style={{ margin: '4px 0 0 18px' }}>
            {notes.map((x) => (
              <li key={x.d}>
                {fmtShort(x.d)}: {x.n}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <PrintFoot />
    </div>
  )
}

const HEAD = (
  <div className="mb-6">
    <p className="bf-num text-[1.3rem] text-coral-ink">01</p>
    <h2 className="bf-h2 !text-[clamp(1.9rem,3.2vw,2.6rem)]">Buddy Daily Check-in</h2>
    <p className="mt-1 text-[19px] text-ink-2">Six quick questions, one at a time. About sixty seconds a day.</p>
  </div>
)

export function CheckIn() {
  const { state, update, print } = useBuddy()
  const today = dayKey()
  const saved = state.checkins[today]
  const [editing, setEditing] = useState(!saved?.savedAt)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<CheckInT>(() => saved ?? { date: today, water: 0, move: 0, sleepHours: 7 })
  const [celebrate, setCelebrate] = useState(false)
  const [setupName, setSetupName] = useState(state.settings.name)
  const [setupRegion, setSetupRegion] = useState<Region>(state.settings.region)
  const name = state.settings.name
  const streak = useMemo(() => streakInfo(state.checkins, today, addDays), [state.checkins, today])
  const nudges = useMemo(() => nudgesFor(state, today), [state, today])
  const week = lastDays(7, today)
  const current = STEPS[step]
  const r = reaction(current, draft, name)

  function set<K extends keyof CheckInT>(key: K, value: CheckInT[K]) {
    setDraft((d) => ({ ...d, [key]: value }))
  }

  function finish() {
    const entry = { ...draft, date: today, savedAt: new Date().toISOString() }
    update((s) => ({ ...s, checkins: { ...s.checkins, [today]: entry } }))
    setEditing(false)
    setCelebrate(true)
    setStep(0)
  }

  function exportCsv() {
    const rows = [['date', 'mood', 'medicines', 'water_glasses', 'moved_minutes', 'sleep_hours', 'sleep_quality', 'talked', 'note']]
    Object.keys(state.checkins)
      .sort()
      .forEach((k) => {
        const c = state.checkins[k]
        rows.push([k, c.mood ?? '', c.meds ?? '', String(c.water ?? ''), String(c.move ?? ''), String(c.sleepHours ?? ''), c.sleepQuality ?? '', c.talked ?? '', c.note ?? ''])
      })
    downloadText('buddy-check-ins.csv', rows.map((row) => row.map(csvCell).join(',')).join('\n'), 'text/csv')
  }

  if (!state.settings.setupDone) {
    return (
      <div>
      {HEAD}
      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-center">
        <div className="mx-auto w-[200px] lg:w-[240px]">
          <Buddy mood="great" pose="wave" title="Buddy waving hello" />
        </div>
        <div>
          <p className="bf-bubble bf-bubble-left inline-block">Hello, I’m Buddy. Let’s get to know each other. It takes 20 seconds.</p>
          <div className="mt-6 space-y-6">
            <div>
              <label htmlFor="setup-name" className="bf-label">
                What should I call you? (optional)
              </label>
              <input id="setup-name" className="bf-field max-w-[420px]" value={setupName} onChange={(e) => setSetupName(e.target.value)} autoComplete="given-name" placeholder="For example, Margaret" />
            </div>
            <div>
              <p className="bf-label">Where do you live?</p>
              <p className="bf-hint mb-3">This sets the emergency number and the blood pressure chart (American Heart Association or NHS).</p>
              <Choices
                label="Where do you live?"
                value={setupRegion}
                onChange={setSetupRegion}
                options={[
                  { id: 'us', label: 'United States' },
                  { id: 'uk', label: 'United Kingdom' },
                  { id: 'other', label: 'Somewhere else' },
                ]}
              />
            </div>
            <button
              type="button"
              className="bf-btn"
              onClick={() =>
                update((s) => ({
                  ...s,
                  settings: { ...s.settings, name: setupName.trim().slice(0, 40), region: setupRegion, bands: setupRegion === 'uk' ? 'nhs' : 'aha', setupDone: true },
                }))
              }
            >
              Let’s start <Icon name="arrow" size={22} />
            </button>
          </div>
        </div>
      </div>
      </div>
    )
  }

  const buddyMood = celebrate ? 'proud' : editing ? r.mood : saved?.mood ?? 'good'
  const buddyPose = celebrate ? 'cheer' : editing ? 'stand' : 'wave'
  const bubble = celebrate
    ? `All done${name ? `, ${name}` : ''}. ${streak.current > 1 ? `That’s ${streak.current} days in a row.` : 'That’s day one of your streak.'} See you tomorrow.`
    : editing
      ? r.say
      : `You’ve checked in today${name ? `, ${name}` : ''}. See you tomorrow.`

  return (
    <div>
      {HEAD}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
        {/* Buddy stage */}
        <div className="bf-panel relative p-5 sm:p-6">
          <p className="bf-bubble mb-5" aria-live="polite" data-testid="buddy-says">
            {bubble}
          </p>
          <div className="relative mx-auto w-[190px] sm:w-[220px]">
            <Buddy key={`${buddyMood}-${buddyPose}`} mood={buddyMood} pose={buddyPose} className="bf-pop" title={`Buddy, looking ${buddyMood}`} />
            {celebrate ? (
              <div className="bf-hearts" aria-hidden="true">
                {[10, 30, 52, 74, 88].map((left, i) => (
                  <span key={left} style={{ left: `${left}%`, animationDelay: `${i * 0.12}s` }}>
                    ♥
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <div className="mt-5 flex items-center gap-4">
            <div className="bf-ring !h-[96px] !w-[96px]" style={{ ['--p' as string]: Math.min(100, (streak.current / 7) * 100) }}>
              <div className="bf-ring-inner !h-[74px] !w-[74px]">
                <span className="bf-num text-[2rem] text-ink" data-testid="streak-count">
                  {streak.current}
                </span>
              </div>
            </div>
            <div className="text-[17px]">
              <p className="font-bold">Day streak</p>
              <p className="text-ink-2">
                Best: {streak.best} · Total: <span data-testid="checkin-total">{streak.total}</span>
              </p>
            </div>
          </div>
          <ul className="mt-5 flex justify-between gap-1" aria-label="The last seven days">
            {week.map((d) => {
              const c = state.checkins[d]
              return (
                <li key={d} className="bf-day">
                  <span className="bf-day-dot !h-[38px] !w-[38px]">{c?.mood ? <MoodFace id={c.mood} size={38} /> : c?.savedAt ? <Icon name="check" size={20} /> : null}</span>
                  <span>
                    {fmtWeekday(d).slice(0, 2)}
                    <span className="sr-only">
                      {' '}
                      {fmtShort(d)}: {c?.savedAt ? `checked in${c.mood ? `, ${c.mood}` : ''}` : 'no check-in'}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Questions or today's summary */}
        <div className="bf-card p-5 sm:p-8">
          {editing ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[17px] font-bold text-ink-2">
                  {fmtLong(today)} · Question {step + 1} of {STEPS.length}
                </p>
                <div className="h-3 w-full max-w-[220px] overflow-hidden rounded-full bg-sand" aria-hidden="true">
                  <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
                </div>
              </div>

              <div className="mt-6 min-h-[230px]">
                {current === 'mood' ? (
                  <fieldset>
                    <legend className="bf-h3">How are you feeling today?</legend>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {MOODS.map((m) => (
                        <button key={m.id} type="button" className="bf-face" aria-pressed={draft.mood === m.id} onClick={() => set('mood', m.id as MoodId)}>
                          <MoodFace id={m.id} size={58} />
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ) : null}
                {current === 'meds' ? (
                  <div>
                    <h3 className="bf-h3">Did you take your medicines today?</h3>
                    <div className="mt-5">
                      <Choices
                        label="Did you take your medicines today?"
                        value={draft.meds}
                        onChange={(v) => set('meds', v)}
                        options={[
                          { id: 'all', label: 'Yes, all of them' },
                          { id: 'some', label: 'Some of them' },
                          { id: 'notyet', label: 'Not yet' },
                          { id: 'none', label: 'I don’t take any' },
                        ]}
                      />
                    </div>
                    {state.meds.length ? (
                      <p className="mt-4 text-[17px] text-ink-2">Tip: the Medicines tab shows each dose for today, so you can tick them one by one.</p>
                    ) : null}
                  </div>
                ) : null}
                {current === 'water' ? (
                  <div>
                    <h3 className="bf-h3">How many glasses of water or other drinks so far?</h3>
                    <div className="mt-5">
                      <Stepper id="ci-water" label="Glasses so far" value={draft.water ?? 0} onChange={(v) => set('water', v)} max={16} unit="glasses" />
                    </div>
                    <p className="mt-4 text-[17px] text-ink-2">
                      The NHS suggests 6 to 8 glasses a day. If your doctor has told you to limit fluids, follow their advice instead.
                    </p>
                    <Source ids={['nhsWater']} />
                  </div>
                ) : null}
                {current === 'move' ? (
                  <div>
                    <h3 className="bf-h3">Did you move today?</h3>
                    <p className="mt-2 text-[17px] text-ink-2">Walking, gardening, housework, stairs, dancing: it all counts.</p>
                    <div className="mt-5">
                      <Choices
                        label="Minutes of movement today"
                        value={String(draft.move ?? 0)}
                        onChange={(v) => set('move', Number(v))}
                        options={['0', '10', '20', '30', '45', '60'].map((m) => ({ id: m, label: m === '0' ? 'Not yet' : m === '60' ? '60+ min' : `${m} min` }))}
                      />
                    </div>
                  </div>
                ) : null}
                {current === 'sleep' ? (
                  <div>
                    <h3 className="bf-h3">How did you sleep last night?</h3>
                    <div className="mt-5 flex flex-col gap-6">
                      <Stepper id="ci-sleep" label="Hours of sleep" value={draft.sleepHours ?? 7} onChange={(v) => set('sleepHours', v)} max={14} step={0.5} unit="hours" />
                      <Choices
                        label="Sleep quality"
                        value={draft.sleepQuality}
                        onChange={(v) => set('sleepQuality', v)}
                        options={[
                          { id: 'well', label: 'Slept well' },
                          { id: 'okay', label: 'Okay' },
                          { id: 'poorly', label: 'Poorly' },
                        ]}
                      />
                    </div>
                  </div>
                ) : null}
                {current === 'talk' ? (
                  <div>
                    <h3 className="bf-h3">Did you talk with someone today?</h3>
                    <p className="mt-2 text-[17px] text-ink-2">In person, on the phone or a video call. A chat at the shop counts.</p>
                    <div className="mt-5">
                      <Choices
                        label="Did you talk with someone today?"
                        value={draft.talked}
                        onChange={(v) => set('talked', v)}
                        options={[
                          { id: 'yes', label: 'Yes' },
                          { id: 'notyet', label: 'Not yet' },
                        ]}
                      />
                    </div>
                  </div>
                ) : null}
                {current === 'note' ? (
                  <div>
                    <label htmlFor="ci-note" className="bf-h3 block">
                      A note for today (optional)
                    </label>
                    <p className="mt-2 text-[17px] text-ink-2">For example: “Dizzy when I stood up this morning.” Notes show on your weekly summary.</p>
                    <textarea id="ci-note" className="bf-field mt-4" maxLength={300} value={draft.note ?? ''} onChange={(e) => set('note', e.target.value)} />
                  </div>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
                {step > 0 ? (
                  <button type="button" className="bf-btn-ghost" onClick={() => setStep((s) => s - 1)}>
                    Back
                  </button>
                ) : null}
                {step < STEPS.length - 1 ? (
                  <button type="button" className="bf-btn" onClick={() => setStep((s) => s + 1)}>
                    Next <Icon name="arrow" size={22} />
                  </button>
                ) : (
                  <button type="button" className="bf-btn" onClick={finish}>
                    <Icon name="check" size={22} /> Finish today’s check-in
                  </button>
                )}
                {saved?.savedAt ? (
                  <button type="button" className="bf-btn-ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="bf-h3">Today’s check-in is done</h3>
              <ul className="mt-5 grid gap-3 text-[18px] sm:grid-cols-2" data-testid="today-summary">
                <li className="flex items-center gap-3">
                  {saved?.mood ? <MoodFace id={saved.mood} size={34} /> : <Icon name="heart" />} Feeling:{' '}
                  <strong>{saved?.mood ? MOODS.find((m) => m.id === saved.mood)?.label : 'not answered'}</strong>
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="pill" size={26} className="text-teal" /> Medicines: <strong>{saved?.meds ? MEDS_LABEL[saved.meds] : 'not answered'}</strong>
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="water" size={26} className="text-teal" /> Water: <strong>{saved?.water ?? 0} glasses</strong>
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="walk" size={26} className="text-teal" /> Moved: <strong>{saved?.move ?? 0} min</strong>
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="moon" size={26} className="text-teal" /> Sleep: <strong>{saved?.sleepHours ?? '–'} h</strong>
                </li>
                <li className="flex items-center gap-3">
                  <Icon name="chat" size={26} className="text-teal" /> Talked: <strong>{saved?.talked ? TALK_LABEL[saved.talked] : '–'}</strong>
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  className="bf-btn-ghost"
                  onClick={() => {
                    setDraft(saved ?? { date: today })
                    setCelebrate(false)
                    setEditing(true)
                  }}
                >
                  Change today’s answers
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* nudges + weekly summary + reminder */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="bf-card p-6">
          <h3 className="bf-h3">Buddy’s gentle nudges</h3>
          {nudges.length ? (
            <ul className="mt-4 space-y-3 text-[18px]" data-testid="nudges">
              {nudges.map((n) => (
                <li key={n.text} className="flex gap-3">
                  <Icon name={n.icon} size={24} className="mt-0.5 flex-none text-teal" />
                  {n.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[18px] text-ink-2" data-testid="nudges">
              Nothing to flag this week. Keep going, one day at a time.
            </p>
          )}
        </div>
        <div className="bf-card p-6">
          <h3 className="bf-h3">Weekly summary for your doctor</h3>
          <p className="mt-2 text-[18px] text-ink-2">
            The last seven days on one page: mood, medicines, water, movement, sleep, your blood pressure average and your notes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="bf-btn" onClick={() => print('Weekly summary', <WeeklySheet state={state} today={today} />)}>
              <Icon name="print" size={22} /> Print my week
            </button>
            <button type="button" className="bf-btn-ghost" onClick={exportCsv} disabled={!streak.total}>
              <Icon name="download" size={22} /> Save as a spreadsheet
            </button>
          </div>
        </div>
        <div className="bf-card p-6 lg:col-span-2">
          <h3 className="bf-h3">A daily reminder on your phone or computer</h3>
          <p className="mt-2 text-[18px] text-ink-2">
            Buddy lives on this page and cannot send messages. To get a reminder, add a daily event to your own calendar app. Pick a
            time that follows something you already do, like breakfast.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="ci-time" className="bf-label">
                Remind me at
              </label>
              <input
                id="ci-time"
                type="time"
                className="bf-field !w-[200px]"
                value={state.settings.reminderTime}
                onChange={(e) => update((s) => ({ ...s, settings: { ...s.settings, reminderTime: e.target.value || '09:00' } }))}
              />
            </div>
            <button
              type="button"
              className="bf-btn"
              onClick={() => downloadText('check-in-with-buddy.ics', icsFor(state.settings.reminderTime || '09:00', window.location.origin), 'text/calendar')}
            >
              <Icon name="calendar" size={22} /> Add to my calendar
            </button>
          </div>
          <p className="mt-3 text-[16px] text-ink-2">
            This saves a small calendar file. Open it and your calendar (Apple, Google or Outlook) asks if you want to add the daily
            reminder.
          </p>
        </div>
      </div>
      <Disclaimer>
        <strong>Buddy is a tracker and a reminder, not a medical device.</strong> It does not monitor your health and only knows
        what you tell it. If you feel unwell, contact your doctor. In an emergency call {emergencyNumber(state.settings.region)}.
      </Disclaimer>
    </div>
  )
}
