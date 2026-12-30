/**
 * iOS Safari vibration audit — WebKit + Chromium at 390×700 (iPhone device).
 * Measures pinned-element Y stability across incremental scrolls while pinned.
 *
 * Usage: node scripts/ios-vibration-audit.mjs [baseUrl]
 */
import { chromium, webkit, devices } from "playwright";
import fs from "node:fs";

const BASE = process.argv[2] || "http://127.0.0.1:3000";
const OUT = "/cursor/stores/self/artifacts/unified-r5";
fs.mkdirSync(OUT, { recursive: true });

const IPHONE = {
  ...devices["iPhone 14"],
  viewport: { width: 390, height: 700 },
};

async function skipIntro(page) {
  await page.waitForSelector("#intro, #page-scroll", { timeout: 60_000 });
  await page.waitForTimeout(800);
  const skip = page.getByRole("button", { name: /^Skip$/i }).first();
  if (await skip.isVisible().catch(() => false)) {
    await skip.click({ force: true });
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => {
    document.body.style.overflow = "";
    document.documentElement.classList.remove("lenis-stopped");
  });
  // Wait for SmoothScroll touch mode
  await page.waitForFunction(
    () => document.documentElement.classList.contains("is-touch-scroll"),
    null,
    { timeout: 10_000 },
  ).catch(() => null);
}

async function scrollTo(page, y) {
  await page.evaluate((top) => {
    const scroller = document.getElementById("page-scroll");
    if (scroller && document.documentElement.classList.contains("is-touch-scroll")) {
      scroller.scrollTop = top;
    } else {
      window.scrollTo(0, top);
    }
  }, y);
}

async function scrollBy(page, dy) {
  await page.evaluate((delta) => {
    const scroller = document.getElementById("page-scroll");
    if (scroller && document.documentElement.classList.contains("is-touch-scroll")) {
      scroller.scrollBy(0, delta);
    } else {
      window.scrollBy(0, delta);
    }
  }, dy);
}

async function measurePinStability(page, selector, steps = 20, stepPx = 28) {
  const samples = [];
  for (let i = 0; i < steps; i += 1) {
    await scrollBy(page, stepPx);
    await page.waitForTimeout(40);
    const y = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      return el ? el.getBoundingClientRect().top : null;
    }, selector);
    samples.push(y);
  }
  const deltas = [];
  for (let i = 1; i < samples.length; i += 1) {
    if (samples[i] == null || samples[i - 1] == null) continue;
    deltas.push(Math.abs(samples[i] - samples[i - 1]));
  }
  const maxDelta = deltas.length ? Math.max(...deltas) : null;
  const meanDelta = deltas.length ? deltas.reduce((a, b) => a + b, 0) / deltas.length : null;
  // Pinned element should hold viewport Y (~0). Allow ≤1.5px subpixel noise.
  return { samples, deltas, maxDelta, meanDelta, stable: maxDelta != null && maxDelta <= 1.5 };
}

async function auditEngine(browserType, name) {
  const browser = await browserType.launch({ headless: true });
  const ctx = await browser.newContext(IPHONE);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await skipIntro(page);
  await page.waitForTimeout(600);

  const mode = await page.evaluate(() => ({
    touchScroll: document.documentElement.classList.contains("is-touch-scroll"),
    hasPageScroll: Boolean(document.getElementById("page-scroll")),
    pageScrollClientH: document.getElementById("page-scroll")?.clientHeight ?? null,
    vh: window.innerHeight,
  }));

  // Enter hero pin range (introDone + scrub track)
  const introTop = await page.evaluate(() => document.getElementById("intro")?.offsetTop ?? 0);
  await scrollTo(page, introTop + 120);
  await page.waitForTimeout(500);

  // Confirm pin is active (top ~0)
  const pinTop = await page.evaluate(() => document.querySelector(".hero-v2-pin")?.getBoundingClientRect().top);
  const hero = await measurePinStability(page, ".hero-v2-pin", 24, 24);
  await page.screenshot({ path: `${OUT}/${name}_hero_pin.png`, fullPage: false });

  // Pretty
  const prettyTop = await page.evaluate(() => document.getElementById("renderings")?.offsetTop ?? 0);
  await scrollTo(page, prettyTop + 60);
  await page.waitForTimeout(400);
  const pretty = await measurePinStability(page, ".featured-expand-stage > div", 16, 28);
  await page.screenshot({ path: `${OUT}/${name}_pretty.png`, fullPage: false });

  // Amenities
  const amenTop = await page.evaluate(() => document.getElementById("amenities")?.offsetTop ?? 0);
  await scrollTo(page, amenTop + 80);
  await page.waitForTimeout(400);
  const amenities = await measurePinStability(page, ".amenity-wipe-pin", 16, 28);
  await page.screenshot({ path: `${OUT}/${name}_amenities.png`, fullPage: false });

  // Demand
  const demandTop = await page.evaluate(
    () => document.querySelector(".detail-gallery-stage")?.offsetTop ?? 0,
  );
  await scrollTo(page, Math.max(0, demandTop - 8));
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}_demand.png`, fullPage: false });

  const transitionFight = await page.evaluate(() => {
    const els = [
      ...document.querySelectorAll(
        "#intro [data-hero-veil], #intro [data-hero-top-scrim], #intro [data-suite-pricing]",
      ),
    ];
    return els.map((el) => {
      const cs = getComputedStyle(el);
      const dur = cs.transitionDuration.split(",").map((d) => d.trim());
      const props = cs.transitionProperty.split(",").map((p) => p.trim());
      const active = props.some(
        (p, i) => p !== "none" && dur[i] && dur[i] !== "0s" && !dur[i].startsWith("0s"),
      );
      return { tag: el.tagName, transition: cs.transitionProperty, duration: cs.transitionDuration, active };
    });
  });

  await browser.close();
  return {
    engine: name,
    mode,
    pinTopBeforeMeasure: pinTop,
    hero: { maxDelta: hero.maxDelta, meanDelta: hero.meanDelta, stable: hero.stable, samplesHead: hero.samples.slice(0, 5) },
    pretty: { maxDelta: pretty.maxDelta, meanDelta: pretty.meanDelta, stable: pretty.stable },
    amenities: { maxDelta: amenities.maxDelta, meanDelta: amenities.meanDelta, stable: amenities.stable },
    transitionFight,
    noTransitionFight: transitionFight.every((t) => !t.active),
  };
}

const results = [];
results.push(await auditEngine(chromium, "chromium"));
try {
  results.push(await auditEngine(webkit, "webkit"));
} catch (err) {
  results.push({ engine: "webkit", error: String(err) });
}

fs.writeFileSync(`${OUT}/stability-report.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));

const failed = results.filter(
  (r) =>
    r.error ||
    !r.mode?.touchScroll ||
    !r.hero?.stable ||
    r.noTransitionFight === false,
);
if (failed.length) {
  console.error("\nFAIL — vibration risks remain");
  process.exitCode = 1;
} else {
  console.log("\nPASS — touch-scroll on, hero pin Y stable (Δ≤1.5px), no transition fight");
}
