import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:4321";
const OUT = path.resolve(import.meta.dirname, "out", "polish-after");
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
try {
  // Desktop 1440x900 light + dark
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      hasTouch: false,
      isMobile: false,
      colorScheme: theme,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, `desktop-1440-${theme}-top.png`) });
    const total = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= total; y += 600) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(50);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(200);
    await page.screenshot({
      path: path.join(OUT, `desktop-1440-${theme}-full.png`),
      fullPage: true,
    });
    await ctx.close();
  }

  // Mobile 390x844 inner pages + interactive feature checks + 320x568 overflow/tap check
  for (const vp of [
    { name: "320", width: 320, height: 568 },
    { name: "390", width: 390, height: 844 },
  ]) {
    for (const pg of [
      { s: "home", u: "/" },
      { s: "download", u: "/download" },
      { s: "guide", u: "/guides/mirror-android-to-pc-usb" },
      { s: "compare", u: "/compare/scrcpy-alternative" },
    ]) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        hasTouch: true,
        isMobile: true,
        colorScheme: "light",
      });
      const page = await ctx.newPage();
      await page.goto(`${BASE}${pg.u}`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);

      if (vp.name === "390" && pg.s === "home") {
        await page.screenshot({ path: path.join(OUT, "mobile-390-light-top.png") });
        await page.click('[data-preset-btn="pip"]');
        const pipPressed = await page.getAttribute('[data-preset-btn="pip"]', "aria-pressed");
        await page.click("[data-privacy-toggle]");
        const privTitle = await page.textContent("[data-privacy-state-title]");
        console.log("Interactive features:", { pipPressed, privTitle });
        if (pipPressed !== "true" || !privTitle?.includes("Ctrl+H")) {
          throw new Error("Interactive feature check failed");
        }
        // Reset back for screenshot
        await page.click('[data-preset-btn="balanced"]');
        await page.click("[data-privacy-toggle]");
      }

      const total = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y <= total; y += 500) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(40);
      }

      const metrics = await page.evaluate(() => {
        const vpW = window.innerWidth;
        const smallTexts = Array.from(document.querySelectorAll("body *")).filter((el) => {
          if (el.closest('[aria-hidden="true"]') || el.tagName === "SCRIPT" || el.tagName === "STYLE") {
            return false;
          }
          const st = getComputedStyle(el);
          if (st.display === "none") return false;
          const hasText = Array.from(el.childNodes).some(
            (n) => n.nodeType === 3 && (n.textContent || "").trim().length > 0,
          );
          return hasText && parseFloat(st.fontSize) < 11.5;
        }).length;

        const smallTaps = Array.from(
          document.querySelectorAll("a, button, summary, input, [role='button']"),
        )
          .filter((el) => {
            if (el.classList.contains("ld-skip-link")) return false;
            const st = getComputedStyle(el);
            if (st.display === "none" || st.visibility === "hidden") return false;
            const r = el.getBoundingClientRect();
            return (r.width > 0 || r.height > 0) && (r.width < 43.5 || r.height < 43.5);
          })
          .map((el) => `${el.tagName}:${(el.textContent || "").trim().slice(0, 24)}`);

        return {
          scrollW: document.documentElement.scrollWidth,
          vpW,
          smallTexts,
          smallTaps,
        };
      });

      console.log(`Check ${vp.name} ${pg.s}:`, JSON.stringify(metrics));
      if (metrics.scrollW > metrics.vpW || metrics.smallTexts > 0 || metrics.smallTaps.length > 0) {
        throw new Error(`Audit failed on ${vp.name} ${pg.s}: ${JSON.stringify(metrics)}`);
      }

      if (vp.name === "390") {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(150);
        await page.screenshot({
          path: path.join(OUT, `mobile-390-${pg.s}.png`),
          fullPage: true,
        });
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
console.log("All polish checks passed.");
