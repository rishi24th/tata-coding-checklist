// Builds the six Best Friend Health Buddy printables as HTML, prints them to PDF with system Chrome,
// fails on any page overflow, and renders page images for QA plus a first-page preview for the site.
//   node products/build_pdfs.mjs
import { chromium } from 'playwright-core'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { buddySvg, moodFaceSvg } from '../site/lib/buddy-svg.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const htmlDir = join(here, 'html')
const outDir = join(root, 'site/public/downloads')
const previewDir = join(root, 'site/public/previews')
const renderDir = join(root, 'qa/pdf-renders')
for (const d of [htmlDir, outDir, previewDir, renderDir]) await mkdir(d, { recursive: true })

const QUESTIONS = JSON.parse(await readFile(join(root, 'site/content/questions.json'), 'utf8'))
const SAFETY = JSON.parse(await readFile(join(root, 'site/content/safety.json'), 'utf8'))
const font = (f) => pathToFileURL(join(here, 'fonts', f)).href

const CSS = `
@font-face { font-family: 'Atkinson'; src: url('${font('atkinson-next-400.woff2')}') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Atkinson'; src: url('${font('atkinson-next-700.woff2')}') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Atkinson'; src: url('${font('atkinson-next-400-italic.woff2')}') format('woff2'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Fredoka'; src: url('${font('fredoka-var.woff2')}') format('woff2'); font-weight: 300 700; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html, body { margin: 0; padding: 0; }
body { font-family: 'Atkinson', sans-serif; color: #1B2B29; font-size: 13.5pt; line-height: 1.4; }
.page { width: 8.5in; height: 11in; position: relative; overflow: hidden; break-after: page; background: #FFFDF8; padding: 0.45in 0.55in 0.4in; display: flex; flex-direction: column; }
.page:last-child { break-after: auto; }
.inner { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.top { display: flex; align-items: center; justify-content: space-between; border-bottom: 2.5px solid #0E4F4B; padding-bottom: 7px; margin-bottom: 14px; }
.brand { display: flex; align-items: center; gap: 8px; font-family: 'Fredoka'; font-weight: 600; font-size: 13pt; color: #0E4F4B; }
.brand .b { width: 34px; }
.doc { font-size: 11pt; font-weight: 700; color: #A93A22; }
.foot { display: flex; justify-content: space-between; gap: 16px; font-size: 9.5pt; color: #3D4F4C; border-top: 1px solid #E8DCCB; padding-top: 6px; margin-top: 8px; }
h1 { font-family: 'Fredoka'; font-weight: 600; font-size: 34pt; line-height: 1.05; margin: 0; color: #1B2B29; }
h2 { font-family: 'Fredoka'; font-weight: 600; font-size: 22pt; line-height: 1.1; margin: 0 0 8px; color: #1B2B29; }
h3 { font-family: 'Fredoka'; font-weight: 600; font-size: 15pt; margin: 10px 0 5px; color: #0E4F4B; }
p { margin: 0 0 8px; }
.hi { color: #A93A22; }
.lead { font-size: 15pt; color: #3D4F4C; }
.small { font-size: 10.5pt; color: #3D4F4C; }
.box { border: 2px solid #1B2B29; border-radius: 10px; }
.note { background: #F3E8D8; border-radius: 14px; padding: 10px 14px; }
.alert { background: #FDE2E0; border: 2px solid #E59A93; border-radius: 14px; padding: 10px 14px; }
.ok { background: #E0F2EE; border: 2px solid #A9D8CE; border-radius: 14px; padding: 10px 14px; }
table { width: 100%; border-collapse: collapse; }
th { background: #0E4F4B; color: #fff; font-weight: 700; text-align: left; font-size: 11pt; padding: 6px 7px; border: 1.5px solid #0E4F4B; }
td { border: 1.5px solid #6F7F7B; padding: 6px 7px; vertical-align: top; font-size: 12pt; }
.line { border-bottom: 1.5px solid #6F7F7B; height: 30px; }
.lines .line { height: 30px; }
.num { width: 34px; height: 34px; border-radius: 999px; background: #0E4F4B; color: #fff; font-family: 'Fredoka'; font-weight: 600; font-size: 15pt; display: inline-flex; align-items: center; justify-content: center; flex: none; }
.row { display: flex; gap: 12px; align-items: flex-start; }
.grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.tick { display: inline-block; width: 22px; height: 22px; border: 2px solid #1B2B29; border-radius: 5px; vertical-align: middle; }
.faces { display: flex; gap: 8px; }
.faces span { width: 30px; display: inline-block; }
.chip { display: inline-block; background: #E0F2EE; color: #0E4F4B; font-weight: 700; font-size: 10.5pt; border-radius: 999px; padding: 2px 10px; }
.cover { background: #FAF3E8; }
.cover .inner { justify-content: space-between; }
.fill { flex: 1; }
`

const BRAND = (title) => `<div class="top"><div class="brand"><span class="b">${buddySvg({ mood: 'good', pose: 'stand' })}</span>Best Friend Health Buddy</div><div class="doc">${title}</div></div>`

function pages(docTitle, list) {
  const total = list.length
  return list
    .map(
      (p, i) => `<section class="page ${p.cover ? 'cover' : ''}">${p.cover ? '' : BRAND(docTitle)}<div class="inner">${p.html}</div>
<div class="foot"><span>Not medical advice. A personal record to share with your doctor. In an emergency call 911 (US), 999 (UK) or your local emergency number.</span><span style="white-space:nowrap">Page ${i + 1} of ${total}</span></div></section>`,
    )
    .join('\n')
}

function doc(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>`
}

function cover({ title, hi, sub, mood = 'great', pose = 'wave', extra = '' }) {
  return {
    cover: true,
    html: `<div><div class="brand" style="font-size:15pt"><span class="b" style="width:44px">${buddySvg({ mood: 'good', pose: 'stand' })}</span>Best Friend Health Buddy</div>
    <h1 style="font-size:44pt;margin-top:46px">${hi ? `<span class="hi">${hi}</span> ` : ''}${title}</h1>
    <p class="lead" style="margin-top:16px;max-width:6in">${sub}</p></div>
    <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:20px">
      <div style="flex:1">${extra}</div>
      <div style="width:2.6in">${buddySvg({ mood, pose })}</div>
    </div>`,
  }
}

const nameLines = `<div style="display:grid;gap:14px;max-width:4.2in">
  <div><div class="small" style="font-weight:700">This belongs to</div><div class="line"></div></div>
  <div><div class="small" style="font-weight:700">Started on</div><div class="line"></div></div></div>`

const lines = (n, h = 30) => `<div class="lines">${Array.from({ length: n }, () => `<div class="line" style="height:${h}px"></div>`).join('')}</div>`
const faces = () => `<div class="faces">${['great', 'good', 'okay', 'low', 'rough'].map((m) => `<span>${moodFaceSvg(m, { outline: true })}</span>`).join('')}</div>`
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// ------------------------------------------------------------------ 1. BP log
function bpLog() {
  const title = 'Blood Pressure & Pulse Log'
  const week = (n) => ({
    html: `<h2>Week ${n} <span class="small" style="font-family:Atkinson;font-weight:400">Week starting ____________</span></h2>
    <p class="small">Two readings a minute apart, morning and evening. Write both. Sit and rest for 5 minutes first.</p>
    <table style="flex:1">
      <thead><tr><th style="width:15%">Day</th><th>Morning<br>reading 1</th><th>Morning<br>reading 2</th><th style="width:9%">Pulse</th><th>Evening<br>reading 1</th><th>Evening<br>reading 2</th><th style="width:9%">Pulse</th></tr></thead>
      <tbody>${DAYS.map((d) => `<tr style="height:0.93in"><td style="font-weight:700">${d}</td><td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</td><td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</td><td></td><td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</td><td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</td><td></td></tr>`).join('')}</tbody>
    </table>
    <div style="margin-top:10px"><div class="small" style="font-weight:700">Notes this week (how I felt, missed doses, anything unusual)</div>${lines(2)}</div>`,
  })
  return pages(title, [
    cover({
      title: 'Pressure & Pulse Log',
      hi: 'Blood',
      sub: 'Four weeks of morning and evening readings, what the numbers mean, and a summary page to hand your doctor.',
      mood: 'good',
      extra: `${nameLines}<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:4.2in;margin-top:14px"><div><div class="small" style="font-weight:700">My target from my doctor</div><div class="line"></div></div><div><div class="small" style="font-weight:700">Arm I use</div><div class="line"></div></div></div>`,
    }),
    {
      html: `<h2>How to take a good reading</h2>
      <div style="display:grid;gap:6px">
      ${[
        'Sit in a chair with your back supported and both feet flat on the floor. Legs uncrossed.',
        'Rest quietly for 5 minutes first. No coffee, smoking or exercise in the 30 minutes before.',
        'Rest your arm on a table so the cuff sits at the level of your heart, on bare skin. Don’t talk.',
        'Take two readings about a minute apart, morning and evening, at about the same times each day. Write down both, and the pulse.',
      ]
        .map((t, i) => `<div class="row"><span class="num">${i + 1}</span><p style="margin:5px 0 0">${t}</p></div>`)
        .join('')}
      </div>
      <h2 style="margin-top:12px">What the numbers mean</h2>
      <table>
        <thead><tr><th>American Heart Association category</th><th>Top number</th><th></th><th>Bottom number</th></tr></thead>
        <tbody>
          <tr><td>Normal</td><td>less than 120</td><td>and</td><td>less than 80</td></tr>
          <tr><td>Elevated</td><td>120 to 129</td><td>and</td><td>less than 80</td></tr>
          <tr><td>High blood pressure, stage 1</td><td>130 to 139</td><td>or</td><td>80 to 89</td></tr>
          <tr><td>High blood pressure, stage 2</td><td>140 or higher</td><td>or</td><td>90 or higher</td></tr>
          <tr><td><strong>Very high (severe)</strong></td><td><strong>higher than 180</strong></td><td>and/or</td><td><strong>higher than 120</strong></td></tr>
        </tbody>
      </table>
      <p style="margin-top:6px"><strong>NHS (UK):</strong> a home reading of <strong>135/85 or more</strong> is high (140/90 at a clinic). A reading <strong>under 90/60</strong> is low; see your GP if you keep getting dizziness or fainting.</p>
      <div class="alert" style="margin-top:6px"><strong>Above 180/120?</strong> Sit quietly for a few minutes and measure again. If it is still that high, contact your doctor right away. If you also have chest pain, shortness of breath, back pain, numbness or weakness, a change in vision or difficulty speaking, <strong>call 911 (US) or 999 (UK) now</strong>. Don’t wait to see if it comes down.</div>
      <p style="margin-top:6px"><strong>Pulse:</strong> the usual resting range for adults is 60 to 100 beats a minute. Lower can be normal for fit people and on some heart medicines. Mention anything new to your doctor.</p>
      <p class="small" style="margin-top:auto">Sources: American Heart Association (heart.org/bplevels; All About Heart Rate); NHS, Blood pressure test and Low blood pressure (nhs.uk). Your doctor’s target comes first.</p>`,
    },
    week(1),
    week(2),
    week(3),
    week(4),
    {
      html: `<h2>Summary for my doctor</h2>
      <p>Add up each column and divide by the number of readings to get an average. Or type your readings into the Blood Pressure Log on the members page and it does the maths.</p>
      <table>
        <thead><tr><th>Week</th><th>Morning average</th><th>Evening average</th><th>Average pulse</th><th>Highest reading</th><th>Lowest reading</th></tr></thead>
        <tbody>${[1, 2, 3, 4].map((n) => `<tr style="height:0.62in"><td style="font-weight:700">Week ${n}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
      </table>
      <h3 style="margin-top:16px">Medicines I took for blood pressure, and any I missed</h3>${lines(3)}
      <h3>Symptoms I noticed (dizziness, headaches, swollen ankles...)</h3>${lines(3)}
      <h3>My questions for the doctor</h3>${lines(4)}
      <p class="small" style="margin-top:auto">Bring this log and your monitor to the appointment, so the practice can check the monitor reads correctly.</p>`,
    },
    {
      html: `<h2>Readings that worried me</h2>
      <p>Write down any reading above 180/120 or below 90/60, or any time you felt unwell, and what you did.</p>
      <table>
        <thead><tr><th style="width:16%">Date</th><th style="width:12%">Time</th><th style="width:16%">Reading</th><th>How I felt</th><th>What I did</th></tr></thead>
        <tbody>${Array.from({ length: 8 }, () => `<tr style="height:0.6in"><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
      </table>
      <div class="grid2" style="margin-top:14px">
        <div class="alert"><strong>Call 911 (US) or 999 (UK)</strong> for chest pain, shortness of breath, weakness or numbness, a drooping face, difficulty speaking or a sudden change in vision, whatever the reading.</div>
        <div class="ok"><strong>Contact your doctor</strong> if readings stay above your target, or if you feel dizzy, faint or unwell after a change in medicine.</div>
      </div>`,
    },
  ])
}

// ------------------------------------------------------------------ 2. Pill chart
function pillChart() {
  const title = 'Weekly Pill Chart & Medicine List'
  const slots = ['Morning', 'Midday', 'Evening', 'Bedtime']
  const chart = (n) => ({
    html: `<h2>Week ${n} pill chart <span class="small" style="font-family:Atkinson;font-weight:400">Week starting ____________</span></h2>
    <p class="small">Write each medicine on its own line, next to the time you take it. Tick the box the moment you take the dose.</p>
    <table style="flex:1">
      <thead><tr><th style="width:24%">Medicine and dose</th><th style="width:11%">Time</th>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<th style="text-align:center">${d}</th>`).join('')}</tr></thead>
      <tbody>${slots
        .flatMap((s) => [0, 1, 2].map((i) => `<tr style="height:0.52in"><td></td><td style="font-weight:700;font-size:11pt">${i === 0 ? s : ''}</td>${Array.from({ length: 7 }, () => `<td style="text-align:center;vertical-align:middle"><span class="tick"></span></td>`).join('')}</tr>`))
        .join('')}</tbody>
    </table>`,
  })
  return pages(title, [
    {
      html: `<div style="display:flex;justify-content:space-between;gap:20px;align-items:flex-start"><div><h1 style="font-size:36pt"><span class="hi">Pill chart</span> and medicine list</h1>
      <p class="lead" style="margin-top:10px">List, tick, count. Three steps that answer “did I take it?” and “when do I reorder?”</p></div>
      <div style="width:1.7in;flex:none">${buddySvg({ mood: 'good', pose: 'wave' })}</div></div>
      <div style="display:grid;gap:12px;margin-top:12px">
        <div class="row"><span class="num">1</span><div><h3 style="margin-top:2px">List</h3><p>Sit down once with all your boxes. Fill in page 2: one line per medicine, the name exactly as printed, the dose, what it is for and when you take it. Not sure about food or timing? Write a question mark and ask your pharmacist.</p></div></div>
        <div class="row"><span class="num">2</span><div><h3 style="margin-top:2px">Tick</h3><p>Copy the medicines onto a weekly chart (pages 3 to 6) and stick it on the fridge or next to the pill box. Tick each box the moment you take the dose. Not later, not from memory.</p></div></div>
        <div class="row"><span class="num">3</span><div><h3 style="margin-top:2px">Count</h3><p>Every Sunday, count the tablets left in each box. Tablets left ÷ tablets a day = days left. If it is under 10 days, order the refill that day. Page 7 does the sums with you.</p></div></div>
      </div>
      <div class="alert" style="margin-top:14px">Never change, stop or double up a medicine because of a chart. If you miss a dose, follow the leaflet in the box or ask your pharmacist. This chart does not check doses or interactions.</div>
      <div style="margin-top:auto">${nameLines}</div>`,
    },
    {
      html: `<h2>My medicine list</h2>
      <p class="small">Keep this up to date and take it to every appointment and to the pharmacy.</p>
      <table style="flex:1">
        <thead><tr><th style="width:24%">Medicine</th><th style="width:14%">Dose</th><th style="width:17%">What it’s for</th><th style="width:19%">When</th><th style="width:13%">With food?</th><th>Started</th></tr></thead>
        <tbody>${Array.from({ length: 12 }, () => `<tr style="height:0.6in"><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody>
      </table>
      <p class="small" style="margin-top:8px"><strong>Allergies to medicines:</strong> ______________________________________________ &nbsp; <strong>Pharmacy phone:</strong> ________________</p>`,
    },
    chart(1),
    chart(2),
    chart(3),
    chart(4),
    {
      html: `<h2>Refill tracker</h2>
      <p>Count on a Sunday. Days left = tablets left ÷ tablets a day. Order by = the date when about 7 to 10 days are left.</p>
      <table>
        <thead><tr><th style="width:24%">Medicine</th><th>Counted on</th><th>Tablets left</th><th>Tablets a day</th><th>Days left</th><th>Order by</th><th style="width:9%">Done</th></tr></thead>
        <tbody>${Array.from({ length: 8 }, () => `<tr style="height:0.5in"><td></td><td></td><td></td><td></td><td></td><td></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td></tr>`).join('')}</tbody>
      </table>
      <div class="note" style="margin-top:12px"><strong>Example:</strong> 24 tablets left, 2 a day = 12 days left. Counted on Sunday the 5th, they run out around the 17th. Order by the 7th to 10th.</div>
      <h3>Questions for my pharmacist</h3>
      <ul style="margin:0;padding-left:20px">
        <li>Can any of my medicines be taken at the same time, so there are fewer times a day?</li>
        <li>Could my tablets come in a weekly blister pack or easy-open bottles?</li>
        <li>Is there anything I should not take with my medicines, such as cold remedies or supplements?</li>
      </ul>
      ${lines(2)}`,
    },
  ])
}

// ------------------------------------------------------------------ 3. Journal
function journal() {
  const title = 'My Daily Health Journal'
  const day = (w, d) => ({
    html: `<div style="display:flex;justify-content:space-between;align-items:baseline"><h2>Week ${w}, day ${d}</h2><span class="small">Date: ________________</span></div>
    <div class="grid2" style="grid-template-columns:1.1fr 1fr">
      <div class="note"><div style="font-weight:700;margin-bottom:6px">How I feel today (circle one)</div>${faces()}<div class="small" style="display:flex;gap:8px;margin-top:2px"><span style="width:30px;text-align:center">Great</span><span style="width:30px;text-align:center">Good</span><span style="width:30px;text-align:center">Okay</span><span style="width:30px;text-align:center">Low</span><span style="width:30px;text-align:center">Rough</span></div></div>
      <div class="note"><div style="font-weight:700">Sleep last night</div><div style="margin-top:6px">______ hours &nbsp; Well / Okay / Poorly</div></div>
    </div>
    <table style="margin-top:10px">
      <thead><tr><th>Medicines</th><th>Water (tick a glass)</th><th>Moved</th><th>Talked with someone</th></tr></thead>
      <tbody><tr style="height:0.62in"><td style="vertical-align:middle">AM <span class="tick"></span> &nbsp;Mid <span class="tick"></span><br>PM <span class="tick"></span> &nbsp;Bed <span class="tick"></span></td><td style="vertical-align:middle">${Array.from({ length: 8 }, () => '<span class="tick" style="width:18px;height:18px;margin-right:3px"></span>').join('')}</td><td style="vertical-align:middle">_____ min</td><td style="vertical-align:middle">Yes / Not today</td></tr></tbody>
    </table>
    <div class="grid2" style="margin-top:6px"><div><h3>Blood pressure (if I took it)</h3><p>AM ______ / ______ &nbsp; PM ______ / ______</p></div><div><h3>Pulse</h3><p>AM ______ &nbsp; PM ______</p></div></div>
    <h3>What I did for my health today</h3>${lines(3, 34)}
    <h3>One good thing about today</h3>${lines(2, 34)}
    <h3>Anything to tell my doctor <span class="small" style="font-family:Atkinson;font-weight:400">(new symptom, side effect, worry)</span></h3>${lines(3, 34)}
    <h3>${['What made me smile today?', 'What did my body tell me today?', 'Who did I think about today?', 'What am I looking forward to?', 'What helped me feel calm today?', 'What is one small thing I did well?', 'What would I like to ask about?'][(d - 1) % 7]}</h3>${lines(2, 34)}`,
  })
  const review = (w) => ({
    html: `<h2>Week ${w}: looking back</h2>
    <p>Take ten minutes at the end of the week. Look over the last seven pages.</p>
    <table><thead><tr><th>This week</th><th>Count</th></tr></thead><tbody>
      ${['Days I filled in a page', 'Days I felt great or good', 'Days I felt low or rough', 'Days I took all my medicines', 'Days I moved for 20 minutes or more', 'Nights I slept under 6 hours', 'Days I talked with someone'].map((r) => `<tr style="height:0.42in"><td>${r}</td><td style="width:22%"></td></tr>`).join('')}
    </tbody></table>
    <h3>What went well this week</h3>${lines(2)}
    <h3>What was hard</h3>${lines(2)}
    <h3>One small thing I’ll try next week</h3>${lines(2)}
    <h3>To mention at my next appointment</h3>${lines(3)}`,
  })
  const list = [
    cover({ title: 'Health Journal', hi: 'My Daily', sub: 'Four weeks of large-print daily pages, a weekly look-back and a summary for your doctor. Three minutes a day.', extra: nameLines }),
    {
      html: `<h2>How to use this journal</h2>
      <div style="display:grid;gap:10px">
      ${[
        ['Pick your anchor', 'Choose something you already do every morning, like putting the kettle on. Keep this journal and a pen right next to it.'],
        ['Fill in one page', 'Circle a face, tick the boxes, write a line or two. Three minutes. Skip any box you like.'],
        ['Missed a day?', 'No problem. Just carry on the next day. The point is a record, not a perfect record.'],
        ['Look back on Sunday', 'Use the weekly page to count your good days and notice patterns.'],
        ['Take it to the doctor', 'The summary page at the back turns four weeks into one page for your appointment.'],
      ]
        .map(([h, t], i) => `<div class="row"><span class="num">${i + 1}</span><div><strong>${h}.</strong> ${t}</div></div>`)
        .join('')}
      </div>
      <div class="ok" style="margin-top:14px"><strong>My anchor:</strong> I will fill in my journal right after ____________________________ every day.</div>
      <div class="alert" style="margin-top:12px">If something you write down worries you, such as a new or worsening symptom, don’t wait for your next appointment. Contact your doctor. In an emergency call 911 (US) or 999 (UK).</div>
      <div style="display:flex;gap:16px;align-items:flex-end;margin-top:14px">
        <div class="note" style="flex:1"><div style="font-family:Fredoka;font-weight:600;font-size:15pt;margin-bottom:4px">Buddy’s six daily questions</div>
        <ol style="margin:0;padding-left:22px">
          <li>How am I feeling today?</li><li>Did I take my medicines?</li><li>How much water so far?</li><li>Did I move today?</li><li>How did I sleep last night?</li><li>Did I talk with someone today?</li>
        </ol></div>
        <div style="width:1.5in;flex:none">${buddySvg({ mood: 'good', pose: 'wave' })}</div></div>`,
    },
    {
      html: `<h2>My 30-day check-in sheet</h2>
      <p>The paper version of Buddy’s daily check-in. Each day, circle how you feel and tick if you checked in.</p>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;flex:1">
      ${Array.from({ length: 30 }, (_, i) => `<div class="box" style="padding:6px;display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between"><strong>Day ${i + 1}</strong><span class="tick" style="width:18px;height:18px"></span></div><div style="display:flex;gap:2px;margin-top:auto">${['great', 'good', 'okay', 'low', 'rough'].map((m) => `<span style="width:22px">${moodFaceSvg(m, { outline: true })}</span>`).join('')}</div></div>`).join('')}
      </div>`,
    },
  ]
  for (let w = 1; w <= 4; w++) {
    for (let d = 1; d <= 7; d++) list.push(day(w, d))
    list.push(review(w))
  }
  list.push({
    html: `<h2>Four-week summary for my doctor</h2>
    <table><thead><tr><th>Week</th><th>Good days</th><th>Low days</th><th>All medicines taken</th><th>Average sleep</th><th>Blood pressure average</th></tr></thead>
    <tbody>${[1, 2, 3, 4].map((n) => `<tr style="height:0.55in"><td style="font-weight:700">Week ${n}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>
    <h3>The three things I most want to talk about</h3>${lines(3, 34)}
    <h3>Symptoms: what, since when, how often</h3>${lines(3)}
    <h3>Questions about my medicines</h3>${lines(3)}
    <h3>What the doctor said</h3>${lines(3)}`,
  })
  return pages(title, list)
}

// ------------------------------------------------------------------ 4. Doctor guide
function doctorGuide() {
  const title = 'What to Ask My Doctor'
  const qPage = (topics) => ({
    html: topics
      .map(
        (t) => `<h2 style="font-size:19pt">${t.topic}</h2><div style="display:grid;gap:8px;margin-bottom:14px">${t.items
          .map((q) => `<div class="row" style="gap:10px"><span class="tick" style="width:20px;height:20px;margin-top:2px;flex:none"></span><span>${q}</span></div>`)
          .join('')}</div>`,
      )
      .join(''),
  })
  const prep = {
    html: `<h2>My visit sheet</h2>
    <div class="grid2"><div><div class="small" style="font-weight:700">Date and time</div><div class="line"></div></div><div><div class="small" style="font-weight:700">With</div><div class="line"></div></div></div>
    <h3>The three-line card: hand it over in the first minute</h3>
    <div class="box" style="padding:8px 12px">
      <div class="row"><span class="num">1</span><div style="flex:1"><strong>The one thing I most need help with today</strong>${lines(1)}</div></div>
      <div class="row" style="margin-top:6px"><span class="num">2</span><div style="flex:1"><strong>What has changed since last time (with numbers)</strong>${lines(2)}</div></div>
      <div class="row" style="margin-top:6px"><span class="num">3</span><div style="flex:1"><strong>My one question about my medicines</strong>${lines(1)}</div></div>
    </div>
    <h3>Symptoms</h3>
    <table><thead><tr><th>What</th><th>Since when</th><th>How often</th><th>Better or worse with</th></tr></thead><tbody>${Array.from({ length: 2 }, () => '<tr style="height:0.42in"><td></td><td></td><td></td><td></td></tr>').join('')}</tbody></table>
    <h3>My blood pressure lately</h3><p>Average ______ / ______ over ______ days. Highest ______ / ______</p>
    <h3>Questions I picked from the list</h3>${lines(3)}
    <h3>What the doctor said</h3>${lines(3)}`,
  }
  return pages(title, [
    {
      html: `<div style="display:flex;justify-content:space-between;gap:20px;align-items:flex-start"><div><h1 style="font-size:36pt"><span class="hi">What to ask</span> my doctor</h1>
      <p class="lead" style="margin-top:10px">Sixty questions to choose from, the three-line card, and sheets to fill in before and after each visit.</p></div>
      <div style="width:1.7in;flex:none">${buddySvg({ mood: 'good', pose: 'wave' })}</div></div>
      <h2 style="margin-top:12px">The three-line card</h2>
      <p>Before every appointment, write three lines on a card:</p>
      <div style="display:grid;gap:8px">
        <div class="row"><span class="num">1</span><p style="margin:5px 0 0"><strong>The one thing I most need help with today.</strong></p></div>
        <div class="row"><span class="num">2</span><p style="margin:5px 0 0"><strong>What has changed since last time, with numbers if I have them.</strong> For example: “Blood pressure averaged 142/88 this week, and I was dizzy three mornings out of seven.”</p></div>
        <div class="row"><span class="num">3</span><p style="margin:5px 0 0"><strong>My one question about my medicines.</strong></p></div>
      </div>
      <div class="ok" style="margin-top:12px"><strong>Hand it over, or read it out, in the very first minute,</strong> before the doctor starts typing. In one study of 112 recorded appointments, clinicians asked patients what they wanted to discuss in about a third of visits, and when they did, patients were usually interrupted after around 11 seconds. Leading with your card puts your priorities first.</div>
      <h3>More tips</h3>
      <ul style="margin:0;padding-left:20px">
        <li>Bring your medicine list, or the boxes themselves, and your blood pressure log.</li>
        <li>Bring someone with you if you can, to listen and take notes.</li>
        <li>Pick three or four questions from the next pages. You won’t have time for more.</li>
        <li>If you don’t understand something, say “Can you explain that in a different way?”</li>
      </ul>
      <p class="small" style="margin-top:auto">Study: Singh Ospina N, et al. Eliciting the Patient’s Agenda. J Gen Intern Med 2019;34(1):36-40 (pubmed.ncbi.nlm.nih.gov/29968051).</p>`,
    },
    qPage(QUESTIONS.slice(0, 2)),
    qPage(QUESTIONS.slice(2, 4)),
    qPage(QUESTIONS.slice(4, 6)),
    prep,
    prep,
    {
      html: `<h2>Three-line cards to cut out</h2><p class="small">Cut along the dashed lines. Fill one in the day before each appointment and keep it with your keys.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1">
      ${Array.from({ length: 6 }, () => `<div style="border:2px dashed #6F7F7B;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:4px"><div class="small" style="font-weight:700;color:#A93A22">MY THREE LINES · Date ________</div><div><strong>1.</strong> One thing I need help with</div><div class="line" style="height:24px"></div><div><strong>2.</strong> What’s changed (numbers)</div><div class="line" style="height:24px"></div><div class="line" style="height:24px"></div><div><strong>3.</strong> My medicine question</div><div class="line" style="height:24px"></div></div>`).join('')}
      </div>`,
    },
    {
      html: `<h2>After the visit</h2>
      <p>Write it down in the car park or the waiting room, while it is fresh.</p>
      <div class="grid2"><div><div class="small" style="font-weight:700">Date</div><div class="line"></div></div><div><div class="small" style="font-weight:700">Who I saw</div><div class="line"></div></div></div>
      <h3>What the doctor said</h3>${lines(4)}
      <h3>Changes to my medicines (new, stopped, different dose)</h3>${lines(3)}
      <h3>Tests or referrals to book</h3>${lines(2)}
      <h3>What I need to do before next time</h3>${lines(3)}
      <h3>Next appointment</h3>${lines(1)}
      <div class="note" style="margin-top:auto">If a medicine changed, update your medicine list and your pill chart today.</div>`,
    },
  ])
}

// ------------------------------------------------------------------ 5. Emergency sheet
function emergency() {
  const title = 'Fridge Emergency Info Sheet'
  const field = (label, h = 0.55, span = 1) => `<div class="box" style="padding:6px 10px;height:${h}in;grid-column:span ${span}"><div style="font-size:9.5pt;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#3D4F4C">${label}</div></div>`
  return pages(title, [
    {
      html: `<div style="display:flex;justify-content:space-between;gap:20px;align-items:flex-start"><div><h1 style="font-size:36pt"><span class="hi">Fridge</span> emergency sheet</h1>
      <p class="lead" style="margin-top:10px">One bold page that tells paramedics, carers and family what they need to know, in seconds.</p></div>
      <div style="width:1.6in;flex:none">${buddySvg({ mood: 'okay', pose: 'stand' })}</div></div>
      <h2 style="margin-top:14px">How to use it</h2>
      <div style="display:grid;gap:9px">
      ${[
        'Fill in page 2 in clear capital letters, in pen. Ask a family member to help if writing is hard. Or use the version on the members page, which prints it for you.',
        'Stick it on the outside of the fridge door, or inside the front door. Paramedics in many areas are used to looking there.',
        'Fill in the wallet cards on page 3 and keep one in your purse or wallet, and one in your coat.',
        'Check the sheet every three months, and update it the same day a medicine changes.',
      ]
        .map((t, i) => `<div class="row"><span class="num">${i + 1}</span><p style="margin:5px 0 0">${t}</p></div>`)
        .join('')}
      </div>
      <div class="alert" style="margin-top:14px"><strong>Keep ID numbers off it.</strong> Don’t write Social Security, Medicare or NHS numbers, or bank details, on anything that stays on the fridge.</div>
      <div class="ok" style="margin-top:10px">This sheet helps people help you. It never replaces calling for help: <strong>911 in the US, 999 in the UK</strong>.</div>
      <p class="small" style="margin-top:auto">A quick guide for helpers, not a medical record.</p>`,
    },
    {
      html: `<div style="background:#A93A22;color:#fff;border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center"><div style="font-family:Fredoka;font-size:26pt;font-weight:600">EMERGENCY INFORMATION</div><div style="font-weight:700;text-align:right;font-size:11pt">Updated on<br>____________</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px;flex:1">
        ${field('Full name', 0.6, 2)}
        ${field('Date of birth', 0.55)}${field('Blood type, if known', 0.55)}
        ${field('Medical conditions', 0.95, 2)}
        ${field('Allergies (medicines, foods, latex)', 0.75, 2)}
        ${field('Medicines and doses', 1.25, 2)}
        ${field('Devices and aids (pacemaker, hearing aids...)', 0.7)}${field('Where my important papers are kept', 0.7)}
        ${field('Emergency contact 1: name, relationship, phone', 0.7)}${field('Emergency contact 2: name, relationship, phone', 0.7)}
        ${field('Doctor / GP practice and phone', 0.6)}${field('Pharmacy and phone', 0.6)}
        ${field('Anything else (I live alone, spare key with...)', 0.75, 2)}
      </div>`,
    },
    {
      html: `<h2>Wallet cards</h2><p class="small">Cut along the dashed lines, fold in half, and keep one in your purse or wallet and one in your coat pocket.</p>
      <div style="display:grid;gap:7px">
      ${Array.from({ length: 4 }, () => `<div style="border:2px dashed #6F7F7B;border-radius:12px;padding:10px 12px;display:grid;grid-template-columns:1fr 1fr;gap:14px;width:7in">
        <div><div style="background:#A93A22;color:#fff;font-weight:700;padding:4px 8px;border-radius:6px;font-size:11pt">IN CASE OF EMERGENCY</div><div style="margin-top:6px;font-size:10.5pt;font-weight:700">Name</div><div class="line" style="height:22px"></div><div style="font-size:10.5pt;font-weight:700;margin-top:4px">Conditions</div><div class="line" style="height:22px"></div><div style="font-size:10.5pt;font-weight:700;margin-top:4px">Allergies</div><div class="line" style="height:22px"></div></div>
        <div><div style="font-size:10.5pt;font-weight:700">Medicines</div><div class="line" style="height:22px"></div><div class="line" style="height:22px"></div><div style="font-size:10.5pt;font-weight:700;margin-top:4px">Please call</div><div class="line" style="height:22px"></div><div style="font-size:10.5pt;font-weight:700;margin-top:4px">My doctor</div><div class="line" style="height:22px"></div></div>
      </div>`).join('')}
      </div>`,
    },
  ])
}

// ------------------------------------------------------------------ 6. Home safety
function safety() {
  const title = 'Home Safety & Fall-Risk Checklist'
  const roomBlock = (r) => `<h2 style="font-size:21pt;margin-top:6px">${r.room}</h2><table style="margin-bottom:14px"><thead><tr><th>Check</th><th style="width:11%;text-align:center">Safe</th><th style="width:11%;text-align:center">Fix</th></tr></thead><tbody>${r.items
    .map((it) => `<tr style="height:0.56in"><td style="vertical-align:middle;font-size:13pt">${it}</td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td></tr>`)
    .join('')}</tbody></table>`
  const R = SAFETY.rooms
  return pages(title, [
    {
      html: `<div style="display:flex;justify-content:space-between;gap:20px;align-items:flex-start"><div><h1 style="font-size:31pt"><span class="hi">Home safety</span> & fall-risk checklist</h1>
      <p class="lead" style="margin-top:10px">Walk through your home one room at a time. Tick “Safe” or “Fix”. Then turn the fixes into a plan.</p></div>
      <div style="width:1.6in;flex:none">${buddySvg({ mood: 'good', pose: 'stand' })}</div></div>
      <h2 style="margin-top:12px">First, three questions</h2>
      <p>These three questions come from the CDC’s STEADI programme for doctors.</p>
      <table><thead><tr><th>Question</th><th style="width:12%;text-align:center">Yes</th><th style="width:12%;text-align:center">No</th></tr></thead><tbody>
      ${SAFETY.keyQuestions.map((k) => `<tr style="height:0.4in"><td style="vertical-align:middle">${k.q}</td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td></tr>`).join('')}
      </tbody></table>
      <div class="note" style="margin-top:10px">If you answered <strong>yes</strong> to any of them, talk to your doctor about your risk of falling. Write it on your three-line card for your next appointment.</div>
      <h3 style="margin-top:10px">How to use the room pages</h3>
      <ul style="margin:0 0 12px;padding-left:20px"><li>Take this booklet and a pen round the house. Ask someone to come with you if you can.</li><li>Tick <strong>Safe</strong> if it is already true, <strong>Fix</strong> if not.</li><li>Copy every “Fix” onto the plan on page 6, easiest and cheapest first.</li></ul>
      <div class="ok"><div style="font-family:Fredoka;font-weight:600;font-size:15pt;margin-bottom:4px">Five free fixes you can do today</div>
      <ol style="margin:0;padding-left:22px"><li>Clear everything off the stairs and out of walkways.</li><li>Tape down or remove loose rugs.</li><li>Put a lamp or night light where you can reach it from bed.</li><li>Move everyday kitchen items to waist height.</li><li>Keep your phone in your pocket around the house.</li></ol></div>
      <p class="small" style="margin-top:auto">Written in our own words, informed by the CDC “Check for Safety” home fall prevention checklist (stacks.cdc.gov/view/cdc/59197) and CDC STEADI (cdc.gov/steadi). A checklist, not a medical assessment.</p>`,
    },
    { html: roomBlock(R[0]) + roomBlock(R[1]) },
    { html: roomBlock(R[2]) + roomBlock(R[3]) },
    { html: roomBlock(R[4]) + roomBlock(R[5]) },
    { html: roomBlock(R[6]) + roomBlock(R[7]) },
    {
      html: `<h2>My fix-it plan</h2><p>Start with the quick, free fixes: clearing paths, moving cords, adding a night light.</p>
      <table style="flex:1"><thead><tr><th style="width:36%">What to fix</th><th style="width:16%">Room</th><th style="width:22%">Who can help</th><th style="width:14%">By when</th><th style="text-align:center">Done</th></tr></thead>
      <tbody>${Array.from({ length: 12 }, () => `<tr style="height:0.55in"><td></td><td></td><td></td><td></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td></tr>`).join('')}</tbody></table>`,
    },
    {
      html: `<h2>If you fall</h2>
      <div style="display:grid;gap:9px">
      ${[
        'Stay calm. Take a moment to check whether you are hurt before you try to move.',
        'If you are hurt, cannot get up, hit your head or feel unwell, call for help: 911 in the US, 999 in the UK, or use your alarm or phone.',
        'While you wait, keep warm: pull a blanket, coat or towel over you, and move gently to stay comfortable.',
        'If you are not hurt and feel able, get up slowly, using a sturdy chair for support, and sit and rest before standing fully.',
        'Tell your doctor about any fall, even if you were not hurt. It is an important clue for them.',
      ]
        .map((t, i) => `<div class="row"><span class="num">${i + 1}</span><p style="margin:5px 0 0">${t}</p></div>`)
        .join('')}
      </div>
      <div class="ok" style="margin-top:14px"><strong>Be ready before it happens:</strong> carry your phone in a pocket around the house, or wear a personal alarm, so help is always within reach.</div>
      <h3 style="margin-top:14px">Who I can call for help getting up</h3>${lines(3)}
      <h3>Falls I have had (date, where, what happened, told my doctor?)</h3>${lines(4)}
      <p class="small" style="margin-top:auto">General guidance only. Ask your doctor or a falls service about your own situation.</p>`,
    },
    {
      html: `<h2>My yearly safety check</h2><p>Go through the room pages again once a year, and after any fall, illness or change in medicines.</p>
      <table><thead><tr><th>Year</th><th>Date checked</th><th>Fixes found</th><th>Fixes done</th><th>Eyes checked</th><th>Medicines reviewed</th></tr></thead>
      <tbody>${Array.from({ length: 5 }, () => `<tr style="height:0.55in"><td></td><td></td><td></td><td></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td><td style="text-align:center;vertical-align:middle"><span class="tick"></span></td></tr>`).join('')}</tbody></table>
      <h3 style="margin-top:14px">Notes</h3>${lines(6)}
      <div style="margin-top:auto;display:flex;justify-content:flex-end"><div style="width:1.5in">${buddySvg({ mood: 'great', pose: 'cheer' })}</div></div>`,
    },
  ])
}

const DOCS = [
  ['bfhb-blood-pressure-pulse-log', 'Blood Pressure & Pulse Log', bpLog, 'bp'],
  ['bfhb-pill-chart', 'Weekly Pill Chart & Medicine List', pillChart, 'pills'],
  ['bfhb-daily-health-journal', 'My Daily Health Journal', journal, 'journal'],
  ['bfhb-what-to-ask-my-doctor', 'What to Ask My Doctor', doctorGuide, 'doctor'],
  ['bfhb-fridge-emergency-sheet', 'Fridge Emergency Info Sheet', emergency, 'emergency'],
  ['bfhb-home-safety-checklist', 'Home Safety & Fall-Risk Checklist', safety, 'safety'],
]

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--disable-gpu'] })
const page = await browser.newPage({ viewport: { width: 816, height: 1056 } })
let problems = 0
for (const [slug, title, fn, preview] of DOCS) {
  const file = join(htmlDir, `${slug}.html`)
  await writeFile(file, doc(title, fn()))
  await page.goto(pathToFileURL(file).href, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  const fonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll('.inner')]
      .map((inner, index) => {
        const box = inner.getBoundingClientRect()
        let worst = 0
        inner.querySelectorAll('*').forEach((node) => {
          if (node.closest('svg') && node.tagName.toLowerCase() !== 'svg') return
          const r = node.getBoundingClientRect()
          if (r.height === 0) return
          worst = Math.max(worst, r.bottom - box.bottom, r.right - box.right)
        })
        return { page: index + 1, over: Math.round(Math.max(worst, inner.scrollHeight - inner.clientHeight)) }
      })
      .filter((p) => p.over > 1),
  )
  const count = await page.evaluate(() => document.querySelectorAll('.page').length)
  await page.pdf({ path: join(outDir, `${slug}.pdf`), format: 'Letter', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })
  // page renders for QA, and a first-page preview for the site
  const handles = await page.$$('.page')
  for (let i = 0; i < handles.length; i++) {
    await handles[i].screenshot({ path: join(renderDir, `${slug}-${String(i + 1).padStart(2, '0')}.png`) })
  }
  const png = join(renderDir, `${slug}-01.png`)
  execFileSync('/opt/homebrew/bin/cwebp', ['-quiet', '-q', '80', '-resize', '700', '0', png, '-o', join(previewDir, `${preview}.webp`)])
  const fams = [...new Set(fonts)].join(', ')
  console.log(`pdf ${slug}.pdf  pages: ${count}  fonts: ${fams || 'NONE'}  ${overflow.length ? 'OVERFLOW ' + JSON.stringify(overflow) : 'no overflow'}`)
  if (overflow.length || !fams.includes('Atkinson') || !fams.includes('Fredoka')) problems += 1
}
await browser.close()
if (problems) process.exitCode = 1
