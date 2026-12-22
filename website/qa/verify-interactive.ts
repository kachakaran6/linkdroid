import fs from "node:fs";
import path from "node:path";
import { chromium, webkit } from "playwright";

const BASE_URL = (process.env.AUDIT_URL || "http://127.0.0.1:4321").replace(
  /\/$/,
  "",
);

interface CheckResult {
  name: string;
  pass: boolean;
  details: string;
}

const checks: CheckResult[] = [];

function record(name: string, pass: boolean, details: string) {
  checks.push({ name, pass, details });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${name}: ${details}`);
}

const browser = await chromium.launch({ headless: true });
try {
  // 1. Hero above-the-fold & H1 line count at 360x740 and 390x844 (touch profile)
  for (const vp of [
    { name: "360x740", width: 360, height: 740 },
    { name: "390x844", width: 390, height: 844 },
  ]) {
    const ctx = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    const hero = await page.evaluate((vpH) => {
      const h1 = document.querySelector("[data-hero-title]") as HTMLElement;
      const sub = document.querySelector("[data-hero-sub]") as HTMLElement;
      const primaryTouch = document.querySelector(
        "[data-hero-actions] [data-open-pc-sheet]",
      ) as HTMLElement;
      const primaryDesktop = document.querySelector(
        "[data-hero-actions] .ld-desktop-only",
      ) as HTMLElement;

      const h1Rect = h1.getBoundingClientRect();
      const subRect = sub.getBoundingClientRect();
      const btnRect = primaryTouch.getBoundingClientRect();
      const h1Style = getComputedStyle(h1);
      const lineHeight = parseFloat(h1Style.lineHeight);
      const lines = Math.round(h1Rect.height / lineHeight);

      return {
        h1FontSize: parseFloat(h1Style.fontSize),
        h1Lines: lines,
        h1Bottom: Math.round(h1Rect.bottom),
        subBottom: Math.round(subRect.bottom),
        btnBottom: Math.round(btnRect.bottom),
        btnVisible:
          getComputedStyle(primaryTouch).display !== "none" &&
          btnRect.bottom <= vpH,
        desktopBtnHidden: getComputedStyle(primaryDesktop).display === "none",
        touchBtnText: primaryTouch.textContent?.trim() || "",
      };
    }, vp.height);

    record(
      `Hero above fold (${vp.name})`,
      hero.h1Bottom <= vp.height &&
        hero.subBottom <= vp.height &&
        hero.btnVisible &&
        hero.desktopBtnHidden &&
        hero.h1Lines <= 4,
      `H1=${hero.h1FontSize}px (${hero.h1Lines} lines, bottom=${hero.h1Bottom}), subBottom=${hero.subBottom}, primaryBtnBottom=${hero.btnBottom}/${vp.height}, cta="${hero.touchBtnText}"`,
    );

    await ctx.close();
  }

  // 2. Interactive & Keyboard checks: mobile menu, bottom sheet, FAQ accordion, copy buttons
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);

    // Check no Lenis or pinned elements on touch
    const hasPin = await page.evaluate(
      () => document.querySelectorAll(".pin-spacer").length > 0,
    );
    record("No pinned sections on touch", !hasPin, `pin-spacer count=${hasPin}`);

    // Mobile menu keyboard flow
    await page.focus("#mobile-menu-open");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const menuOpenState = await page.evaluate(() => {
      const drawer = document.getElementById("mobile-menu-drawer")!;
      return {
        visible: !drawer.classList.contains("hidden"),
        activeId: document.activeElement?.id,
        overflowLocked: document.documentElement.style.overflow === "hidden",
      };
    });
    await page.keyboard.press("Shift+Tab");
    const wrappedToEnd = await page.evaluate(() => {
      const drawer = document.getElementById("mobile-menu-drawer")!;
      return drawer.contains(document.activeElement);
    });
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    const menuClosedFocus = await page.evaluate(
      () => document.activeElement?.id,
    );
    record(
      "Mobile menu open/focus-trap/Escape",
      menuOpenState.visible &&
        menuOpenState.overflowLocked &&
        wrappedToEnd &&
        menuClosedFocus === "mobile-menu-open",
      JSON.stringify({ ...menuOpenState, wrappedToEnd, menuClosedFocus }),
    );

    // Link tap closes mobile menu
    await page.click("#mobile-menu-open");
    await page.waitForTimeout(100);
    await page.click('#mobile-menu-drawer a[href="/#features"]');
    await page.waitForTimeout(150);
    const menuClosedAfterLink = await page.evaluate(() =>
      document.getElementById("mobile-menu-drawer")!.classList.contains("hidden"),
    );
    record(
      "Mobile menu closes on link tap",
      menuClosedAfterLink,
      `hidden=${menuClosedAfterLink}`,
    );

    // Bottom sheet keyboard & actions flow
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);
    await page.focus("[data-open-pc-sheet]");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(150);
    const sheetOpen = await page.evaluate(() => {
      const s = document.getElementById("pc-link-sheet")!;
      return {
        visible: !s.classList.contains("hidden"),
        activeId: document.activeElement?.id,
        hasEmailLink: Boolean(
          s.querySelector('a[data-pc-email][href^="mailto:"]'),
        ),
      };
    });
    await page.click("#pc-link-sheet [data-pc-copy]");
    await page.waitForTimeout(150);
    const copyStatus = await page.textContent("#pc-link-sheet [data-pc-status]");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    const sheetClosed = await page.evaluate(() =>
      document.getElementById("pc-link-sheet")!.classList.contains("hidden"),
    );
    record(
      "PC-link bottom sheet flow",
      sheetOpen.visible &&
        sheetOpen.hasEmailLink &&
        Boolean(copyStatus?.includes("copied")) &&
        sheetClosed,
      JSON.stringify({ ...sheetOpen, copyStatus, sheetClosed }),
    );

    // FAQ accordion keyboard toggle
    const firstSummary = page.locator("#faq details summary").first();
    await firstSummary.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(100);
    const faqOpen = await page
      .locator("#faq details")
      .first()
      .evaluate((el: HTMLDetailsElement) => el.open);
    record("FAQ accordion keyboard toggle", faqOpen, `open=${faqOpen}`);

    // /download page: touch PC card at top + copy buttons
    await page.goto(`${BASE_URL}/download`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(400);
    const dlTouch = await page.evaluate(() => {
      const pcCard = document.getElementById("send-pc-link")!;
      const winBtn = document.querySelector(".ld-btn-win-primary")!;
      const pcRect = pcCard.getBoundingClientRect();
      const winRect = winBtn.getBoundingClientRect();
      return {
        pcCardVisible: getComputedStyle(pcCard).display !== "none",
        pcAboveWin: pcRect.top < winRect.top,
        winBtnSecondaryStyle:
          getComputedStyle(winBtn).backgroundColor !== "rgb(53, 106, 230)",
      };
    });
    await page.locator("details summary").first().click();
    await page.waitForTimeout(100);
    await page.locator('[data-copy-text^="Get-FileHash"]').click();
    await page.waitForTimeout(100);
    const psCopyText = await page
      .locator('[data-copy-text^="Get-FileHash"] [data-copy-label]')
      .textContent();
    record(
      "/download touch card & copy buttons",
      dlTouch.pcCardVisible &&
        dlTouch.pcAboveWin &&
        dlTouch.winBtnSecondaryStyle &&
        psCopyText === "Copied",
      JSON.stringify({ ...dlTouch, psCopyText }),
    );

    await ctx.close();
  }

  // 3. Desktop CTA check (hover: hover, pointer: fine)
  {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      hasTouch: false,
      isMobile: false,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(500);
    const desktopCta = await page.evaluate(() => {
      const win = document.querySelector(
        "[data-hero-actions] .ld-desktop-only",
      ) as HTMLElement;
      const touch = document.querySelector(
        "[data-hero-actions] .ld-touch-only",
      ) as HTMLElement;
      return {
        winVisible: getComputedStyle(win).display !== "none",
        touchHidden: getComputedStyle(touch).display === "none",
      };
    });
    record(
      "Desktop keeps Download for Windows CTA",
      desktopCta.winVisible && desktopCta.touchHidden,
      JSON.stringify(desktopCta),
    );
    await ctx.close();
  }

  // 4. JavaScript disabled check (readable & complete)
  {
    const ctx = await browser.newContext({
      viewport: { width: 360, height: 740 },
      hasTouch: true,
      isMobile: true,
      javaScriptEnabled: false,
    });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    const noJs = await page.evaluate(() => ({
      h1Visible: getComputedStyle(document.querySelector("h1")!).opacity === "1",
      stepsCount: document.querySelectorAll("[data-how-step]").length,
      bentoCount: document.querySelectorAll("[data-bento-card]").length,
      scrollWidth: document.documentElement.scrollWidth,
      vpWidth: window.innerWidth,
    }));
    record(
      "JavaScript disabled completeness",
      noJs.h1Visible &&
        noJs.stepsCount === 3 &&
        noJs.bentoCount === 6 &&
        noJs.scrollWidth <= noJs.vpWidth,
      JSON.stringify(noJs),
    );
    await ctx.close();
  }

  // 5. 200% Text Zoom + 4x CPU throttle check
  {
    const ctx = await browser.newContext({
      viewport: { width: 360, height: 740 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    const client = await ctx.newCDPSession(page);
    await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await page.waitForTimeout(200);
    const zoom200 = await page.evaluate(() => {
      const wide: string[] = [];
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const st = getComputedStyle(el);
        if (st.display === "none") continue;
        const r = el.getBoundingClientRect();
        if (r.right > 361) {
          wide.push(`${el.tagName.toLowerCase()}.${el.className}:right=${Math.round(r.right)}:${(el.textContent || "").trim().slice(0, 24)}`);
        }
      }
      return {
        scrollWidth: document.documentElement.scrollWidth,
        vpWidth: window.innerWidth,
        wide: wide.slice(0, 5),
      };
    });
    record(
      "4x CPU throttle + 200% text zoom overflow check",
      zoom200.scrollWidth <= zoom200.vpWidth,
      `scrollWidth=${zoom200.scrollWidth}, vp=${zoom200.vpWidth}, wide=${JSON.stringify(zoom200.wide)}`,
    );
    await ctx.close();
  }
} finally {
  await browser.close();
}

// Also verify WebKit matches touch media query & no overflow on bottom sheet
const wk = await webkit.launch({ headless: true });
try {
  const ctx = await wk.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await ctx.newPage();
  await page.goto(`${BASE_URL}/`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  const wkMatch = await page.evaluate(() => ({
    touchCtaVisible:
      getComputedStyle(
        document.querySelector("[data-hero-actions] .ld-touch-only")!,
      ).display !== "none",
    scrollWidth: document.documentElement.scrollWidth,
    vpWidth: window.innerWidth,
  }));
  record(
    "WebKit touch CTA & zero overflow",
    wkMatch.touchCtaVisible && wkMatch.scrollWidth <= wkMatch.vpWidth,
    JSON.stringify(wkMatch),
  );
  await ctx.close();
} finally {
  await wk.close();
}

const outPath = path.resolve(
  import.meta.dirname,
  "out",
  "after",
  "interactive-checks.json",
);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(checks, null, 2));

const failed = checks.filter((c) => !c.pass);
if (failed.length > 0) {
  console.error(`\n${failed.length} interactive checks failed.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} interactive checks passed.`);
