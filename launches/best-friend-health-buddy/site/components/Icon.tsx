import type { IconName } from '@/lib/offer'
import { buddySvg, moodFaceSvg } from '@/lib/buddy-svg.mjs'

const PATHS: Record<Exclude<IconName, 'buddy'>, string> = {
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z M3 12h4l2-3 3 6 2-3h7',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7Z M8.5 8.5l7 7',
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5 M9 8h7 M9 11.5h5',
  clipboard: 'M9 4h6v3H9Z M7 5.5H5.5V21h13V5.5H17 M8.5 12l2 2 4-4.5 M8.5 17.5h7',
  fridge: 'M6 2.5h12v19H6Z M6 9.5h12 M9 5v2.5 M9 12v4',
  home: 'M3.5 11 12 4l8.5 7 M5.5 9.5V20h13V9.5 M10 20v-5.5h4V20',
  tape: 'M12 4a8 8 0 1 0 0 16h8.5v-4.5 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M20.5 15.5V12a8 8 0 0 0-2-5.3',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M6 10.5h12V21H6Z M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
  key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2 M13.2 12.8 21 20.5 M17.5 17l2-2 M15.5 15l1.5-1.5',
  print: 'M7 9V3.5h10V9 M7 17.5H4.5V9h15v8.5H17 M7 14h10v7H7Z',
  download: 'M12 3.5v12 M7 11l5 5 5-5 M4.5 20.5h15',
  play: 'M8 5.5v13l11-6.5Z',
  shield: 'M12 3l7.5 3v5.5c0 4.6-3.2 8.4-7.5 9.5-4.3-1.1-7.5-4.9-7.5-9.5V6Z M8.5 12l2.5 2.5 4.5-5',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  phone: 'M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z',
  calendar: 'M4 6h16v14.5H4Z M4 10.5h16 M8.5 3.5V7.5 M15.5 3.5V7.5',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  x: 'M6 6l12 12 M18 6 6 18',
  water: 'M12 3.5s6 6.6 6 10.8A6 6 0 0 1 6 14.3C6 10.1 12 3.5 12 3.5Z M9.5 15a2.5 2.5 0 0 0 2.5 2.5',
  walk: 'M13 4.5a1.5 1.5 0 1 0 0 .1 M10 21l2.5-6.5 2.5 2V21 M8 12.5l2.5-4.5 3.5 1 2 3.5 M12.5 14.5l-1-6',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  chat: 'M4 5h16v11H9.5L5 20v-4H4Z M8 9.5h8 M8 12.5h5',
  note: 'M5 3.5h10l4 4V20.5H5Z M14.5 3.5V8H19 M8.5 12h7 M8.5 15.5h7',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8Z',
}

export function Icon({ name, size = 22, className = '' }: { name: IconName; size?: number; className?: string }) {
  if (name === 'buddy') {
    return (
      <span
        className={`inline-block ${className}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: buddySvg({ mood: 'good', pose: 'stand' }) }}
      />
    )
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

export function Buddy({
  mood = 'good',
  pose = 'stand',
  className = '',
  title,
  animate = true,
}: {
  mood?: string
  pose?: string
  className?: string
  title?: string
  animate?: boolean
}) {
  return (
    <span
      className={`block ${animate ? '' : 'bf-still'} ${className}`}
      dangerouslySetInnerHTML={{ __html: buddySvg({ mood, pose, title }) }}
    />
  )
}

export function MoodFace({ id, size = 40, outline = false }: { id: string; size?: number; outline?: boolean }) {
  return (
    <span
      className="inline-block align-middle"
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: moodFaceSvg(id, { outline }) }}
    />
  )
}
