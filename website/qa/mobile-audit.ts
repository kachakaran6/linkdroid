import fs from "node:fs";
import path from "node:path";
import { chromium, webkit, type Browser, type Page } from "playwright";

const AUDIT_URL = (
  process.env.AUDIT_URL || "https://linkdroid.samyukt.pro"
).replace(/\/$/, "");
const AUDIT_PHASE = process.env.AUDIT_PHASE === "after" ? "after" : "before";
const OUT_DIR = path.resolve(
  import.meta.dirname,
  "out",
  AUDIT_PHASE,
);

fs.mkdirSync(OUT_DIR, { recursive: true });

interface ViewportSpec {
  name: string;
  width: number;
  height: number;
}

const VIEWPORTS: ViewportSpec[] = [
  { name: "320x568", width: 320, height: 568 },
  { name: "360x740", width: 360, height: 740 },
  { name: "375x667", width: 375, height: 667 },
  { name: "390x844", width: 390, height: 844 },
  { name: "412x915", width: 412, height: 915 },
  { name: "430x932", width: 430, height: 932 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "844x390-land", width: 844, height: 390 },
];

const PAGES = [
  { slug: "home", route: "/" },
  { slug: "download", route: "/download" },
  { slug: "guide", route: "/guides/mirror-android-to-pc-usb" },
];

interface OverflowHit {
  selector: string;
  right: number;
  width: number;
  viewport: number;
  text: string;
}

interface SmallTextHit {
  selector: string;
  fontSize: number;
  text: string;
}

interface TapTargetHit {
  selector: string;
  width: number;
  height: number;
  text: string;
}

interface PageMetrics {
  engine: string;
  route: string;
  viewport: string;
  theme: "light" | "dark";
  reducedMotion: boolean;
  docScrollWidth: number;
  viewportWidth: number;
  overflows: OverflowHit[];
  smallTexts: SmallTextHit[];
  smallTapTargets: TapTargetHit[];
  leaks: string[];
  cls: number;
  consoleErrors: string[];
  failedRequests: string[];
  screenshot: string;
}

async function inspectPage(
  page: Page,
  viewportWidth: number,
): Promise<{
  docScrollWidth: number;
  overflows: OverflowHit[];
  smallTexts: SmallTextHit[];
  smallTapTargets: TapTargetHit[];
  leaks: string[];
  cls: number;
}> {
  return await page.evaluate(async (vpWidth) => {
    function cssPath(el: Element): string {
      const tag = el.tagName.toLowerCase();
      if (el.id) return `${tag}#${el.id}`;
      const cls =
        typeof el.className === "string" && el.className.trim()
          ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
          : "";
      return `${tag}${cls}`;
    }

    // Install CLS observer before scrolling
    let clsValue = 0;
    try {
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { value?: number; hadRecentInput?: boolean }
        >) {
          if (!entry.hadRecentInput && typeof entry.value === "number") {
            clsValue += entry.value;
          }
        }
      });
      obs.observe({ type: "layout-shift", buffered: true });
    } catch {
      // PerformanceObserver layout-shift is optional across browsers
    }

    // Scroll down gradually to trigger scroll scenes and measure CLS
    const totalHeight = document.documentElement.scrollHeight;
    for (let y = 0; y <= totalHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 120));

    const docScrollWidth = document.documentElement.scrollWidth;
    const overflows: OverflowHit[] = [];
    const seenOverflow = new Set<string>();

    const allEls = Array.from(document.querySelectorAll("body *"));
    for (const el of allEls) {
      if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") {
        continue;
      }
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (el.getAttribute("aria-hidden") === "true" && el.classList.contains("ld-grain")) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right > vpWidth + 1) {
        // Ignore children inside intentionally scrollable overflow-x containers (e.g. <pre>)
        let insideScrollBox = false;
        let anc: Element | null = el.parentElement;
        while (anc && anc !== document.body) {
          const ox = getComputedStyle(anc).overflowX;
          if (ox === "auto" || ox === "scroll") {
            insideScrollBox = true;
            break;
          }
          anc = anc.parentElement;
        }
        if (insideScrollBox) continue;

        const sel = cssPath(el);
        const key = `${sel}:${Math.round(rect.width)}`;
        if (!seenOverflow.has(key)) {
          seenOverflow.add(key);
          overflows.push({
            selector: sel,
            right: Math.round(rect.right),
            width: Math.round(rect.width),
            viewport: vpWidth,
            text: (el.textContent || "").trim().slice(0, 48),
          });
        }
      }
    }

    const smallTexts: SmallTextHit[] = [];
    const seenSmallText = new Set<string>();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const txt = (node.textContent || "").trim();
      if (!txt) continue;
      const parent = node.parentElement;
      if (!parent) continue;
      if (
        parent.closest("[aria-hidden='true']") ||
        parent.tagName === "SCRIPT" ||
        parent.tagName === "STYLE"
      ) {
        continue;
      }
      const style = getComputedStyle(parent);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = parent.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      let fsPx = parseFloat(style.fontSize);
      const ownerSvg = parent.closest("svg");
      if (ownerSvg && ownerSvg.viewBox && ownerSvg.viewBox.baseVal.width > 0) {
        const svgRect = ownerSvg.getBoundingClientRect();
        if (svgRect.width > 0) {
          fsPx = fsPx * (svgRect.width / ownerSvg.viewBox.baseVal.width);
        }
      }
      if (fsPx < 11.5) {
        const sel = cssPath(parent);
        const key = `${sel}:${fsPx.toFixed(1)}`;
        if (!seenSmallText.has(key)) {
          seenSmallText.add(key);
          smallTexts.push({
            selector: sel,
            fontSize: Number(fsPx.toFixed(2)),
            text: txt.slice(0, 48),
          });
        }
      }
    }

    const smallTapTargets: TapTargetHit[] = [];
    const interactives = Array.from(
      document.querySelectorAll("a, button, summary, input, [role='button']"),
    );
    for (const el of interactives) {
      if (el.classList.contains("ld-skip-link")) continue;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.width < 43.5 || rect.height < 43.5) {
        smallTapTargets.push({
          selector: cssPath(el),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          text: (
            el.getAttribute("aria-label") ||
            el.textContent ||
            ""
          )
            .trim()
            .slice(0, 48),
        });
      }
    }

    const bodyText = document.body.innerText || "";
    const leakPatterns: RegExp[] = [
      /\{\{[^}]*\}\}/g,
      /REPLACE WITH[^.\n]*/gi,
      /Real capture pending/gi,
      /\bTODO\b/g,
      /\blorem\b/gi,
    ];
    const leaks: string[] = [];
    for (const pat of leakPatterns) {
      const m = bodyText.match(pat);
      if (m) leaks.push(...m.slice(0, 10));
    }

    return {
      docScrollWidth,
      overflows: overflows.slice(0, 20),
      smallTexts: smallTexts.slice(0, 20),
      smallTapTargets: smallTapTargets.slice(0, 25),
      leaks: Array.from(new Set(leaks)),
      cls: Number(clsValue.toFixed(4)),
    };
  }, viewportWidth);
}

async function runEngine(
  engineName: "chromium" | "webkit",
  browser: Browser,
): Promise<PageMetrics[]> {
  const results: PageMetrics[] = [];

  for (const vp of VIEWPORTS) {
    for (const theme of ["light", "dark"] as const) {
      for (const pageSpec of PAGES) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: true,
          isMobile: vp.width < 768,
          deviceScaleFactor: 2,
          colorScheme: theme,
          reducedMotion: "no-preference",
        });
        const page = await context.newPage();
        const consoleErrors: string[] = [];
        const failedRequests: string[] = [];

        page.on("console", (msg) => {
          if (msg.type() === "error") consoleErrors.push(msg.text());
        });
        page.on("pageerror", (err) => consoleErrors.push(err.message));
        page.on("requestfailed", (req) => {
          failedRequests.push(`${req.url()} (${req.failure()?.errorText})`);
        });

        await page.goto(`${AUDIT_URL}${pageSpec.route}`, {
          waitUntil: "domcontentloaded",
          timeout: 30000,
        });
        await page.waitForTimeout(700);

        const metrics = await inspectPage(page, vp.width);
        const shotName = `${engineName}-${pageSpec.slug}-${vp.name}-${theme}.png`;
        await page.screenshot({
          path: path.join(OUT_DIR, shotName),
          fullPage: true,
        });

        // Per-section screenshots on home at 360x740 & 390x844
        if (
          pageSpec.slug === "home" &&
          (vp.name === "360x740" || vp.name === "390x844")
        ) {
          const sections = page.locator("main > section, footer");
          const count = await sections.count();
          for (let i = 0; i < count; i++) {
            const sec = sections.nth(i);
            try {
              await sec.scrollIntoViewIfNeeded({ timeout: 3000 });
              await page.waitForTimeout(100);
              await sec.screenshot({
                path: path.join(
                  OUT_DIR,
                  `sec-${engineName}-${vp.name}-${theme}-${String(i + 1).padStart(2, "0")}.png`,
                ),
              });
            } catch {
              // Skip section screenshot if detached or scrolled out
            }
          }
        }

        results.push({
          engine: engineName,
          route: pageSpec.route,
          viewport: vp.name,
          theme,
          reducedMotion: false,
          docScrollWidth: metrics.docScrollWidth,
          viewportWidth: vp.width,
          overflows: metrics.overflows,
          smallTexts: metrics.smallTexts,
          smallTapTargets: metrics.smallTapTargets,
          leaks: metrics.leaks,
          cls: metrics.cls,
          consoleErrors,
          failedRequests,
          screenshot: shotName,
        });

        await context.close();
      }
    }
  }

  // Reduced-motion pass on all 3 pages at 390x844 (light & dark)
  for (const theme of ["light", "dark"] as const) {
    for (const pageSpec of PAGES) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      const consoleErrors: string[] = [];
      const failedRequests: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("requestfailed", (req) => {
        failedRequests.push(`${req.url()} (${req.failure()?.errorText})`);
      });

      await page.goto(`${AUDIT_URL}${pageSpec.route}`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      await page.waitForTimeout(600);
      const metrics = await inspectPage(page, 390);
      const shotName = `${engineName}-${pageSpec.slug}-390x844-${theme}-reduced.png`;
      await page.screenshot({
        path: path.join(OUT_DIR, shotName),
        fullPage: true,
      });
      results.push({
        engine: engineName,
        route: pageSpec.route,
        viewport: "390x844",
        theme,
        reducedMotion: true,
        docScrollWidth: metrics.docScrollWidth,
        viewportWidth: 390,
        overflows: metrics.overflows,
        smallTexts: metrics.smallTexts,
        smallTapTargets: metrics.smallTapTargets,
        leaks: metrics.leaks,
        cls: metrics.cls,
        consoleErrors,
        failedRequests,
        screenshot: shotName,
      });
      await context.close();
    }
  }

  return results;
}

const allResults: PageMetrics[] = [];

const chromiumBrowser = await chromium.launch({ headless: true });
try {
  allResults.push(...(await runEngine("chromium", chromiumBrowser)));
} finally {
  await chromiumBrowser.close();
}

const webkitBrowser = await webkit.launch({ headless: true });
try {
  allResults.push(...(await runEngine("webkit", webkitBrowser)));
} finally {
  await webkitBrowser.close();
}

const reportPath = path.join(OUT_DIR, "audit-report.json");
fs.writeFileSync(reportPath, JSON.stringify(allResults, null, 2));

// Print concise summary
const totalRuns = allResults.length;
const overflowRuns = allResults.filter(
  (r) => r.docScrollWidth > r.viewportWidth || r.overflows.length > 0,
);
const leakRuns = allResults.filter((r) => r.leaks.length > 0);
const smallTextRuns = allResults.filter((r) => r.smallTexts.length > 0);
const smallTapRuns = allResults.filter((r) => r.smallTapTargets.length > 0);
const highClsRuns = allResults.filter((r) => r.cls > 0.1);
const errRuns = allResults.filter((r) => r.consoleErrors.length > 0);

console.log(`\n=== MOBILE AUDIT (${AUDIT_PHASE.toUpperCase()}) @ ${AUDIT_URL} ===`);
console.log(`Total runs: ${totalRuns}`);
console.log(`Runs with horizontal overflow: ${overflowRuns.length}`);
console.log(`Runs with content leaks: ${leakRuns.length}`);
console.log(`Runs with text < 12px: ${smallTextRuns.length}`);
console.log(`Runs with tap target < 44x44px: ${smallTapRuns.length}`);
console.log(`Runs with CLS > 0.1: ${highClsRuns.length}`);
console.log(`Runs with console errors: ${errRuns.length}`);

if (overflowRuns.length > 0) {
  console.log("\nSample overflow hits:");
  for (const r of overflowRuns.slice(0, 8)) {
    console.log(
      `  [${r.engine} ${r.route} ${r.viewport} ${r.theme}] docScroll=${r.docScrollWidth} > vp=${r.viewportWidth}`,
      JSON.stringify(r.overflows.slice(0, 4)),
    );
  }
}
if (smallTapRuns.length > 0) {
  console.log("\nSample small tap targets (<44x44):");
  console.log(JSON.stringify(smallTapRuns[0].smallTapTargets, null, 2));
}
if (smallTextRuns.length > 0) {
  console.log("\nSample small text (<12px):");
  console.log(JSON.stringify(smallTextRuns[0].smallTexts, null, 2));
}
if (leakRuns.length > 0) {
  console.log("\nContent leaks found on:", leakRuns.map((r) => `${r.route}:${r.leaks.join(",")}`).slice(0, 4));
}
console.log(`\nFull report saved to ${reportPath}`);
