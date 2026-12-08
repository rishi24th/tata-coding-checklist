// Render one still per scene (its last moment, so every element is on screen) at half size into out/stills/.
// usage: node tools/stills.mjs [sceneIndex,...]
import { bundle } from '@remotion/bundler'
import { renderStill, selectComposition } from '@remotion/renderer'
import fs from 'node:fs'
import path from 'node:path'

import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const timing = JSON.parse(fs.readFileSync(`${root}/public/timing.json`, 'utf8'))
const src = fs.readFileSync(`${root}/src/VSL.tsx`, 'utf8')
const anchors = [...src.matchAll(/\{ a: (["'])(.+?)\1, C:/g)].map((m) => m[2].replace(/\\'/g, "'"))
const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()
let li = 0
const starts = anchors.map((a) => {
  while (li < timing.lines.length && !norm(timing.lines[li].text).includes(norm(a))) li++
  const s = timing.lines[li].start; li++; return s
})
const want = process.argv[2] ? process.argv[2].split(',').map(Number) : anchors.map((_, i) => i)
const serveUrl = await bundle({ entryPoint: `${root}/src/index.ts` })
const comp = await selectComposition({ serveUrl, id: 'VSL' })
fs.mkdirSync(`${root}/out/stills`, { recursive: true })
for (const i of want) {
  const end = i + 1 < starts.length ? starts[i + 1] - 0.6 : timing.total
  const frame = Math.max(0, Math.round(end * 30))
  const output = `${root}/out/stills/${String(i).padStart(2, '0')}.jpg`
  await renderStill({ composition: comp, serveUrl, frame, output, imageFormat: 'jpeg', scale: 0.5 })
  console.log(i, anchors[i], frame)
}
