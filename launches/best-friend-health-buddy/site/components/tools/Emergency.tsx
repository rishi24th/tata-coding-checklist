'use client'

import { Icon } from '@/components/Icon'
import { dayKey, emergencyNumber, fmtFull } from '@/lib/health'
import { SLOTS, useBuddy, type Emergency as EmergencyT, type State } from '@/lib/store'
import { Disclaimer, ToolHead } from '@/components/tools/ui'

type Field = { key: keyof EmergencyT; label: string; hint?: string; long?: boolean }

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: 'About me',
    fields: [
      { key: 'fullName', label: 'Full name' },
      { key: 'dob', label: 'Date of birth', hint: 'e.g. 12 March 1952' },
      { key: 'address', label: 'Home address (optional)', long: true },
    ],
  },
  {
    title: 'My health',
    fields: [
      { key: 'conditions', label: 'Medical conditions', hint: 'e.g. high blood pressure, type 2 diabetes, atrial fibrillation', long: true },
      { key: 'allergies', label: 'Allergies', hint: 'Medicines, foods, latex. Write “none known” if none.', long: true },
      { key: 'medicines', label: 'Medicines and doses', long: true },
      { key: 'devices', label: 'Devices and aids', hint: 'e.g. pacemaker, hearing aids, glasses, walking stick', long: true },
    ],
  },
  {
    title: 'Who to call',
    fields: [
      { key: 'contact1Name', label: 'Emergency contact 1: name' },
      { key: 'contact1Rel', label: 'Relationship' },
      { key: 'contact1Phone', label: 'Phone number' },
      { key: 'contact2Name', label: 'Emergency contact 2: name' },
      { key: 'contact2Rel', label: 'Relationship' },
      { key: 'contact2Phone', label: 'Phone number' },
      { key: 'doctorName', label: 'My doctor or GP practice' },
      { key: 'doctorPhone', label: 'Doctor’s phone number' },
      { key: 'pharmacy', label: 'My pharmacy (name and phone)' },
      { key: 'hospital', label: 'Preferred hospital (optional)' },
    ],
  },
  {
    title: 'Good to know',
    fields: [
      { key: 'documents', label: 'Where important papers are kept', hint: 'e.g. living will or advance directive, in the blue folder in the hall drawer', long: true },
      { key: 'notes', label: 'Anything else', hint: 'e.g. I live alone; spare key with neighbour at number 14; my dog is called Bess', long: true },
    ],
  },
]

const cell = { border: '2px solid #1B2B29', borderRadius: 10, padding: '8px 10px', minHeight: 48 } as const
const lab = { fontSize: 11, fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: '0.04em', color: '#3D4F4C' }

function Sheet({ state }: { state: State }) {
  const e = state.emergency
  const call = emergencyNumber(state.settings.region)
  const box = (label: string, value: string, span = 1) => (
    <div style={{ ...cell, gridColumn: `span ${span}` }}>
      <div style={lab}>{label}</div>
      <div style={{ fontSize: 15, whiteSpace: 'pre-wrap' }}>{value || ' '}</div>
    </div>
  )
  return (
    <div>
      <div style={{ background: '#A93A22', color: '#fff', borderRadius: 12, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 600, letterSpacing: '0.02em' }}>EMERGENCY INFORMATION</div>
        <div style={{ fontSize: 15, fontWeight: 700, textAlign: 'right' }}>
          Emergency: call {call}
          <br />
          Updated {e && state.emergencyUpdated ? fmtFull(state.emergencyUpdated) : fmtFull(dayKey())}
        </div>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 600, margin: '12px 0 2px' }}>{e.fullName || 'Name'}</div>
      <div style={{ fontSize: 16, marginBottom: 10 }}>
        {e.dob ? `Born ${e.dob}` : ''}
        {e.address ? ` · ${e.address}` : ''}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {box('Medical conditions', e.conditions, 2)}
        {box('Allergies', e.allergies, 2)}
        {box('Medicines and doses', e.medicines, 2)}
        {box('Devices and aids', e.devices)}
        {box('Where important papers are kept', e.documents)}
        {box('Emergency contact 1', [e.contact1Name, e.contact1Rel, e.contact1Phone].filter(Boolean).join(' · '))}
        {box('Emergency contact 2', [e.contact2Name, e.contact2Rel, e.contact2Phone].filter(Boolean).join(' · '))}
        {box('Doctor / GP practice', [e.doctorName, e.doctorPhone].filter(Boolean).join(' · '))}
        {box('Pharmacy', e.pharmacy)}
        {box('Preferred hospital', e.hospital)}
        {box('Anything else', e.notes)}
      </div>
      <p style={{ fontSize: 11.5, marginTop: 10 }}>
        Keep this on the fridge door or inside the front door. Check it every 3 months and whenever a medicine changes. Not a medical
        record: a quick guide for paramedics, carers and family. Best Friend Health Buddy.
      </p>
      <div style={{ breakBefore: 'page', pageBreakBefore: 'always', paddingTop: 10 }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Wallet cards: cut along the dashed lines, fold in half, keep one in your purse or wallet.</div>
        {[0, 1].map((n) => (
          <div key={n} style={{ border: '2px dashed #6F7F7B', borderRadius: 10, padding: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14, width: '85%' }}>
            <div>
              <div style={{ background: '#A93A22', color: '#fff', fontWeight: 700, padding: '4px 8px', borderRadius: 6 }}>IN CASE OF EMERGENCY</div>
              <div style={{ fontSize: 17, fontWeight: 700, marginTop: 6 }}>{e.fullName}</div>
              <div style={{ fontSize: 12 }}>{e.dob ? `Born ${e.dob}` : ''}</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>
                <strong>Conditions:</strong> {e.conditions}
              </div>
              <div style={{ fontSize: 12 }}>
                <strong>Allergies:</strong> {e.allergies}
              </div>
            </div>
            <div style={{ fontSize: 12 }}>
              <div>
                <strong>Medicines:</strong> {e.medicines}
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>Call:</strong> {[e.contact1Name, e.contact1Phone].filter(Boolean).join(' ')}
              </div>
              <div>
                <strong>Doctor:</strong> {[e.doctorName, e.doctorPhone].filter(Boolean).join(' ')}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Emergency() {
  const { state, update, print } = useBuddy()
  const e = state.emergency

  function set(key: keyof EmergencyT, value: string) {
    update((s) => ({ ...s, emergency: { ...s.emergency, [key]: value }, emergencyUpdated: dayKey() }))
  }

  function fillMeds() {
    const text = state.meds
      .map((m) => `${m.name}${m.dose ? ` ${m.dose}` : ''} (${m.slots.map((sl) => SLOTS.find((x) => x.id === sl)?.label.toLowerCase()).join(', ')})`)
      .join('; ')
    if (text) set('medicines', text)
  }

  const filled = Object.values(e).filter((v) => v.trim()).length

  return (
    <div>
      <ToolHead
        number="06"
        title="Fridge Emergency Info Sheet"
        mood="okay"
        intro="Fill this in once, print it, and stick it on the fridge door. If something happens, paramedics, carers and family can see what matters in seconds."
      />
      <p className="bf-note bf-info mt-6">
        Leave out ID numbers such as Social Security, Medicare or NHS numbers, and bank details. They are not needed on the fridge.
      </p>
      <div className="mt-6 space-y-6">
        {GROUPS.map((g) => (
          <fieldset key={g.title} className="bf-card p-5 sm:p-7">
            <legend className="sr-only">{g.title}</legend>
            <h3 className="bf-h3" aria-hidden="true">
              {g.title}
            </h3>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {g.fields.map((f) => (
                <div key={f.key} className={f.long ? 'md:col-span-2' : ''}>
                  <label htmlFor={`em-${f.key}`} className="bf-label">
                    {f.label}
                  </label>
                  {f.hint ? (
                    <p className="bf-hint -mt-1 mb-2" id={`em-${f.key}-hint`}>
                      {f.hint}
                    </p>
                  ) : null}
                  {f.long ? (
                    <textarea
                      id={`em-${f.key}`}
                      className="bf-field !min-h-[84px]"
                      value={e[f.key]}
                      aria-describedby={f.hint ? `em-${f.key}-hint` : undefined}
                      onChange={(ev) => set(f.key, ev.target.value)}
                    />
                  ) : (
                    <input
                      id={`em-${f.key}`}
                      className="bf-field"
                      value={e[f.key]}
                      inputMode={f.key.endsWith('Phone') ? 'tel' : undefined}
                      aria-describedby={f.hint ? `em-${f.key}-hint` : undefined}
                      onChange={(ev) => set(f.key, ev.target.value)}
                    />
                  )}
                  {f.key === 'medicines' && state.meds.length ? (
                    <button type="button" className="bf-btn-ghost bf-btn-sm mt-3" onClick={fillMeds}>
                      Fill in from my medicine list
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="bf-card mt-6 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
        <p className="text-[18px]" data-testid="em-filled">
          {filled} of {Object.keys(e).length} boxes filled. Saved on this device as you type.
        </p>
        <button type="button" className="bf-btn" onClick={() => print('Emergency information', <Sheet state={state} />)}>
          <Icon name="print" size={22} /> Print my fridge sheet and wallet cards
        </button>
      </div>
      <Disclaimer>
        <strong>This sheet helps people help you. It does not replace calling for help.</strong> In an emergency call{' '}
        {emergencyNumber(state.settings.region)}. Review the sheet every three months and whenever a medicine changes.
      </Disclaimer>
    </div>
  )
}
