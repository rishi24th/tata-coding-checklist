'use client'

import { useState } from 'react'
import { Buddy, Icon, MoodFace } from '@/components/Icon'
import { MOODS } from '@/lib/buddy-svg.mjs'
import type { IconName } from '@/lib/offer'

const CARDS: { icon: IconName; text: string; tag: string; tone: 'mint' | 'coral' }[] = [
  { icon: 'heart', text: 'Log your blood pressure and see what the numbers mean, with the source.', tag: 'Blood pressure', tone: 'coral' },
  { icon: 'pill', text: 'Tick each medicine as you take it, and know the day to order a refill.', tag: 'Medicines', tone: 'mint' },
  { icon: 'clipboard', text: 'Walk into every appointment with one tidy page for your doctor.', tag: 'Doctor visits', tone: 'coral' },
]

const HABITS: { id: string; label: string; icon: IconName }[] = [
  { id: 'meds', label: 'Took my medicines', icon: 'pill' },
  { id: 'water', label: 'Drank some water', icon: 'water' },
  { id: 'walk', label: 'Went for a walk', icon: 'walk' },
  { id: 'sleep', label: 'Slept well', icon: 'moon' },
  { id: 'talk', label: 'Talked with someone', icon: 'chat' },
]

export function HeroBuddy() {
  const [mood, setMood] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const all = done.length === HABITS.length

  const picked = MOODS.find((m) => m.id === mood)
  let say = 'Hello, I’m Buddy. How are you feeling today?'
  if (picked) say = picked.say
  if (all) say = 'Five out of five. That’s a full check-in. See you tomorrow.'
  else if (done.length && picked) say = `${done.length} of 5 ticked. ${picked.id === 'rough' || picked.id === 'low' ? 'Gently does it.' : 'Nice going.'}`

  const face = all ? 'proud' : picked?.buddy ?? 'good'

  function toggle(id: string) {
    setDone((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]))
  }

  return (
    <div className="relative">
      <div className="relative mt-[150px] grid gap-5 md:grid-cols-3 lg:mt-[170px]">
        <div className="pointer-events-none absolute bottom-[calc(100%-14px)] right-3 z-10 w-[124px] sm:w-[150px] md:right-6 lg:w-[196px]">
          <Buddy key={face} mood={face} pose="peek" className="bf-pop" />
          {all ? (
            <div className="bf-hearts" aria-hidden="true">
              {[12, 34, 56, 78].map((left, index) => (
                <span key={left} style={{ left: `${left}%`, animationDelay: `${index * 0.15}s` }}>
                  ♥
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <p
          className="bf-bubble bf-bubble-side absolute bottom-[calc(100%+28px)] right-[150px] z-10 max-w-[196px] !text-[18px] sm:right-[180px] sm:max-w-[280px] md:right-[194px] lg:bottom-[calc(100%+38px)] lg:right-[238px] lg:max-w-[320px] lg:!text-[20px]"
          aria-live="polite"
        >
          {say}
        </p>
        {CARDS.map((card) => (
          <div key={card.tag} className="bf-card flex flex-col p-6 lg:p-8">
            <span
              className={`grid h-16 w-16 place-items-center rounded-full ${card.tone === 'coral' ? 'bg-coral-tint text-coral-ink' : 'bg-mint text-teal'}`}
            >
              <Icon name={card.icon} size={32} />
            </span>
            <p className="mt-6 font-display text-[22px] font-medium leading-snug text-ink xl:text-[25px]">{card.text}</p>
            <p className="mt-auto pt-5 text-[17px] font-bold text-ink-2">{card.tag}</p>
          </div>
        ))}
      </div>

      <div className="bf-panel mt-10 p-3 sm:p-4" role="group" aria-labelledby="demo-q">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[17px] font-bold text-ink-2">
          <span className="inline-flex items-center gap-2">
            <Icon name="heart" size={20} className="text-coral-ink" /> Try Buddy’s check-in now
          </span>
          <span>A preview: nothing here is saved</span>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="w-16 flex-none sm:w-[72px]">
                <Buddy key={`mini-${face}`} mood={face} pose="stand" className="bf-pop" />
              </span>
              <p id="demo-q" className="font-display text-[24px] font-semibold leading-tight sm:text-[27px]">
                How are you feeling today?
              </p>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="bf-face"
                  aria-pressed={mood === m.id}
                  onClick={() => setMood(m.id)}
                >
                  <MoodFace id={m.id} size={52} />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-line pt-5">
            {HABITS.map((habit) => (
              <button
                key={habit.id}
                type="button"
                className="bf-chip"
                aria-pressed={done.includes(habit.id)}
                onClick={() => toggle(habit.id)}
              >
                <Icon name={done.includes(habit.id) ? 'check' : habit.icon} size={22} />
                {habit.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-[17px] text-ink-2" data-testid="demo-count">
            {done.length} of 5 ticked today. The real check-in also asks about water, sleep hours and movement minutes, keeps your streak and builds a weekly summary.
          </p>
        </div>
      </div>
    </div>
  )
}
