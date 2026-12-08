'use client'

import type { ReactNode } from 'react'
import { Buddy, Icon } from '@/components/Icon'
import { SOURCES } from '@/lib/offer'
import type { IconName } from '@/lib/offer'
import type { Level } from '@/lib/health'

export function ToolHead({
  number,
  title,
  intro,
  mood = 'good',
  pose = 'stand',
}: {
  number: string
  title: string
  intro: ReactNode
  mood?: string
  pose?: string
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <span className="w-[96px] flex-none sm:w-[112px]">
        <Buddy mood={mood} pose={pose} />
      </span>
      <div>
        <p className="bf-num text-[1.3rem] text-coral-ink">{number}</p>
        <h2 className="bf-h2 !text-[clamp(1.9rem,3.2vw,2.6rem)]">{title}</h2>
        <div className="mt-2 max-w-[760px] text-[19px] text-ink-2">{intro}</div>
      </div>
    </div>
  )
}

export function Disclaimer({ children }: { children?: ReactNode }) {
  return (
    <p className="bf-note mt-8 flex gap-3 text-[17px]">
      <Icon name="shield" size={24} className="mt-0.5 flex-none text-teal" />
      <span>
        {children ?? (
          <>
            <strong>Not medical advice.</strong> This tool keeps a record of what you type. It does not diagnose anything or
            monitor your health. Talk to your doctor or pharmacist about your own situation.
          </>
        )}
      </span>
    </p>
  )
}

export function Source({ ids }: { ids: (keyof typeof SOURCES)[] }) {
  return (
    <p className="mt-2 text-[16px] text-ink-2">
      Source{ids.length > 1 ? 's' : ''}:{' '}
      {ids.map((id, index) => (
        <span key={id}>
          {index ? '; ' : ''}
          <a className="font-bold text-teal underline" href={SOURCES[id].href} target="_blank" rel="noopener noreferrer">
            {SOURCES[id].label}
          </a>
        </span>
      ))}
    </p>
  )
}

export function LevelNote({ level, title, children }: { level: Level; title: string; children: ReactNode }) {
  const cls = level === 'ok' ? 'bf-ok' : level === 'info' ? 'bf-info' : level === 'warn' ? 'bf-warn' : 'bf-alert'
  return (
    <div className={`bf-note ${cls}`} role={level === 'alert' ? 'alert' : 'status'}>
      <p className="font-display text-[22px] font-semibold leading-tight">{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  )
}

export function Stepper({
  id,
  label,
  value,
  onChange,
  min = 0,
  max = 20,
  step = 1,
  unit,
}: {
  id: string
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v * 10) / 10))
  return (
    <div>
      <p className="bf-label" id={`${id}-label`}>
        {label}
      </p>
      <div className="bf-stepper" role="group" aria-labelledby={`${id}-label`}>
        <button type="button" className="bf-round" aria-label={`Less ${label.toLowerCase()}`} onClick={() => onChange(clamp(value - step))}>
          <Icon name="minus" size={26} />
        </button>
        <output id={id} aria-live="polite" data-testid={id}>
          {value}
        </output>
        <button type="button" className="bf-round" aria-label={`More ${label.toLowerCase()}`} onClick={() => onChange(clamp(value + step))}>
          <Icon name="plus" size={26} />
        </button>
        {unit ? <span className="text-[18px] font-bold text-ink-2">{unit}</span> : null}
      </div>
    </div>
  )
}

export function Choices<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string; icon?: IconName }[]
  value: T | undefined
  onChange: (value: T) => void
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-3">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="bf-chip"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
        >
          {option.icon ? <Icon name={value === option.id ? 'check' : option.icon} size={22} /> : value === option.id ? <Icon name="check" size={22} /> : null}
          {option.label}
        </button>
      ))}
    </div>
  )
}

/** Header used at the top of every printed sheet. */
export function PrintHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, borderBottom: '3px solid #0E4F4B', paddingBottom: 10, marginBottom: 14 }}>
      <span style={{ width: 64, display: 'block' }}>
        <Buddy mood="good" pose="stand" animate={false} />
      </span>
      <div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: '#0E4F4B', lineHeight: 1.1 }}>{title}</div>
        {sub ? <div style={{ fontSize: 14, color: '#3D4F4C', marginTop: 4 }}>{sub}</div> : null}
      </div>
    </div>
  )
}

export function PrintFoot() {
  return (
    <p style={{ marginTop: 16, fontSize: 11.5, color: '#3D4F4C', borderTop: '1px solid #E8DCCB', paddingTop: 8 }}>
      Best Friend Health Buddy. A personal record, not medical advice. Bring it to your appointment and follow your doctor’s
      advice. In an emergency call 911 (US), 999 (UK) or your local emergency number.
    </p>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-[24px] border-2 border-dashed border-[#c9b9a1] p-5">
      <span className="w-[72px] flex-none">
        <Buddy mood="good" pose="wave" />
      </span>
      <p className="text-[18px] text-ink-2">{children}</p>
    </div>
  )
}
