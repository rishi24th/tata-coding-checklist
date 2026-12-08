'use client'

import { useState } from 'react'
import { Icon, MoodFace } from '@/components/Icon'
import { MOODS } from '@/lib/buddy-svg.mjs'
import { dayKey, downloadText, fmtLong, uid } from '@/lib/health'
import { useBuddy, type JournalEntry, type MoodId } from '@/lib/store'
import { Disclaimer, EmptyState, ToolHead } from '@/components/tools/ui'

const PROMPTS = [
  'What made me smile today?',
  'What did my body tell me today?',
  'Who did I think about today?',
  'What am I looking forward to this week?',
  'What helped me feel calm today?',
  'What is one small thing I did well?',
  'What would I like to ask my doctor about?',
]

const BLANK = (date: string): JournalEntry => ({ id: uid(), date, did: '', good: '', worry: '', notes: '', forDoctor: false })

export function Journal() {
  const { state, update } = useBuddy()
  const today = dayKey()
  const existing = state.journal.find((j) => j.date === today)
  const [entry, setEntry] = useState<JournalEntry>(() => existing ?? BLANK(today))
  const [saved, setSaved] = useState(false)
  const prompt = PROMPTS[new Date().getDate() % PROMPTS.length]

  function set<K extends keyof JournalEntry>(key: K, value: JournalEntry[K]) {
    setSaved(false)
    setEntry((e) => ({ ...e, [key]: value }))
  }

  function save() {
    update((s) => {
      const others = s.journal.filter((j) => j.id !== entry.id && j.date !== entry.date)
      return { ...s, journal: [...others, entry].sort((a, b) => a.date.localeCompare(b.date)) }
    })
    setSaved(true)
  }

  function remove(id: string) {
    if (!window.confirm('Delete this journal entry? This cannot be undone.')) return
    update((s) => ({ ...s, journal: s.journal.filter((j) => j.id !== id) }))
    if (id === entry.id) setEntry(BLANK(today))
  }

  function exportText() {
    const text = [...state.journal]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((j) =>
        [
          `# ${fmtLong(j.date)}${j.mood ? ` (feeling ${j.mood})` : ''}`,
          j.did && `What I did for my health: ${j.did}`,
          j.good && `One good thing: ${j.good}`,
          j.worry && `On my mind${j.forDoctor ? ' (for my doctor)' : ''}: ${j.worry}`,
          j.notes && `Notes: ${j.notes}`,
        ]
          .filter(Boolean)
          .join('\n'),
      )
      .join('\n\n')
    downloadText('my-health-journal.txt', text || 'No entries yet.')
  }

  const past = [...state.journal].filter((j) => j.date !== today || j.id !== entry.id).sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div>
      <ToolHead
        number="04"
        title="My Daily Health Journal"
        mood="good"
        intro="A few gentle prompts, about three minutes a day. Anything you mark “for my doctor” goes straight onto your Doctor Visit Prep Sheet."
      />

      <div className="bf-card mt-8 p-5 sm:p-7">
        <h3 className="bf-h3">{fmtLong(today)}</h3>
        <fieldset className="mt-5">
          <legend className="bf-label">How do I feel today?</legend>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button key={m.id} type="button" className="bf-face" aria-pressed={entry.mood === m.id} onClick={() => set('mood', m.id as MoodId)}>
                <MoodFace id={m.id} size={52} />
                {m.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="j-did" className="bf-label">
              What I did for my health today
            </label>
            <textarea id="j-did" className="bf-field" value={entry.did} onChange={(e) => set('did', e.target.value)} placeholder="e.g. walked to the post office, took all my tablets" />
          </div>
          <div>
            <label htmlFor="j-good" className="bf-label">
              One good thing about today
            </label>
            <textarea id="j-good" className="bf-field" value={entry.good} onChange={(e) => set('good', e.target.value)} placeholder="Big or small" />
          </div>
          <div>
            <label htmlFor="j-worry" className="bf-label">
              Anything worrying me, or a symptom I noticed
            </label>
            <textarea id="j-worry" className="bf-field" value={entry.worry} onChange={(e) => set('worry', e.target.value)} placeholder="e.g. knee stiff in the mornings this week" />
            <label className="bf-check">
              <input type="checkbox" checked={entry.forDoctor} onChange={(e) => set('forDoctor', e.target.checked)} />
              <span>Add this to my list for the doctor</span>
            </label>
          </div>
          <div>
            <label htmlFor="j-notes" className="bf-label">
              Today’s prompt: {prompt}
            </label>
            <textarea id="j-notes" className="bf-field" value={entry.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="bf-btn" onClick={save}>
            <Icon name="check" size={22} /> Save today’s page
          </button>
          {saved ? (
            <p className="text-[18px] font-bold text-ok" role="status" data-testid="journal-saved">
              Saved. Buddy is proud of you.
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h3 className="bf-h3">Earlier pages</h3>
        <button type="button" className="bf-btn-ghost bf-btn-sm" onClick={exportText} disabled={!state.journal.length}>
          <Icon name="download" size={20} /> Save my journal as a text file
        </button>
      </div>
      {past.length ? (
        <ul className="mt-4 space-y-4" data-testid="journal-list">
          {past.map((j) => (
            <li key={j.id} className="bf-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-3 font-display text-[21px] font-semibold">
                  {j.mood ? <MoodFace id={j.mood} size={34} /> : null}
                  {fmtLong(j.date)}
                </p>
                <button type="button" className="bf-btn-danger" onClick={() => remove(j.id)} aria-label={`Delete the entry for ${fmtLong(j.date)}`}>
                  <Icon name="x" size={20} />
                </button>
              </div>
              <dl className="mt-3 space-y-2 text-[18px]">
                {j.did ? (
                  <div>
                    <dt className="inline font-bold">Did for my health: </dt>
                    <dd className="inline">{j.did}</dd>
                  </div>
                ) : null}
                {j.good ? (
                  <div>
                    <dt className="inline font-bold">Good thing: </dt>
                    <dd className="inline">{j.good}</dd>
                  </div>
                ) : null}
                {j.worry ? (
                  <div>
                    <dt className="inline font-bold">On my mind{j.forDoctor ? ' (for the doctor)' : ''}: </dt>
                    <dd className="inline">{j.worry}</dd>
                  </div>
                ) : null}
                {j.notes ? (
                  <div>
                    <dt className="inline font-bold">Notes: </dt>
                    <dd className="inline">{j.notes}</dd>
                  </div>
                ) : null}
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <EmptyState>Your saved pages will appear here. Prefer paper? The 4-week printable journal is in the downloads below.</EmptyState>
        </div>
      )}
      <Disclaimer>
        <strong>Your journal stays on this device.</strong> If something you write down worries you, such as a new or worsening
        symptom, don’t wait for your next visit: contact your doctor.
      </Disclaimer>
    </div>
  )
}
