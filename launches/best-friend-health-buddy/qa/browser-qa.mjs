/**
 * DFY funnel browser QA.
 *
 * Runs the universal checks against all three routes, then any offer-specific
 * checks you add in `offerChecks` at the bottom.
 *
 *   QA_BASE_URL=https://<offer>.vercel.app QA_ACCESS_CODE=<code> node qa/browser-qa.mjs
 *
 * Run it against the LIVE production URL, not only localhost. Three classes of bug
 * only ever appear remotely: hydration mismatches from ambient locale, environment
 * values that differ from your shell, and anything latency-sensitive.
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const base = process.env.QA_BASE_URL || "http://localhost:3000";
const accessCode = process.env.QA_ACCESS_CODE || "";
const executablePath = process.env.QA_CHROME_PATH
  || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const screenshots = fileURLToPath(new URL("./screenshots/", import.meta.url));
await mkdir(screenshots, { recursive: true });

// Remote runs pay real network latency on every image and font, so the default
// 30s action budget is not enough for full-page captures of a long sales page.
const remote = !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(base);
const actionTimeout = remote ? 120000 : 30000;

const browser = await chromium.launch({ executablePath, headless: true });

const errors = [];
let expectingUnauthorized = false;

function watch(page) {
  page.on("console", (message) => {
    const text = message.text();
    // Vercel returns an empty status text, so the message reads "401 ()".
    if (message.type() === "error" && !(expectingUnauthorized && /\b401\b/.test(text))) {
      errors.push(`console: ${text}`);
    }
  });
  page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
  return page;
}

async function makeContext(width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  context.setDefaultTimeout(actionTimeout);
  context.setDefaultNavigationTimeout(actionTimeout);
  return context;
}

const desktop = await makeContext(1440, 900);
const page = watch(await desktop.newPage());
const report = [];

async function inspect(path, name, fullPage = true) {
  const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });

  // Walk the page with plain scrolling. scrollIntoViewIfNeeded waits for element
  // stability and times out against a remote host even when layout is static.
  const sections = page.locator("section");
  for (let index = 0; index < (await sections.count()); index += 1) {
    await sections.nth(index).evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(30);
  }
  const images = page.locator("img");
  for (let index = 0; index < (await images.count()); index += 1) {
    await images.nth(index).evaluate((node) => {
      node.scrollIntoView({ block: "center", behavior: "instant" });
      return node.complete ? Promise.resolve() : new Promise((resolve) => {
        node.addEventListener("load", resolve, { once: true });
        node.addEventListener("error", resolve, { once: true });
      });
    });
  }

  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    // scrollIntoView moves Chromium's sequential focus navigation starting point,
    // so reset it to the document start before any keyboard-order assertion.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    document.body.setAttribute("tabindex", "-1");
    document.body.focus();
    document.body.removeAttribute("tabindex");
  });
  await page.waitForTimeout(250);

  const audit = await page.evaluate(() => {
    const labelled = (el) => Boolean(
      el.getAttribute("aria-label")
      || el.getAttribute("aria-labelledby")
      || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`))
      || el.closest("label")
    );
    return {
      title: document.title,
      h1: document.querySelector("h1")?.textContent?.trim(),
      h1Count: document.querySelectorAll("h1").length,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      missingImages: [...document.images].filter((i) => i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      emptyLinks: [...document.querySelectorAll("a")].filter((a) => !a.textContent.trim() && !a.querySelector("img,svg") && !a.getAttribute("aria-label")).length,
      unlabeledControls: [...document.querySelectorAll("input:not([type=hidden]),select,textarea")].filter((el) => !labelled(el)).length,
      unnamedButtons: [...document.querySelectorAll("button")].filter((b) => !b.textContent.trim() && !b.getAttribute("aria-label")).length,
    };
  });

  await page.screenshot({ path: join(screenshots, `${name}.png`), fullPage });
  return { path, status: response?.status(), ...audit };
}

// ---------------------------------------------------------------- universal

report.push(await inspect("/", "landing-desktop"));
await page.screenshot({ path: join(screenshots, "landing-hero.png"), fullPage: false });
await page.keyboard.press("Tab");
report.push({ skipLinkWorks: (await page.locator(":focus").getAttribute("href")) === "#main-content" });

const primaryCta = await page.locator("main a,main button").first().boundingBox();
report.push({ primaryCtaAboveFold: Boolean(primaryCta && primaryCta.y + primaryCta.height <= 900) });

report.push(await inspect("/vsl", "vsl-desktop"));
report.push(await inspect("/thank-you", "thank-you-desktop"));

// Access gate: a wrong code must be refused with a readable message.
const codeField = page.getByLabel(/access code/i);
if (await codeField.count()) {
  await codeField.first().fill("not-the-code");
  expectingUnauthorized = true;
  await page.getByRole("button", { name: /unlock|access|continue/i }).first().click();
  await page.waitForTimeout(1200);
  report.push({ wrongCodeRefused: await page.getByText(/not recognized|not recognised|check the receipt|incorrect/i).first().isVisible().catch(() => false) });
  expectingUnauthorized = false;

  if (accessCode) {
    await codeField.first().fill(accessCode);
    await page.getByRole("button", { name: /unlock|access|continue/i }).first().click();
    await page.waitForLoadState("networkidle");
    // router.refresh() re-renders the server page after the cookie is set; over a real network that
    // can take longer than 600ms, so wait (up to 15s) for the gate to leave before asserting.
    await page.getByLabel(/access code/i).first().waitFor({ state: "detached", timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    report.push({ correctCodeAccepted: !(await page.getByLabel(/access code/i).count()) });
    await page.screenshot({ path: join(screenshots, "thank-you-unlocked.png"), fullPage: true });
  }
}

// ------------------------------------------------------- offer-specific hook
//
// Add checks for each product tool here. Every entry must assert a real outcome,
// not merely that an element exists. Example:
//
//   await page.getByLabel("Amount").fill("120");
//   await page.getByRole("button", { name: "Add entry" }).click();
//   report.push({ totalUpdates: (await page.getByTestId("total").textContent()) === "$120" });

async function offerChecks() {
  const out = [];
  const t = async (name, fn) => {
    try {
      out.push({ [name]: Boolean(await fn()) });
    } catch (error) {
      out.push({ [name]: false, error: `${name}: ${error.message.split("\n")[0]}` });
    }
  };
  const tab = (name) => page.getByRole("tab", { name }).click();
  // Record what a tool sends to the printer instead of opening the print dialog.
  await page.evaluate(() => {
    window.__printed = "";
    window.print = () => {
      window.__printed = document.getElementById("print-root")?.innerText || "";
      window.dispatchEvent(new Event("afterprint"));
    };
  });

  await t("checkinSetupAndComplete", async () => {
    await tab(/Buddy check-in/);
    await page.getByLabel("What should I call you? (optional)").fill("Margaret");
    await page.getByRole("button", { name: "United Kingdom" }).click();
    await page.getByRole("button", { name: /Let’s start/ }).click();
    await page.locator("#tool-panel button.bf-face", { hasText: "Good" }).first().click();
    const said = await page.getByTestId("buddy-says").textContent();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: "Yes, all of them" }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    for (let i = 0; i < 3; i += 1) await page.getByRole("button", { name: "More glasses so far" }).click();
    const water = await page.getByTestId("ci-water").textContent();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: "20 min" }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: "Slept well" }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByRole("button", { name: "Yes", exact: true }).click();
    await page.getByRole("button", { name: /^Next/ }).click();
    await page.getByLabel("A note for today (optional)").fill("Dizzy when I stood up this morning.");
    await page.getByRole("button", { name: /Finish today’s check-in/ }).click();
    const streak = await page.getByTestId("streak-count").textContent();
    const after = await page.getByTestId("buddy-says").textContent();
    out.push({ checkinDetail: { said, water, streak, after } });
    return said.includes("steady") && water === "3" && streak.trim() === "1" && after.includes("All done");
  });
  await t("calendarReminderDownloads", async () => {
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Add to my calendar/ }).click()]);
    return download.suggestedFilename().endsWith(".ics");
  });
  await t("weeklySummaryPrints", async () => {
    await page.getByRole("button", { name: /Print my week/ }).click();
    await page.waitForTimeout(400);
    const printed = await page.evaluate(() => window.__printed);
    return printed.includes("summary for my doctor") && printed.includes("Dizzy when I stood up");
  });
  await t("bpReadingClassified", async () => {
    await tab(/Blood pressure log/);
    await page.getByLabel("Top number").fill("142");
    await page.getByLabel("Bottom number").fill("88");
    await page.getByLabel("Pulse (optional)").fill("72");
    await page.getByRole("button", { name: /Save this reading/ }).click();
    const nhs = await page.getByTestId("bp-result").textContent();
    await page.getByLabel("Top number").fill("185");
    await page.getByLabel("Bottom number").fill("121");
    await page.getByRole("button", { name: /Save this reading/ }).click();
    const severe = await page.getByTestId("bp-result").textContent();
    await page.getByRole("button", { name: /American Heart Association \(US\)/ }).click();
    await page.getByLabel("Top number").fill("132");
    await page.getByLabel("Bottom number").fill("78");
    await page.getByRole("button", { name: /Save this reading/ }).click();
    const aha = await page.getByTestId("bp-result").textContent();
    const count = await page.getByTestId("bp-count").textContent();
    out.push({ bpDetail: { nhs: nhs.slice(0, 60), severe: severe.slice(0, 60), aha: aha.slice(0, 60), count } });
    return nhs.includes("High for a home reading") && severe.includes("Very high") && severe.includes("999") && aha.includes("stage 1") && count.trim() === "3";
  });
  await t("bpReportPrints", async () => {
    await page.getByRole("button", { name: /Print a report for my doctor/ }).click();
    await page.waitForTimeout(400);
    const printed = await page.evaluate(() => window.__printed);
    return printed.includes("Home blood pressure report") && printed.includes("185/121");
  });
  await t("medsAddTickRefill", async () => {
    await tab(/Medicines/);
    await page.getByLabel("Name of the medicine").fill("Amlodipine");
    await page.getByLabel("Dose (optional)").fill("5 mg");
    await page.getByLabel("Tablets left today (for the refill date)").fill("5");
    await page.getByRole("button", { name: /Add to my list/ }).click();
    await page.locator("#tool-panel button[aria-pressed]", { hasText: "Amlodipine" }).first().click();
    const doses = await page.getByTestId("doses-today").textContent();
    const refill = await page.getByTestId("refill-date").textContent();
    out.push({ medsDetail: { doses, refill: refill.slice(0, 90) } });
    return doses.includes("1 of 1") && refill.includes("Order your refill now");
  });
  await t("pillChartPrints", async () => {
    await page.getByRole("button", { name: /Print my weekly pill chart/ }).click();
    await page.waitForTimeout(400);
    return (await page.evaluate(() => window.__printed)).includes("Amlodipine");
  });
  await t("journalSaves", async () => {
    await tab(/Health journal/);
    await page.getByLabel("What I did for my health today").fill("Walked to the post office");
    await page.getByLabel("Anything worrying me, or a symptom I noticed").fill("Knee stiff in the mornings");
    await page.getByLabel("Add this to my list for the doctor").check();
    await page.getByRole("button", { name: /Save today’s page/ }).click();
    return page.getByTestId("journal-saved").isVisible();
  });
  await t("visitSheetPullsRecords", async () => {
    await tab(/Doctor visit prep/);
    await page.getByLabel("Thing 1").fill("Dizziness in the mornings");
    await page.locator("#tool-panel label.bf-check input").first().check();
    const picked = await page.getByTestId("q-count").textContent();
    await page.getByRole("button", { name: /Print my visit sheet/ }).click();
    await page.waitForTimeout(400);
    const printed = await page.evaluate(() => window.__printed);
    out.push({ visitDetail: { picked, has: ["Dizziness", "Amlodipine", "home readings", "Knee stiff"].map((s) => printed.includes(s)) } });
    return picked.includes("1 picked") && ["Dizziness in the mornings", "Amlodipine", "home readings", "Knee stiff"].every((s) => printed.includes(s));
  });
  await t("emergencySheetFills", async () => {
    await tab(/Emergency sheet/);
    await page.getByLabel("Full name").fill("Margaret Example");
    await page.getByRole("button", { name: /Fill in from my medicine list/ }).click();
    const meds = await page.getByLabel("Medicines and doses").inputValue();
    await page.getByRole("button", { name: /Print my fridge sheet/ }).click();
    await page.waitForTimeout(400);
    const printed = await page.evaluate(() => window.__printed);
    return meds.includes("Amlodipine") && printed.includes("EMERGENCY INFORMATION") && printed.includes("Margaret Example") && printed.includes("999");
  });
  await t("safetyChecklistCounts", async () => {
    await tab(/Home safety/);
    await page.getByRole("group", { name: "Have you fallen in the past year?" }).getByRole("button", { name: "Yes" }).click();
    const advice = await page.getByTestId("fall-advice").textContent();
    await page.locator("#tool-panel label.bf-check input").first().check();
    const count = await page.getByTestId("safety-count").textContent();
    return advice.includes("yes to 1") && count.includes("1 of 41");
  });
  await t("waistRatioCalculated", async () => {
    await tab(/Waist & weight/);
    await page.getByLabel("Feet").fill("5");
    await page.getByLabel("Inches", { exact: true }).fill("6");
    await page.getByLabel("Waist (inches)").fill("34");
    await page.getByRole("button", { name: /Check my waist/ }).click();
    const result = await page.getByTestId("waist-result").textContent();
    return result.includes("0.52") && result.includes("Increased health risk");
  });
  await t("toolStatePersistsAfterReload", async () => {
    await page.reload({ waitUntil: "networkidle" });
    await tab(/Buddy check-in/);
    const streak = await page.getByTestId("streak-count").textContent();
    await tab(/Blood pressure log/);
    const bp = await page.getByTestId("bp-count").textContent();
    return streak.trim() === "1" && bp.trim() === "3";
  });
  const hrefs = await page.$$eval("a[download]", (links) => [...new Set(links.map((a) => a.getAttribute("href")))]);
  out.push({ downloadLinks: hrefs.length, downloadCountOk: hrefs.length === 6 });
  for (const href of hrefs) {
    const res = await page.request.get(`${base}${href}`);
    const type = res.headers()["content-type"] || "";
    out.push({ download: href, status: res.status(), downloadOk: res.status() === 200 && type.includes("pdf") && (await res.body()).length > 50000 });
  }
  await t("landingDemoReacts", async () => {
    await page.goto(`${base}/`, { waitUntil: "networkidle" });
    await page.locator("button.bf-face", { hasText: "Great" }).first().click();
    for (const name of ["Took my medicines", "Drank some water", "Went for a walk", "Slept well", "Talked with someone"]) await page.getByRole("button", { name }).click();
    return (await page.getByTestId("demo-count").textContent()).includes("5 of 5");
  });
  await t("buyButtonsGoToStripe", async () => {
    const buy = await page.$$eval("a", (links) => links.filter((a) => /buy now/i.test(a.textContent)).map((a) => a.href));
    out.push({ buyLinks: buy.length });
    return buy.length >= 3 && buy.every((h) => h === "https://buy.stripe.com/eVq7sN64LdIU8gSbZj4ZG00");
  });
  await t("landingShowsPriceAndValue", async () => {
    const text = await page.locator("body").innerText();
    return text.includes("$47") && text.includes("$326");
  });
  await t("vslHasNoPrice", async () => {
    await page.goto(`${base}/vsl`, { waitUntil: "networkidle" });
    const text = await page.locator("body").innerText();
    return !/\$\s?\d/.test(text) && !/\b(discount|% off)\b/i.test(text) && !/buy\.stripe\.com/.test(await page.content());
  });
  return out;
}
report.push(...(await offerChecks()));

// ------------------------------------------------------------- small screens

const mobile = await makeContext(390, 844);
await mobile.addCookies(await desktop.cookies());
const mobilePage = watch(await mobile.newPage());
for (const [path, name] of [["/", "landing-mobile"], ["/vsl", "vsl-mobile"], ["/thank-you", "thank-you-mobile"]]) {
  await mobilePage.goto(`${base}${path}`, { waitUntil: "networkidle" });
  const overflow = await mobilePage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  report.push({ path, viewport: "390x844", overflow });
  await mobilePage.screenshot({ path: join(screenshots, `${name}.png`), fullPage: true });
}

// Unlocked tools at 390: every tab, no horizontal overflow.
for (const name of ["Buddy check-in", "Blood pressure log", "Medicines", "Health journal", "Doctor visit prep", "Emergency sheet", "Home safety", "Waist & weight"]) {
  await mobilePage.getByRole("tab", { name }).click();
  await mobilePage.waitForTimeout(250);
  report.push({ path: `/thank-you#${name}`, viewport: "390x844", overflow: await mobilePage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) });
}
await mobilePage.screenshot({ path: join(screenshots, "thank-you-tools-mobile.png"), fullPage: false });

// Small laptop: 1024 wide (the mascot bubble overlapped a CTA at 1024 in an earlier build).
const laptop = await makeContext(1024, 768);
const laptopPage = watch(await laptop.newPage());
for (const [path, name] of [["/", "landing-1024"], ["/vsl", "vsl-1024"], ["/thank-you", "thank-you-1024"]]) {
  await laptopPage.goto(`${base}${path}`, { waitUntil: "networkidle" });
  const overlap = await laptopPage.evaluate(() => {
    const bubble = document.querySelector("main .bf-bubble");
    if (!bubble) return 0;
    const b = bubble.getBoundingClientRect();
    return [...document.querySelectorAll("main a.bf-btn, main a.bf-btn-ghost, main h1")].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width && !(r.right <= b.left || r.left >= b.right || r.bottom <= b.top || r.top >= b.bottom);
    }).length;
  });
  report.push({ path, viewport: "1024x768", overflow: await laptopPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), bubbleOverlapsCta: overlap > 0 ? overlap : 0, bubbleClear: overlap === 0 });
  await laptopPage.screenshot({ path: join(screenshots, `${name}.png`), fullPage: false });
}
await laptop.close();

// Enlarged-text / small-laptop proxy.
const enlarged = await makeContext(720, 450);
const enlargedPage = watch(await enlarged.newPage());
await enlargedPage.goto(`${base}/`, { waitUntil: "networkidle" });
report.push({ path: "/", viewport: "720x450", overflow: await enlargedPage.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) });

await enlarged.close();
await mobile.close();
await desktop.close();
await browser.close();

const failed = report.some((item) => (item.status && item.status >= 400)
  || (typeof item.overflow === "number" && item.overflow > 0)
  || (Array.isArray(item.missingImages) && item.missingImages.length)
  || (typeof item.emptyLinks === "number" && item.emptyLinks > 0)
  || (typeof item.unlabeledControls === "number" && item.unlabeledControls > 0)
  || (typeof item.unnamedButtons === "number" && item.unnamedButtons > 0)
  || (typeof item.h1Count === "number" && item.h1Count !== 1)
  || Object.values(item).some((value) => value === false))
  || errors.length > 0;

const payload = { generatedAt: new Date().toISOString(), base, report, errors };
await writeFile(new URL("./browser-qa-report.json", import.meta.url), JSON.stringify(payload, null, 2));
console.log(JSON.stringify(payload, null, 2));
if (failed) process.exitCode = 1;
