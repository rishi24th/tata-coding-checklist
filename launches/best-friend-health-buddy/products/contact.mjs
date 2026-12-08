// node products/contact.mjs <out.png> <cols> <width> file1.png file2.png ...
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [out, cols, width, ...files] = process.argv.slice(2)
const html = `<body style="margin:0;background:#888"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">${files.map((f) => `<img src="${pathToFileURL(resolve(f)).href}" style="width:100%;display:block">`).join('')}</div></body>`
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const p = await b.newPage({ viewport: { width: +width, height: 600 } })
const tmp = resolve(out + '.html'); writeFileSync(tmp, html); await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' })
await p.screenshot({ path: out, fullPage: true })
await b.close()
