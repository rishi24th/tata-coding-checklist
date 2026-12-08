export const SITE_NAME = 'Best Friend Health Buddy'

/** Rishi's live Stripe payment link. NEXT_PUBLIC_CHECKOUT_URL overrides it. */
export const DEFAULT_CHECKOUT_URL = 'https://buy.stripe.com/eVq7sN64LdIU8gSbZj4ZG00'

export const OFFER = {
  name: SITE_NAME,
  price: 47,
  guaranteeDays: 30,
  transformation:
    'Go from scattered readings, missed pills and a blank mind at the doctor’s to a 60-second daily check-in with a friendly buddy, a clean record of your numbers and one tidy page for every appointment.',
}

/** Four short bullets used in every offer block (VSL close + landing page). */
export const OFFER_BULLETS = [
  'Buddy, a friendly 60-second daily check-in that keeps your streak',
  'Blood pressure log that works out your averages and prints a doctor report',
  'Medicine schedule that tells you when to order a refill',
  'A one-page doctor visit sheet that builds itself, plus 4 more tools and 6 printables',
]

/** Founder note. Written from what is known about the client (a YouTube channel for people over 50). Have Sean check it. */
export const FOUNDER = {
  name: 'Sean',
  role: 'Creator of Best Friend Health Buddy',
  paragraphs: [
    'I make videos for people over 50. The thing I hear about most isn’t which exercise to do. It’s keeping up: did I take it, what were my numbers, and what did I mean to ask the doctor.',
    'Most health apps weren’t made for that. Small text, accounts, passwords, menus. So I built the simplest thing I could: a friendly buddy that asks six questions a day, keeps your numbers tidy, and turns them into one clear page for your doctor.',
    'No subscription, nothing to install, and your information never leaves your own device. If it doesn’t help you, you get your money back.',
  ],
}

export type FileItem = { href: string; label: string; kind: string; preview?: string }

export type Product = {
  id: string
  number: string
  name: string
  short: string
  icon: IconName
  question: string
  outcome: string
  format: string
  minutes: string
  value: number
  tool: boolean
  files: FileItem[]
}

export type IconName =
  | 'buddy'
  | 'heart'
  | 'pill'
  | 'book'
  | 'clipboard'
  | 'fridge'
  | 'home'
  | 'tape'
  | 'arrow'
  | 'check'
  | 'lock'
  | 'key'
  | 'print'
  | 'download'
  | 'play'
  | 'shield'
  | 'eye'
  | 'phone'
  | 'calendar'
  | 'plus'
  | 'minus'
  | 'x'
  | 'water'
  | 'walk'
  | 'moon'
  | 'chat'
  | 'note'
  | 'star'

export const PRODUCTS: Product[] = [
  {
    id: 'checkin',
    number: '01',
    name: 'Buddy Daily Check-in',
    short: 'Buddy check-in',
    icon: 'buddy',
    question: 'How do I actually keep up with my health every single day?',
    outcome:
      'Buddy, your animated health friend, asks six quick questions a day: how you feel, medicines, water, movement, sleep and whether you talked with someone. It keeps your streak, gives gentle nudges and builds a weekly summary to show your doctor.',
    format: 'In-page tool with an animated buddy',
    minutes: '60 seconds a day',
    value: 67,
    tool: true,
    files: [],
  },
  {
    id: 'bp',
    number: '02',
    name: 'Blood Pressure & Pulse Log',
    short: 'Blood pressure log',
    icon: 'heart',
    question: 'What are my numbers really doing, and what do they mean?',
    outcome:
      'Type in each reading and see its category on the American Heart Association or NHS chart, with clear “contact your doctor” and emergency messages. Averages, a simple chart and a printable report for your appointment.',
    format: 'In-page tool + printable paper log',
    minutes: '1 minute a reading',
    value: 47,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-blood-pressure-pulse-log.pdf',
        label: 'Blood Pressure & Pulse Paper Log',
        kind: 'PDF, 8 pages',
        preview: '/previews/bp.webp',
      },
    ],
  },
  {
    id: 'meds',
    number: '03',
    name: 'Medicine Schedule & Pill Chart',
    short: 'Medicines',
    icon: 'pill',
    question: 'Did I take it, and when do I need a refill?',
    outcome:
      'List your medicines once with their times of day, tick each dose as you take it, and see the date you will run out so you can order a refill in time. Prints a large weekly pill chart for the fridge.',
    format: 'In-page tool + printable pill chart',
    minutes: '10 seconds a dose',
    value: 47,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-pill-chart.pdf',
        label: 'Weekly Pill Chart & Medicine List',
        kind: 'PDF, 7 pages',
        preview: '/previews/pills.webp',
      },
    ],
  },
  {
    id: 'journal',
    number: '04',
    name: 'My Daily Health Journal',
    short: 'Health journal',
    icon: 'book',
    question: 'How have I really been feeling, and what should I remember?',
    outcome:
      'A few gentle prompts a day: how you feel, what you did for your health, one good thing, and anything to tell your doctor. Keep it on screen or print the four-week large-print journal.',
    format: 'In-page journal + printable 4-week journal',
    minutes: '3 minutes a day',
    value: 37,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-daily-health-journal.pdf',
        label: 'My Daily Health Journal (4 weeks)',
        kind: 'PDF, 36 pages',
        preview: '/previews/journal.webp',
      },
    ],
  },
  {
    id: 'visit',
    number: '05',
    name: 'Doctor Visit Prep Sheet',
    short: 'Doctor visit prep',
    icon: 'clipboard',
    question: 'What do I say in a ten-minute appointment?',
    outcome:
      'Build one page before each appointment: your top three concerns, your symptoms, the questions you picked, your medicines and your recent readings, pulled in from the other tools. Plus a guide of 60 questions to ask.',
    format: 'In-page builder + printable question guide',
    minutes: '10 minutes before a visit',
    value: 37,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-what-to-ask-my-doctor.pdf',
        label: 'What to Ask My Doctor guide and sheets',
        kind: 'PDF, 8 pages',
        preview: '/previews/doctor.webp',
      },
    ],
  },
  {
    id: 'emergency',
    number: '06',
    name: 'Fridge Emergency Info Sheet',
    short: 'Emergency sheet',
    icon: 'fridge',
    question: 'If something happens, will people know what they need to know?',
    outcome:
      'Fill in your conditions, allergies, medicines, doctor and emergency contacts once, then print one bold page for the fridge door and two wallet cards. Paramedics and family can read it at a glance.',
    format: 'In-page form that prints + blank printable',
    minutes: '15 minutes once',
    value: 27,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-fridge-emergency-sheet.pdf',
        label: 'Fridge Emergency Info Sheet (blank, to fill by hand)',
        kind: 'PDF, 3 pages',
        preview: '/previews/emergency.webp',
      },
    ],
  },
  {
    id: 'safety',
    number: '07',
    name: 'Home Safety & Fall-Risk Checklist',
    short: 'Home safety',
    icon: 'home',
    question: 'What in my home could trip me up, and what do I fix first?',
    outcome:
      'Walk through your home room by room with large-print checks, answer three questions your doctor would ask about falls, and get your own fix-it list in order.',
    format: 'In-page checklist + printable room-by-room guide',
    minutes: '30 minutes once, then a yearly check',
    value: 37,
    tool: true,
    files: [
      {
        href: '/downloads/bfhb-home-safety-checklist.pdf',
        label: 'Home Safety & Fall-Risk Checklist',
        kind: 'PDF, 8 pages',
        preview: '/previews/safety.webp',
      },
    ],
  },
  {
    id: 'waist',
    number: '08',
    name: 'Healthy Waist & Weight Check',
    short: 'Waist & weight',
    icon: 'tape',
    question: 'Is my waist in a healthy range for my height?',
    outcome:
      'Measure your waist and height and see your waist-to-height ratio on the NICE bands, the simple “keep your waist under half your height” rule, plus a monthly log of waist and weight.',
    format: 'In-page calculator and monthly log',
    minutes: '5 minutes a month',
    value: 27,
    tool: true,
    files: [],
  },
]

export const ALL_FILES = PRODUCTS.flatMap((product) =>
  product.files.map((file) => ({ ...file, product: product.name, number: product.number })),
)

export function checkoutUrl() {
  const raw = process.env.NEXT_PUBLIC_CHECKOUT_URL?.trim() || DEFAULT_CHECKOUT_URL
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' ? url.toString() : DEFAULT_CHECKOUT_URL
  } catch {
    return DEFAULT_CHECKOUT_URL
  }
}

/** Accepts a YouTube watch/short/embed link or any https embed URL. Returns a privacy-enhanced embed. */
export function vslEmbedUrl() {
  const raw = (process.env.NEXT_PUBLIC_VSL_VIDEO_URL || process.env.NEXT_PUBLIC_VSL_EMBED_URL || '').trim()
  if (!raw) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    const host = url.hostname.replace(/^www\./, '')
    let id = ''
    if (host === 'youtu.be') id = url.pathname.slice(1)
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      if (url.pathname === '/watch') id = url.searchParams.get('v') ?? ''
      else {
        const match = url.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/)
        id = match?.[2] ?? ''
      }
    }
    if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0`
    // Google Drive file links (/file/d/<id>/view, open?id=<id>) only embed through /preview
    if (host === 'drive.google.com') {
      const driveId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ?? url.searchParams.get('id') ?? ''
      if (driveId) return `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`
    }
    return url.toString()
  } catch {
    return null
  }
}

export function supportEmail() {
  const raw = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim()
  return raw && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : null
}

/** Sources cited next to every range used in the tools and PDFs. */
export const SOURCES = {
  aha: {
    label: 'American Heart Association, Understanding Blood Pressure Readings',
    href: 'https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings',
  },
  nhsHigh: {
    label: 'NHS, Blood pressure test (high is 135/85 or more at home)',
    href: 'https://www.nhs.uk/tests-and-treatments/blood-pressure-test/',
  },
  nhsLow: {
    label: 'NHS, Low blood pressure (less than 90/60)',
    href: 'https://www.nhs.uk/conditions/low-blood-pressure-hypotension/',
  },
  ahaPulse: {
    label: 'American Heart Association, All about heart rate (60 to 100 at rest)',
    href: 'https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse',
  },
  nice: {
    label: 'NICE guideline NG246 (2025), waist-to-height ratio bands',
    href: 'https://www.nice.org.uk/guidance/ng246',
  },
  cdcSafety: {
    label: 'CDC, Check for Safety: a home fall prevention checklist for older adults',
    href: 'https://stacks.cdc.gov/view/cdc/59197',
  },
  cdcSteadi: {
    label: 'CDC STEADI, three key questions about falls',
    href: 'https://www.cdc.gov/steadi/',
  },
  who: {
    label: 'World Health Organization, 2003: poor adherence to long-term therapies',
    href: 'https://www.who.int/news/item/01-07-2003-failure-to-take-prescribed-medicine-for-chronic-diseases-is-a-massive-world-wide-problem',
  },
  nhsWater: {
    label: 'NHS Eatwell Guide, water and drinks (6 to 8 glasses a day)',
    href: 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/',
  },
}
