// Buddy, the Best Friend Health Buddy character, as a plain SVG string.
// One source for the site (rendered with dangerouslySetInnerHTML, animated by CSS classes in
// globals.css) and for the printable PDFs (products/build_pdfs.mjs, static).
//
// mood: great | good | okay | low | rough | sleepy | proud
// pose: stand | wave | cheer | peek
//
// Hand-drawn for this offer. No gradients or ids, so many copies can sit on one page.

const C = {
  body: '#3AA597',
  shade: '#2B8A7E',
  belly: '#FFF3E2',
  heart: '#EC6A4F',
  cheek: '#F59A84',
  ink: '#15302D',
  white: '#FFFFFF',
}

function eyes(mood) {
  if (mood === 'sleepy') {
    return `<g class="bfb-eyes" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round">
      <path d="M71 90 Q80 97 89 90"/><path d="M111 90 Q120 97 129 90"/></g>`
  }
  if (mood === 'proud') {
    // happy closed eyes, upside-down arcs
    return `<g class="bfb-eyes" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round">
      <path d="M71 92 Q80 82 89 92"/><path d="M111 92 Q120 82 129 92"/></g>`
  }
  const ry = mood === 'great' ? 12.5 : 12
  return `<g class="bfb-eyes">
    <ellipse cx="80" cy="89" rx="9.5" ry="${ry}" fill="${C.ink}"/>
    <ellipse cx="120" cy="89" rx="9.5" ry="${ry}" fill="${C.ink}"/>
    <circle cx="83.5" cy="84" r="3.6" fill="${C.white}"/>
    <circle cx="123.5" cy="84" r="3.6" fill="${C.white}"/>
    <circle cx="77.5" cy="94" r="1.6" fill="${C.white}" opacity=".8"/>
    <circle cx="117.5" cy="94" r="1.6" fill="${C.white}" opacity=".8"/></g>`
}

function brows(mood) {
  const s = `fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"`
  if (mood === 'low') return `<path d="M70 73 Q78 69 88 70" ${s}/><path d="M112 70 Q122 69 130 73" ${s}/>`
  if (mood === 'rough') return `<path d="M70 75 L88 68" ${s}/><path d="M112 68 L130 75" ${s}/>`
  if (mood === 'great') return `<path d="M71 70 Q79 64 88 68" ${s}/><path d="M112 68 Q121 64 129 70" ${s}/>`
  return ''
}

function mouth(mood) {
  const s = `fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"`
  switch (mood) {
    case 'great':
    case 'proud':
      return `<path d="M85 105 Q100 126 115 105 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M92 114 Q100 109 108 114 Q104 120 100 120 Q96 120 92 114 Z" fill="${C.heart}"/>`
    case 'okay':
      return `<path d="M90 109 Q100 113 110 109" ${s}/>`
    case 'low':
      return `<path d="M90 113 Q100 107 110 113" ${s}/>`
    case 'rough':
      return `<path d="M88 113 Q94 107 100 111 Q106 115 112 109" ${s}/>`
    case 'sleepy':
      return `<ellipse cx="100" cy="110" rx="5" ry="6" fill="${C.ink}"/>`
    default:
      return `<path d="M87 105 Q100 119 113 105" ${s}/>`
  }
}

function heart(x, y, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})"><g class="bfb-heart">
    <path d="M0 9 C -3 4 -16 -1 -16 -11 C -16 -18 -10 -22 -5 -22 C -2 -22 0 -20 0 -17 C 0 -20 2 -22 5 -22 C 10 -22 16 -18 16 -11 C 16 -1 3 4 0 9 Z" fill="${C.heart}"/>
    <path d="M-10 -14 C -10 -17 -8 -18 -6 -18" fill="none" stroke="${C.white}" stroke-width="2.6" stroke-linecap="round" opacity=".85"/></g></g>`
}

function face(mood) {
  const cheeks = mood === 'rough' || mood === 'low'
    ? `<ellipse cx="64" cy="106" rx="8" ry="5" fill="${C.cheek}" opacity=".75"/><ellipse cx="136" cy="106" rx="8" ry="5" fill="${C.cheek}" opacity=".75"/>`
    : `<ellipse cx="64" cy="105" rx="9" ry="6" fill="${C.cheek}" opacity=".85"/><ellipse cx="136" cy="105" rx="9" ry="6" fill="${C.cheek}" opacity=".85"/>`
  return `<g transform="translate(0 -7)">${brows(mood)}${eyes(mood)}${cheeks}${mouth(mood)}</g>`
}

const BODY = `M100 30 C 146 30 170 64 170 108 C 170 150 142 174 100 174 C 58 174 30 150 30 108 C 30 64 54 30 100 30 Z`
const CURL = `<path d="M98 31 C 92 18 104 10 112 15 C 119 20 113 30 105 26" fill="none" stroke="${C.shade}" stroke-width="6" stroke-linecap="round"/>`
const SHADE = `<path d="M150 70 C 166 92 168 128 152 150 C 140 166 122 172 104 173 C 130 166 150 146 154 116 C 156 98 154 84 150 70 Z" fill="${C.shade}" opacity=".55"/>`

function arms(pose) {
  const fill = `fill="${C.body}"`
  if (pose === 'wave') {
    return `<ellipse cx="34" cy="122" rx="11" ry="21" transform="rotate(22 34 122)" ${fill}/>
      <g class="bfb-wave"><ellipse cx="172" cy="78" rx="11" ry="23" transform="rotate(28 172 78)" ${fill}/>
      <circle cx="180" cy="60" r="11" fill="${C.body}"/></g>`
  }
  if (pose === 'cheer') {
    return `<g class="bfb-cheer-l"><ellipse cx="28" cy="76" rx="11" ry="23" transform="rotate(-28 28 76)" ${fill}/><circle cx="20" cy="57" r="11" ${fill}/></g>
      <g class="bfb-cheer-r"><ellipse cx="172" cy="76" rx="11" ry="23" transform="rotate(28 172 76)" ${fill}/><circle cx="180" cy="57" r="11" ${fill}/></g>`
  }
  return `<ellipse cx="34" cy="122" rx="11" ry="21" transform="rotate(22 34 122)" ${fill}/>
    <ellipse cx="166" cy="122" rx="11" ry="21" transform="rotate(-22 166 122)" ${fill}/>`
}

/**
 * @param {{ mood?: string, pose?: string, title?: string, className?: string }} [opts]
 * @returns {string}
 */
export function buddySvg(opts = {}) {
  const mood = opts.mood || 'good'
  const pose = opts.pose || 'stand'
  const cls = `bfb bfb-${pose} bfb-mood-${mood}${opts.className ? ' ' + opts.className : ''}`
  const a11y = opts.title
    ? `role="img" aria-label="${opts.title.replace(/"/g, '&quot;')}"`
    : 'aria-hidden="true" focusable="false"'

  if (pose === 'peek') {
    // Head and shoulders rising over an edge, two little hands gripping it.
    return `<svg class="${cls}" ${a11y} viewBox="0 0 200 168" xmlns="http://www.w3.org/2000/svg">
      <g class="bfb-body">${CURL}
        <path d="M100 30 C 146 30 170 64 170 108 C 170 132 166 148 160 160 L 40 160 C 34 148 30 132 30 108 C 30 64 54 30 100 30 Z" fill="${C.body}"/>
        <path d="M150 70 C 166 92 168 128 160 160 L 150 160 C 156 132 156 98 150 70 Z" fill="${C.shade}" opacity=".55"/>
        <path d="M58 160 C 60 134 78 120 100 120 C 122 120 140 134 142 160 Z" fill="${C.belly}"/>
        ${heart(100, 148, 0.82)}
        ${face(mood)}
      </g>
      <g class="bfb-hands" fill="${C.body}" stroke="${C.shade}" stroke-width="2.5">
        <rect x="40" y="148" width="34" height="20" rx="10"/>
        <rect x="126" y="148" width="34" height="20" rx="10"/>
      </g>
      <g fill="none" stroke="${C.shade}" stroke-width="2.4" stroke-linecap="round">
        <path d="M52 157 v9"/><path d="M62 157 v9"/><path d="M138 157 v9"/><path d="M148 157 v9"/>
      </g>
    </svg>`
  }

  return `<svg class="${cls}" ${a11y} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="100" cy="192" rx="52" ry="6" fill="${C.ink}" opacity=".08"/>
    <g class="bfb-body">
      <ellipse cx="78" cy="180" rx="17" ry="10" fill="${C.shade}"/>
      <ellipse cx="122" cy="180" rx="17" ry="10" fill="${C.shade}"/>
      ${arms(pose)}
      ${CURL}
      <path d="${BODY}" fill="${C.body}"/>
      ${SHADE}
      <ellipse cx="100" cy="140" rx="42" ry="28" fill="${C.belly}"/>
      ${heart(100, 145, 0.9)}
      ${face(mood)}
    </g>
  </svg>`
}

/** The five check-in moods, best first. Used by the tools, the landing demo and the PDFs. */
export const MOODS = [
  { id: 'great', label: 'Great', buddy: 'great', say: 'That’s wonderful to hear. Let’s keep it going.' },
  { id: 'good', label: 'Good', buddy: 'good', say: 'Good. A steady day is a good day.' },
  { id: 'okay', label: 'Okay', buddy: 'okay', say: 'Okay is fine. Small steps today.' },
  { id: 'low', label: 'Low', buddy: 'low', say: 'Thanks for telling me. Be gentle with yourself today.' },
  { id: 'rough', label: 'Rough', buddy: 'rough', say: 'I’m sorry it’s a rough day. If you feel unwell, call your doctor.' },
]

/**
 * A round mood face as an SVG string (for chips, PDFs and the weekly summary).
 * @param {string} id
 * @param {{ outline?: boolean, className?: string }} [opts]
 * @returns {string}
 */
export function moodFaceSvg(id, opts = {}) {
  const fills = { great: '#2F8F83', good: '#5DB3A7', okay: '#E8B04B', low: '#F0A07E', rough: '#D9694F' }
  const ink = '#15302D'
  const m = {
    great: `<path d="M13 22 Q20 31 27 22 Z" fill="${ink}"/>`,
    good: `<path d="M13.5 22 Q20 28 26.5 22" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    okay: `<path d="M14 24 L26 24" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    low: `<path d="M14 26 Q20 21 26 26" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
    rough: `<path d="M13 26 Q16.5 22 20 25 Q23.5 28 27 24" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`,
  }[id] || ''
  const outline = opts.outline ? `fill="#FFFFFF" stroke="${ink}" stroke-width="1.6"` : `fill="${fills[id] || '#5DB3A7'}"`
  return `<svg width="100%" height="100%" viewBox="0 0 40 40" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" class="${opts.className || ''}">
    <circle cx="20" cy="20" r="18" ${outline}/>
    <circle cx="14.5" cy="16" r="2.4" fill="${ink}"/><circle cx="25.5" cy="16" r="2.4" fill="${ink}"/>${m}</svg>`
}
