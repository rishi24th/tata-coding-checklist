import React from 'react'
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { BODY, Buddy, C, DISPLAY, FPS, LINES, SceneCtx, TOTAL, ease, lineIndex, talkAt } from './lib'
import * as H from './scenes/hook'
import * as T from './scenes/techniques'
import * as K from './scenes/close'

type SceneDef = { a: string; C: React.FC; buddy?: boolean; chapter?: string }

const chapter = (kicker: string, title: string, icon: string, color?: string) => {
  const Comp: React.FC = () => <H.ChapterCard kicker={kicker} title={title} icon={icon} color={color} />
  return Comp
}

/* Each scene starts on the first line containing its anchor (searched after the previous anchor). */
const SCENES: SceneDef[] = [
  { a: "You're sitting in the car", C: H.CarPark, chapter: 'Welcome' },
  { a: "Or it's half past ten", C: H.PillBox },
  { a: 'And under all of that', C: H.Worry, buddy: false },
  { a: 'I want to tell you that worry', C: H.Promise },
  { a: "Then I'll show you a little card", C: H.CardTeaser },
  { a: 'And right at the end', C: H.HonestTeaser },
  { a: 'Let me describe a normal week', C: H.NormalWeek, chapter: 'The problem' },
  { a: "There's a tablet in the morning", C: H.PillsPile },
  { a: 'Then the appointment comes', C: H.Appointment },
  { a: "Here's what I want you to hear", C: H.YouKnow },
  { a: "The problem isn't knowledge", C: H.ItsTheDay },
  { a: "And you're not alone in this", C: H.WHOQuote },
  { a: "So the fix isn't more information", C: H.ThreeFixes },
  { a: 'The first technique is called', C: chapter('Technique 1', 'The kettle check-in', 'cup', C.tealMid), chapter: 'Technique 1 · Kettle check-in' },
  { a: 'Pick something you already do', C: T.KettleSetup },
  { a: 'Every morning, while the kettle boils', C: T.SixQuestions },
  { a: 'You write one line', C: T.SixtySeconds },
  { a: 'Let me show you what one line', C: T.OneLine },
  { a: "Now here's the quiet magic", C: T.FourteenLines },
  { a: 'Why does this work', C: T.AnchorChain },
  { a: 'Where does it go wrong', C: T.TwoMistakes },
  { a: 'And if you miss a day', C: T.MissADay },
  { a: 'Technique two is for blood pressure', C: chapter('Technique 2', 'Two and two', 'heart', C.coral), chapter: 'Technique 2 · Two and two' },
  { a: 'Two readings, twice a day', C: T.TwoAndTwo },
  { a: 'If you have a home monitor', C: T.Posture },
  { a: 'Then take two readings', C: T.TwoReadings },
  { a: 'Write them the same way', C: T.LogLine },
  { a: 'Why bother with all that', C: T.Pattern },
  { a: 'Now, what do the numbers mean', C: T.Bands },
  { a: 'One more tip', C: T.CheckMonitor },
  { a: 'And one very important rule', C: T.RedRule },
  { a: 'Technique three is for medicines', C: chapter('Technique 3', 'List, tick, count', 'pill', C.amber), chapter: 'Technique 3 · List, tick, count' },
  { a: 'List, tick, count', C: T.LTCSteps },
  { a: 'Step one, list', C: T.MedList },
  { a: 'Step two, tick', C: T.PillChart },
  { a: 'Step three, count', C: T.CountRule },
  { a: 'Let me walk you through one', C: T.RefillMath },
  { a: 'Why this order', C: T.Foundation },
  { a: 'Where does it go wrong', C: T.MedWarnings },
  { a: 'I promised you something', C: K.CardReveal, chapter: 'The three-line card' },
  { a: "Here's what a finished card", C: K.CardExample },
  { a: "Now here's the move", C: K.FirstMinute },
  { a: 'Why the first minute', C: K.Study },
  { a: 'When your three lines come first', C: K.QuietDrive, buddy: false },
  { a: 'So now you have the whole method', C: K.Recap, chapter: 'The honest part' },
  { a: "But I'd be doing you a disservice", C: K.WeekThree },
  { a: 'Job one, the sums', C: K.JobSums },
  { a: 'Job two, the averages', C: K.JobAverages },
  { a: 'Job three, the rewriting', C: K.JobRewrite },
  { a: 'And job four', C: K.JobNobody },
  { a: 'None of that is your fault', C: K.NotYourFault },
  { a: "It's called Best Friend Health Buddy", C: K.LogoReveal, buddy: false, chapter: 'Best Friend Health Buddy' },
  { a: 'Every morning it asks you', C: K.AppCheckin, buddy: false },
  { a: 'The blood pressure log does', C: K.AppBP },
  { a: 'The medicine schedule does', C: K.AppMeds },
  { a: 'And the doctor visit sheet builds', C: K.AppVisit },
  { a: 'Then there are four more tools', C: K.FourMore },
  { a: 'Big text', C: K.Badges },
  { a: 'Now I need to be clear', C: K.Disclaimer },
  { a: 'So what does it cost', C: K.Price },
  { a: 'To put that in perspective', C: K.Compare },
  { a: "And you're covered by a thirty-day", C: K.Guarantee },
  { a: "And if you're watching this for your mum", C: K.Gift },
  { a: 'To get started, click the button', C: K.CTA },
  { a: 'And whether you get it or not', C: K.KettleClose },
  { a: 'Thank you for watching', C: K.EndCard, buddy: false },
]

const TAIL = 3 // seconds after the last word
export const DURATION = Math.ceil((TOTAL + TAIL) * FPS)

type Resolved = SceneDef & { line: number; start: number; from: number; dur: number; chap: string }
const RESOLVED: Resolved[] = (() => {
  let li = 0
  let chap = ''
  const base = SCENES.map((s) => {
    li = lineIndex(s.a, li)
    if (s.chapter) chap = s.chapter
    const r = { ...s, line: li, start: LINES[li].start, chap }
    li += 1
    return r
  })
  return base.map((s, i) => {
    const from = i === 0 ? 0 : Math.round((s.start - 0.25) * FPS)
    const next = i + 1 < base.length ? Math.round((base[i + 1].start - 0.25) * FPS) : DURATION
    return { ...s, from, dur: Math.max(1, next - from) }
  })
})()

/** Scene wrapper: quick slide-in / fade-out so cuts feel smooth. */
const SceneShell: React.FC<{ s: Resolved }> = ({ s }) => {
  const f = useCurrentFrame()
  const inP = ease(f, 0, 12)
  const out = interpolate(f, [s.dur - 8, s.dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const Comp = s.C
  return (
    <SceneCtx.Provider value={{ start: s.from / FPS, line: s.line, dur: s.dur }}>
      <AbsoluteFill style={{ opacity: Math.min(inP * 1.4, out), transform: `translateY(${(1 - inP) * 24}px)` }}>
        <Comp />
      </AbsoluteFill>
    </SceneCtx.Provider>
  )
}

const Background: React.FC = () => {
  const f = useCurrentFrame()
  // radial gradients instead of blurred blobs: same soft glow, a fraction of the paint cost at 1440p
  const x1 = 1750 + Math.sin(f / 300) * 80
  const y1 = 40 + Math.cos(f / 260) * 60
  const x2 = 80 + Math.cos(f / 330) * 70
  const y2 = 980 + Math.sin(f / 280) * 60
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle 760px at ${x1}px ${y1}px, rgba(255,217,191,.55), rgba(255,217,191,0) 70%), radial-gradient(circle 820px at ${x2}px ${y2}px, rgba(207,238,230,.75), rgba(207,238,230,0) 70%), ${C.cream}`,
      }}
    >
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(27,43,41,.05) 1.5px, transparent 1.5px)', backgroundSize: '34px 34px' }} />
    </AbsoluteFill>
  )
}

/** Current line as a large caption, the spoken word highlighted. */
const Captions: React.FC = () => {
  const f = useCurrentFrame()
  const t = f / FPS
  let line = LINES.find((l) => t >= l.start - 0.1 && t <= l.end + 0.35)
  if (!line) return null
  const o = interpolate(t, [line.start - 0.1, line.start + 0.05, line.end + 0.2, line.end + 0.35], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const words = line.words
  const long = words.length > 18
  return (
    <div style={{ position: 'absolute', left: 90, width: 1440, bottom: 46, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ background: 'rgba(255,253,248,.94)', border: `2px solid ${C.line}`, borderRadius: 26, padding: '16px 30px', fontFamily: BODY, fontWeight: 700, fontSize: long ? 36 : 42, lineHeight: 1.25, color: C.ink2, textAlign: 'center', boxShadow: '0 20px 40px -30px rgba(0,0,0,.45)' }}>
        {words.map((w, i) => {
          const on = t >= w[1] - 0.04
          const now = on && (i + 1 >= words.length || t < words[i + 1][1] - 0.04)
          return (
            <span key={i} style={{ color: now ? C.coralInk : on ? C.ink : '#8b9a97' }}>
              {w[0]}{' '}
            </span>
          )
        })}
      </div>
    </div>
  )
}

const Narrator: React.FC = () => {
  const f = useCurrentFrame()
  const cur = RESOLVED.find((s) => f >= s.from && f < s.from + s.dur)
  const visible = cur ? cur.buddy !== false : true
  const v = useVisible(visible)
  return (
    <div style={{ position: 'absolute', right: 40, bottom: 20, opacity: v, transform: `translateY(${(1 - v) * 80}px)` }}>
      <Buddy size={300} talk={talkAt(f)} pose={cur && /cost|guarantee|started/i.test(cur.a) ? 'wave' : 'stand'} />
    </div>
  )
}
function useVisible(visible: boolean) {
  // Smooth in/out around scene boundaries without state: look 8 frames either side.
  const f = useCurrentFrame()
  const at = (x: number) => {
    const s = RESOLVED.find((r) => x >= r.from && x < r.from + r.dur)
    return s ? (s.buddy !== false ? 1 : 0) : 1
  }
  let sum = 0
  for (let k = -8; k <= 8; k += 2) sum += at(f + k)
  return visible ? Math.max(0.0, sum / 9) : sum / 9
}

const ChapterPill: React.FC = () => {
  const f = useCurrentFrame()
  const cur = RESOLVED.find((s) => f >= s.from && f < s.from + s.dur)
  if (!cur) return null
  const total = DURATION
  return (
    <div style={{ position: 'absolute', left: 90, top: 28, display: 'flex', alignItems: 'center', gap: 18 }}>
      <div style={{ background: C.teal, color: '#fff', borderRadius: 999, padding: '8px 22px', fontFamily: DISPLAY, fontWeight: 600, fontSize: 26 }}>{cur.chap}</div>
      <div style={{ width: 260, height: 8, background: C.sand, borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${(f / total) * 100}%`, height: '100%', background: C.coral }} />
      </div>
    </div>
  )
}

export const VSL: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      {RESOLVED.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.dur} name={s.a}>
          <SceneShell s={s} />
        </Sequence>
      ))}
      <ChapterPill />
      <Narrator />
      <Captions />
      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/music.mp3')} volume={(f) => (f < 60 ? 0.3 : f > DURATION - 120 ? 0.25 : 0.12)} />
    </AbsoluteFill>
  )
}
