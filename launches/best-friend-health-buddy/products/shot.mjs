// node qa/shot.mjs <url> <out.png> <width> [height] [full]
import { chromium } from "playwright-core";
const [url, out, w = "1440", h = "900", full = "0", clickSel = ""] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--disable-gpu"] });
const pg = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));
pg.on("pageerror", (e) => errs.push(e.message));
await pg.goto(url, { waitUntil: "networkidle" });
if (clickSel) for (const s of clickSel.split("|")) { await pg.locator(s).first().click(); await pg.waitForTimeout(300); }
await pg.waitForTimeout(500);
const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
await pg.screenshot({ path: out, fullPage: full === "1" });
console.log(JSON.stringify({ overflow, errs }));
await b.close();
