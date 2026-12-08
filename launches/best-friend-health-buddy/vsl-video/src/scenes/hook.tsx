import React from 'react'
import { interpolate, useCurrentFrame } from 'remotion'
import { Appear, BODY, Buddy, C, Chip, DISPLAY, DrawCross, HAND, Hi, Ic, IndexCard, Strike, Title, Token, card, ease, useAt, useSpring } from '../lib'

export const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; wide?: boolean }> = ({ children, style, wide }) => (
  <div style={{ position: 'absolute', left: 90, top: 60, width: wide ? 1740 : 1400, height: 800, display: 'flex', flexDirection: 'column', justifyContent: 'center', ...style }}>{children}</div>
)

/* Car outside the surgery, the thought arrives too late. */
export const CarPark: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const think = at('you remember')
  const sway = Math.sin(f / 40) * 4
  return (
    <Stage>
      <div style={{ position: 'relative', height: 760 }}>
        {/* building */}
        <Appear at={0} from="up" style={{ position: 'absolute', left: 40, top: 70 }}>
          <div style={{ width: 640, height: 520, background: C.paper, border: `3px solid ${C.line}`, borderRadius: 24, position: 'relative', boxShadow: '0 30px 60px -40px rgba(0,0,0,.4)' }}>
            <div style={{ position: 'absolute', top: -46, left: 120, right: 120, height: 80, background: C.teal, borderRadius: 18, color: '#fff', fontFamily: DISPLAY, fontWeight: 600, fontSize: 44, display: 'grid', placeItems: 'center' }}>Doctor’s Surgery</div>
            {[0, 1, 2].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <div key={`${r}${c}`} style={{ position: 'absolute', left: 50 + c * 140, top: 80 + r * 120, width: 100, height: 80, borderRadius: 10, background: C.mint }} />
              )),
            )}
            <div style={{ position: 'absolute', left: 260, bottom: 0, width: 120, height: 150, borderRadius: '16px 16px 0 0', background: C.tealMid }} />
            <div style={{ position: 'absolute', left: 290, bottom: 158, width: 60, height: 60, borderRadius: 10, background: C.coral, color: '#fff', fontSize: 48, fontWeight: 700, display: 'grid', placeItems: 'center', fontFamily: BODY }}>+</div>
          </div>
        </Appear>
        {/* car */}
        <Appear at={8} from="right" dist={300} style={{ position: 'absolute', left: 620, top: 430 }}>
          <svg width={620} height={300} viewBox="0 0 620 300" style={{ transform: `translateY(${sway * 0.2}px)` }}>
            <ellipse cx="310" cy="285" rx="280" ry="14" fill="rgba(0,0,0,.12)" />
            <path d="M40 210 Q40 150 110 140 L190 80 Q210 62 250 62 L400 62 Q440 62 465 90 L520 140 Q590 150 590 210 L590 240 L40 240 Z" fill={C.coral} />
            <path d="M215 92 L255 82 L330 82 L330 140 L170 140 Z" fill={C.mint} />
            <path d="M350 82 L410 82 Q430 82 450 104 L480 140 L350 140 Z" fill={C.mint} />
            <circle cx="390" cy="118" r="20" fill={C.ink} opacity={0.8} />
            <rect x="370" y="134" width="44" height="10" rx="5" fill={C.ink} opacity={0.8} />
            <circle cx="160" cy="240" r="44" fill={C.ink} /><circle cx="160" cy="240" r="18" fill={C.sand} />
            <circle cx="470" cy="240" r="44" fill={C.ink} /><circle cx="470" cy="240" r="18" fill={C.sand} />
          </svg>
        </Appear>
        {/* late thought */}
        <Appear at={think} from="scale" style={{ position: 'absolute', left: 820, top: 70 }}>
          <div style={{ ...card, padding: '30px 40px', borderRadius: 60, maxWidth: 520 }}>
            <div style={{ fontFamily: HAND, fontSize: 62, color: C.ink, lineHeight: 1.05 }}>Oh no… I meant to ask about…</div>
          </div>
          <div style={{ position: 'absolute', left: 90, bottom: -50, width: 36, height: 36, borderRadius: '50%', background: C.paper, border: `2px solid ${C.line}` }} />
          <div style={{ position: 'absolute', left: 60, bottom: -90, width: 22, height: 22, borderRadius: '50%', background: C.paper, border: `2px solid ${C.line}` }} />
        </Appear>
      </div>
    </Stage>
  )
}

/* Half past ten, the pill box. */
export const PillBox: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const q = at('did I take it')
  const minute = ease(f, 0, 40, -60, 180)
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
        <Appear at={0} from="scale">
          <div style={{ width: 320, height: 320, borderRadius: '50%', background: C.paper, border: `12px solid ${C.teal}`, position: 'relative', boxShadow: '0 30px 60px -36px rgba(0,0,0,.5)' }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', left: 150, top: 10, width: 8, height: 26, background: C.ink2, borderRadius: 4, transformOrigin: '4px 140px', transform: `rotate(${i * 30}deg)` }} />
            ))}
            <div style={{ position: 'absolute', left: 151, top: 70, width: 14, height: 90, background: C.ink, borderRadius: 7, transformOrigin: '7px 90px', transform: `rotate(${305}deg)` }} />
            <div style={{ position: 'absolute', left: 153, top: 30, width: 10, height: 130, background: C.coral, borderRadius: 5, transformOrigin: '5px 130px', transform: `rotate(${minute}deg)` }} />
            <div style={{ position: 'absolute', left: 140, top: 140, width: 36, height: 36, borderRadius: '50%', background: C.ink }} />
          </div>
          <div style={{ textAlign: 'center', marginTop: 20, fontFamily: DISPLAY, fontSize: 52, fontWeight: 600, color: C.teal }}>10:30 am</div>
        </Appear>
        <div>
          <Appear at={10} from="up">
            <div style={{ display: 'flex', gap: 10 }}>
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                <div key={i} style={{ width: 110, height: 150, borderRadius: 18, background: i < 2 ? C.sand : C.mint, border: `3px solid ${C.tealMid}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: 12 }}>
                  <div style={{ fontFamily: DISPLAY, fontSize: 36, fontWeight: 600, color: C.teal }}>{d}</div>
                  {i >= 2 ? (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.coral }} />
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#fff', border: `2px solid ${C.line}` }} />
                    </div>
                  ) : <div style={{ height: 28 }} />}
                </div>
              ))}
            </div>
          </Appear>
          <Appear at={q} from="scale" style={{ marginTop: 60 }}>
            <Title size={110}>
              Did I take it<span style={{ display: 'inline-block', color: C.coral, transform: `rotate(${Math.sin(f / 6) * 10}deg)` }}>?</span>
            </Title>
          </Appear>
        </div>
      </div>
    </Stage>
  )
}

/* The quieter worry. */
export const Worry: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <Appear at={0} from="scale"><Buddy mood="low" size={380} /></Appear>
        <div>
          <Appear at={at('maybe I\'m not keeping')}><div style={{ fontFamily: HAND, fontSize: 84, color: C.ink2 }}>“Maybe I’m not keeping on top of it…”</div></Appear>
          <Appear at={at('maybe I\'m slipping')} style={{ marginTop: 30 }}><div style={{ fontFamily: HAND, fontSize: 110, color: C.coralInk }}>“Maybe I’m slipping.”</div></Appear>
        </div>
      </div>
    </Stage>
  )
}

/* Worry crossed out, three free techniques. */
export const Promise: React.FC = () => {
  const at = useAt()
  const chips: [string, string, string][] = [
    ['1', 'The kettle check-in', 'cup'],
    ['2', 'Two and two', 'heart'],
    ['3', 'List, tick, count', 'pill'],
  ]
  const three = at('three simple techniques')
  return (
    <Stage>
      <Appear at={0}>
        <Title size={84}>
          That worry is <span style={{ position: 'relative', display: 'inline-block' }}>mostly right<Strike at={at('mostly wrong', 4)} /></span>{' '}
          <Appear at={at('mostly wrong', 10)} from="scale" style={{ display: 'inline-block' }}><Hi>mostly wrong.</Hi></Appear>
        </Title>
      </Appear>
      <div style={{ display: 'flex', gap: 30, marginTop: 70 }}>
        {chips.map(([n, t, ic], i) => (
          <Appear key={n} at={three + i * 8} from="up">
            <div style={{ ...card, padding: 34, width: 400 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Token name={ic} size={90} />
                <div style={{ fontFamily: DISPLAY, fontSize: 70, fontWeight: 600, color: C.coral }}>{n}</div>
              </div>
              <div style={{ fontFamily: DISPLAY, fontSize: 44, fontWeight: 600, marginTop: 20 }}>{t}</div>
            </div>
          </Appear>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24, marginTop: 50 }}>
        <Appear at={at('tomorrow morning')}><Chip icon="sun" bg={C.amberTint} color={C.amberInk}>Start tomorrow morning</Chip></Appear>
        <Appear at={at('for free')}><Chip icon="star" bg={C.coralTint} color={C.coralInk}>Free</Chip></Appear>
      </div>
    </Stage>
  )
}

/* A teaser of the three-line card. */
export const CardTeaser: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const blur = interpolate(f, [0, 60], [18, 10], { extrapolateRight: 'clamp' })
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 70 }}>
        <Appear at={0} from="scale">
          <div style={{ position: 'relative' }}>
            <IndexCard width={640} height={400} rotate={-4}>
              <div style={{ filter: `blur(${blur}px)`, padding: '90px 50px', fontFamily: HAND, fontSize: 50, lineHeight: '59px', color: C.ink }}>
                1. ————————<br />2. ——————————<br />3. ——————
              </div>
            </IndexCard>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: 150, height: 150, borderRadius: '50%', background: C.teal, display: 'grid', placeItems: 'center', boxShadow: '0 20px 40px -20px rgba(0,0,0,.6)' }}>
                <Ic name="lock" size={80} color="#fff" />
              </div>
            </div>
          </div>
        </Appear>
        <div style={{ maxWidth: 620 }}>
          <Appear at={at('three lines')}><Title size={80}>Three lines.</Title></Appear>
          <Appear at={at('one simple move')} style={{ marginTop: 20 }}><Title size={54} color={C.ink2}>One simple move at the start of the visit.</Title></Appear>
          <Appear at={at('stay for that one')} style={{ marginTop: 40 }}><Chip icon="clock" bg={C.coral} color="#fff" size={34}>Stay for this one</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

/* Paper version vs the version that remembers. */
export const HonestTeaser: React.FC = () => {
  const at = useAt()
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60, justifyContent: 'center' }}>
        <Appear at={0} from="left">
          <div style={{ textAlign: 'center' }}>
            <IndexCard width={420} height={280} rotate={-3} />
            <div style={{ fontFamily: DISPLAY, fontSize: 44, marginTop: 24, fontWeight: 600 }}>The paper version</div>
          </div>
        </Appear>
        <Appear at={at('stops working')} from="scale"><Ic name="arrow" size={130} color={C.coral} stroke={2.6} /></Appear>
        <Appear at={at('what I built')} from="right">
          <div style={{ textAlign: 'center' }}>
            <div style={{ ...card, width: 420, height: 280, display: 'grid', placeItems: 'center' }}><Buddy mood="great" pose="wave" size={240} /></div>
            <div style={{ fontFamily: DISPLAY, fontSize: 44, marginTop: 24, fontWeight: 600 }}>What I built to fix it</div>
          </div>
        </Appear>
      </div>
    </Stage>
  )
}

/* ---------------- section one ---------------- */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export const NormalWeek: React.FC = () => {
  const at = useAt()
  const mon = at('Monday')
  const tue = at('Tuesday you forget')
  const thu = at('By Thursday')
  return (
    <Stage>
      <Appear at={0}><Title size={64}>A normal week…</Title></Appear>
      <div style={{ display: 'flex', gap: 16, marginTop: 40 }}>
        {DAYS.map((d, i) => (
          <Appear key={d} at={4 + i * 3} from="up">
            <div style={{ ...card, width: 180, height: 420, padding: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, background: i === 0 ? C.paper : i < 4 ? '#fbf6ee' : C.cream }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 40, fontWeight: 600, color: C.teal }}>{d}</div>
              {i === 0 ? (
                <Appear at={mon} from="scale">
                  <div style={{ background: C.ink, color: '#7ef0c9', borderRadius: 14, padding: '12px 14px', fontFamily: 'monospace', fontSize: 34, textAlign: 'center' }}>138<br />86</div>
                  <div style={{ marginTop: 16, display: 'flex', justifyContent: 'center' }}><Ic name="pencil" size={54} color={C.ink2} /></div>
                </Appear>
              ) : null}
              {i === 1 ? <Appear at={tue} from="scale"><div style={{ fontFamily: HAND, fontSize: 120, color: C.coral }}>?</div></Appear> : null}
              {i === 3 ? (
                <Appear at={thu} from="scale">
                  <div style={{ background: C.sand, borderRadius: 40, padding: '20px 16px', fontFamily: HAND, fontSize: 40, textAlign: 'center' }}>“about 140… roughly?”</div>
                </Appear>
              ) : null}
            </div>
          </Appear>
        ))}
      </div>
    </Stage>
  )
}

export const PillsPile: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const sat = at('Saturday')
  const n = Math.min(5, 1 + Math.floor(Math.max(0, f - at('four or five')) / 6) * 1 + (f > at('maybe one at night') ? 1 : 0))
  const colors = [C.coral, C.tealMid, C.amber, '#8ea7e8', '#c58ad6']
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 30, alignItems: 'flex-end', height: 360 }}>
        {colors.slice(0, Math.max(1, n)).map((c, i) => (
          <Appear key={i} at={i === 0 ? 0 : at('maybe one at night') + (i - 1) * 6} from="scale">
            <svg width={170} height={260} viewBox="0 0 170 260">
              <rect x="20" y="40" width="130" height="210" rx="22" fill={c} />
              <rect x="10" y="10" width="150" height="50" rx="14" fill={C.ink} opacity={0.85} />
              <rect x="38" y="110" width="94" height="80" rx="10" fill="#fff" opacity={0.9} />
            </svg>
          </Appear>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24, marginTop: 40 }}>
        <Appear at={at('some with food')}><Chip icon="cup">With food</Chip></Appear>
        <Appear at={at('some without')}><Chip icon="ban" bg={C.coralTint} color={C.coralInk}>Without</Chip></Appear>
        <Appear at={sat}>
          <div style={{ transform: `rotate(${f > sat ? Math.sin((f - sat) / 2) * 4 * Math.max(0, 1 - (f - sat) / 40) : 0}deg)` }}>
            <Chip icon="calendar" bg={C.alertTint} color={C.alert}>Runs out on a Saturday</Chip>
          </div>
        </Appear>
      </div>
    </Stage>
  )
}

export const Appointment: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const ten = at('Ten minutes')
  const p = ease(f, ten, ten + 90)
  return (
    <Stage>
      <div style={{ display: 'flex', gap: 70, alignItems: 'center' }}>
        <Appear at={ten} from="scale">
          <div style={{ position: 'relative', width: 300, height: 300 }}>
            <svg width={300} height={300} style={{ transform: 'rotate(-90deg)' }}>
              <circle cx={150} cy={150} r={130} stroke={C.sand} strokeWidth={26} fill="none" />
              <circle cx={150} cy={150} r={130} stroke={C.coral} strokeWidth={26} fill="none" strokeDasharray={817} strokeDashoffset={817 * p} strokeLinecap="round" />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: DISPLAY, fontSize: 86, fontWeight: 600 }}>10:00</div>
          </div>
        </Appear>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <Appear at={at('how things have been')} from="left"><div style={{ ...card, padding: '24px 36px', fontFamily: BODY, fontSize: 46, background: C.mint }}><b>Doctor:</b> “How have things been?”</div></Appear>
          <Appear at={at('mind goes blank')} from="left"><div style={{ ...card, padding: '24px 36px', fontFamily: HAND, fontSize: 60, color: C.ink2 }}>…………</div></Appear>
          <Appear at={at('You say fine')} from="left"><div style={{ ...card, padding: '24px 36px', fontFamily: BODY, fontSize: 46 }}><b>You:</b> “Fine, thanks.”</div></Appear>
          <Appear at={at('And in the car')} from="left"><Chip icon="car" bg={C.coralTint} color={C.coralInk} size={36}>…and in the car, you remember.</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const YouKnow: React.FC = () => {
  const at = useAt()
  const items: [string, string, string][] = [['Drink water', 'water', 'Drink water'], ['Take the tablets', 'pill', 'Take the tablets'], ['Walk a little', 'walk', 'Walk a little'], ['Check your blood pressure', 'heart', 'Check your blood pressure']]
  return (
    <Stage>
      <Appear at={0}><Title size={70}>Not about how clever you are, <Hi>or how much you care.</Hi></Title></Appear>
      <Appear at={at('You know what to do')} style={{ marginTop: 40 }}><Title size={50} color={C.ink2}>You already know what to do:</Title></Appear>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, marginTop: 28, width: 1100 }}>
        {items.map(([t, ic, ph]) => (
          <Appear key={t} at={at(ph)} from="left">
            <div style={{ ...card, padding: 22, display: 'flex', alignItems: 'center', gap: 22 }}><Token name={ic} size={76} /><span style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40 }}>{t}</span></div>
          </Appear>
        ))}
      </div>
      <Appear at={at('a hundred times')} from="scale" style={{ position: 'absolute', right: 0, top: 330 }}>
        <div style={{ width: 230, height: 230, borderRadius: '50%', background: C.coral, color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: DISPLAY, fontWeight: 600, fontSize: 40, transform: 'rotate(8deg)', lineHeight: 1 }}>heard it<br /><span style={{ fontSize: 86 }}>100×</span></div>
      </Appear>
    </Stage>
  )
}

export const ItsTheDay: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  const ring = at("They don't ring")
  return (
    <Stage>
      <Appear at={0}><Title size={110}>It’s not you.</Title></Appear>
      <Appear at={at("It's the day")}><Title size={110}><Hi>It’s the day.</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 60, marginTop: 60, alignItems: 'center' }}>
        <Appear at={ring} from="scale">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, transform: `rotate(${Math.sin(f / 1.6) * 8}deg)` }}><Token name="phone" size={130} bg={C.coralTint} color={C.coralInk} /><span style={{ fontFamily: DISPLAY, fontSize: 52, fontWeight: 600 }}>RING!</span></div>
        </Appear>
        <Appear at={ring + 15} from="scale">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: 0.75 }}><Token name="heart" size={130} /><span style={{ fontFamily: BODY, fontSize: 40, color: C.ink2 }}>(health things are quiet)</span></div>
        </Appear>
      </div>
      <Appear at={at('nobody notices')} style={{ marginTop: 40 }}><Title size={46} color={C.ink2}>They slide a little at a time, and nobody notices.</Title></Appear>
    </Stage>
  )
}

export const WHOQuote: React.FC = () => {
  const at = useAt()
  const f = useCurrentFrame()
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <Appear at={0} from="scale">
          <div style={{ transform: `rotate(${f / 6}deg)` }}><Ic name="globe" size={280} color={C.tealMid} stroke={1.4} /></div>
        </Appear>
        <div>
          <Appear at={at('World Health Organization')}>
            <div style={{ ...card, padding: '44px 54px', maxWidth: 900 }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 66, fontWeight: 600, lineHeight: 1.12 }}>“A massive, <Hi>world-wide</Hi> problem.”</div>
              <div style={{ fontFamily: BODY, fontSize: 30, color: C.ink2, marginTop: 22 }}>World Health Organization, 2003 — on people not taking medicine for long-term conditions</div>
            </div>
          </Appear>
          <Appear at={at('millions of sensible adults')} style={{ marginTop: 36 }}><Chip icon="user" size={34}>Millions of sensible adults, same busy day</Chip></Appear>
        </div>
      </div>
    </Stage>
  )
}

export const ThreeFixes: React.FC = () => {
  const at = useAt()
  const fixes: [string, string, string][] = [
    ['A daily habit', "that doesn't depend on memory", 'A daily habit'],
    ['A record', 'you can trust', 'A record you can trust'],
    ['One page', 'for the doctor', 'And one page'],
  ]
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <Appear at={0}><div style={{ position: 'relative', display: 'inline-block' }}><Title size={60} color={C.ink2}>More information</Title><Strike at={at('another leaflet', 0)} /></div></Appear>
        <Appear at={at('another leaflet')} from="scale"><DrawCross at={at('another leaflet', 4)} size={90} /></Appear>
      </div>
      <Appear at={at('three small things')} style={{ marginTop: 40 }}><Title size={78}>The fix is <Hi>three small things.</Hi></Title></Appear>
      <div style={{ display: 'flex', gap: 28, marginTop: 50 }}>
        {fixes.map(([a, b, ph], i) => (
          <Appear key={a} at={at(ph)} from="up">
            <div style={{ ...card, width: 420, padding: 36, borderTop: `14px solid ${[C.tealMid, C.coral, C.amber][i]}` }}>
              <div style={{ fontFamily: DISPLAY, fontSize: 56, fontWeight: 600 }}>{a}</div>
              <div style={{ fontFamily: BODY, fontSize: 36, color: C.ink2, marginTop: 8 }}>{b}</div>
            </div>
          </Appear>
        ))}
      </div>
    </Stage>
  )
}

export const ChapterCard: React.FC<{ kicker: string; title: string; icon: string; color?: string }> = ({ kicker, title, icon, color = C.coral }) => {
  const f = useCurrentFrame()
  const p = useSpring(0, 12)
  return (
    <Stage>
      <div style={{ display: 'flex', alignItems: 'center', gap: 60 }}>
        <div style={{ transform: `scale(${0.4 + 0.6 * p}) rotate(${(1 - p) * -40}deg)` }}><Token name={icon} size={300} bg={color} color="#fff" /></div>
        <div>
          <Appear at={4}><div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44, color, letterSpacing: 4, textTransform: 'uppercase' }}>{kicker}</div></Appear>
          <Appear at={10}><Title size={118} style={{ whiteSpace: 'nowrap' }}>{title}</Title></Appear>
          <div style={{ height: 14, background: color, borderRadius: 8, width: ease(f, 14, 40, 0, 700), marginTop: 18 }} />
        </div>
      </div>
    </Stage>
  )
}
