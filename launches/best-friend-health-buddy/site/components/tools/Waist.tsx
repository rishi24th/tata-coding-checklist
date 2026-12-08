'use client'

import { useState, type FormEvent } from 'react'
import { Icon } from '@/components/Icon'
import { classifyWaist, dayKey, fmtShort, uid } from '@/lib/health'
import { useBuddy, type WaistEntry } from '@/lib/store'
import { Disclaimer, EmptyState, LevelNote, Source, ToolHead } from '@/components/tools/ui'

const IN = 2.54
const LB = 0.45359237

export function Waist() {
  const { state, update } = useBuddy()
  const unit = state.waistUnit
  const last = state.waist[state.waist.length - 1]
  const [ft, setFt] = useState(last ? String(Math.floor(last.heightCm / IN / 12)) : '')
  const [inch, setInch] = useState(last ? String(Math.round((last.heightCm / IN) % 12)) : '')
  const [cm, setCm] = useState(last ? String(Math.round(last.heightCm)) : '')
  const [waist, setWaist] = useState('')
  const [weight, setWeight] = useState('')
  const [error, setError] = useState('')
  const [shown, setShown] = useState<WaistEntry | null>(null)

  const heightCm = unit === 'imperial' ? (Number(ft || 0) * 12 + Number(inch || 0)) * IN : Number(cm || 0)

  function submit(event: FormEvent) {
    event.preventDefault()
    const w = Number(waist)
    if (!heightCm || heightCm < 120 || heightCm > 230) return setError(unit === 'imperial' ? 'Please enter your height in feet and inches, for example 5 feet 6 inches.' : 'Please enter your height in centimetres, for example 168.')
    if (!w) return setError('Please enter your waist measurement.')
    const waistCm = unit === 'imperial' ? w * IN : w
    if (waistCm < 45 || waistCm > 200) return setError(unit === 'imperial' ? 'Waist should be in inches, usually between 20 and 70.' : 'Waist should be in centimetres, usually between 50 and 180.')
    const wt = weight ? Number(weight) : undefined
    const weightKg = wt ? (unit === 'imperial' ? wt * LB : wt) : undefined
    if (weightKg !== undefined && (weightKg < 25 || weightKg > 300)) return setError('Please check the weight. Leave it empty if you prefer not to track it.')
    setError('')
    const entry: WaistEntry = { id: uid(), date: dayKey(), waistCm, heightCm, weightKg }
    update((s) => ({ ...s, waist: [...s.waist, entry] }))
    setShown(entry)
    setWaist('')
    setWeight('')
  }

  const fmtLen = (c: number) => (unit === 'imperial' ? `${(c / IN).toFixed(1)} in` : `${c.toFixed(1)} cm`)
  const fmtWt = (k?: number) => (k ? (unit === 'imperial' ? `${(k / LB).toFixed(1)} lb` : `${k.toFixed(1)} kg`) : '–')
  const result = shown ? classifyWaist(shown.waistCm, shown.heightCm) : null
  const first = state.waist[0]
  const latest = state.waist[state.waist.length - 1]

  return (
    <div>
      <ToolHead
        number="08"
        title="Healthy Waist & Weight Check"
        mood="good"
        intro="NICE, the UK health guidance body, uses a simple rule: keep your waist to less than half your height. Measure once a month and see where you sit."
      />
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <form onSubmit={submit} className="bf-card p-5 sm:p-7" noValidate>
          <div className="flex flex-wrap gap-3" role="group" aria-label="Units">
            {(['imperial', 'metric'] as const).map((u) => (
              <button key={u} type="button" className="bf-chip" aria-pressed={unit === u} onClick={() => update((s) => ({ ...s, waistUnit: u }))}>
                {unit === u ? <Icon name="check" size={20} /> : null}
                {u === 'imperial' ? 'Feet, inches, pounds' : 'Centimetres and kilograms'}
              </button>
            ))}
          </div>
          {unit === 'imperial' ? (
            <fieldset className="mt-5">
              <legend className="bf-label">My height</legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="w-ft" className="bf-hint mb-1 block font-bold">
                    Feet
                  </label>
                  <input id="w-ft" className="bf-field" inputMode="numeric" value={ft} onChange={(e) => setFt(e.target.value.replace(/[^0-9]/g, ''))} placeholder="5" />
                </div>
                <div>
                  <label htmlFor="w-in" className="bf-hint mb-1 block font-bold">
                    Inches
                  </label>
                  <input id="w-in" className="bf-field" inputMode="numeric" value={inch} onChange={(e) => setInch(e.target.value.replace(/[^0-9]/g, ''))} placeholder="6" />
                </div>
              </div>
            </fieldset>
          ) : (
            <div className="mt-5">
              <label htmlFor="w-cm" className="bf-label">
                My height (cm)
              </label>
              <input id="w-cm" className="bf-field" inputMode="numeric" value={cm} onChange={(e) => setCm(e.target.value.replace(/[^0-9]/g, ''))} placeholder="168" />
            </div>
          )}
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="w-waist" className="bf-label">
                Waist ({unit === 'imperial' ? 'inches' : 'cm'})
              </label>
              <input id="w-waist" className="bf-field" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value.replace(/[^0-9.]/g, ''))} placeholder={unit === 'imperial' ? '34' : '86'} />
            </div>
            <div>
              <label htmlFor="w-weight" className="bf-label">
                Weight (optional)
              </label>
              <input id="w-weight" className="bf-field" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} placeholder={unit === 'imperial' ? 'lb' : 'kg'} />
            </div>
          </div>
          {error ? (
            <p className="bf-note bf-alert mt-4 font-bold" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="bf-btn mt-5">
            <Icon name="tape" size={22} /> Check my waist
          </button>
          <details className="bf-faq mt-4">
            <summary>
              How to measure your waist
              <span className="bf-plus grid h-10 w-10 flex-none place-items-center rounded-full bg-mint text-teal">
                <Icon name="plus" size={22} />
              </span>
            </summary>
            <ol className="list-decimal space-y-1 pb-3 pl-6 text-[18px]">
              <li>Find the bottom of your ribs and the top of your hips.</li>
              <li>Wrap a tape measure around your middle, halfway between them. For many people this is near the belly button.</li>
              <li>Breathe out naturally, keep the tape snug but not tight, and read it.</li>
            </ol>
          </details>
        </form>

        <div className="space-y-5">
          {result && shown ? (
            <div data-testid="waist-result">
              <div className="bf-card p-5 sm:p-7">
                <p className="text-[17px] font-bold text-ink-2">My waist-to-height ratio</p>
                <p className="bf-num text-[3.4rem] leading-none text-ink">{result.ratio.toFixed(2)}</p>
                <div className="relative mt-5 h-6 overflow-hidden rounded-full" aria-hidden="true">
                  <div className="absolute inset-y-0 left-0 w-[25%] bg-[#BFE3DA]" />
                  <div className="absolute inset-y-0 left-[25%] w-[25%] bg-[#7FC8B9]" />
                  <div className="absolute inset-y-0 left-[50%] w-[25%] bg-[#F3C98B]" />
                  <div className="absolute inset-y-0 left-[75%] w-[25%] bg-[#E9967F]" />
                  <div className="absolute inset-y-[-4px] w-[4px] rounded bg-ink" style={{ left: `${Math.min(99, Math.max(0, ((result.ratio - 0.3) / 0.4) * 100))}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-[15px] font-bold text-ink-2" aria-hidden="true">
                  <span>0.3</span>
                  <span>0.4</span>
                  <span>0.5</span>
                  <span>0.6</span>
                  <span>0.7</span>
                </div>
                <p className="mt-4 text-[18px]">
                  Half your height is <strong>{fmtLen(shown.heightCm / 2)}</strong>. Your waist is <strong>{fmtLen(shown.waistCm)}</strong>.
                </p>
              </div>
              <div className="mt-4">
                <LevelNote level={result.level} title={result.label}>
                  <p>{result.message}</p>
                  <p className="mt-2 text-[16px]">These bands apply to adults with a BMI under 35. They are not for use during pregnancy.</p>
                  <Source ids={['nice']} />
                </LevelNote>
              </div>
            </div>
          ) : (
            <EmptyState>Enter your height and waist to see your ratio. Your height is remembered for next month.</EmptyState>
          )}
        </div>
      </div>

      <div className="bf-card mt-6 p-5 sm:p-7">
        <h3 className="bf-h3">My monthly log</h3>
        {state.waist.length ? (
          <>
            {first && latest && first.id !== latest.id ? (
              <p className="mt-2 text-[18px]" data-testid="waist-change">
                Since {fmtShort(first.date)}: waist {latest.waistCm - first.waistCm <= 0 ? 'down' : 'up'} {fmtLen(Math.abs(latest.waistCm - first.waistCm))}
                {first.weightKg && latest.weightKg ? `, weight ${latest.weightKg - first.weightKg <= 0 ? 'down' : 'up'} ${fmtWt(Math.abs(latest.weightKg - first.weightKg))}` : ''}.
              </p>
            ) : null}
            <div className="mt-4 overflow-x-auto">
              <table className="bf-table min-w-[480px]">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Waist</th>
                    <th scope="col">Ratio</th>
                    <th scope="col">Weight</th>
                    <th scope="col">
                      <span className="sr-only">Delete</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...state.waist].reverse().map((w) => (
                    <tr key={w.id}>
                      <td>{fmtShort(w.date)}</td>
                      <td>{fmtLen(w.waistCm)}</td>
                      <td className="bf-num">{(w.waistCm / w.heightCm).toFixed(2)}</td>
                      <td>{fmtWt(w.weightKg)}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="bf-btn-danger"
                          aria-label={`Delete the entry from ${fmtShort(w.date)}`}
                          onClick={() => {
                            if (window.confirm('Delete this entry?')) update((s) => ({ ...s, waist: s.waist.filter((x) => x.id !== w.id) }))
                          }}
                        >
                          <Icon name="x" size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p className="mt-2 text-[18px] text-ink-2">Your measurements will appear here, one line a month.</p>
        )}
      </div>
      <Disclaimer>
        <strong>Not medical advice.</strong> Losing weight without trying is something to mention to your doctor. Don’t start a strict
        diet or change your medicines because of this number; talk to your doctor about what is right for you.
      </Disclaimer>
    </div>
  )
}
