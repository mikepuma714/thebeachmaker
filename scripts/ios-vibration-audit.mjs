/**
 * Sticky-scene stability audit for WebKit and Chromium at 390×700.
 *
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

const DEVICE = { ...devices["iPhone 14"], viewport: { width: 390, height: 700 }, deviceScaleFactor: 2 };

const SCENES = [
  { name: "hero", track: "#intro", frame: ".hero-v2-pin", shot: 0.75 },
  { name: "pretty", track: "#renderings", frame: ".featured-expand-pin", shot: 0.2 },
  { name: "amenities", track: ".amenity-wipe-stage", frame: ".amenity-wipe-pin", shot: 0.02 },
];

async function open(page) {
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 120_000 });
  await page.getByRole("button", { name: /^Skip$/i }).first().click();
  await page.waitForSelector(".hero-v2-stage--mobile-journey");
  await page.waitForSelector(".amenity-wipe-stage");
  await page.waitForTimeout(500);
}

async function goTo(page, scene, progress) {
  await page.evaluate(
    ({ track, frame, progress }) => {
      const t = document.querySelector(track);
      const f = document.querySelector(frame);
      const top = t.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, Math.round(top + (t.offsetHeight - f.offsetHeight) * progress));
    },
    { ...scene, progress },
  );
  await page.waitForTimeout(700);
}

function measure(page, scene) {
  return page.evaluate(async ({ track, frame }) => {
    const t = document.querySelector(track);
    const f = document.querySelector(frame);
    const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const start = Math.ceil(t.getBoundingClientRect().top + window.scrollY);
    const travel = t.offsetHeight - f.offsetHeight;
    const step = Math.floor((travel - 40) / 20);

    window.scrollTo(0, start + 20);
    await nextFrame();
    await nextFrame();

    const samples = [];
    const read = () => samples.push(f.getBoundingClientRect().top);
    for (const dir of [1, -1]) {
      for (let i = 0; i < 20; i += 1) {
        window.scrollBy(0, dir * step);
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
      samples: samples.length,
      maxOffset: Math.max(...samples.map(Math.abs)),
      maxDeltaY: Math.max(...deltas.map(Math.abs)),
      reversals,
      transitions,
    };
  }, scene);
}

async function audit(type, engine) {
  const browser = await type.launch({ headless: true });
  const ctx = await browser.newContext(DEVICE);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await open(page);

  const env = await page.evaluate(() => ({
    coarse: matchMedia("(pointer: coarse)").matches,
    lenis: Boolean(window.__beachmakerLenis),
    gsapPins: document.querySelectorAll(".pin-spacer").length,
  }));

  const scenes = {};
  for (const scene of SCENES) {
    await goTo(page, scene, 0.05);
    scenes[scene.name] = await measure(page, scene);
    await goTo(page, scene, scene.shot);
    await page.screenshot({ path: `${OUT}/${engine}_${scene.name}.png` });
  }

  await goTo(page, SCENES[1], 1);
  const prettyEnd = await page.evaluate(() => {
    const titles = [...document.querySelectorAll("[data-featured-titles] > span")];
    const area = document.querySelector(".featured-expand-area").getBoundingClientRect();
    const band = document.querySelector("[data-featured-titles]").getBoundingClientRect();
    return {
      headingVisible: titles.every((el) => {
        const r = el.getBoundingClientRect();
        return getComputedStyle(el).opacity === "1" && r.top >= 76 && r.bottom <= area.top + 1;
      }),
      bandBottom: band.bottom,
      clip: getComputedStyle(document.querySelector("[data-featured-expand]")).clipPath,
    };
  });
  await page.screenshot({ path: `${OUT}/${engine}_pretty_expanded.png` });

  const frameTops = [];
  for (const p of [0.02, 0.2, 0.4, 0.6, 0.8, 0.98]) {
    await goTo(page, SCENES[2], p);
    frameTops.push(
      await page.evaluate(() => ({
        label: document.querySelector("[data-amenity-label]").textContent,
        top: document.querySelector("[data-amenity-frame]").getBoundingClientRect().top,
      })),
    );
  }

  await page.evaluate(() => {
    const el = document.querySelector(".detail-gallery-stage");
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
  });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/${engine}_demand.png` });

  // Real input where the engine supports it.
  let input = "programmatic";
  if (engine === "chromium") {
    await goTo(page, SCENES[0], 0.1);
    const cdp = await ctx.newCDPSession(page);
    await page.evaluate(() => {
      window.__tops = [];
      const f = document.querySelector(".hero-v2-pin");
      const tick = () => {
        window.__tops.push([window.scrollY, f.getBoundingClientRect().top]);
        if (!window.__stop) requestAnimationFrame(tick);
      };
      tick();
    });
    await cdp.send("Input.synthesizeScrollGesture", {
      x: 200, y: 500, yDistance: -400, gestureSourceType: "touch", speed: 600,
    });
    const tops = await page.evaluate(() => ((window.__stop = true), window.__tops));
    input = {
      type: "touch",
      frames: tops.length,
      scrolled: tops.at(-1)[0] - tops[0][0],
      maxOffset: Math.max(...tops.map(([, y]) => Math.abs(y))),
    };
  }

  await browser.close();
  return { engine, env, scenes, prettyEnd, amenityFrames: frameTops, input, errors };
}

const results = [await audit(webkit, "webkit"), await audit(chromium, "chromium")];
fs.writeFileSync(`${OUT}/stability-report.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));

const failures = [];
for (const r of results) {
  const check = (ok, msg) => ok || failures.push(`${r.engine}: ${msg}`);
  check(!r.env.lenis && r.env.gsapPins === 0, "unexpected Lenis or GSAP pin");
  check(r.errors.length === 0, r.errors.join("; "));
  for (const [name, s] of Object.entries(r.scenes)) {
    check(s.position === "sticky" && s.frameTransform === "none", `${name} not sticky`);
    check(s.travel > 300, `${name} track too short`);
    check(s.maxDeltaY === 0 && s.reversals === 0 && s.maxOffset < 1, `${name} moved`);
    check(s.transitions.length === 0, `${name} has transitions`);
  }
  check(r.prettyEnd.headingVisible, "pretty heading hidden");
  check(new Set(r.amenityFrames.map((f) => f.label)).size === 6, "amenity slides skipped");
  check(new Set(r.amenityFrames.map((f) => f.top)).size === 1, "amenity frame resized");
  if (typeof r.input === "object") check(r.input.scrolled > 100 && r.input.maxOffset < 1, "touch gesture");
}
if (failures.length) {
  console.error("FAIL\n" + failures.join("\n"));
  process.exit(1);
}
console.log("PASS");
