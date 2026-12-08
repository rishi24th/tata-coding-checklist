import { chromium } from "playwright-core";
const [url, w = "390"] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const pg = await b.newPage({ viewport: { width: +w, height: 844 } });
await pg.goto(url, { waitUntil: "networkidle" });
const r = await pg.evaluate(() => { const W = document.documentElement.clientWidth; const out = []; document.querySelectorAll("body *").forEach((el) => { const r = el.getBoundingClientRect(); if (r.right > W + 1 && r.width > 0) out.push(el.tagName + "." + String(el.className).slice(0, 60) + " r=" + Math.round(r.right) + " w=" + Math.round(r.width)); }); return out.slice(0, 15); });
console.log(r.join("\n")); await b.close();
