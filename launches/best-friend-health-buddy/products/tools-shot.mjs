import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const [base, outDir, w = "1440"] = process.argv.slice(2);
const code = readFileSync(new URL("../.secrets/access-code.txt", import.meta.url), "utf8").trim();
const b = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", args: ["--disable-gpu"] });
const pg = await b.newPage({ viewport: { width: +w, height: 900 } });
const errs = [];
pg.on("console", (m) => m.type() === "error" && errs.push(m.text()));
pg.on("pageerror", (e) => errs.push(e.message));
await pg.goto(base + "/thank-you", { waitUntil: "networkidle" });
await pg.getByLabel("Access code").fill(code.toLowerCase());
await pg.getByRole("button", { name: /unlock/i }).click();
await pg.getByRole("tab", { name: /Buddy check-in/ }).waitFor({ timeout: 20000 });
await pg.screenshot({ path: `${outDir}/ty-top-${w}.png`, fullPage: false });
const tabs = await pg.getByRole("tab").all();
for (let i = 0; i < tabs.length; i++) {
  await tabs[i].click();
  await pg.waitForTimeout(400);
  const panel = pg.locator("#tool-panel");
  await panel.screenshot({ path: `${outDir}/tool-${i + 1}-${w}.png` });
}
const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
console.log(JSON.stringify({ overflow, errs }));
await b.close();
