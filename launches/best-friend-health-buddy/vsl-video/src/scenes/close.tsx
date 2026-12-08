import React from 'react'
import { useCurrentFrame } from 'remotion'
import { Appear, BODY, Buddy, C, Chip, CountUp, DISPLAY, DrawCross, DrawTick, HAND, Hi, Ic, IndexCard, MoodFace, Ring, Title, Token, Type, card, ease, useAt, useSpring } from '../lib'
import { Stage } from './hook'

/* ---------------- the reveal: three-line card ---------------- */

export const CardReveal: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const p = useSpring(at('Here it is'), 11)
  const l1 = at('Line one')
  const l2 = at('Line two')
  const l3 = at('Line three')
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        <div style={{ transform: `perspective(1600px) rotateY(${(1 - p) * 90}deg)`, opacity: p > 0.02 ? 1 : 0 }}>
          <IndexCard width={900} height={520} rotate={-2}>
            <div style={{ padding: '14px 40px', fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, color: C.coral }}>Before my appointment</div>
            <div style={{ padding: '22px 40px', fontFamily: HAND, fontSize: 46, lineHeight: '59px', color: '#203c6b' }}>
              <div><b>1.</b> <Type text="The one thing I most need help with" at={l1 + 6} cps={24} /></div>
              <div><b>2.</b> <Type text="What has changed (with numbers)" at={l2 + 6} cps={24} /></div>
              <div><b>3.</b> <Type text="My one question about medicines" at={l3 + 6} cps={24} /></div>
            </div>
          </IndexCard>
        </div>
        <div style={{ width: 420 }}>
          <Appear at={at('Here it is')}><Title size={78}>The <Hi>three-line</Hi> card</Title></Appear>
          <Appear at={at('take a small card')} style={{ marginTop: 26 }}><Chip icon="note">Before every appointment</Chip></Appear>
          <div style={{ marginTop: 30, opacity: f > 0 ? 1 : 0 }} />
        </div>
      </div>
    </Stage>
  )
}

export const CardExample: React.FC = () => {
  const at = useAt()
  const s = at('One: the dizziness')
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        <Appear at={0} from="scale">
          <IndexCard width={1000} height={520} rotate={1.5}>
            <div style={{ padding: '14px 40px', fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, color: C.coral }}>Tuesday, Dr Patel</div>
            <div style={{ padding: '22px 40px', fontFamily: HAND, fontSize: 44, lineHeight: '59px', color: '#203c6b' }}>
              <div><b>1.</b> <Type text="Dizziness in the mornings" at={s + 4} cps={20} /></div>
              <div><b>2.</b> <Type text="BP avg 142/88 this week. Dizzy 3 of 7" at={at('Two: blood pressure', 4)} cps={20} /></div>
              <div style={{ paddingLeft: 40 }}><Type text="mornings, when I stand up quickly" at={at('usually when I stood up', 4)} cps={20} /></div>
              <div><b>3.</b> <Type text="Could a tablet be making me dizzy?" at={at('Three: could one', 4)} cps={20} /></div>
            </div>
          </IndexCard>
        </Appear>
        <Appear at={at('the doctor knows exactly where to start')} from="scale" style={{ width: 340 }}>
          <Token name="stethoscope" size={170} bg={C.teal} color="#fff" />
          <Title size={44} style={{ marginTop: 20 }}>The doctor knows exactly where to start.</Title>
        </Appear>
      </div>
    </Stage>
  )
}

export const FirstMinute: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const hand = at('You hand it over')
  const m = at('in the very first minute')
  return (
    <Stage>
      <Appear at={0}><Title size={66}>The move that makes it work</Title></Appear>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60, marginTop: 50 }}>
        <div style={{ transform: `translateX(${ease(f, hand, hand + 30, -200, 160)}px) rotate(${ease(f, hand, hand + 30, -8, 4)}deg)` }}>
          <Appear at={0} from="left"><IndexCard width={420} height={260} /></Appear>
        </div>
        <Appear at={hand + 20} from="scale"><Token name="stethoscope" size={180} bg={C.sand} /></Appear>
        <Appear at={m} from="scale">
          <Ring p={ease(f, m, m + 60)} size={300} stroke={24} color={C.coral}>
            <div style={{ textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600 }}><div style={{ fontSize: 34, color: C.ink2 }}>first</div><div style={{ fontSize: 80, lineHeight: 1 }}>minute</div></div>
          </Ring>
        </Appear>
      </div>
      <Appear at={at('Before the doctor starts typing')} style={{ marginTop: 40 }}><Chip icon="clock" bg={C.coral} color="#fff" size={36}>Before the doctor starts typing</Chip></Appear>
    </Stage>
  )
}

export const Study: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const a = at('a hundred and twelve')
  const b = at('only about a third')
  const c = at('eleven seconds')
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 30 }}>
        <Appear at={a} from="up"><div style={{ ...card, width: 420, padding: 34, textAlign: 'center' }}><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 130, color: C.teal, lineHeight: 1 }}><CountUp to={112} at={a} dur={30} /></div><div style={{ fontFamily: BODY, fontSize: 34, marginTop: 10 }}>recorded appointments</div></div></Appear>
        <Appear at={b} from="up">
          <div style={{ ...card, width: 420, padding: 34, textAlign: 'center' }}>
            <svg width={190} height={190} viewBox="0 0 40 40" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="20" cy="20" r="15.9" fill="none" stroke={C.sand} strokeWidth={8} />
              <circle cx="20" cy="20" r="15.9" fill="none" stroke={C.coral} strokeWidth={8} strokeDasharray={`${ease(f, b, b + 30, 0, 36)} 100`} />
            </svg>
            <div style={{ fontFamily: BODY, fontSize: 32, marginTop: 6 }}>asked what <b>you</b> wanted to talk about: about <b>1 in 3</b></div>
          </div>
        </Appear>
        <Appear at={c} from="up"><div style={{ ...card, width: 420, padding: 34, textAlign: 'center', background: C.coralTint }}><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 130, color: C.coralInk, lineHeight: 1 }}><CountUp to={11} at={c} dur={20} />s</div><div style={{ fontFamily: BODY, fontSize: 34, marginTop: 10 }}>until the patient was usually interrupted</div></div></Appear>
      </div>
      <Appear at={at("Nobody's being rude")} style={{ marginTop: 34 }}><Title size={52}>Nobody’s being rude. <Hi>Ten minutes is just very short.</Hi></Title></Appear>
      <div style={{ marginTop: 22, fontFamily: BODY, fontSize: 24, color: C.ink2 }}>Source: Singh Ospina N, et al. J Gen Intern Med, 2019</div>
    </Stage>
  )
}

export const QuietDrive: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <Appear at={0} from="scale"><Buddy mood="proud" size={380} /></Appear>
        <div>
          <Appear at={0}><Title size={70}>The appointment starts with <Hi>your priorities.</Hi></Title></Appear>
          <Appear at={at('the drive home is a lot quieter')} style={{ marginTop: 34 }}><Chip icon="car" size={38}>…and the drive home is a lot quieter.</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

/* ---------------- the bridge: where the card stops working ---------------- */

export const Recap: React.FC = () => {
  const at = useAt()
  const items: [string, string, string][] = [['Kettle check-in', 'cup', 'The kettle check-in'], ['Two and two', 'heart', 'Two and two'], ['List, tick, count', 'pill', 'List, tick, count'], ['Three-line card', 'note', 'And the three-line card']]
  return (
    <Stage>
      <Appear at={0}><Title size={66}>Now you have <Hi>the whole method.</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 24, marginTop: 50 }}>
        {items.map(([t, ic, ph]) => (
          <Appear key={t} at={at(ph)} from="up">
            <div style={{ ...card, width: 320, padding: 28, textAlign: 'center' }}>
              <Token name={ic} size={110} />
              <div style={{ fontFamily: DISPLAY, fontSize: 38, fontWeight: 600, marginTop: 14 }}>{t}</div>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 10 }}><DrawTick at={at(ph, 8)} size={56} /></div>
            </div>
          </Appear>
        ))}
      </div>
      <Appear at={at('paper and a pen')} style={{ marginTop: 40 }}><Chip icon="pencil" size={36}>All of it works with paper and a pen</Chip></Appear>
    </Stage>
  )
}

export const WeekThree: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const w3 = at('around week three')
  const crack = ease(f, w3 + 10, w3 + 30)
  return (
    <Stage>
      <Appear at={0}><Title size={62}>Where the paper version <Hi>starts to slip</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 30, marginTop: 56 }}>
        {[1, 2, 3, 4].map((w) => (
          <Appear key={w} at={8 + w * 5} from="up">
            <div style={{ ...card, width: 300, height: 260, padding: 26, transform: w >= 3 ? `rotate(${crack * (w === 3 ? -6 : 4)}deg) translateY(${crack * 30}px)` : 'none', opacity: w >= 3 ? 1 - crack * 0.4 : 1 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 50, fontWeight: 600 }}>Week {w}</div>
              <div style={{ display: 'flex', gap: 8, marginTop: 30, flexWrap: 'wrap' }}>
                {Array.from({ length: 7 }).map((_, d) => {
                  const done = w < 3 || (w === 3 && d < 3 && crack < 0.5)
                  return <div key={d} style={{ width: 30, height: 30, borderRadius: '50%', background: done ? C.tealMid : C.sand }} />
                })}
              </div>
            </div>
          </Appear>
        ))}
      </div>
      <Appear at={at("four jobs that paper simply can't do")} style={{ marginTop: 50 }}><Title size={56}>Four jobs <Hi>paper can’t do for you.</Hi></Title></Appear>
    </Stage>
  )
}

function JobCard({ n, title, children, at }: { n: number; title: string; children: React.ReactNode; at: number }) {
  return (
    <Stage>
      <Appear at={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 120, height: 120, borderRadius: '50%', background: C.coral, color: '#fff', fontFamily: DISPLAY, fontWeight: 600, fontSize: 70, display: 'grid', placeItems: 'center' }}>{n}</div>
          <Title size={74}>Job {['one', 'two', 'three', 'four'][n - 1]}: <Hi>{title}</Hi></Title>
        </div>
      </Appear>
      <div style={{ marginTop: 50 }}>{children}</div>
      <div style={{ position: 'absolute', right: 0, top: 0 }}><Appear at={at} from="scale"><div style={{ border: `8px solid ${C.alert}`, color: C.alert, borderRadius: 20, padding: '10px 26px', fontFamily: DISPLAY, fontWeight: 600, fontSize: 46, transform: 'rotate(10deg)' }}>PAPER CAN’T</div></Appear></div>
    </Stage>
  )
}

export const JobSums: React.FC = () => {
  const at = useAt()
  const s = at('count every box')
  return (
    <JobCard n={1} title="the sums" at={at('Miss one Sunday')}>
      <div style={{ display: 'flex', gap: 20 }}>
        {[[28, 1], [42, 2], [15, 1], [56, 2], [20, 1]].map(([a, b], i) => (
          <Appear key={i} at={s + i * 6} from="up">
            <div style={{ ...card, padding: '24px 26px', fontFamily: HAND, fontSize: 54, color: '#203c6b' }}>{a} ÷ {b} = <span style={{ color: C.coral }}>?</span></div>
          </Appear>
        ))}
      </div>
      <Appear at={at('every single week')} style={{ marginTop: 34 }}><Chip icon="calendar" bg={C.amberTint} color={C.amberInk} size={36}>Five little sums, every single week</Chip></Appear>
    </JobCard>
  )
}

export const JobAverages: React.FC = () => {
  const at = useAt()
  const s = at('twenty-eight numbers')
  const nums = Array.from({ length: 28 }, (_, i) => `${128 + ((i * 7) % 19)}/${80 + ((i * 5) % 11)}`)
  return (
    <JobCard n={2} title="the averages" at={at('So the readings sit there')}>
      <div style={{ ...card, padding: 26, width: 1250, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10, fontFamily: HAND, fontSize: 40, color: '#203c6b' }}>
        {nums.map((n, i) => <Appear key={i} at={s + i} from="scale" dist={10}><span>{n}</span></Appear>)}
      </div>
      <Appear at={at('on the back of an envelope')} style={{ marginTop: 28 }}><div style={{ fontFamily: HAND, fontSize: 60, color: C.coralInk }}>+ + + + + … ÷ 28 = ???</div></Appear>
    </JobCard>
  )
}

export const JobRewrite: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const half = at('It takes half an hour')
  return (
    <JobCard n={3} title="the rewriting" at={at('when you\'re tired')}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <div style={{ position: 'relative', width: 520, height: 340 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Appear key={i} at={at('go back through two weeks') + i * 5} from="up" style={{ position: 'absolute', left: i * 22, top: i * 18 }}>
              <IndexCard width={420} height={240} rotate={-6 + i * 3} />
            </Appear>
          ))}
        </div>
        <Appear at={half} from="scale">
          <Ring p={ease(f, half, half + 50, 0, 0.5)} size={260} stroke={22} color={C.amber}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 60, textAlign: 'center', lineHeight: 1 }}>30<br /><span style={{ fontSize: 30 }}>minutes</span></div>
          </Ring>
        </Appear>
        <Appear at={at('the night before')} from="scale"><Chip icon="moon" bg="#e6e4f5" color="#4b4a8a" size={34}>the night before</Chip></Appear>
      </div>
    </JobCard>
  )
}

export const JobNobody: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const wet = at('the card gets wet')
  return (
    <JobCard n={4} title="nobody asks" at={at('very hard to restart')}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
        <Appear at={at("staying at your sister's")}><Chip icon="home" size={34}>away at your sister’s</Chip></Appear>
        <Appear at={at("you're poorly")}><Chip icon="heart" bg={C.coralTint} color={C.coralInk} size={34}>poorly</Chip></Appear>
        <Appear at={wet}>
          <div style={{ transform: `translateY(${ease(f, wet + 20, wet + 45, 0, 80)}px) rotate(${ease(f, wet + 20, wet + 45, 0, 40)}deg)`, opacity: 1 - ease(f, wet + 35, wet + 50) }}><IndexCard width={240} height={150} /></div>
        </Appear>
        <Appear at={wet + 20}><Token name="bin" size={130} bg={C.sand} color={C.ink2} /></Appear>
      </div>
      <Appear at={at('good morning, how are you today')} style={{ marginTop: 50 }}>
        <div style={{ ...card, padding: '26px 40px', display: 'inline-block', borderRadius: 60, opacity: 0.55, borderStyle: 'dashed' }}>
          <span style={{ fontFamily: HAND, fontSize: 64 }}>“Good morning, how are you today?”</span>
        </div>
        <div style={{ fontFamily: BODY, fontSize: 32, color: C.ink2, marginTop: 14 }}>…there’s no one to say it.</div>
      </Appear>
    </JobCard>
  )
}

export const NotYourFault: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <Appear at={0}><Title size={80}>None of that is <Hi>your fault.</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 22, marginTop: 50 }}>
        {['The sums', 'The averages', 'The rewriting', 'Nobody asks'].map((t, i) => (
          <Appear key={t} at={10 + i * 5}><div style={{ ...card, padding: '20px 28px', fontFamily: BODY, fontWeight: 700, fontSize: 36, display: 'flex', alignItems: 'center', gap: 12 }}><Ic name="x" size={36} color={C.coralInk} />{t}</div></Appear>
        ))}
      </div>
      <Appear at={at('So I built something')} style={{ marginTop: 60 }}><Title size={70} color={C.teal}>So I built something that does them.</Title></Appear>
    </Stage>
  )
}

/* ---------------- the offer ---------------- */

export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame()
  const p = useSpring(0, 10)
  return (
    <Stage wide style={{ alignItems: 'center' }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2
        const r = ease(f, 6, 40, 0, 520 + (i % 3) * 60)
        return <div key={i} style={{ position: 'absolute', left: 870 + Math.cos(a) * r, top: 360 + Math.sin(a) * r * 0.6, opacity: 1 - ease(f, 30, 60), fontSize: 50, color: [C.coral, C.tealMid, C.amber][i % 3] }}>♥</div>
      })}
      <div style={{ transform: `scale(${0.3 + 0.7 * p})` }}><Buddy mood="great" pose="cheer" size={420} /></div>
      <Appear at={10}><Title size={110} style={{ textAlign: 'center' }}>Best Friend <Hi>Health Buddy</Hi></Title></Appear>
    </Stage>
  )
}

function Phone({ children, w = 470, h = 700 }: { children: React.ReactNode; w?: number; h?: number }) {
  return (
    <div style={{ width: w, height: h, borderRadius: 60, background: C.ink, padding: 18, boxShadow: '0 40px 80px -40px rgba(0,0,0,.7)' }}>
      <div style={{ width: '100%', height: '100%', borderRadius: 44, background: C.cream, overflow: 'hidden', position: 'relative', padding: 30 }}>{children}</div>
    </div>
  )
}

export const AppCheckin: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const tap = at('How are you feeling')
  const streak = at('keeps your streak')
  const moods = ['great', 'good', 'okay', 'low', 'rough'] as const
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
        <Appear at={0} from="up">
          <Phone>
            <div style={{ display: 'flex', justifyContent: 'center' }}><Buddy mood={f > tap + 30 ? 'great' : 'good'} pose={f > streak ? 'cheer' : 'wave'} size={200} /></div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, textAlign: 'center', marginTop: 10 }}>How are you feeling today?</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 30 }}>
              {moods.map((m, i) => (
                <div key={m} style={{ borderRadius: '50%', padding: 4, border: i === 0 && f > tap + 26 ? `5px solid ${C.coral}` : '5px solid transparent', transform: i === 0 && f > tap + 20 && f < tap + 30 ? 'scale(.85)' : 'none' }}><MoodFace id={m} size={56} /></div>
              ))}
            </div>
            <div style={{ marginTop: 40, display: 'flex', justifyContent: 'center' }}>
              <Ring p={ease(f, streak, streak + 30, 0.6, 0.86)} size={170} stroke={16}>
                <div style={{ textAlign: 'center' }}><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 56, lineHeight: 1 }}>{f > streak + 20 ? 6 : 5}</div><div style={{ fontFamily: BODY, fontSize: 20 }}>day streak</div></div>
              </Ring>
            </div>
          </Phone>
        </Appear>
        <div style={{ width: 640 }}>
          <Appear at={0}><Title size={60}>Buddy asks the kettle questions <Hi>for you.</Hi></Title></Appear>
          <Appear at={at('one at a time')} style={{ marginTop: 24 }}><Chip icon="text">One at a time, big buttons</Chip></Appear>
          <Appear at={at('welcomes you back')} style={{ marginTop: 16 }}><Chip icon="heart" bg={C.coralTint} color={C.coralInk}>Missed a few days? Welcome back.</Chip></Appear>
          <Appear at={at('daily reminder in your own calendar')} style={{ marginTop: 16 }}><Chip icon="calendar" bg={C.amberTint} color={C.amberInk}>Daily calendar reminder, one tap</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

function JobsDone({ done }: { done: number[] }) {
  const at = useAt()
  return (
    <div style={{ display: 'flex', gap: 14 }}>
      {['The sums', 'The averages', 'The rewriting', 'Nobody asks'].map((t, i) => {
        const on = done.includes(i)
        return (
          <div key={t} style={{ ...card, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10, fontFamily: BODY, fontWeight: 700, fontSize: 28, background: on ? C.okTint : C.paper, borderColor: on ? C.ok : C.line }}>
            {on ? <DrawTick at={at("That's job", 4)} size={36} /> : <Ic name="clock" size={30} color={C.ink2} />}
            {t}
          </div>
        )
      })}
    </div>
  )
}

export const AppBP: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const rows: [string, string, string, string][] = [
    ['Mon am', '132/84', 'Stage 1 (AHA)', C.coralTint],
    ['Mon pm', '118/76', 'Normal', C.okTint],
    ['Tue am', '138/86', 'High (NHS)', C.coralTint],
    ['Tue pm', '124/78', 'Elevated', C.amberTint],
  ]
  const avg = at('weekly averages')
  return (
    <Stage>
      <JobsDone done={f > at("That's job two") ? [1, 3] : [3]} />
      <div style={{ display: 'flex', gap: 40, marginTop: 34, alignItems: 'center' }}>
        <Appear at={0} from="up">
          <div style={{ ...card, width: 760, padding: 30 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 42 }}>Blood pressure log</div>
            {rows.map(([d, r, b, bg], i) => (
              <Appear key={d} at={at('You type in your readings') + i * 6} from="left">
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '12px 0', borderBottom: `1px solid ${C.line}`, fontFamily: BODY, fontSize: 32 }}>
                  <span style={{ width: 160, color: C.ink2 }}>{d}</span><b style={{ width: 170 }}>{r}</b><span style={{ background: bg, borderRadius: 999, padding: '4px 18px', fontWeight: 700, fontSize: 26 }}>{b}</span>
                </div>
              </Appear>
            ))}
            <Appear at={avg} style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.mint, borderRadius: 20, padding: '16px 22px', fontFamily: BODY, fontSize: 34 }}>
                7-day average: <b style={{ fontFamily: DISPLAY, fontSize: 48 }}><CountUp to={128} at={avg} dur={25} />/<CountUp to={81} at={avg} dur={25} /></b>
              </div>
            </Appear>
          </div>
        </Appear>
        <div style={{ width: 520 }}>
          <Appear at={at('American Heart Association chart')}><Chip icon="heart">AHA or NHS chart, named</Chip></Appear>
          <Appear at={avg} style={{ marginTop: 16 }}><Chip icon="check" bg={C.okTint} color={C.ok}>Averages worked out for you</Chip></Appear>
          <Appear at={at('prints a tidy report')} style={{ marginTop: 16 }}><Chip icon="print" bg={C.amberTint} color={C.amberInk}>Prints a doctor report</Chip></Appear>
          <Appear at={at('No sums')} style={{ marginTop: 30 }}><Title size={64}>No sums.</Title></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const AppMeds: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const tick = at('tick each dose')
  const refill = at("the date you'll run out")
  return (
    <Stage>
      <JobsDone done={f > at("That's job one") ? [0, 1, 3] : [1, 3]} />
      <div style={{ display: 'flex', gap: 40, marginTop: 34, alignItems: 'center' }}>
        <Appear at={0} from="up">
          <div style={{ ...card, width: 760, padding: 30 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 42 }}>Today’s medicines</div>
            {[['Morning', 'Blood pressure tablet'], ['Morning', 'Diabetes tablet'], ['Bedtime', 'Cholesterol tablet']].map(([t, n], i) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '14px 0', borderBottom: `1px solid ${C.line}`, fontFamily: BODY, fontSize: 32 }}>
                <div style={{ width: 64, height: 64, borderRadius: 18, border: `3px solid ${C.tealMid}`, display: 'grid', placeItems: 'center', background: f > tick + i * 12 + 6 ? C.tealMid : '#fff' }}>{f > tick + i * 12 + 6 ? <Ic name="check" size={44} color="#fff" stroke={3} /> : null}</div>
                <span style={{ width: 150, color: C.ink2 }}>{t}</span><b>{n}</b>
              </div>
            ))}
            <Appear at={refill} style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: C.amberTint, borderRadius: 20, padding: '16px 22px', fontFamily: BODY, fontSize: 32, fontWeight: 700, color: C.amberInk }}><Ic name="bell" size={40} color={C.amberInk} />Runs out in 9 days. Order this week.</div>
            </Appear>
          </div>
        </Appear>
        <div style={{ width: 520 }}>
          <Appear at={at('list your medicines once')}><Chip icon="note">List once</Chip></Appear>
          <Appear at={tick} style={{ marginTop: 16 }}><Chip icon="check" bg={C.okTint} color={C.ok}>Tick with a tap</Chip></Appear>
          <Appear at={refill} style={{ marginTop: 16 }}><Chip icon="calendar" bg={C.amberTint} color={C.amberInk}>Refill date worked out</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const AppVisit: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const pull = at('It pulls in your recent readings')
  const pieces: [string, string, number][] = [['BP avg 128/81', 'heart', 0], ['3 medicines', 'pill', 8], ['2 flagged notes', 'note', 16]]
  return (
    <Stage>
      <JobsDone done={f > at("That's job three") ? [0, 1, 2, 3] : [0, 1, 3]} />
      <div style={{ display: 'flex', gap: 50, marginTop: 34, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {pieces.map(([t, ic, d]) => (
            <div key={t} style={{ transform: `translateX(${ease(f, pull + d + 20, pull + d + 40, 0, 300)}px)`, opacity: 1 - ease(f, pull + d + 30, pull + d + 42) }}>
              <Appear at={pull + d}><Chip icon={ic} size={34}>{t}</Chip></Appear>
            </div>
          ))}
        </div>
        <Appear at={0} from="up">
          <div style={{ width: 640, height: 640, background: '#fff', borderRadius: 12, boxShadow: '0 30px 60px -30px rgba(0,0,0,.5)', padding: 40 }}>
            <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 40 }}>My visit sheet</div>
            <div style={{ height: 6, width: 120, background: C.coral, borderRadius: 3, margin: '12px 0 20px' }} />
            {['1. The dizziness in the mornings', '2. BP avg 128/81, dizzy 3 of 7', '3. Could a tablet cause this?'].map((t, i) => (
              <Appear key={t} at={at('puts your priorities first') + i * 8}><div style={{ fontFamily: BODY, fontSize: 30, fontWeight: 700, padding: '8px 0' }}>{t}</div></Appear>
            ))}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} style={{ height: 14, width: `${90 - (i % 3) * 15}%`, background: C.sand, borderRadius: 7, marginTop: 18, opacity: f > pull + 40 + i * 4 ? 1 : 0 }} />
            ))}
          </div>
        </Appear>
        <Appear at={at('print and hand over')} from="scale"><Token name="print" size={140} bg={C.amberTint} color={C.amberInk} /></Appear>
      </div>
    </Stage>
  )
}

export const FourMore: React.FC = () => {
  const at = useAt()
  const t: [string, string, string][] = [['Daily health journal', 'book', 'health journal'], ['Fridge emergency sheet', 'fridge', 'fridge emergency sheet'], ['Home safety & fall-risk', 'home', 'home safety'], ['Waist & height check', 'tape', 'waist and height check']]
  return (
    <Stage>
      <Appear at={0}><Title size={62}>Plus <Hi>four more tools</Hi></Title></Appear>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 40, width: 1200 }}>
        {t.map(([n, ic, ph]) => (
          <Appear key={n} at={at(ph)} from="up"><div style={{ ...card, padding: 26, display: 'flex', alignItems: 'center', gap: 22 }}><Token name={ic} size={96} /><span style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 40 }}>{n}</span></div></Appear>
        ))}
      </div>
      <Appear at={at('large-print paper version')} style={{ marginTop: 34 }}><Chip icon="print" bg={C.amberTint} color={C.amberInk} size={34}>+ large-print paper versions to print</Chip></Appear>
    </Stage>
  )
}

export const Badges: React.FC = () => {
  const at = useAt()
  const b: [string, string, string][] = [['Big text', 'text', 'Big text'], ['No app to download', 'download', 'No app'], ['No account, no password', 'lock', 'No account'], ['Stays on your device', 'device', 'stays on your own device']]
  return (
    <Stage>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26, width: 1260 }}>
        {b.map(([t, ic, ph]) => (
          <Appear key={t} at={at(ph)} from="scale"><div style={{ ...card, padding: 34, display: 'flex', alignItems: 'center', gap: 26 }}><Token name={ic} size={120} bg={C.teal} color="#fff" /><span style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 50 }}>{t}</span></div></Appear>
        ))}
      </div>
    </Stage>
  )
}

export const Disclaimer: React.FC = () => {
  const at = useAt()
  const lines: [string, string][] = [['A tracker and a reminder', 'a tracker and a reminder'], ['Not medical advice', 'It is not medical advice'], ['Not a medical device', 'not a medical device'], ['Does not monitor your health', 'does not monitor your health']]
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
        <Appear at={0} from="scale"><Token name="shield" size={260} bg={C.mint} /></Appear>
        <div>
          {lines.map(([t, ph], i) => (
            <Appear key={t} at={at(ph)} from="left"><Title size={i === 0 ? 70 : 56} color={i === 0 ? C.teal : C.ink} style={{ marginBottom: 14 }}>{t}</Title></Appear>
          ))}
          <Appear at={at('Your doctor always has the final word')} style={{ marginTop: 20 }}><Chip icon="stethoscope" bg={C.teal} color="#fff" size={36}>Your doctor has the final word</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const Price: React.FC = () => {
  const at = useAt()
  const p = at('forty-seven dollars')
  const s = useSpring(p, 9)
  return (
    <Stage style={{ alignItems: 'center' }}>
      <Appear at={0}><Title size={64}>So what does it cost?</Title></Appear>
      <div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 300, color: C.teal, lineHeight: 1, transform: `scale(${s})`, marginTop: 20 }}>$47</div>
      <div style={{ display: 'flex', gap: 20, marginTop: 30 }}>
        <Appear at={at('One payment')}><Chip icon="check" size={36}>One payment</Chip></Appear>
        <Appear at={at('Not a subscription')}><Chip icon="x" bg={C.coralTint} color={C.coralInk} size={36}>No subscription</Chip></Appear>
        <Appear at={at('no monthly fee')}><Chip icon="calendar" bg={C.amberTint} color={C.amberInk} size={36}>No monthly fee, ever</Chip></Appear>
      </div>
    </Stage>
  )
}

export const Compare: React.FC = () => {
  const at = useAt()
  const a = at('smart pill dispenser')
  const b = at('This does the pills')
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 34 }}>
        <Appear at={a} from="up">
          <div style={{ ...card, width: 620, padding: 40 }}>
            <Token name="pill" size={110} bg={C.sand} color={C.ink2} />
            <div style={{ fontFamily: DISPLAY, fontSize: 48, fontWeight: 600, marginTop: 20 }}>Smart pill dispenser</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 64, fontWeight: 600, color: C.coralInk, marginTop: 14 }}>$200–300</div>
            <div style={{ fontFamily: BODY, fontSize: 34, color: C.ink2 }}>or $40–65 every month</div>
            <Appear at={at('all it does is the pills')} style={{ marginTop: 20 }}><Chip bg={C.coralTint} color={C.coralInk}>Pills only</Chip></Appear>
          </div>
        </Appear>
        <Appear at={b} from="up">
          <div style={{ ...card, width: 620, padding: 40, border: `4px solid ${C.tealMid}` }}>
            <Buddy mood="great" size={130} />
            <div style={{ fontFamily: DISPLAY, fontSize: 48, fontWeight: 600, marginTop: 10 }}>Best Friend Health Buddy</div>
            <div style={{ fontFamily: DISPLAY, fontSize: 64, fontWeight: 600, color: C.teal, marginTop: 14 }}>$47 once</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
              {['Pills', 'Blood pressure', 'Daily check-in', 'Doctor’s page'].map((t, i) => <Appear key={t} at={b + 10 + i * 6}><Chip bg={C.okTint} color={C.ok} size={28} icon="check">{t}</Chip></Appear>)}
            </div>
          </div>
        </Appear>
      </div>
    </Stage>
  )
}

export const Guarantee: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const s = useSpring(0, 10)
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
        <div style={{ transform: `scale(${s}) rotate(${(1 - s) * -30}deg)`, position: 'relative', width: 420, height: 420 }}>
          <svg width={420} height={420} viewBox="0 0 100 100" style={{ position: 'absolute', transform: `rotate(${f / 4}deg)` }}>
            {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={50 + Math.cos((i / 24) * Math.PI * 2) * 46} cy={50 + Math.sin((i / 24) * Math.PI * 2) * 46} r={5} fill={C.amber} />)}
            <circle cx="50" cy="50" r="45" fill={C.amber} />
          </svg>
          <div style={{ position: 'absolute', inset: 40, borderRadius: '50%', background: C.teal, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
            <div><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 130, lineHeight: 0.9 }}>30</div><div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 30, letterSpacing: 2 }}>DAY<br />MONEY-BACK</div></div>
          </div>
        </div>
        <div style={{ width: 760 }}>
          <Appear at={at('Use it for a full month')}><Title size={60}>Use it for <Hi>a full month.</Hi></Title></Appear>
          <Appear at={at('just reply to your receipt email')} style={{ marginTop: 26 }}><Chip icon="mail" size={36}>Not for you? Reply to your receipt email</Chip></Appear>
          <Appear at={at('No forms')} style={{ marginTop: 18 }}><Chip icon="check" bg={C.okTint} color={C.ok} size={36}>No forms. No hard feelings.</Chip></Appear>
          <Appear at={at('keep the paper versions')} style={{ marginTop: 18 }}><Chip icon="print" bg={C.amberTint} color={C.amberInk} size={36}>Keep the paper versions</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const Gift: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const open = at('It makes a thoughtful present')
  const lid = ease(f, open + 6, open + 26)
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 60, alignItems: 'center' }}>
        <div style={{ position: 'relative', width: 460, height: 520 }}>
          <div style={{ position: 'absolute', left: 110, top: 120 - lid * 120, opacity: lid }}><Buddy mood="great" pose="wave" size={240} /></div>
          <div style={{ position: 'absolute', left: 60, top: 300, width: 340, height: 210, background: C.coral, borderRadius: 16 }}><div style={{ position: 'absolute', left: 150, top: 0, bottom: 0, width: 40, background: C.amber }} /></div>
          <div style={{ position: 'absolute', left: 40, top: 250, width: 380, height: 70, background: C.coralInk, borderRadius: 14, transform: `translate(${-lid * 260}px, ${-lid * 60}px) rotate(${-lid * 35}deg)` }}><div style={{ position: 'absolute', left: 170, top: 0, bottom: 0, width: 40, background: C.amber }} /></div>
        </div>
        <div style={{ width: 760 }}>
          <Appear at={0}><Title size={60}>Watching for <Hi>Mum or Dad?</Hi></Title></Appear>
          <Appear at={at('worries from a distance')} style={{ marginTop: 24 }}><Chip icon="heart" bg={C.coralTint} color={C.coralInk} size={34}>For sons and daughters who worry from a distance</Chip></Appear>
          <Appear at={at('over a cup of tea')} style={{ marginTop: 16 }}><Chip icon="cup" size={34}>Set it up together over a cup of tea</Chip></Appear>
          <Appear at={at('about ten minutes')} style={{ marginTop: 16 }}><Chip icon="clock" bg={C.amberTint} color={C.amberInk} size={34}>About 10 minutes</Chip></Appear>
          <Appear at={at("there's an honest answer")} style={{ marginTop: 26 }}><Title size={44} color={C.teal}>“Have you been taking your tablets?” Now there’s an honest answer.</Title></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const CTA: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const pulse = 1 + Math.sin(f / 6) * 0.035
  return (
    <Stage style={{ alignItems: 'center' }}>
      <Appear at={0}><Title size={70} style={{ textAlign: 'center' }}>To get started…</Title></Appear>
      <Appear at={at('click the button')} from="scale" style={{ marginTop: 40 }}>
        <div style={{ transform: `scale(${pulse})`, background: C.coral, color: '#fff', borderRadius: 999, padding: '40px 90px', fontFamily: DISPLAY, fontWeight: 600, fontSize: 84, boxShadow: '0 30px 60px -20px rgba(236,106,79,.7)', display: 'flex', alignItems: 'center', gap: 30 }}>
          Get Buddy, $47 <Ic name="arrow" size={90} color="#fff" stroke={3} />
        </div>
      </Appear>
      <Appear at={at('just below this video')} style={{ marginTop: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontFamily: BODY, fontWeight: 700, fontSize: 44, color: C.teal }}>
          <div style={{ transform: `translateY(${Math.abs(Math.sin(f / 6)) * 20}px)` }}><Ic name="down" size={80} color={C.coral} stroke={3} /></div>
          The button is just below this video
        </div>
      </Appear>
      <Appear at={at('access straight after you pay')} style={{ marginTop: 30 }}><Chip icon="shield" size={32}>30-day money-back guarantee</Chip></Appear>
    </Stage>
  )
}

export const KettleClose: React.FC = () => {
  const at = useAt()
  return (
    <Stage style={{ alignItems: 'center' }}>
      <Appear at={0}><Title size={60} style={{ textAlign: 'center' }}>Whether you get it or not…</Title></Appear>
      <div style={{ display: 'flex', gap: 30, marginTop: 50 }}>
        <Appear at={at('put a card and a pen next to the kettle')} from="scale"><Token name="cup" size={200} bg={C.sand} /></Appear>
        <Appear at={at('put a card and a pen next to the kettle', 10)} from="scale"><IndexCard width={330} height={200} rotate={5} /></Appear>
      </div>
      <div style={{ display: 'flex', gap: 20, marginTop: 50 }}>
        <Appear at={at('Six questions')}><Chip size={44}>Six questions.</Chip></Appear>
        <Appear at={at('Sixty seconds')}><Chip size={44} bg={C.coralTint} color={C.coralInk}>Sixty seconds.</Chip></Appear>
      </div>
      <Appear at={at("That's where it starts")} style={{ marginTop: 40 }}><Title size={80}><Hi>That’s where it starts.</Hi></Title></Appear>
    </Stage>
  )
}

export const EndCard: React.FC = () => {
  return (
    <Stage wide style={{ alignItems: 'center' }}>
      <Appear at={0} from="scale"><Buddy mood="great" pose="wave" size={360} /></Appear>
      <Appear at={8}><Title size={86} style={{ textAlign: 'center' }}>Look after yourself.</Title></Appear>
      <Appear at={16} style={{ marginTop: 20 }}><div style={{ fontFamily: DISPLAY, fontWeight: 600, fontSize: 46, color: C.teal, textAlign: 'center' }}>Best Friend Health Buddy</div></Appear>
      <Appear at={24} style={{ marginTop: 26 }}><div style={{ fontFamily: BODY, fontSize: 26, color: C.ink2, textAlign: 'center', maxWidth: 1200 }}>A record-keeping and reminder kit. Not medical advice, not a medical device, and it does not monitor your health. Always follow your doctor’s advice. In an emergency call 911 (US) or 999 (UK).</div></Appear>
    </Stage>
  )
}
