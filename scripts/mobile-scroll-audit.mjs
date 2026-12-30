/**
 * Mobile cinematic scroll audit — 390×700 (iOS Safari chrome height) + desktop 1440×900.
 * Expects La Vida–style pin/scrub driven by native scroll (no Lenis on mobile).
 *
 * Usage: node scripts/mobile-scroll-audit.mjs [baseUrl] [outDir]
 */
import { chromium } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:3000";
const OUT = process.argv[3] || path.join(os.tmpdir(), "mobile-scroll-audit");
const MOBILE = { width: 390, height: 700 };

fs.mkdirSync(OUT, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function skipIntro(page) {
  const skip = page.getByRole("button", { name: /^Skip$/i }).first();
  if (await skip.isVisible().catch(() => false)) {
    await skip.click({ force: true });
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => {
    document.body.style.overflow = "";
    document.getElementById("page-scroll").style.overflow = "";
    document.documentElement.classList.remove("lenis-stopped");
  });
}

async function assertNoHorizontalOverflow(page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.getElementById("page-scroll").scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert(
    scrollWidth <= innerWidth + 1,
    `Horizontal overflow: scrollWidth=${scrollWidth} innerWidth=${innerWidth}`,
  );
}

async function scrubToSuitePricing(page) {
  await skipIntro(page);
  // Drive native scroll through the mobile hero pin until suite pricing is opaque
  for (let i = 0; i < 28; i += 1) {
    await page.evaluate(() => document.getElementById("page-scroll").scrollBy(0, Math.round(window.innerHeight * 0.22)));
    await page.waitForTimeout(80);
    const opacity = await page.evaluate(() => {
      const el = document.querySelector("[data-suite-pricing]");
      return el ? Number(getComputedStyle(el).opacity || 0) : 0;
    });
    if (opacity > 0.9) return;
  }
}

async function assertPricingFitsStickyFrame(page) {
  const result = await page.evaluate(() => {
    const pricing = document.querySelector("[data-suite-pricing]");
    const cards = [...document.querySelectorAll("[data-pricing-card]")];
    if (!pricing || cards.length !== 3) {
      return { ok: false, reason: `pricing=${!!pricing} cards=${cards.length}` };
    }
    const vh = window.innerHeight;
    const boxes = cards.map((c) => c.getBoundingClientRect());
    const first = boxes[0];
    const last = boxes[2];
    const heading = pricing.querySelector("h2")?.getBoundingClientRect();
    const allIn =
      first.top >= 0 &&
      last.bottom <= vh + 2 &&
      boxes.every((b) => b.width > 0 && b.height > 0);
    const buttons = cards.map((c) => {
      const btn = c.querySelector("button");
      const r = btn?.getBoundingClientRect();
      return Boolean(r && r.bottom <= vh + 2 && r.height > 0);
    });
    return {
      ok: allIn && buttons.every(Boolean),
      vh,
      headingTop: heading?.top ?? null,
      firstTop: first.top,
      lastBottom: last.bottom,
      buttons,
    };
  });
  assert(
    result.ok,
    `Pricing cards clipped in sticky frame: ${JSON.stringify(result)}`,
  );
}

async function stepScrollAudit(page) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(700);
  await skipIntro(page);

  const lenisOn = await page.evaluate(() => Boolean(window.__beachmakerLenis));
  assert(!lenisOn, "Lenis must be disabled on mobile");

  // Cinematic pin must exist (La Vida–style), not flattened document flow
  await page.waitForTimeout(400);
  const hero = await page.evaluate(() => {
    const intro = document.getElementById("intro");
    return {
      className: intro?.className ?? "",
      height: intro?.getBoundingClientRect().height ?? 0,
      hasMobileJourney: intro?.classList.contains("hero-v2-stage--mobile-journey") ?? false,
      stickyPins: [...document.querySelectorAll(".hero-v2-pin, .featured-expand-pin, .amenity-wipe-pin")].filter(
        (el) => getComputedStyle(el).position === "sticky",
      ).length,
      mobileFlowFlat: Boolean(document.querySelector("[data-mobile-suite-flow]")),
    };
  });
  assert(hero.hasMobileJourney, "Mobile cinematic journey class missing");
  assert(!hero.mobileFlowFlat, "Flattened mobile suite flow should be removed");
  assert(hero.stickyPins === 3, `Expected 3 sticky pins on mobile, got ${hero.stickyPins}`);
  assert(hero.height >= 900 && hero.height <= 2800, `Hero track height odd: ${hero.height}`);

  await scrubToSuitePricing(page);
  await assertPricingFitsStickyFrame(page);
  await assertNoHorizontalOverflow(page);

  // Sample rest of page for horizontal overflow
  const maxY = await page.evaluate(() => {
    const se = document.getElementById("page-scroll");
    return Math.max(0, se.scrollHeight - window.innerHeight);
  });
  const step = Math.max(240, Math.floor(maxY / 50));
  for (let y = 0; y <= maxY; y += step) {
    await page.evaluate((top) => document.getElementById("page-scroll").scrollTo(0, top), y);
    await page.waitForTimeout(25);
    await assertNoHorizontalOverflow(page);
  }

  assert(errors.length === 0, `Console/page errors:\n${errors.join("\n")}`);
  return { maxY, hero };
}

async function captureMobile(page, name, fn) {
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(500);
  await fn(page);
  await page.waitForTimeout(250);
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: false });
  console.log("saved", file);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const mobile = await browser.newContext({
    viewport: MOBILE,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const page = await mobile.newPage();

  console.log("Running 390×700 cinematic scroll audit…");
  const { maxY, hero } = await stepScrollAudit(page);
  console.log(`Audit OK (maxY≈${maxY}, heroH=${hero.height}, pins=${hero.stickyPins})`);

  await captureMobile(page, "mob_01_hero_reasons.png", async (p) => {
    await p.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
    await p.waitForTimeout(9500);
  });

  await captureMobile(page, "mob_02_hero_suite_pricing.png", async (p) => {
    await scrubToSuitePricing(p);
  });

  await captureMobile(page, "mob_03_available.png", async (p) => {
    await skipIntro(p);
    await p.locator("#available").scrollIntoViewIfNeeded();
  });

  await captureMobile(page, "mob_04_how_buying_works.png", async (p) => {
    await skipIntro(p);
    await p.locator("#how-to-buy").scrollIntoViewIfNeeded();
  });

  await captureMobile(page, "mob_05_pretty.png", async (p) => {
    await skipIntro(p);
    // Pin start — heading band centered above the stack, fully on-screen
    await p.evaluate(() => {
      const el = document.getElementById("renderings");
      if (!el) return;
      document.getElementById("page-scroll").scrollTo(0, el.offsetTop + 8);
    });
    await p.waitForTimeout(500);
  });

  await captureMobile(page, "mob_06_demand.png", async (p) => {
    await skipIntro(p);
    await p.evaluate(() => {
      const el = document.querySelector(".detail-gallery-stage");
      if (!el) return;
      document.getElementById("page-scroll").scrollTo(0, el.offsetTop - 8);
    });
    await p.waitForTimeout(900);
  });

  await captureMobile(page, "mob_07_amenities.png", async (p) => {
    await skipIntro(p);
    // Early wipe — captions sit above the photo frame (never overlaid)
    await p.evaluate(() => {
      const el = document.getElementById("amenities");
      if (!el) return;
      document.getElementById("page-scroll").scrollTo(0, el.offsetTop + 24);
    });
    await p.waitForTimeout(500);
  });

  await mobile.close();

  // Desktop suite pricing
  const desk = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const dpage = await desk.newPage();
  await dpage.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await dpage.waitForTimeout(800);
  const skip = dpage.getByRole("button", { name: /^Skip$/i }).first();
  if (await skip.isVisible().catch(() => false)) await skip.click({ force: true });
  await dpage.waitForTimeout(700);
  await dpage.waitForFunction(() => Boolean(document.querySelector("#intro canvas")), {
    timeout: 15_000,
  });
  // Binary-search scroll until suite pricing is opaque and #available is off-screen
  await dpage.evaluate(() => {
    const intro = document.getElementById("intro");
    if (!intro) return;
    const y = intro.offsetTop + intro.offsetHeight * 0.82;
    window.__beachmakerLenis?.scrollTo(y, { immediate: true });
    window.scrollTo(0, y);
  });
  await dpage.waitForTimeout(900);
  for (let i = 0; i < 20; i += 1) {
    const state = await dpage.evaluate(() => {
      const pricing = document.querySelector("#intro [data-suite-pricing]");
      const available = document.getElementById("available");
      const opacity = pricing ? Number(getComputedStyle(pricing).opacity || 0) : 0;
      const availTop = available?.getBoundingClientRect().top ?? 9999;
      return { opacity, availTop, progress: document.documentElement.dataset.heroProgress };
    });
    if (state.opacity > 0.9 && state.availTop > 880) break;
    if (state.availTop < 765) {
      // Overshot into #available — ease back
      await dpage.evaluate(() => {
        const y = Math.max(0, window.scrollY - Math.round(window.innerHeight * 0.12));
        window.__beachmakerLenis?.scrollTo(y, { immediate: true });
        window.scrollTo(0, y);
      });
    } else if (state.opacity < 0.9) {
      await dpage.evaluate(() => {
        const y = window.scrollY + Math.round(window.innerHeight * 0.06);
        window.__beachmakerLenis?.scrollTo(y, { immediate: true });
        window.scrollTo(0, y);
      });
    } else break;
    await dpage.waitForTimeout(140);
  }
  await dpage.waitForTimeout(400);
  const deskFile = path.join(OUT, "desk_hero_suite_pricing.png");
  await dpage.screenshot({ path: deskFile, fullPage: false });
  console.log("saved", deskFile);

  await desk.close();
  await browser.close();
  console.log("All captures written to", OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
