/**
 * Mobile scroll audit for WebKit and Chromium at 390×844 and 390×700.
 *
 * Checks that the hero fills the viewport edge to edge and that pricing fits.
 * For each pinned scene it scrolls 20 steps down and 20 steps back up. The frame's
 * Y position is read synchronously after every scroll change (before any scroll
 * handler or animation frame can correct it) and again on the next frames.
 *
 * Usage: node scripts/ios-vibration-audit.mjs [baseUrl] [outDir]
 */
import { chromium, webkit, devices } from "playwright";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.argv[2] || "http://127.0.0.1:3000";
const OUT = process.argv[3] || path.join(os.tmpdir(), "ios-vibration-audit");
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 390, height: 700 },
];

const SCENES = [
  { name: "hero", track: "#intro", frame: ".hero-v2-pin", shot: 0.75 },
  { name: "pretty", track: "#renderings", frame: ".featured-expand-pin", shot: 0.2 },
  { name: "amenities", track: ".amenity-wipe-stage", frame: ".amenity-wipe-pin", shot: 0.02 },
];

function coverage(page) {
  return page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, right: r.right, bottom: r.bottom };
    };
    const frame = document.querySelector(".hero-v2-pin");
    const w = window.innerWidth;
    const h = window.innerHeight;
    const corners = [
      [0, h - 1],
      [w - 1, h - 1],
      [w - 1, h / 2],
      [w / 2, h - 1],
    ];
    return {
      viewport: { w, h },
      scroller: box(document.getElementById("page-scroll")),
      frame: box(frame),
      image: box(frame.querySelector("img")),
      edgesHitHero: corners.every(([x, y]) => frame.contains(document.elementFromPoint(x, y))),
    };
  });
}

async function goTo(page, scene, progress) {
  await page.evaluate(
    ({ track, frame, progress }) => {
      const s = document.getElementById("page-scroll");
      const t = document.querySelector(track);
      const f = document.querySelector(frame);
      const top = t.getBoundingClientRect().top + s.scrollTop;
      s.scrollTop = Math.round(top + (t.offsetHeight - f.offsetHeight) * progress);
    },
    { ...scene, progress },
  );
  await page.waitForTimeout(700);
}

function measure(page, scene) {
  return page.evaluate(async ({ track, frame }) => {
    const s = document.getElementById("page-scroll");
    const t = document.querySelector(track);
    const f = document.querySelector(frame);
    const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const start = Math.ceil(t.getBoundingClientRect().top + s.scrollTop);
    const travel = t.offsetHeight - f.offsetHeight;
    const step = Math.floor((travel - 40) / 20);

    s.scrollTop = start + 20;
    await nextFrame();
    await nextFrame();

    const samples = [];
    let scrolled = 0;
    const read = () => samples.push(f.getBoundingClientRect().top);
    for (const dir of [1, -1]) {
      for (let i = 0; i < 20; i += 1) {
        const before = s.scrollTop;
        s.scrollTop = before + dir * step;
        scrolled += Math.abs(s.scrollTop - before);
        read(); // same task: only compositor-managed positioning is already correct here
        await nextFrame();
        read();
        await nextFrame();
        read();
      }
    }
    const deltas = samples.slice(1).map((y, i) => y - samples[i]);
    let reversals = 0;
    let sign = 0;
    for (const d of deltas) {
      if (d === 0) continue;
      if (sign && Math.sign(d) !== sign) reversals += 1;
      sign = Math.sign(d);
    }

    const transitions = [f, ...f.querySelectorAll("*")]
      .filter((el) => !el.closest("button"))
      .map((el) => getComputedStyle(el))
      .filter((cs) => cs.transitionDuration.split(",").some((d) => parseFloat(d) > 0))
      .map((cs) => `${cs.transitionProperty} ${cs.transitionDuration}`);

    return {
      position: getComputedStyle(f).position,
      frameTransform: getComputedStyle(f).transform,
      frameHeight: f.offsetHeight,
      travel,
      scrolled,
      samples: samples.length,
      maxOffset: Math.max(...samples.map(Math.abs)),
      maxDeltaY: Math.max(...deltas.map(Math.abs)),
      reversals,
      transitions,
    };
  }, scene);
}

async function audit(type, engine, viewport) {
  const tag = `${engine}_${viewport.width}x${viewport.height}`;
  const browser = await type.launch({ headless: true });
  const ctx = await browser.newContext({ ...devices["iPhone 14"], viewport, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await page.waitForTimeout(800);
  const intro = await coverage(page);
  await page.screenshot({ path: `${OUT}/${tag}_intro.png` });

  await page.getByRole("button", { name: /^Skip$/i }).first().click();
  await page.waitForSelector(".hero-v2-stage--mobile-journey");
  await page.waitForSelector(".amenity-wipe-stage");
  await page.waitForTimeout(500);

  const env = await page.evaluate(() => ({
    coarse: matchMedia("(pointer: coarse)").matches,
    lenis: Boolean(window.__beachmakerLenis),
    gsapPins: document.querySelectorAll(".pin-spacer").length,
    bodyPadding: getComputedStyle(document.body).padding,
    mainPadding: getComputedStyle(document.getElementById("main")).padding,
  }));

  await goTo(page, SCENES[0], 0.2);
  const pinned = await coverage(page);
  await page.screenshot({ path: `${OUT}/${tag}_hero_start.png` });

  const scenes = {};
  for (const scene of SCENES) {
    await goTo(page, scene, 0.05);
    scenes[scene.name] = await measure(page, scene);
    await goTo(page, scene, scene.shot);
    await page.screenshot({ path: `${OUT}/${tag}_${scene.name}.png` });
  }

  await goTo(page, SCENES[0], 0.75);
  const pricing = await page.evaluate(() => {
    const layer = document.querySelector("[data-suite-pricing]");
    const frame = document.querySelector(".hero-v2-pin").getBoundingClientRect();
    const header = document.querySelector("header").getBoundingClientRect();
    const heading = layer.querySelector("h2").getBoundingClientRect();
    const cards = [...layer.querySelectorAll("[data-pricing-card]")].map((c) => c.getBoundingClientRect());
    const skip = layer.querySelector(":scope > button").getBoundingClientRect();
    const stacked = [heading, ...cards, skip];
    return {
      opacity: Number(getComputedStyle(layer).opacity),
      cards: cards.length,
      fits:
        heading.top >= header.bottom &&
        skip.bottom <= frame.bottom &&
        stacked.every((r, i) => r.left >= 0 && r.right <= frame.right && (i === 0 || r.top >= stacked[i - 1].bottom)),
      headingTop: heading.top,
      bottom: skip.bottom,
    };
  });

  await goTo(page, SCENES[1], 1);
  const prettyEnd = await page.evaluate(() => {
    const titles = [...document.querySelectorAll("[data-featured-titles] > span")];
    const area = document.querySelector(".featured-expand-area").getBoundingClientRect();
    const focus = document.querySelector("[data-featured-expand]");
    const box = focus.getBoundingClientRect();
    return {
      headingVisible: titles.every((el) => {
        const r = el.getBoundingClientRect();
        return getComputedStyle(el).opacity === "1" && r.top >= 76 && r.bottom <= area.top + 1;
      }),
      fills: Math.abs(box.width - area.width) < 1 && Math.abs(box.height - area.height) < 1,
      clip: getComputedStyle(focus).clipPath,
    };
  });
  await page.screenshot({ path: `${OUT}/${tag}_pretty_expanded.png` });

  const amenityFrames = [];
  for (const p of [0.02, 0.2, 0.4, 0.6, 0.8, 0.98]) {
    await goTo(page, SCENES[2], p);
    amenityFrames.push(
      await page.evaluate(() => ({
        label: document.querySelector("[data-amenity-label]").textContent,
        top: document.querySelector("[data-amenity-frame]").getBoundingClientRect().top,
      })),
    );
  }

  await page.evaluate(() => {
    const s = document.getElementById("page-scroll");
    s.scrollTop += document.querySelector(".detail-gallery-stage").getBoundingClientRect().top;
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/${tag}_demand.png` });

  // Real touch input where the engine supports it.
  let input = "programmatic";
  if (engine === "chromium") {
    await goTo(page, SCENES[0], 0.1);
    const cdp = await ctx.newCDPSession(page);
    await page.evaluate(() => {
      window.__tops = [];
      const s = document.getElementById("page-scroll");
      const f = document.querySelector(".hero-v2-pin");
      const tick = () => {
        window.__tops.push([s.scrollTop, f.getBoundingClientRect().top]);
        if (!window.__stop) requestAnimationFrame(tick);
      };
      tick();
    });
    const touch = (type, y) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 200, y }] });
    await touch("touchStart", 500);
    for (let i = 1; i <= 20; i += 1) {
      await touch("touchMove", 500 - i * 15);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(200);
    await touch("touchEnd");
    await page.waitForTimeout(300);
    const tops = await page.evaluate(() => ((window.__stop = true), window.__tops));
    input = {
      type: "touch",
      frames: tops.length,
      scrolled: tops.at(-1)[0] - tops[0][0],
      maxOffset: Math.max(...tops.map(([, y]) => Math.abs(y))),
    };
  }

  await browser.close();
  return { engine, viewport, env, intro, pinned, scenes, pricing, prettyEnd, amenityFrames, input, errors };
}

const results = [];
for (const [type, engine] of [
  [webkit, "webkit"],
  [chromium, "chromium"],
]) {
  for (const viewport of VIEWPORTS) results.push(await audit(type, engine, viewport));
}
fs.writeFileSync(`${OUT}/stability-report.json`, JSON.stringify(results, null, 2));

const failures = [];
for (const r of results) {
  const tag = `${r.engine} ${r.viewport.width}x${r.viewport.height}`;
  const check = (ok, msg) => ok || failures.push(`${tag}: ${msg}`);
  const full = (b) => b.top === 0 && b.left === 0 && b.right === r.viewport.width && b.bottom === r.viewport.height;
  check(!r.env.lenis && r.env.gsapPins === 0, "unexpected Lenis or GSAP pin");
  check(r.env.bodyPadding === "0px" && r.env.mainPadding === "0px", "unexpected page padding");
  check(r.errors.length === 0, r.errors.join("; "));
  for (const [name, c] of [["intro", r.intro], ["pinned", r.pinned]]) {
    check(full(c.scroller) && full(c.frame) && full(c.image) && c.edgesHitHero, `${name} hero gap ${JSON.stringify(c)}`);
  }
  for (const [name, s] of Object.entries(r.scenes)) {
    check(s.position === "sticky" && s.frameTransform === "none", `${name} not sticky`);
    check(s.frameHeight === r.viewport.height, `${name} frame height ${s.frameHeight}`);
    check(s.travel > 300 && s.scrolled > s.travel, `${name} did not scroll`);
    check(s.maxDeltaY === 0 && s.reversals === 0 && s.maxOffset < 1, `${name} moved`);
    check(s.transitions.length === 0, `${name} has transitions`);
  }
  check(r.pricing.opacity === 1 && r.pricing.cards === 3 && r.pricing.fits, `pricing ${JSON.stringify(r.pricing)}`);
  check(r.prettyEnd.headingVisible && r.prettyEnd.fills, `pretty ${JSON.stringify(r.prettyEnd)}`);
  check(new Set(r.amenityFrames.map((f) => f.label)).size === 6, "amenity slides skipped");
  check(new Set(r.amenityFrames.map((f) => f.top)).size === 1, "amenity frame resized");
  if (typeof r.input === "object") check(r.input.scrolled > 100 && r.input.maxOffset < 1, "touch gesture");
  console.log(
    tag,
    `hero ${r.pinned.frame.left},${r.pinned.frame.top} → ${r.pinned.frame.right},${r.pinned.frame.bottom};`,
    Object.entries(r.scenes).map(([n, s]) => `${n} ΔY=${s.maxDeltaY}`).join(" "),
    `; pricing fits=${r.pricing.fits}`,
  );
}
if (failures.length) {
  console.error("FAIL\n" + failures.join("\n"));
  process.exit(1);
}
console.log("PASS");
