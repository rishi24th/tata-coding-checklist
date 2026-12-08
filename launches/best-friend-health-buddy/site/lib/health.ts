// Plain, cited reference logic for the tools. This is a reading aid, not a diagnosis.

export type Region = 'us' | 'uk' | 'other'
export type BandSystem = 'aha' | 'nhs'
export type Level = 'ok' | 'info' | 'warn' | 'alert'

export function emergencyNumber(region: Region) {
  if (region === 'us') return '911'
  if (region === 'uk') return '999'
  return 'your local emergency number'
}

export function doctorWord(region: Region) {
  return region === 'uk' ? 'GP' : 'doctor'
}

export type BpResult = {
  code: string
  label: string
  level: Level
  message: string
  source: 'aha' | 'nhsHigh' | 'nhsLow'
  urgent: boolean
}

/** Category for one reading on the chosen chart. Severe and low checks apply on both charts. */
export function classifyBp(sys: number, dia: number, system: BandSystem, region: Region): BpResult {
  const call = emergencyNumber(region)
  const doc = doctorWord(region)
  if (sys > 180 || dia > 120) {
    return {
      code: 'severe',
      label: 'Very high: above 180/120',
      level: 'alert',
      urgent: true,
      source: 'aha',
      message: `Sit quietly for a few minutes and measure again. If it is still above 180/120, contact your ${doc} right away. If you have chest pain, shortness of breath, back pain, numbness or weakness, a change in vision or difficulty speaking, call ${call} now. Do not wait to see if it comes down.`,
    }
  }
  if (sys < 90 || dia < 60) {
    return {
      code: 'low',
      label: 'Low: under 90/60',
      level: 'warn',
      urgent: false,
      source: 'nhsLow',
      message: `Lower than 90/60. Many people feel fine at this level. If you feel dizzy, light-headed, faint, confused or generally unwell, contact your ${doc}. If you faint, or have chest pain, call ${call}.`,
    }
  }
  if (system === 'nhs') {
    if (sys >= 135 || dia >= 85) {
      return {
        code: 'nhs-high',
        label: 'High for a home reading (135/85 or more)',
        level: 'warn',
        urgent: false,
        source: 'nhsHigh',
        message: `The NHS counts 135/85 or more at home as high. One reading is not a diagnosis. Keep logging morning and evening, and share your log with your ${doc}, especially if it stays high.`,
      }
    }
    return {
      code: 'nhs-ok',
      label: 'Below the NHS home threshold',
      level: 'ok',
      urgent: false,
      source: 'nhsHigh',
      message: 'Below 135/85, the level the NHS treats as high for a home reading. Keep logging so your record stays complete.',
    }
  }
  if (sys >= 140 || dia >= 90) {
    return {
      code: 'stage2',
      label: 'High blood pressure, stage 2',
      level: 'warn',
      urgent: false,
      source: 'aha',
      message: `140/90 or more is stage 2 on the American Heart Association chart. One reading is not a diagnosis, but contact your ${doc}’s office about this and keep logging.`,
    }
  }
  if (sys >= 130 || dia >= 80) {
    return {
      code: 'stage1',
      label: 'High blood pressure, stage 1',
      level: 'warn',
      urgent: false,
      source: 'aha',
      message: `130-139 or 80-89 is stage 1 on the American Heart Association chart. Keep logging and share your readings with your ${doc} at your next visit.`,
    }
  }
  if (sys >= 120) {
    return {
      code: 'elevated',
      label: 'Elevated',
      level: 'info',
      urgent: false,
      source: 'aha',
      message: `120-129 with the bottom number under 80 is “elevated” on the American Heart Association chart. Keep logging and mention it at your next visit.`,
    }
  }
  return {
    code: 'normal',
    label: 'Normal',
    level: 'ok',
    urgent: false,
    source: 'aha',
    message: 'Under 120/80 is in the normal range on the American Heart Association chart. Keep logging so your record stays complete.',
  }
}

export type PulseResult = { label: string; level: Level; message: string } | null

export function classifyPulse(pulse: number | undefined, region: Region): PulseResult {
  if (!pulse) return null
  const call = emergencyNumber(region)
  const doc = doctorWord(region)
  if (pulse < 50 || pulse > 120) {
    return {
      label: `Pulse ${pulse}: well outside 60 to 100`,
      level: 'alert',
      message: `If you feel faint, dizzy, short of breath or have chest pain, call ${call}. If you feel well, rest, measure again and contact your ${doc} about it today.`,
    }
  }
  if (pulse < 60 || pulse > 100) {
    return {
      label: `Pulse ${pulse}: outside the usual 60 to 100`,
      level: 'info',
      message: `The usual resting range for adults is 60 to 100 beats a minute. Lower can be normal for fit people and for people on some heart medicines. Mention it to your ${doc} if it is new or you feel unwell.`,
    }
  }
  return { label: `Pulse ${pulse}: in the usual resting range`, level: 'ok', message: 'Between 60 and 100 beats a minute at rest.' }
}

export type WaistResult = { ratio: number; label: string; level: Level; message: string }

/** NICE NG246 (2025) waist-to-height bands, for adults with a BMI under 35. */
export function classifyWaist(waist: number, height: number): WaistResult | null {
  if (!waist || !height || waist <= 0 || height <= 0) return null
  const ratio = waist / height
  if (ratio < 0.4) {
    return {
      ratio,
      label: 'Below 0.4',
      level: 'info',
      message:
        'This is below the NICE healthy band of 0.4 to 0.49. Check your measurements. If you have lost weight without trying, mention it to your doctor.',
    }
  }
  if (ratio < 0.5) {
    return { ratio, label: 'Healthy (0.4 to 0.49)', level: 'ok', message: 'Your waist is under half your height. NICE calls this the healthy band, with no increased health risk.' }
  }
  if (ratio < 0.6) {
    return {
      ratio,
      label: 'Increased health risk (0.5 to 0.59)',
      level: 'warn',
      message: 'NICE links this band to increased health risks such as type 2 diabetes, high blood pressure and heart disease. Talk to your doctor about what is right for you.',
    }
  }
  return {
    ratio,
    label: 'High health risk (0.6 or more)',
    level: 'alert',
    message: 'NICE links this band to further increased health risks. It is worth booking a talk with your doctor about it. Do not start a strict diet without their advice.',
  }
}

// ---------------------------------------------------------------- dates

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key: string) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(key: string, days: number) {
  const date = fromKey(key)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

export function lastDays(count: number, end = dayKey()) {
  return Array.from({ length: count }, (_, index) => addDays(end, index - (count - 1)))
}

const LONG = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const SHORT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const WEEKDAY = new Intl.DateTimeFormat('en-US', { weekday: 'short' })
const FULL = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

export const fmtLong = (key: string) => LONG.format(fromKey(key))
export const fmtShort = (key: string) => SHORT.format(fromKey(key))
export const fmtWeekday = (key: string) => WEEKDAY.format(fromKey(key))
export const fmtFull = (key: string) => FULL.format(fromKey(key))

export function timeNow() {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function fmtTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number)
  if (!Number.isFinite(h)) return hhmm
  const suffix = h >= 12 ? 'pm' : 'am'
  const hour = h % 12 === 0 ? 12 : h % 12
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`
}

export function average(values: number[]) {
  if (!values.length) return null
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length)
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function csvCell(value: unknown) {
  const text = value === undefined || value === null ? '' : String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function downloadText(filename: string, text: string, type = 'text/plain') {
  const blob = new Blob([text], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
