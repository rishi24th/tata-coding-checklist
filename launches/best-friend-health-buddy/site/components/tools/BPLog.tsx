'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { Icon } from '@/components/Icon'
import {
  addDays,
  average,
  classifyBp,
  classifyPulse,
  csvCell,
  dayKey,
  downloadText,
  fmtFull,
  fmtShort,
  fmtTime,
  timeNow,
  uid,
  type BandSystem,
  type BpResult,
} from '@/lib/health'
import { useBuddy, type BpReading, type State } from '@/lib/store'
import { Disclaimer, EmptyState, LevelNote, PrintFoot, PrintHead, Source, ToolHead } from '@/components/tools/ui'

const SYS_COLOR = '#008C7E'
const DIA_COLOR = '#C24E2C'

function BpChart({ readings, bands }: { readings: BpReading[]; bands: BandSystem }) {
  const [hover, setHover] = useState<number | null>(null)
  const data = readings.slice(-20)
  if (data.length < 2) return null
  const W = 720
  const H = 300
  const pad = { l: 52, r: 96, t: 18, b: 40 }
  const values = data.flatMap((r) => [r.sys, r.dia])
  const min = Math.min(60, Math.floor((Math.min(...values) - 10) / 10) * 10)
  const max = Math.max(160, Math.ceil((Math.max(...values) + 10) / 10) * 10)
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / Math.max(1, data.length - 1)
  const y = (v: number) => pad.t + ((max - v) * (H - pad.t - pad.b)) / (max - min)
  const ticks = [] as number[]
  for (let v = min; v <= max; v += 20) ticks.push(v)
  const refs = bands === 'nhs' ? [135, 85] : [120, 80]
  const line = (key: 'sys' | 'dia') => data.map((r, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(r[key]).toFixed(1)}`).join(' ')
  const last = data[data.length - 1]
  const h = hover !== null ? data[hover] : null
  return (
    <figure className="mt-6">
      <figcaption className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[17px] font-bold">
        <span>Your last {data.length} readings</span>
        <span className="inline-flex items-center gap-2">
          <svg width="30" height="14" aria-hidden="true">
            <line x1="0" y1="7" x2="30" y2="7" stroke={SYS_COLOR} strokeWidth="2" />
            <circle cx="15" cy="7" r="5" fill={SYS_COLOR} stroke="#fff" strokeWidth="2" />
          </svg>
          Top number (systolic)
        </span>
        <span className="inline-flex items-center gap-2">
          <svg width="30" height="14" aria-hidden="true">
            <line x1="0" y1="7" x2="30" y2="7" stroke={DIA_COLOR} strokeWidth="2" />
            <rect x="10" y="2" width="10" height="10" rx="2" fill={DIA_COLOR} stroke="#fff" strokeWidth="2" />
          </svg>
          Bottom number (diastolic)
        </span>
      </figcaption>
      <div className="relative mt-3 overflow-x-auto rounded-[20px] border border-line bg-white p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full min-w-[560px]" role="img" aria-label="Line chart of your recent blood pressure readings. The same numbers are in the table below.">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#EFE5D6" strokeWidth="1" />
              <text x={pad.l - 10} y={y(t) + 5} textAnchor="end" fontSize="14" fill="#3D4F4C">
                {t}
              </text>
            </g>
          ))}
          {refs.map((v) => (
            <g key={`ref-${v}`}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#6F7F7B" strokeWidth="1.5" strokeDasharray="6 6" />
              <text x={W - pad.r + 6} y={y(v) + 5} fontSize="13" fill="#3D4F4C">
                {v} line
              </text>
            </g>
          ))}
          <path d={line('sys')} fill="none" stroke={SYS_COLOR} strokeWidth="2" strokeLinejoin="round" />
          <path d={line('dia')} fill="none" stroke={DIA_COLOR} strokeWidth="2" strokeLinejoin="round" />
          {data.map((r, i) => (
            <g key={r.id}>
              <circle cx={x(i)} cy={y(r.sys)} r="5" fill={SYS_COLOR} stroke="#fff" strokeWidth="2" />
              <rect x={x(i) - 5} y={y(r.dia) - 5} width="10" height="10" rx="2" fill={DIA_COLOR} stroke="#fff" strokeWidth="2" />
              <rect
                x={x(i) - 16}
                y={pad.t}
                width="32"
                height={H - pad.t - pad.b}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
            </g>
          ))}
          {h && hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke="#3D4F4C" strokeWidth="1" /> : null}
          <text x={x(data.length - 1) + 10} y={y(last.sys) + 5} fontSize="14" fontWeight="700" fill="#1B2B29">
            {last.sys}
          </text>
          <text x={x(data.length - 1) + 10} y={y(last.dia) + 5} fontSize="14" fontWeight="700" fill="#1B2B29">
            {last.dia}
          </text>
          <text x={pad.l} y={H - 12} fontSize="13" fill="#3D4F4C">
            {fmtShort(data[0].date)}
          </text>
          <text x={W - pad.r} y={H - 12} fontSize="13" fill="#3D4F4C" textAnchor="end">
            {fmtShort(last.date)}
          </text>
        </svg>
        {h ? (
          <div className="pointer-events-none absolute left-4 top-4 rounded-[14px] border border-line bg-white px-4 py-2 text-[16px] shadow-lg">
            <strong>{fmtShort(h.date)}</strong> {fmtTime(h.time)}: {h.sys}/{h.dia}
            {h.pulse ? `, pulse ${h.pulse}` : ''}
          </div>
        ) : null}
      </div>
      <p className="mt-2 text-[16px] text-ink-2">
        Dashed lines show {bands === 'nhs' ? '135/85, the NHS home threshold' : '120/80, the top of the American Heart Association “normal” range'}.
      </p>
    </figure>
  )
}

function BpReport({ state, from }: { state: State; from: string }) {
  const rows = state.bp.filter((r) => r.date >= from)
  const sys = average(rows.map((r) => r.sys))
  const dia = average(rows.map((r) => r.dia))
  const pulse = average(rows.filter((r) => r.pulse).map((r) => r.pulse as number))
  const bands = state.settings.bands
  return (
    <div>
      <PrintHead
        title="Home blood pressure report"
        sub={`${state.settings.name ? state.settings.name + ' · ' : ''}${rows.length ? `${fmtFull(rows[0].date)} to ${fmtFull(rows[rows.length - 1].date)}` : 'no readings yet'}`}
      />
      <p>
        <strong>{rows.length}</strong> readings. Average <strong>{sys ?? '–'}/{dia ?? '–'}</strong>
        {pulse ? (
          <>
            , average pulse <strong>{pulse}</strong>
          </>
        ) : null}
        . Categories use the {bands === 'nhs' ? 'NHS home-reading threshold (135/85)' : 'American Heart Association chart'}.
      </p>
      <table style={{ marginTop: 10 }}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Top / bottom</th>
            <th>Pulse</th>
            <th>Arm</th>
            <th>Category</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{fmtShort(r.date)}</td>
              <td>{fmtTime(r.time)}</td>
              <td>
                {r.sys}/{r.dia}
              </td>
              <td>{r.pulse ?? ''}</td>
              <td>{r.arm ?? ''}</td>
              <td>{classifyBp(r.sys, r.dia, bands, state.settings.region).label}</td>
              <td>{r.note ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 10, fontSize: 12 }}>
        Sources: American Heart Association, Understanding Blood Pressure Readings (heart.org/bplevels); NHS, Blood pressure test and
        Low blood pressure (nhs.uk).
      </p>
      <PrintFoot />
    </div>
  )
}

export function BPLog() {
  const { state, update, print } = useBuddy()
  const region = state.settings.region
  const bands = state.settings.bands
  const [date, setDate] = useState(dayKey())
  const [time, setTime] = useState(timeNow())
  const [sys, setSys] = useState('')
  const [dia, setDia] = useState('')
  const [pulse, setPulse] = useState('')
  const [arm, setArm] = useState<'left' | 'right' | ''>('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ bp: BpResult; pulse: ReturnType<typeof classifyPulse>; reading: string } | null>(null)
  const [range, setRange] = useState<'14' | '30' | 'all'>('30')

  const sorted = useMemo(() => [...state.bp].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [state.bp])
  const today = dayKey()
  const in7 = sorted.filter((r) => r.date > addDays(today, -7))
  const in30 = sorted.filter((r) => r.date > addDays(today, -30))
  const avg = (rows: BpReading[]) =>
    rows.length ? `${average(rows.map((r) => r.sys))}/${average(rows.map((r) => r.dia))}` : '–'

  function submit(event: FormEvent) {
    event.preventDefault()
    const s = Number(sys)
    const d = Number(dia)
    const p = pulse ? Number(pulse) : undefined
    if (!sys || !dia) return setError('Please type both numbers: the top number and the bottom number.')
    if (!Number.isFinite(s) || s < 60 || s > 260) return setError('The top number usually sits between 60 and 260. Check the screen of your monitor.')
    if (!Number.isFinite(d) || d < 30 || d > 160) return setError('The bottom number usually sits between 30 and 160. Check the screen of your monitor.')
    if (s <= d) return setError('The top number should be higher than the bottom number. Did they get swapped?')
    if (p !== undefined && (!Number.isFinite(p) || p < 30 || p > 220)) return setError('The pulse usually sits between 30 and 220. Leave it empty if your monitor does not show it.')
    setError('')
    const reading: BpReading = { id: uid(), date, time, sys: s, dia: d, pulse: p, arm: arm || undefined, note: note.trim() || undefined }
    update((st) => ({ ...st, bp: [...st.bp, reading] }))
    setResult({ bp: classifyBp(s, d, bands, region), pulse: classifyPulse(p, region), reading: `${s}/${d}` })
    setSys('')
    setDia('')
    setPulse('')
    setNote('')
    setTime(timeNow())
  }

  function remove(id: string) {
    if (!window.confirm('Delete this reading? This cannot be undone.')) return
    update((st) => ({ ...st, bp: st.bp.filter((r) => r.id !== id) }))
  }

  function exportCsv() {
    const rows = [['date', 'time', 'systolic', 'diastolic', 'pulse', 'arm', 'category', 'note']]
    sorted.forEach((r) => rows.push([r.date, r.time, String(r.sys), String(r.dia), String(r.pulse ?? ''), r.arm ?? '', classifyBp(r.sys, r.dia, bands, region).label, r.note ?? '']))
    downloadText('blood-pressure-log.csv', rows.map((row) => row.map(csvCell).join(',')).join('\n'), 'text/csv')
  }

  const from = range === 'all' ? '0000-00-00' : addDays(today, -Number(range) + 1)

  return (
    <div>
      <ToolHead
        number="02"
        title="Blood Pressure & Pulse Log"
        mood="good"
        intro="Type in each reading from your monitor. You’ll see where it sits on the chart, with the source, and what to do if it is outside the usual range."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <form onSubmit={submit} className="bf-card p-5 sm:p-7" noValidate>
          <h3 className="bf-h3">Add a reading</h3>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="bp-sys" className="bf-label">
                Top number
              </label>
              <input id="bp-sys" className="bf-field !text-[24px] font-bold" inputMode="numeric" value={sys} onChange={(e) => setSys(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 128" />
            </div>
            <div>
              <label htmlFor="bp-dia" className="bf-label">
                Bottom number
              </label>
              <input id="bp-dia" className="bf-field !text-[24px] font-bold" inputMode="numeric" value={dia} onChange={(e) => setDia(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 82" />
            </div>
            <div>
              <label htmlFor="bp-pulse" className="bf-label">
                Pulse (optional)
              </label>
              <input id="bp-pulse" className="bf-field" inputMode="numeric" value={pulse} onChange={(e) => setPulse(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 72" />
            </div>
            <div>
              <label htmlFor="bp-arm" className="bf-label">
                Arm
              </label>
              <select id="bp-arm" className="bf-field" value={arm} onChange={(e) => setArm(e.target.value as 'left' | 'right' | '')}>
                <option value="">Not noted</option>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </div>
            <div>
              <label htmlFor="bp-date" className="bf-label">
                Date
              </label>
              <input id="bp-date" type="date" className="bf-field" value={date} max={today} onChange={(e) => setDate(e.target.value || today)} />
            </div>
            <div>
              <label htmlFor="bp-time" className="bf-label">
                Time
              </label>
              <input id="bp-time" type="time" className="bf-field" value={time} onChange={(e) => setTime(e.target.value || timeNow())} />
            </div>
            <div className="col-span-2">
              <label htmlFor="bp-note" className="bf-label">
                Note (optional)
              </label>
              <input id="bp-note" className="bf-field" value={note} maxLength={120} onChange={(e) => setNote(e.target.value)} placeholder="e.g. after my walk, felt a bit dizzy" />
            </div>
          </div>
          {error ? (
            <p className="bf-note bf-alert mt-4 font-bold" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="bf-btn mt-5 w-full sm:w-auto">
            <Icon name="plus" size={22} /> Save this reading
          </button>
        </form>

        <div className="space-y-5">
          <div className="bf-card p-5 sm:p-7">
            <p className="bf-label">Which chart should I use?</p>
            <div role="group" aria-label="Blood pressure chart" className="flex flex-wrap gap-3">
              {(['aha', 'nhs'] as BandSystem[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  className="bf-chip"
                  aria-pressed={bands === b}
                  onClick={() => {
                    update((st) => ({ ...st, settings: { ...st.settings, bands: b } }))
                    setResult(null)
                  }}
                >
                  {bands === b ? <Icon name="check" size={22} /> : null}
                  {b === 'aha' ? 'American Heart Association (US)' : 'NHS (UK)'}
                </button>
              ))}
            </div>
          </div>
          {result ? (
            <div data-testid="bp-result" className="space-y-3">
              <LevelNote level={result.bp.level} title={`${result.reading}: ${result.bp.label}`}>
                <p>{result.bp.message}</p>
                <Source ids={[result.bp.source]} />
              </LevelNote>
              {result.pulse ? (
                <LevelNote level={result.pulse.level} title={result.pulse.label}>
                  <p>{result.pulse.message}</p>
                  <Source ids={['ahaPulse']} />
                </LevelNote>
              ) : null}
            </div>
          ) : (
            <div className="bf-note bf-info">
              <p className="font-display text-[22px] font-semibold">How to take a good reading</p>
              <ul className="mt-2 list-disc space-y-1 pl-6">
                <li>Sit quietly for 5 minutes first, back supported, feet flat, legs uncrossed.</li>
                <li>Rest your arm on a table so the cuff is at heart level. Don’t talk.</li>
                <li>No coffee, smoking or exercise in the 30 minutes before.</li>
                <li>Take two readings a minute apart, morning and evening, and log both.</li>
              </ul>
              <Source ids={['aha', 'nhsHigh']} />
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { l: 'Readings logged', v: String(sorted.length), id: 'bp-count' },
          { l: 'Average, last 7 days', v: avg(in7), id: 'bp-avg7' },
          { l: 'Average, last 30 days', v: avg(in30), id: 'bp-avg30' },
        ].map((s) => (
          <div key={s.l} className="bf-card p-5">
            <p className="text-[17px] font-bold text-ink-2">{s.l}</p>
            <p className="bf-num mt-1 text-[2.3rem] leading-none text-ink" data-testid={s.id}>
              {s.v}
            </p>
          </div>
        ))}
      </div>

      {sorted.length ? (
        <>
          <BpChart readings={sorted} bands={bands} />
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="bp-range" className="bf-label">
                Report covers
              </label>
              <select id="bp-range" className="bf-field !w-auto" value={range} onChange={(e) => setRange(e.target.value as '14' | '30' | 'all')}>
                <option value="14">Last 14 days</option>
                <option value="30">Last 30 days</option>
                <option value="all">Everything</option>
              </select>
            </div>
            <button type="button" className="bf-btn" onClick={() => print('Blood pressure report', <BpReport state={{ ...state, bp: sorted }} from={from} />)}>
              <Icon name="print" size={22} /> Print a report for my doctor
            </button>
            <button type="button" className="bf-btn-ghost" onClick={exportCsv}>
              <Icon name="download" size={22} /> Save as a spreadsheet
            </button>
          </div>
          <div className="mt-6 overflow-x-auto rounded-[20px] border border-line bg-white">
            <table className="bf-table min-w-[620px]">
              <caption className="sr-only">All your readings, newest first</caption>
              <thead>
                <tr>
                  <th scope="col">Date and time</th>
                  <th scope="col">Reading</th>
                  <th scope="col">Pulse</th>
                  <th scope="col">Category</th>
                  <th scope="col">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...sorted].reverse().map((r) => {
                  const c = classifyBp(r.sys, r.dia, bands, region)
                  return (
                    <tr key={r.id}>
                      <td>
                        {fmtShort(r.date)}, {fmtTime(r.time)}
                        {r.note ? <span className="block text-[16px] text-ink-2">{r.note}</span> : null}
                      </td>
                      <td className="bf-num">
                        {r.sys}/{r.dia}
                      </td>
                      <td>{r.pulse ?? '–'}</td>
                      <td>
                        <span className={`bf-tag ${c.level === 'ok' ? '' : 'bf-tag-coral'}`}>{c.label}</span>
                      </td>
                      <td className="text-right">
                        <button type="button" className="bf-btn-danger" onClick={() => remove(r.id)} aria-label={`Delete reading ${r.sys}/${r.dia} from ${fmtShort(r.date)}`}>
                          <Icon name="x" size={20} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="mt-6">
          <EmptyState>No readings yet. Take your first reading, type the two numbers above and press “Save this reading”.</EmptyState>
        </div>
      )}

      <Disclaimer>
        <strong>Not medical advice, and not a diagnosis.</strong> One reading never tells the whole story. Your doctor may use different
        targets for you; follow those. Bring your monitor to your next appointment so the practice can check it reads correctly.
      </Disclaimer>
    </div>
  )
}
