import React, { createContext, useContext } from 'react'
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion'
import timing from '../public/timing.json'
import envelope from '../public/envelope.json'

export const FPS = 30
export const W = 1920
export const H = 1080

export const C = {
  ink: '#1b2b29',
  ink2: '#3d4f4c',
  cream: '#faf3e8',
  paper: '#fffdf8',
  sand: '#f3e8d8',
  line: '#e8dccb',
  teal: '#0e4f4b',
  teal2: '#155e57',
  tealMid: '#3aa597',
  tealShade: '#2b8a7e',
  mint: '#e0f2ee',
  coral: '#ec6a4f',
  coralInk: '#a93a22',
  coralTint: '#fde6dd',
  peach: '#ffd9bf',
  amber: '#e8b04b',
  amberTint: '#fff1d6',
  amberInk: '#8a5300',
  alert: '#9f1d1d',
  alertTint: '#fde2e0',
  ok: '#1e6b4a',
  okTint: '#e3f4ea',
  belly: '#fff3e2',
  cheek: '#f59a84',
  white: '#ffffff',
}

export const FONTS_CSS = `
@font-face{font-family:Fredoka;src:url(${staticFile('fonts/fredoka-var.woff2')}) format('woff2');font-weight:300 700}
@font-face{font-family:Atkinson;src:url(${staticFile('fonts/atkinson-next-400.woff2')}) format('woff2');font-weight:400}
@font-face{font-family:Atkinson;src:url(${staticFile('fonts/atkinson-next-700.woff2')}) format('woff2');font-weight:700}
@font-face{font-family:Caveat;src:url(${staticFile('fonts/caveat-latin.woff2')}) format('woff2');font-weight:400 700}
`
export const DISPLAY = 'Fredoka, Atkinson, sans-serif'
export const BODY = 'Atkinson, sans-serif'
export const HAND = 'Caveat, "Comic Sans MS", cursive'

/* ------------------------------------------------------------------ timing */

type Word = [string, number, number, boolean]
export type Line = { id: number; text: string; start: number; end: number; words: Word[] }
export const LINES = (timing as unknown as { lines: Line[] }).lines
export const TOTAL = (timing as unknown as { total: number }).total
const ENV = envelope as unknown as number[]

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()

/** Index of the first line at or after `from` whose text contains `phrase`. Throws so a typo fails the build loudly. */
export function lineIndex(phrase: string, from = 0): number {
  const p = norm(phrase)
  for (let i = from; i < LINES.length; i++) if (norm(LINES[i].text).includes(p)) return i
  throw new Error(`phrase not found after line ${from}: "${phrase}"`)
}

/** Seconds at which `phrase` is spoken (word-accurate when possible), searching from line `from`. */
export function timeOf(phrase: string, from = 0): number {
  const i = lineIndex(phrase, from)
  const line = LINES[i]
  const target = norm(phrase).split(' ')
  const ws = line.words.map((w) => norm(w[0]))
  for (let k = 0; k + target.length <= ws.length; k++) {
    let ok = true
    for (let j = 0; j < target.length; j++) if (ws[k + j] !== target[j]) { ok = false; break }
    if (ok) return line.words[k][1]
  }
  return line.start
}

/** Talking amount 0..1 at an absolute frame (from the precomputed voice envelope). */
export function talkAt(frame: number) {
  return ENV[Math.max(0, Math.min(ENV.length - 1, frame))] ?? 0
}

/* Scene context: absolute start (s) and anchor line, so `at()` finds phrases inside the scene. */
export const SceneCtx = createContext<{ start: number; line: number; dur: number }>({ start: 0, line: 0, dur: 1 })

/** Local frame at which `phrase` is spoken, searched from the scene's anchor line. */
export function useAt() {
  const { start, line } = useContext(SceneCtx)
  return (phrase: string, offset = 0) => Math.round((timeOf(phrase, line) - start) * FPS) + offset
}
export function useScene() {
  return useContext(SceneCtx)
}

/* ------------------------------------------------------------------ motion */

export function useSpring(at: number, damping = 14, durationInFrames?: number) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.7 }, durationInFrames })
}

export function ease(frame: number, a: number, b: number, from = 0, to = 1) {
  return interpolate(frame, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1) })
}

type AppearProps = {
  at: number
  from?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade'
  dist?: number
  style?: React.CSSProperties
  children: React.ReactNode
  className?: string
}

/** Springs a child in at local frame `at`. */
export function Appear({ at, from = 'up', dist = 40, style, children }: AppearProps) {
  const p = useSpring(at)
  const frame = useCurrentFrame()
  const o = interpolate(frame - at, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const d = (1 - p) * dist
  const t =
    from === 'up' ? `translateY(${d}px)` :
    from === 'down' ? `translateY(${-d}px)` :
    from === 'left' ? `translateX(${-d}px)` :
    from === 'right' ? `translateX(${d}px)` :
    from === 'scale' ? `scale(${0.6 + 0.4 * p})` : 'none'
  return <div style={{ opacity: o, transform: t, ...style }}>{children}</div>
}

/** Text typed out letter by letter from local frame `at`. */
export function Type({ text, at, cps = 28, style, caret = false }: { text: string; at: number; cps?: number; style?: React.CSSProperties; caret?: boolean }) {
  const frame = useCurrentFrame()
  const n = Math.max(0, Math.min(text.length, Math.floor(((frame - at) / FPS) * cps)))
  const showCaret = caret && n < text.length && frame >= at
  return (
    <span style={style}>
      {text.slice(0, n)}
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
      {showCaret ? <span style={{ position: 'absolute' }}>|</span> : null}
    </span>
  )
}

/** Counts a number up from `from` to `to` between local frames. */
export function CountUp({ to, at, dur = 30, from = 0, decimals = 0, style }: { to: number; at: number; dur?: number; from?: number; decimals?: number; style?: React.CSSProperties }) {
  const frame = useCurrentFrame()
  const v = ease(frame, at, at + dur, from, to)
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{v.toFixed(decimals)}</span>
}

/* ------------------------------------------------------------------ icons */

export const ICON: Record<string, string> = {
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z M3 12h4l2-3 3 6 2-3h7',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7Z M8.5 8.5l7 7',
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5 M9 8h7 M9 11.5h5',
  clipboard: 'M9 4h6v3H9Z M7 5.5H5.5V21h13V5.5H17 M8.5 12l2 2 4-4.5 M8.5 17.5h7',
  fridge: 'M6 2.5h12v19H6Z M6 9.5h12 M9 5v2.5 M9 12v4',
  home: 'M3.5 11 12 4l8.5 7 M5.5 9.5V20h13V9.5 M10 20v-5.5h4V20',
  tape: 'M12 4a8 8 0 1 0 0 16h8.5v-4.5 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z M20.5 15.5V12a8 8 0 0 0-2-5.3',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  down: 'M12 5v14 M6 13l6 6 6-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M6 10.5h12V21H6Z M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5',
  print: 'M7 9V3.5h10V9 M7 17.5H4.5V9h15v8.5H17 M7 14h10v7H7Z',
  download: 'M12 3.5v12 M7 11l5 5 5-5 M4.5 20.5h15',
  play: 'M8 5.5v13l11-6.5Z',
  shield: 'M12 3l7.5 3v5.5c0 4.6-3.2 8.4-7.5 9.5-4.3-1.1-7.5-4.9-7.5-9.5V6Z M8.5 12l2.5 2.5 4.5-5',
  phone: 'M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z',
  calendar: 'M4 6h16v14.5H4Z M4 10.5h16 M8.5 3.5V7.5 M15.5 3.5V7.5',
  x: 'M6 6l12 12 M18 6 6 18',
  water: 'M12 3.5s6 6.6 6 10.8A6 6 0 0 1 6 14.3C6 10.1 12 3.5 12 3.5Z M9.5 15a2.5 2.5 0 0 0 2.5 2.5',
  walk: 'M13 4.5a1.5 1.5 0 1 0 0 .1 M10 21l2.5-6.5 2.5 2V21 M8 12.5l2.5-4.5 3.5 1 2 3.5 M12.5 14.5l-1-6',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
  chat: 'M4 5h16v11H9.5L5 20v-4H4Z M8 9.5h8 M8 12.5h5',
  note: 'M5 3.5h10l4 4V20.5H5Z M14.5 3.5V8H19 M8.5 12h7 M8.5 15.5h7',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8Z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M12 7v5l3 2',
  mail: 'M3.5 5.5h17v13h-17Z M3.5 6l8.5 7 8.5-7',
  gift: 'M4 10h16v10.5H4Z M3 6.5h18V10H3Z M12 6.5v14 M12 6.5C10 3 6.5 3.5 7.5 5.5 8.2 6.7 12 6.5 12 6.5Z M12 6.5c2-3.5 5.5-3 4.5-1-.7 1.2-4.5 1-4.5 1Z',
  cup: 'M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z M16 10h1.5a2.5 2.5 0 0 1 0 5H16 M8 3.5c0 1.5 1.5 1.5 1.5 3 M11.5 3.5c0 1.5 1.5 1.5 1.5 3',
  chair: 'M7 3.5v9h10 M7 12.5V20 M17 12.5V20 M7 16h10',
  coffee: 'M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5Z M16 10h1.5a2.5 2.5 0 0 1 0 5H16',
  ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M5.6 5.6l12.8 12.8',
  bin: 'M4.5 6.5h15 M9 6.5V4h6v2.5 M6.5 6.5l1 14h9l1-14',
  stethoscope: 'M6 3.5v5a4 4 0 0 0 8 0v-5 M10 12.5v2.5a5 5 0 0 0 10 0v-2 M20 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  car: 'M3.5 15.5v-3l2-5h13l2 5v3Z M3.5 15.5v2.5h3v-2.5 M17.5 15.5v2.5h3v-2.5 M7 12.5h.01 M17 12.5h.01',
  pencil: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19Z M14 7l3.5 3.5',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z M10 20.5a2 2 0 0 0 4 0',
  sparkle: 'M12 3v5 M12 16v5 M3 12h5 M16 12h5',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z M4.5 20.5a7.5 7.5 0 0 1 15 0',
  device: 'M6 2.5h12v19H6Z M10.5 18.5h3',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  text: 'M5 6V4h14v2 M12 4v16 M9 20h6',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
}

export function Ic({ name, size = 48, color = C.teal, stroke = 2.2, style }: { name: string; size?: number; color?: string; stroke?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={ICON[name] ?? ICON.star} />
    </svg>
  )
}

/** Round icon token: coloured disc with an icon. */
export function Token({ name, size = 96, bg = C.mint, color = C.teal }: { name: string; size?: number; bg?: string; color?: string }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: bg, display: 'grid', placeItems: 'center', flex: 'none' }}>
      <Ic name={name} size={size * 0.52} color={color} />
    </div>
  )
}

/* ------------------------------------------------------------------ buddy */

type Mood = 'great' | 'good' | 'okay' | 'low' | 'rough' | 'sleepy' | 'proud'

/** Buddy, ported from site/lib/buddy-svg.mjs, animated per frame: bob, blink, wave, heart beat, talking mouth. */
export function Buddy({
  mood = 'good',
  pose = 'stand',
  size = 300,
  talk = 0,
  seed = 0,
  style,
}: {
  mood?: Mood
  pose?: 'stand' | 'wave' | 'cheer'
  size?: number
  talk?: number
  seed?: number
  style?: React.CSSProperties
}) {
  const f = useCurrentFrame() + seed * 17
  const bob = Math.sin(f / 18) * 3 + (pose === 'cheer' ? -Math.abs(Math.sin(f / 7)) * 8 : 0)
  const blinkPhase = (f + 40) % 110
  const blink = blinkPhase < 5 ? 1 - Math.abs(blinkPhase - 2.5) / 2.5 : 0
  const heartS = 1 + Math.max(0, Math.sin(f / 5)) ** 8 * 0.18
  const wave = Math.sin(f / 5) * 16
  const cheerL = Math.sin(f / 7) * 10
  const ink = C.ink
  const sq = 1 - blink * 0.92
  const talking = talk > 0.06

  const eyes =
    mood === 'sleepy' ? (
      <g fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round">
        <path d="M71 90 Q80 97 89 90" />
        <path d="M111 90 Q120 97 129 90" />
      </g>
    ) : mood === 'proud' ? (
      <g fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round">
        <path d="M71 92 Q80 82 89 92" />
        <path d="M111 92 Q120 82 129 92" />
      </g>
    ) : (
      <g transform={`translate(0 ${89 * (1 - sq)}) scale(1 ${sq})`}>
        <ellipse cx="80" cy="89" rx="9.5" ry={mood === 'great' ? 12.5 : 12} fill={ink} />
        <ellipse cx="120" cy="89" rx="9.5" ry={mood === 'great' ? 12.5 : 12} fill={ink} />
        <circle cx="83.5" cy="84" r="3.6" fill="#fff" />
        <circle cx="123.5" cy="84" r="3.6" fill="#fff" />
      </g>
    )
  const bs = { fill: 'none', stroke: ink, strokeWidth: 4, strokeLinecap: 'round' as const }
  const brows =
    mood === 'low' ? (<><path d="M70 73 Q78 69 88 70" {...bs} /><path d="M112 70 Q122 69 130 73" {...bs} /></>) :
    mood === 'rough' ? (<><path d="M70 75 L88 68" {...bs} /><path d="M112 68 L130 75" {...bs} /></>) :
    mood === 'great' ? (<><path d="M71 70 Q79 64 88 68" {...bs} /><path d="M112 68 Q121 64 129 70" {...bs} /></>) : null
  const ms = { fill: 'none', stroke: ink, strokeWidth: 4.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  const mouth = talking ? (
    <g>
      <ellipse cx="100" cy="110" rx={8 + talk * 4} ry={2.5 + talk * 10} fill={ink} />
      <ellipse cx="100" cy={112 + talk * 5} rx={5 + talk * 2} ry={1 + talk * 3.5} fill={C.coral} />
    </g>
  ) : mood === 'great' || mood === 'proud' ? (
    <>
      <path d="M85 105 Q100 126 115 105 Z" fill={ink} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M92 114 Q100 109 108 114 Q104 120 100 120 Q96 120 92 114 Z" fill={C.coral} />
    </>
  ) : mood === 'okay' ? <path d="M90 109 Q100 113 110 109" {...ms} />
    : mood === 'low' ? <path d="M90 113 Q100 107 110 113" {...ms} />
    : mood === 'rough' ? <path d="M88 113 Q94 107 100 111 Q106 115 112 109" {...ms} />
    : mood === 'sleepy' ? <ellipse cx="100" cy="110" rx="5" ry="6" fill={ink} />
    : <path d="M87 105 Q100 119 113 105" {...ms} />

  const body = C.tealMid
  const arms =
    pose === 'wave' ? (
      <>
        <ellipse cx="34" cy="122" rx="11" ry="21" transform="rotate(22 34 122)" fill={body} />
        <g transform={`rotate(${wave} 160 100)`}>
          <ellipse cx="172" cy="78" rx="11" ry="23" transform="rotate(28 172 78)" fill={body} />
          <circle cx="180" cy="60" r="11" fill={body} />
        </g>
      </>
    ) : pose === 'cheer' ? (
      <>
        <g transform={`rotate(${-cheerL} 40 100)`}>
          <ellipse cx="28" cy="76" rx="11" ry="23" transform="rotate(-28 28 76)" fill={body} />
          <circle cx="20" cy="57" r="11" fill={body} />
        </g>
        <g transform={`rotate(${cheerL} 160 100)`}>
          <ellipse cx="172" cy="76" rx="11" ry="23" transform="rotate(28 172 76)" fill={body} />
          <circle cx="180" cy="57" r="11" fill={body} />
        </g>
      </>
    ) : (
      <>
        <ellipse cx="34" cy="122" rx="11" ry="21" transform={`rotate(${22 + Math.sin(f / 22) * 4} 34 122)`} fill={body} />
        <ellipse cx="166" cy="122" rx="11" ry="21" transform={`rotate(${-22 - Math.sin(f / 22) * 4} 166 122)`} fill={body} />
      </>
    )

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: 'visible', ...style }}>
      <ellipse cx="100" cy="192" rx={52 - bob} ry="6" fill={ink} opacity={0.1} />
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx="78" cy="180" rx="17" ry="10" fill={C.tealShade} />
        <ellipse cx="122" cy="180" rx="17" ry="10" fill={C.tealShade} />
        {arms}
        <path d="M98 31 C 92 18 104 10 112 15 C 119 20 113 30 105 26" fill="none" stroke={C.tealShade} strokeWidth={6} strokeLinecap="round" />
        <path d="M100 30 C 146 30 170 64 170 108 C 170 150 142 174 100 174 C 58 174 30 150 30 108 C 30 64 54 30 100 30 Z" fill={body} />
        <path d="M150 70 C 166 92 168 128 152 150 C 140 166 122 172 104 173 C 130 166 150 146 154 116 C 156 98 154 84 150 70 Z" fill={C.tealShade} opacity={0.55} />
        <ellipse cx="100" cy="140" rx="42" ry="28" fill={C.belly} />
        <g transform={`translate(100 145) scale(${0.9 * heartS})`}>
          <path d="M0 9 C -3 4 -16 -1 -16 -11 C -16 -18 -10 -22 -5 -22 C -2 -22 0 -20 0 -17 C 0 -20 2 -22 5 -22 C 10 -22 16 -18 16 -11 C 16 -1 3 4 0 9 Z" fill={C.coral} />
          <path d="M-10 -14 C -10 -17 -8 -18 -6 -18" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
        </g>
        <g transform="translate(0 -7)">
          {brows}
          {eyes}
          <ellipse cx="64" cy="105" rx="9" ry="6" fill={C.cheek} opacity={0.85} />
          <ellipse cx="136" cy="105" rx="9" ry="6" fill={C.cheek} opacity={0.85} />
          {mouth}
        </g>
      </g>
    </svg>
  )
}

/* ------------------------------------------------------------------ mood faces */

export function MoodFace({ id, size = 60 }: { id: 'great' | 'good' | 'okay' | 'low' | 'rough'; size?: number }) {
  const fills = { great: '#2F8F83', good: '#5DB3A7', okay: '#E8B04B', low: '#F0A07E', rough: '#D9694F' }
  const ink = C.ink
  const m = {
    great: <path d="M13 22 Q20 31 27 22 Z" fill={ink} />,
    good: <path d="M13.5 22 Q20 28 26.5 22" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />,
    okay: <path d="M14 24 L26 24" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />,
    low: <path d="M14 26 Q20 21 26 26" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />,
    rough: <path d="M13 26 Q16.5 22 20 25 Q23.5 28 27 24" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />,
  }[id]
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill={fills[id]} />
      <circle cx="14.5" cy="16" r="2.4" fill={ink} />
      <circle cx="25.5" cy="16" r="2.4" fill={ink} />
      {m}
    </svg>
  )
}

/* ------------------------------------------------------------------ building blocks */

export const card: React.CSSProperties = {
  background: C.paper,
  borderRadius: 32,
  border: `2px solid ${C.line}`,
  boxShadow: '0 30px 60px -36px rgba(70,45,15,.55)',
}

export function Title({ children, size = 76, color = C.ink, style }: { children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }) {
  return <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: size, lineHeight: 1.08, color, letterSpacing: -0.5, ...style }}>{children}</div>
}

export function Hi({ children, color = C.coral }: { children: React.ReactNode; color?: string }) {
  return (
    <span style={{ position: 'relative', whiteSpace: 'nowrap' }}>
      <span style={{ position: 'absolute', left: -6, right: -6, bottom: '0.06em', height: '0.32em', background: color, opacity: 0.32, borderRadius: 12 }} />
      <span style={{ position: 'relative' }}>{children}</span>
    </span>
  )
}

export function Chip({ children, bg = C.mint, color = C.teal, size = 30, icon }: { children: React.ReactNode; bg?: string; color?: string; size?: number; icon?: string }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: bg, color, borderRadius: 999, padding: `${size * 0.4}px ${size * 0.8}px`, fontFamily: BODY, fontWeight: 700, fontSize: size }}>
      {icon ? <Ic name={icon} size={size * 1.2} color={color} /> : null}
      {children}
    </div>
  )
}

/** A hand-drawn style tick that draws itself. */
export function DrawTick({ at, size = 60, color = C.ok, stroke = 3 }: { at: number; size?: number; color?: string; stroke?: number }) {
  const frame = useCurrentFrame()
  const p = ease(frame, at, at + 10)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - p)} />
    </svg>
  )
}

export function DrawCross({ at, size = 60, color = C.coralInk, stroke = 3 }: { at: number; size?: number; color?: string; stroke?: number }) {
  const frame = useCurrentFrame()
  const p1 = ease(frame, at, at + 7)
  const p2 = ease(frame, at + 5, at + 12)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round">
      <path d="M6 6l12 12" stroke={color} strokeWidth={stroke} strokeDasharray={17} strokeDashoffset={17 * (1 - p1)} />
      <path d="M18 6 6 18" stroke={color} strokeWidth={stroke} strokeDasharray={17} strokeDashoffset={17 * (1 - p2)} />
    </svg>
  )
}

/** Strike-through line that draws across its parent. */
export function Strike({ at, color = C.coral }: { at: number; color?: string }) {
  const frame = useCurrentFrame()
  const p = ease(frame, at, at + 12)
  return <div style={{ position: 'absolute', left: -10, top: '52%', height: 10, width: `calc(${p * 100}% + 20px)`, background: color, borderRadius: 6, transform: 'rotate(-3deg)' }} />
}

/** A circular progress ring. */
export function Ring({ p, size = 220, stroke = 18, color = C.tealMid, track = C.sand, children }: { p: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, p)))} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  )
}

/** Index card with ruled lines, the visual anchor of the whole method. */
export function IndexCard({ width = 760, height = 470, children, rotate = -2, style }: { width?: number; height?: number; children?: React.ReactNode; rotate?: number; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        width,
        height,
        background: '#fffef9',
        borderRadius: 14,
        boxShadow: '0 30px 50px -30px rgba(60,40,10,.6), 0 2px 0 #eadfcb',
        transform: `rotate(${rotate}deg)`,
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: `linear-gradient(${C.coral} 0 0), repeating-linear-gradient(to bottom, transparent 0 57px, #b9d6e6 57px 59px)`,
        backgroundSize: '100% 3px, 100% 100%',
        backgroundPosition: '0 70px, 0 72px',
        backgroundRepeat: 'no-repeat, repeat',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
