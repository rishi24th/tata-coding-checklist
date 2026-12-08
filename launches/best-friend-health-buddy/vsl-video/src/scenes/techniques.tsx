import React from 'react'
import { useCurrentFrame } from 'remotion'
import { Appear, BODY, C, Chip, CountUp, DISPLAY, DrawCross, DrawTick, HAND, Hi, Ic, IndexCard, MoodFace, Ring, Title, Token, Type, card, ease, useAt, useScene } from '../lib'
import { Stage } from './hook'

/* ---------------- technique 1: the kettle check-in ---------------- */

function Kettle({ steam = 1 }: { steam?: number }) {
  const f = useCurrentFrame()
  return (
    <svg width={360} height={380} viewBox="0 0 360 380" style={{ overflow: 'visible' }}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 20) % 60) / 60
        return (
          <path
            key={i}
            d={`M${150 + i * 26} ${70 - t * 90} q 14 -20 0 -40 q -14 -20 0 -40`}
            fill="none"
            stroke="#c9d9d6"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={steam * (1 - t) * 0.9}
          />
        )
      })}
      <ellipse cx="180" cy="362" rx="150" ry="14" fill="rgba(0,0,0,.12)" />
      <path d="M70 350 L95 140 Q100 110 130 110 L230 110 Q260 110 265 140 L290 350 Z" fill={C.teal} />
      <path d="M265 170 Q330 175 330 240 Q330 300 280 310" fill="none" stroke={C.teal} strokeWidth={22} strokeLinecap="round" />
      <path d="M90 190 L40 150 L60 140 L100 165" fill={C.teal} />
      <rect x="140" y="92" width="80" height="24" rx="10" fill={C.ink} />
      <rect x="110" y="230" width="140" height="70" rx="16" fill={C.tealMid} />
      <circle cx="180" cy="265" r="16" fill={C.coral} />
    </svg>
  )
}

export const KettleSetup: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 50 }}>
        <Appear at={at('kettle on')} from="up"><Kettle /></Appear>
        <Appear at={at('put a card and a pen')} from="right">
          <div style={{ position: 'relative' }}>
            <IndexCard width={440} height={290} rotate={4} />
            <div style={{ position: 'absolute', right: -30, bottom: -20, transform: 'rotate(-30deg)' }}><Ic name="pencil" size={140} color={C.coral} /></div>
          </div>
        </Appear>
      </div>
      <div style={{ display: 'flex', gap: 20, marginTop: 40 }}>
        <Appear at={at('every single morning')}><Chip icon="sun" bg={C.amberTint} color={C.amberInk}>Something you do every morning</Chip></Appear>
        <Appear at={at("That's your anchor")}><Chip icon="star" bg={C.coral} color="#fff">= your anchor</Chip></Appear>
        <Appear at={at('Not in a drawer')}><Chip icon="x" bg={C.alertTint} color={C.alert}>Not in a drawer</Chip></Appear>
      </div>
    </Stage>
  )
}

const QS: [string, string, string][] = [
  ['How am I feeling today?', 'heart', 'How am I feeling'],
  ['Did I take my tablets?', 'pill', 'Did I take my tablets'],
  ['How much water so far?', 'water', 'How much water'],
  ['Did I move yesterday?', 'walk', 'Did I move'],
  ['How did I sleep?', 'moon', 'How did I sleep'],
  ['Did I talk to anyone?', 'chat', 'did I talk to anyone'],
]

export const SixQuestions: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 50, alignItems: 'center' }}>
        <div style={{ transform: 'scale(.7)', transformOrigin: 'left center', width: 260 }}><Kettle /></div>
        <div>
          <Appear at={0}><Title size={56}>While the kettle boils: <Hi>six questions</Hi></Title></Appear>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 30 }}>
            {QS.map(([q, ic, ph], i) => (
              <Appear key={q} at={at(ph)} from="left">
                <div style={{ ...card, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 18, width: 520, border: i === 5 && f > at('matters more') ? `3px solid ${C.coral}` : `2px solid ${C.line}` }}>
                  <Token name={ic} size={70} />
                  <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32 }}>{q}</span>
                </div>
              </Appear>
            ))}
          </div>
          <Appear at={at('matters more than people think')} style={{ marginTop: 22 }}><Chip icon="chat" bg={C.coralTint} color={C.coralInk}>That last one matters more than you’d think</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const SixtySeconds: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const s = at('Sixty seconds')
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
        <Appear at={s} from="scale">
          <Ring p={ease(f, s, s + 50)} size={340} stroke={26}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 120, fontWeight: 600, lineHeight: 1 }}><CountUp to={60} at={s} dur={50} /></div>
              <div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2 }}>seconds</div>
            </div>
          </Ring>
        </Appear>
        <div>
          <Appear at={0}><Title size={84}>One line a day.</Title></Appear>
          <div style={{ display: 'flex', gap: 16, marginTop: 30 }}>
            <Appear at={at('A word for your mood')}><Chip>a word</Chip></Appear>
            <Appear at={at('a tick or a cross')}><Chip>a tick ✓ or a cross ✗</Chip></Appear>
            <Appear at={at('a number')}><Chip>a number</Chip></Appear>
          </div>
          <Appear at={at("That's all")} style={{ marginTop: 34 }}><Title size={60} color={C.coral}>That’s all.</Title></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const OneLine: React.FC = () => {
  const at = useAt()
  const cells: { label: string; ph: string; node: React.ReactNode }[] = [
    { label: 'Day', ph: 'Monday', node: <span style={{ fontFamily: HAND, fontSize: 64 }}>Mon</span> },
    { label: 'Mood', ph: 'Mood, okay', node: <MoodFace id="okay" size={70} /> },
    { label: 'Tablets', ph: 'Tablets, tick', node: <DrawTick at={at('Tablets, tick', 6)} size={74} /> },
    { label: 'Water', ph: 'one glass', node: <span style={{ fontFamily: HAND, fontSize: 64 }}>1 glass</span> },
    { label: 'Moved', ph: 'walked to the shop', node: <span style={{ fontFamily: HAND, fontSize: 52 }}>walk ✓</span> },
    { label: 'Sleep', ph: 'Sleep, poor', node: <span style={{ fontFamily: HAND, fontSize: 52, color: C.coralInk }}>poor, up ×2</span> },
    { label: 'Talked', ph: 'my daughter rang', node: <span style={{ fontFamily: HAND, fontSize: 52 }}>daughter ✓</span> },
  ]
  return (
    <Stage wide>
      <Appear at={0}><Title size={60}>What one line looks like</Title></Appear>
      <Appear at={0} style={{ marginTop: 36 }}>
        <div style={{ ...card, padding: 28, display: 'flex', gap: 0 }}>
          {cells.map((c, i) => (
            <div key={c.label} style={{ flex: i === 5 ? 1.4 : 1, borderLeft: i ? `2px dashed ${C.line}` : 'none', padding: '0 14px', textAlign: 'center' }}>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 26, color: C.ink2, textTransform: 'uppercase', letterSpacing: 1 }}>{c.label}</div>
              <div style={{ height: 110, display: 'grid', placeItems: 'center' }}><Appear at={at(c.ph)} from="scale">{c.node}</Appear></div>
            </div>
          ))}
        </div>
      </Appear>
      <Appear at={at('You can read the whole morning')} style={{ marginTop: 40 }}><Title size={50} color={C.teal}>The whole morning, in one glance.</Title></Appear>
    </Stage>
  )
}

export const FourteenLines: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const poor = at('the poor nights bunch together')
  const low = at('the low moods come')
  const moods: ('good' | 'okay' | 'low' | 'great')[] = ['good', 'good', 'okay', 'great', 'good', 'low', 'okay', 'good', 'good', 'low', 'good', 'great', 'okay', 'good']
  const poorRows = [5, 6, 9, 10]
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
        <Appear at={0} from="left">
          <div style={{ ...card, padding: 24, width: 640 }}>
            {moods.map((m, i) => {
              const hiP = poorRows.includes(i) && f > poor ? ease(f, poor + i, poor + i + 10) : 0
              const hiL = m === 'low' && f > low ? ease(f, low, low + 10) : 0
              return (
                <Appear key={i} at={at('fourteen lines') + i * 2} from="left" dist={20}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 44, borderBottom: `1px solid ${C.line}`, background: hiL ? `rgba(236,106,79,${0.18 * hiL})` : hiP ? `rgba(58,165,151,${0.22 * hiP})` : 'transparent', borderRadius: 8, padding: '0 10px' }}>
                    <span style={{ fontFamily: HAND, fontSize: 30, width: 70 }}>day {i + 1}</span>
                    <MoodFace id={m} size={32} />
                    <span style={{ fontFamily: HAND, fontSize: 30, flex: 1 }}>✓ · {3 + (i % 4)} glasses · {poorRows.includes(i) ? 'poor sleep' : 'slept ok'}</span>
                  </div>
                </Appear>
              )
            })}
          </div>
        </Appear>
        <div style={{ width: 620 }}>
          <Appear at={at('things stand out')}><Title size={62}>After two weeks, <Hi>patterns stand out.</Hi></Title></Appear>
          <Appear at={poor} style={{ marginTop: 30 }}><Chip icon="moon" bg={C.mint}>Poor nights bunch together</Chip></Appear>
          <Appear at={low} style={{ marginTop: 16 }}><Chip icon="chat" bg={C.coralTint} color={C.coralInk}>Low days = no one to talk to?</Chip></Appear>
          <Appear at={at('something real to mention')} style={{ marginTop: 34 }}>
            <div style={{ fontFamily: BODY, fontSize: 36, color: C.ink2 }}>Something real for your doctor, instead of <span style={{ fontFamily: HAND, fontSize: 44 }}>“I’ve been fine, I think.”</span></div>
          </Appear>
        </div>
      </div>
    </Stage>
  )
}

export const AnchorChain: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const link = at('rides on an old habit')
  return (
    <Stage>
      <Appear at={0}><Title size={66}>You’re not relying on memory. <Hi>The kettle reminds you.</Hi></Title></Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 70 }}>
        <Appear at={at('The kettle reminds you')} from="left">
          <div style={{ ...card, padding: 30, width: 460, display: 'flex', alignItems: 'center', gap: 20 }}><Token name="cup" size={100} bg={C.sand} /><div><div style={{ fontFamily: BODY, fontSize: 28, color: C.ink2 }}>Old habit</div><div style={{ fontFamily: DISPLAY, fontSize: 50, fontWeight: 600 }}>Kettle on</div></div></div>
        </Appear>
        <div style={{ width: 200, height: 14, background: C.coral, borderRadius: 8, transform: `scaleX(${ease(f, link, link + 20)})`, transformOrigin: 'left' }} />
        <Appear at={link + 16} from="right">
          <div style={{ ...card, padding: 30, width: 520, display: 'flex', alignItems: 'center', gap: 20, border: `3px solid ${C.tealMid}` }}><Token name="heart" size={100} /><div><div style={{ fontFamily: BODY, fontSize: 28, color: C.ink2 }}>New habit, riding along</div><div style={{ fontFamily: DISPLAY, fontSize: 50, fontWeight: 600 }}>60-sec check-in</div></div></div>
        </Appear>
      </div>
    </Stage>
  )
}

export const TwoMistakes: React.FC = () => {
  const at = useAt()
  const a = at('like the gym')
  const b = at('make the check-in too long')
  return (
    <Stage>
      <Appear at={0}><Title size={70}>Where it goes wrong</Title></Appear>
      <div style={{ display: 'flex', gap: 34, marginTop: 50 }}>
        <Appear at={a} from="up">
          <div style={{ ...card, width: 600, padding: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><Token name="walk" size={110} bg={C.coralTint} color={C.coralInk} /><DrawCross at={a + 8} size={110} /></div>
            <div style={{ fontFamily: DISPLAY, fontSize: 46, fontWeight: 600, marginTop: 20 }}>An anchor that isn’t daily</div>
            <div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2 }}>like the gym</div>
          </div>
        </Appear>
        <Appear at={b} from="up">
          <div style={{ ...card, width: 600, padding: 36 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><Token name="clock" size={110} bg={C.coralTint} color={C.coralInk} /><DrawCross at={b + 8} size={110} /></div>
            <div style={{ fontFamily: DISPLAY, fontSize: 46, fontWeight: 600, marginTop: 20 }}>A check-in that’s too long</div>
            <div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2 }}>10 minutes → stops by Friday</div>
          </div>
        </Appear>
      </div>
      <Appear at={at('Keep it under a minute')} style={{ marginTop: 40 }}><Chip icon="check" bg={C.okTint} color={C.ok} size={36}>Keep it under a minute</Chip></Appear>
    </Stage>
  )
}

export const MissADay: React.FC = () => {
  const at = useAt()
  const days = [1, 1, 1, 0, 1, 1, 1]
  const carry = at('carry on the next morning')
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 18 }}>
        {days.map((d, i) => (
          <Appear key={i} at={4 + i * 3} from="scale">
            <div style={{ width: 150, height: 150, borderRadius: '50%', background: d ? C.tealMid : C.sand, display: 'grid', placeItems: 'center', border: d ? 'none' : `4px dashed ${C.line}` }}>
              {d ? <Ic name="check" size={80} color="#fff" stroke={3} /> : <span style={{ fontFamily: HAND, fontSize: 40, color: C.ink2 }}>missed</span>}
            </div>
          </Appear>
        ))}
      </div>
      <Appear at={carry} style={{ marginTop: 40 }}><Chip icon="arrow" size={34}>Just carry on the next morning</Chip></Appear>
      <Appear at={at("The point isn't a perfect record")} style={{ marginTop: 40 }}><Title size={76}>Not a perfect record.</Title></Appear>
      <Appear at={at('The point is a record')}><Title size={76}><Hi>A record.</Hi></Title></Appear>
    </Stage>
  )
}

/* ---------------- technique 2: two and two ---------------- */

export const TwoAndTwo: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={70}>Two readings, <Hi>twice a day.</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 40, marginTop: 50 }}>
        {(['sun', 'moon'] as const).map((ic, k) => (
          <Appear key={ic} at={8 + k * 14} from="up">
            <div style={{ ...card, padding: 34, width: 560 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Token name={ic} size={100} bg={k ? '#e6e4f5' : C.amberTint} color={k ? '#4b4a8a' : C.amberInk} /><span style={{ fontFamily: DISPLAY, fontSize: 52, fontWeight: 600 }}>{k ? 'Evening' : 'Morning'}</span></div>
              <div style={{ display: 'flex', gap: 18, marginTop: 24 }}>
                {[0, 1].map((r) => (
                  <div key={r} style={{ flex: 1, background: C.ink, color: '#7ef0c9', borderRadius: 18, padding: 18, fontFamily: 'monospace', fontSize: 40, textAlign: 'center' }}>reading {r + 1}</div>
                ))}
              </div>
            </div>
          </Appear>
        ))}
      </div>
    </Stage>
  )
}

const POSTURE: [string, string, string][] = [
  ['Back supported', 'chair', 'back supported'],
  ['Feet flat on the floor', 'walk', 'feet flat'],
  ['Rest 5 minutes first', 'clock', 'Rest for five minutes'],
  ['No coffee, cigarette or exercise for 30 min', 'coffee', 'No coffee'],
  ['Arm on a table, cuff at heart level', 'heart', 'Rest your arm on a table'],
  ['Don’t talk', 'chat', "Don't talk"],
]

export const Posture: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={58}>Readings your doctor <Hi>can actually use</Hi></Title></Appear>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 34 }}>
        {POSTURE.map(([t, ic, ph], i) => (
          <Appear key={t} at={at(ph)} from="left">
            <div style={{ ...card, padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
              <span style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 600, color: C.coral, width: 34 }}>{i + 1}</span>
              <Token name={ic} size={72} />
              <span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 32 }}>{t}</span>
            </div>
          </Appear>
        ))}
      </div>
    </Stage>
  )
}

function Monitor({ sys, dia, pulse, at }: { sys: number; dia: number; pulse: number; at: number }) {
  return (
    <div style={{ width: 420, height: 380, background: '#f4f7f6', borderRadius: 40, border: `4px solid ${C.line}`, padding: 26, boxShadow: '0 30px 60px -40px rgba(0,0,0,.6)' }}>
      <div style={{ background: '#253a37', borderRadius: 20, padding: '18px 26px', color: '#8ff5d2', fontFamily: 'monospace', textAlign: 'right' }}>
        <div style={{ fontSize: 86, lineHeight: 1 }}><CountUp from={0} to={sys} at={at} dur={40} /></div>
        <div style={{ fontSize: 70, lineHeight: 1.1 }}><CountUp from={0} to={dia} at={at + 6} dur={40} /></div>
        <div style={{ fontSize: 40 }}>♥ <CountUp from={0} to={pulse} at={at + 12} dur={40} /></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}><div style={{ width: 90, height: 50, borderRadius: 25, background: C.coral }} /></div>
    </div>
  )
}

export const TwoReadings: React.FC = () => {
  const at = useAt()
  const r2 = at('about a minute apart')
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 40, alignItems: 'center' }}>
        <Appear at={0} from="scale"><Monitor sys={138} dia={86} pulse={72} at={4} /></Appear>
        <Appear at={r2} from="scale"><Monitor sys={134} dia={84} pulse={71} at={r2 + 4} /></Appear>
        <div>
          <Appear at={r2 - 6}><Chip icon="clock">1 minute apart</Chip></Appear>
          <Appear at={at('write both down')} style={{ marginTop: 20 }}><Chip icon="pencil" bg={C.coralTint} color={C.coralInk}>Write both down</Chip></Appear>
          <Appear at={at("That's two and two")} style={{ marginTop: 30 }}><Title size={64}>That’s <Hi>two and two.</Hi></Title></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const LogLine: React.FC = () => {
  const at = useAt()
  const t = at('Tuesday, eight in the morning')
  return (
    <Stage>
      <Appear at={0}><Title size={60}>Write them the same way, every time</Title></Appear>
      <Appear at={0} style={{ marginTop: 40 }}>
        <IndexCard width={1300} height={260} rotate={-1}>
          <div style={{ padding: '92px 50px', fontFamily: HAND, fontSize: 64, color: '#203c6b', whiteSpace: 'nowrap' }}>
            <Type text="Tue  8:00am   138/86   134/84   pulse 72" at={t} cps={11} />
          </div>
        </IndexCard>
      </Appear>
      <div style={{ display: 'flex', gap: 18, marginTop: 40 }}>
        {['Date', 'Time', 'Reading 1', 'Reading 2', 'Pulse'].map((x, i) => (
          <Appear key={x} at={t + 10 + i * 18}><Chip bg={C.sand} color={C.ink}>{x}</Chip></Appear>
        ))}
      </div>
      <Appear at={at('One line')} style={{ marginTop: 30 }}><Title size={56} color={C.teal}>One line. Done.</Title></Appear>
    </Stage>
  )
}

export const Pattern: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const { dur } = useScene()
  const draw = ease(f, 6, Math.min(dur, 160))
  const pts = Array.from({ length: 60 }, (_, i) => {
    const x = 40 + i * 20
    const y = 220 - Math.sin(i / 3.2) * 55 - Math.sin(i * 1.7) * 18 - (i > 18 && i < 24 ? 70 : 0)
    return [x, y]
  })
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')
  const week = at('a week of morning and evening readings')
  return (
    <Stage>
      <Appear at={0}><Title size={60}>One reading tells you <Hi>very little.</Hi></Title></Appear>
      <Appear at={0} style={{ marginTop: 30 }}>
        <div style={{ ...card, padding: 20, width: 1300 }}>
          <svg width={1260} height={360}>
            <line x1={30} y1={300} x2={1240} y2={300} stroke={C.line} strokeWidth={3} />
            <path d={d} fill="none" stroke={C.coral} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={2400} strokeDashoffset={2400 * (1 - draw)} />
            {[['rushed', 21], ['cross', 33], ['coffee', 46]].map(([t, i]) => (
              <g key={t as string} opacity={draw > (i as number) / 60 ? 1 : 0}>
                <circle cx={pts[i as number][0]} cy={pts[i as number][1]} r={12} fill={C.coral} />
                <text x={pts[i as number][0]} y={pts[i as number][1] - 26} textAnchor="middle" fontFamily={BODY} fontWeight={700} fontSize={30} fill={C.coralInk}>{t}</text>
              </g>
            ))}
          </svg>
        </div>
      </Appear>
      <Appear at={week} style={{ marginTop: 30 }}><Chip icon="calendar" size={36}>A week of readings = a pattern your doctor can use</Chip></Appear>
    </Stage>
  )
}

export const Bands: React.FC = () => {
  const at = useAt()
  const aha = at('American Heart Association chart')
  const nhs = at('In the UK')
  const doc = at('different target')
  return (
    <Stage>
      <Appear at={0}><Title size={62}>What do the numbers mean?</Title></Appear>
      <div style={{ display: 'flex', gap: 30, marginTop: 44 }}>
        <Appear at={aha} from="up">
          <div style={{ ...card, width: 560, padding: 36 }}>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.ink2 }}>AMERICAN HEART ASSOCIATION</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 90, fontWeight: 600, color: C.ok, marginTop: 10 }}>&lt; 120/80</div>
            <Chip bg={C.okTint} color={C.ok}>normal</Chip>
          </div>
        </Appear>
        <Appear at={nhs} from="up">
          <div style={{ ...card, width: 560, padding: 36 }}>
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, color: C.ink2 }}>NHS (UK), HOME READING</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 90, fontWeight: 600, color: C.coralInk, marginTop: 10 }}>135/85 +</div>
            <Chip bg={C.coralTint} color={C.coralInk}>high</Chip>
          </div>
        </Appear>
      </div>
      <Appear at={doc} style={{ marginTop: 40 }}><Chip icon="stethoscope" bg={C.teal} color="#fff" size={36}>Your doctor’s target? Use theirs.</Chip></Appear>
    </Stage>
  )
}

export const CheckMonitor: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={62}>One more tip</Title></Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40, marginTop: 40 }}>
        <Appear at={at('take your monitor with you')} from="left"><div style={{ ...card, padding: 30, textAlign: 'center' }}><Token name="heart" size={150} /><div style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 600, marginTop: 14 }}>Your monitor</div></div></Appear>
        <Appear at={at('check it against theirs')} from="scale"><div style={{ fontFamily: DISPLAY, fontSize: 90, color: C.coral }}>⇄</div></Appear>
        <Appear at={at('check it against theirs', 6)} from="right"><div style={{ ...card, padding: 30, textAlign: 'center' }}><Token name="stethoscope" size={150} bg={C.sand} /><div style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 600, marginTop: 14 }}>The surgery’s</div></div></Appear>
        <Appear at={at('trust every number')} from="scale"><Token name="check" size={170} bg={C.ok} color="#fff" /></Appear>
      </div>
    </Stage>
  )
}

export const RedRule: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const pulse = 1 + Math.sin(f / 5) * 0.03
  const steps: [string, string][] = [
    ['Sit quietly, measure again', 'measure again'],
    ['Still that high? Contact your doctor right away', 'contact your doctor right away'],
  ]
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 50, alignItems: 'center' }}>
        <Appear at={at('above 180 over 120')} from="scale">
          <div style={{ width: 400, height: 400, borderRadius: '50%', background: C.alert, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', transform: `scale(${pulse})`, boxShadow: '0 0 0 18px rgba(159,29,29,.15)' }}>
            <div><div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 34 }}>ABOVE</div><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 92, lineHeight: 1 }}>180/120</div></div>
          </div>
        </Appear>
        <div style={{ width: 880 }}>
          {steps.map(([t, ph], i) => (
            <Appear key={t} at={at(ph)} from="left" style={{ marginBottom: 18 }}>
              <div style={{ ...card, padding: '20px 26px', fontFamily: BODY, fontWeight: 700, fontSize: 36 }}>{i + 1}. {t}</div>
            </Appear>
          ))}
          <Appear at={at('chest pain')}>
            <div style={{ ...card, padding: '22px 26px', background: C.alertTint, border: `3px solid ${C.alert}` }}>
              <div style={{ fontFamily: BODY, fontSize: 30, color: C.alert, fontWeight: 700 }}>+ chest pain · short of breath · weakness · numbness · trouble speaking · vision change</div>
              <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                <Appear at={at('call 911')}><Chip icon="phone" bg={C.alert} color="#fff" size={34}>911 (US)</Chip></Appear>
                <Appear at={at('999 in the UK')}><Chip icon="phone" bg={C.alert} color="#fff" size={34}>999 (UK)</Chip></Appear>
                <Appear at={at("Don't wait")}><Chip bg="#fff" color={C.alert} size={34}>Don’t wait.</Chip></Appear>
              </div>
            </div>
          </Appear>
        </div>
      </div>
    </Stage>
  )
}

/* ---------------- technique 3: list, tick, count ---------------- */

export const LTCSteps: React.FC = () => {
  const at = useAt()
  const s: [string, string, string][] = [['List', 'note', 'List'], ['Tick', 'check', 'tick'], ['Count', 'calendar', 'count']]
  return (
    <Stage>
      <Appear at={0}><Title size={66}>For medicines, <Hi>the order matters.</Hi></Title></Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 60 }}>
        {s.map(([t, ic, ph], i) => (
          <React.Fragment key={t}>
            <Appear at={at(ph, 0) + i * 4} from="scale">
              <div style={{ ...card, width: 340, padding: 34, textAlign: 'center' }}>
                <Token name={ic} size={130} bg={[C.mint, C.okTint, C.amberTint][i]} color={[C.teal, C.ok, C.amberInk][i]} />
                <div style={{ fontFamily: DISPLAY, fontSize: 70, fontWeight: 600, marginTop: 16 }}>{t}</div>
              </div>
            </Appear>
            {i < 2 ? <Appear at={at(ph) + 8} from="left"><Ic name="arrow" size={80} color={C.coral} /></Appear> : null}
          </React.Fragment>
        ))}
      </div>
    </Stage>
  )
}

export const MedList: React.FC = () => {
  const at = useAt()
  const rows: [string, string, string][] = [
    ['Amlodipine', '5 mg', 'Morning'],
    ['Metformin', '500 mg', 'Morning · Evening'],
    ['Atorvastatin', '20 mg', 'Bedtime'],
  ]
  const st = at('write one line for each medicine')
  return (
    <Stage>
      <Appear at={0}><Title size={60}>Step one: <Hi>list</Hi></Title></Appear>
      <Appear at={0} style={{ marginTop: 34 }}>
        <IndexCard width={1200} height={420} rotate={-1}>
          <div style={{ padding: '18px 50px 0', display: 'flex', fontFamily: BODY, fontWeight: 700, fontSize: 28, color: C.ink2, gap: 0 }}>
            <span style={{ width: 460 }}>NAME (as on the box)</span><span style={{ width: 240 }}>DOSE</span><span>WHEN</span>
          </div>
          <div style={{ padding: '26px 50px', fontFamily: HAND, fontSize: 56, color: '#203c6b', lineHeight: '59px' }}>
            {rows.map(([n, d, w], i) => (
              <div key={n} style={{ display: 'flex' }}>
                <span style={{ width: 460 }}><Type text={n} at={st + i * 30} cps={14} /></span>
                <span style={{ width: 240 }}><Type text={d} at={st + i * 30 + 14} cps={14} /></span>
                <span><Type text={w} at={st + i * 30 + 22} cps={18} /></span>
              </div>
            ))}
            <div style={{ display: 'flex' }}><Appear at={at('write a question mark')} from="scale"><span style={{ color: C.coral }}>with food?  ?  → ask the pharmacist</span></Appear></div>
          </div>
        </IndexCard>
      </Appear>
    </Stage>
  )
}

export const PillChart: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const tick = at('you tick the box straight away')
  const meds = ['Amlodipine', 'Metformin AM', 'Metformin PM', 'Atorvastatin']
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 50, alignItems: 'center' }}>
        <Appear at={0} from="left">
          <div style={{ ...card, padding: 26 }}>
            <div style={{ display: 'flex', marginLeft: 280 }}>
              {days.map((d, i) => <div key={i} style={{ width: 92, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 38, color: C.teal }}>{d}</div>)}
            </div>
            {meds.map((m, r) => (
              <div key={m} style={{ display: 'flex', alignItems: 'center', height: 92, borderTop: `2px solid ${C.line}` }}>
                <div style={{ width: 280, fontFamily: BODY, fontWeight: 700, fontSize: 30 }}>{m}</div>
                {days.map((_, c) => {
                  const k = c * 4 + r
                  const on = c < 3
                  return (
                    <div key={c} style={{ width: 92, height: 76, display: 'grid', placeItems: 'center', borderLeft: `1px dashed ${C.line}` }}>
                      {on ? <DrawTick at={tick + k * 3} size={60} /> : null}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Appear>
        <div style={{ width: 460 }}>
          <Appear at={0}><Title size={56}>Step two: <Hi>tick</Hi></Title></Appear>
          <Appear at={at('Not later')} style={{ marginTop: 26 }}><Chip icon="clock" bg={C.coralTint} color={C.coralInk}>Straight away. Not later.</Chip></Appear>
          <Appear at={at("You don't have to remember")} style={{ marginTop: 26 }}><Title size={48} color={C.teal}>No remembering. <br />You just look.</Title></Appear>
        </div>
      </div>
      <div style={{ position: 'absolute', right: 30, top: 10, opacity: f > at('Stick it on the fridge') ? 1 : 0 }}><Chip icon="fridge" bg={C.amberTint} color={C.amberInk}>On the fridge</Chip></div>
    </Stage>
  )
}

export const CountRule: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={60}>Step three: <Hi>count</Hi>, every Sunday</Title></Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 56, fontFamily: DISPLAY, fontWeight: 600, fontSize: 56 }}>
        <Appear at={at('count the tablets')}><div style={{ ...card, padding: '26px 34px' }}>tablets left</div></Appear>
        <Appear at={at('Divide by')}><span style={{ color: C.coral, fontSize: 90 }}>÷</span></Appear>
        <Appear at={at('Divide by')}><div style={{ ...card, padding: '26px 34px' }}>per day</div></Appear>
        <Appear at={at("That's how many days")}><span style={{ color: C.coral, fontSize: 90 }}>=</span></Appear>
        <Appear at={at("That's how many days")}><div style={{ ...card, padding: '26px 34px', background: C.mint }}>days left</div></Appear>
      </div>
      <Appear at={at('less than ten days')} style={{ marginTop: 50 }}><Chip icon="bell" bg={C.coral} color="#fff" size={40}>Less than 10 days? Order the refill that day.</Chip></Appear>
    </Stage>
  )
}

export const RefillMath: React.FC = () => {
  const at = useAt()
  const a = at('twenty-four tablets')
  const b = at('Ten tablets left')
  const eq = (n: number, d: number, r: number, t: number, good: boolean) => (
    <div style={{ ...card, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 26, fontFamily: DISPLAY, fontWeight: 600, fontSize: 84 }}>
      <CountUp to={n} at={t} dur={20} />
      <span style={{ color: C.coral }}>÷</span>2<span style={{ color: C.coral }}>=</span>
      <span style={{ color: good ? C.ok : C.alert }}><CountUp to={r} at={t + 20} dur={20} /> days</span>
      <Appear at={t + 44} from="scale">{good ? <Chip bg={C.okTint} color={C.ok} size={34}>fine this week</Chip> : <Chip icon="bell" bg={C.alert} color="#fff" size={34}>order today!</Chip>}</Appear>
    </div>
  )
  return (
    <Stage>
      <Appear at={0}><Title size={56}>Let’s walk through one</Title></Appear>
      <Appear at={a} style={{ marginTop: 40 }}><div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2, marginBottom: 12 }}>This Sunday · 2 a day</div>{eq(24, 2, 12, a, true)}</Appear>
      <Appear at={b} style={{ marginTop: 34 }}><div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2, marginBottom: 12 }}>Next Sunday</div>{eq(10, 2, 5, b, false)}</Appear>
      <Appear at={at('No more running out')} style={{ marginTop: 34 }}><Title size={54} color={C.teal}>No more running out on a Saturday.</Title></Appear>
    </Stage>
  )
}

export const Foundation: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const fancy = at('fancy pill box')
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 80, alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          {[['Count', 360, C.amberTint], ['Tick', 500, C.okTint], ['List', 660, C.teal]].map(([t, w, bg], i) => (
            <Appear key={t as string} at={[at('the count only works', 0), at("you can't tick", 6), at("you can't tick", 0)][i]} from="down" dist={80}>
              <div style={{ width: w as number, height: 120, background: bg as string, borderRadius: 20, display: 'grid', placeItems: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 60, color: i === 2 ? '#fff' : C.ink }}>{t}</div>
            </Appear>
          ))}
        </div>
        <div style={{ width: 600 }}>
          <Appear at={fancy}>
            <div style={{ ...card, padding: 30, display: 'flex', alignItems: 'center', gap: 20, position: 'relative' }}>
              <Token name="pill" size={100} bg={C.coralTint} color={C.coralInk} />
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36, paddingRight: 70 }}>Fancy pill box first, skip the list</div>
              <div style={{ position: 'absolute', right: 20, top: 20 }}><DrawCross at={fancy + 10} size={70} /></div>
            </div>
          </Appear>
          <Appear at={at('The list is the foundation')} style={{ marginTop: 40 }}><Title size={64}>The list is <Hi>the foundation.</Hi></Title></Appear>
          <div style={{ height: f > 0 ? 0 : 0 }} />
        </div>
      </div>
    </Stage>
  )
}

export const MedWarnings: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={64}>Where it goes wrong</Title></Appear>
      <div style={{ display: 'flex', gap: 30, marginTop: 44 }}>
        <Appear at={at('Ticking from memory')} from="up">
          <div style={{ ...card, width: 600, padding: 34 }}><Token name="moon" size={110} bg="#e6e4f5" color="#4b4a8a" /><div style={{ fontFamily: DISPLAY, fontSize: 46, fontWeight: 600, marginTop: 18 }}>Ticking from memory at the end of the day</div></div>
        </Appear>
        <Appear at={at('never, ever change a dose')} from="up">
          <div style={{ ...card, width: 600, padding: 34, border: `3px solid ${C.alert}`, background: C.alertTint }}><Token name="ban" size={110} bg="#fff" color={C.alert} /><div style={{ fontFamily: DISPLAY, fontSize: 46, fontWeight: 600, marginTop: 18, color: C.alert }}>Never change or skip a dose because of a chart</div></div>
        </Appear>
      </div>
      <Appear at={at('a question for your doctor or pharmacist')} style={{ marginTop: 34 }}><Chip icon="stethoscope" bg={C.teal} color="#fff" size={36}>Ask your doctor or pharmacist</Chip></Appear>
    </Stage>
  )
}
