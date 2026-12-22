import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(import.meta.dirname, "out", "after");
fs.mkdirSync(OUT_DIR, { recursive: true });

const listRes = await fetch("http://127.0.0.1:9222/json/list");
const targets = await listRes.json();
const target = targets.find((t) => t.url.startsWith("http://127.0.0.1:4321"));
if (!target) {
  throw new Error("Could not find http://127.0.0.1:4321 tab on Vivo Chrome");
}

const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});

let nextId = 1;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data.toString());
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  }
});

function send(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evalJs(expression) {
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error(JSON.stringify(res.exceptionDetails));
  }
  return res.result?.value;
}

await send("Page.enable");
await send("Runtime.enable");
// Ensure any prior Playwright emulation override is cleared
await send("Emulation.clearDeviceMetricsOverride").catch(() => {});
await send("Page.navigate", { url: "http://127.0.0.1:4321/" });
await new Promise((r) => setTimeout(r, 1500));

const homeAudit = await evalJs(`(async () => {
  const vpW = window.innerWidth;
  const vpH = window.innerHeight;
  const dpr = window.devicePixelRatio;
  const ua = navigator.userAgent;

  const h1 = document.querySelector("[data-hero-title]");
  const sub = document.querySelector("[data-hero-sub]");
  const primaryTouch = document.querySelector("[data-hero-actions] [data-open-pc-sheet]");
  const primaryDesktop = document.querySelector("[data-hero-actions] .ld-desktop-only");
  const grainDisplay = getComputedStyle(document.querySelector(".ld-grain")).display;

  let cls = 0;
  try {
    const obs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput && typeof entry.value === "number") cls += entry.value;
      }
    });
    obs.observe({ type: "layout-shift", buffered: true });
  } catch {}

  const frameGaps = [];
  let lastT = performance.now();
  let measuring = true;
  const trackFrames = (now) => {
    frameGaps.push(now - lastT);
    lastT = now;
    if (measuring) requestAnimationFrame(trackFrames);
  };
  requestAnimationFrame(trackFrames);

  const totalH = document.documentElement.scrollHeight;
  for (let y = 0; y <= totalH; y += 300) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 50));
  }
  await new Promise((r) => setTimeout(r, 200));
  measuring = false;

  const maxScrollWidth = document.documentElement.scrollWidth;
  const overflowEls = [];
  for (const el of Array.from(document.querySelectorAll("body *"))) {
    if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") continue;
    const st = getComputedStyle(el);
    if (st.display === "none" || st.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vpW + 1) {
      overflowEls.push(el.tagName.toLowerCase() + ":right=" + Math.round(r.right));
    }
  }

  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 200));

  const jankFrames = frameGaps.filter((g) => g > 50);
  const sorted = [...frameGaps].sort((a, b) => a - b);
  const p95Gap = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.95)] : 0;

  return {
    vpW,
    vpH,
    dpr,
    ua,
    grainDisplay,
    h1Bottom: Math.round(h1.getBoundingClientRect().bottom),
    subBottom: Math.round(sub.getBoundingClientRect().bottom),
    primaryBtnBottom: Math.round(primaryTouch.getBoundingClientRect().bottom),
    touchCtaVisible: getComputedStyle(primaryTouch).display !== "none",
    desktopCtaHidden: getComputedStyle(primaryDesktop).display === "none",
    maxScrollWidth,
    overflowCount: overflowEls.length,
    overflowSample: overflowEls.slice(0, 5),
    cls: Number(cls.toFixed(4)),
    totalFrames: frameGaps.length,
    jankFramesOver50ms: jankFrames.length,
    maxFrameGapMs: Math.round(Math.max(0, ...frameGaps)),
    p95FrameGapMs: Math.round(p95Gap),
  };
})()`);

// Test tapping PC link sheet & mobile menu via JS click + check bounding rect on real device
const interactions = await evalJs(`(async () => {
  const openSheetBtn = document.querySelector("[data-open-pc-sheet]");
  openSheetBtn.click();
  await new Promise((r) => setTimeout(r, 150));
  const sheet = document.getElementById("pc-link-sheet");
  const panel = sheet.querySelector("[data-pc-panel]");
  const closeSheetBtn = document.getElementById("pc-link-sheet-close");
  const sheetOpen = !sheet.classList.contains("hidden");
  const panelRect = panel.getBoundingClientRect();
  const closeRect = closeSheetBtn.getBoundingClientRect();
  const topElAtClose = document.elementFromPoint(
    closeRect.left + closeRect.width / 2,
    closeRect.top + closeRect.height / 2
  );
  const closeClickable = closeSheetBtn.contains(topElAtClose);
  closeSheetBtn.click();
  await new Promise((r) => setTimeout(r, 100));

  const menuOpenBtn = document.getElementById("mobile-menu-open");
  menuOpenBtn.click();
  await new Promise((r) => setTimeout(r, 150));
  const drawer = document.getElementById("mobile-menu-drawer");
  const menuOpen = !drawer.classList.contains("hidden");
  const menuCloseBtn = document.getElementById("mobile-menu-close");
  menuCloseBtn.click();
  await new Promise((r) => setTimeout(r, 100));
  const menuClosed = drawer.classList.contains("hidden");

  return {
    sheetOpen,
    panelRect: {
      left: Math.round(panelRect.left),
      right: Math.round(panelRect.right),
      top: Math.round(panelRect.top),
      bottom: Math.round(panelRect.bottom),
      width: Math.round(panelRect.width),
    },
    closeClickable,
    menuOpen,
    menuClosed,
  };
})()`);

// Check /download on Vivo
await send("Page.navigate", { url: "http://127.0.0.1:4321/download" });
await new Promise((r) => setTimeout(r, 1200));

const dlAudit = await evalJs(`(() => {
  const vpW = window.innerWidth;
  const scrollWidth = document.documentElement.scrollWidth;
  const pcCard = document.getElementById("send-pc-link");
  const pcRect = pcCard.getBoundingClientRect();
  const winBtn = document.querySelector(".ld-btn-win-primary");
  const winRect = winBtn.getBoundingClientRect();
  return {
    vpW,
    scrollWidth,
    pcCardVisible: getComputedStyle(pcCard).display !== "none",
    pcAboveWin: pcRect.top < winRect.top,
  };
})()`);

// Also test at the device's native 393dp mobile viewport (in case Chrome Desktop Site was toggled on)
await send("Emulation.setDeviceMetricsOverride", {
  width: 393,
  height: 780,
  deviceScaleFactor: 2.75,
  mobile: true,
});
await send("Page.navigate", { url: "http://127.0.0.1:4321/" });
await new Promise((r) => setTimeout(r, 1200));
const mobile393Audit = await evalJs(`(async () => {
  const vpW = window.innerWidth;
  const vpH = window.innerHeight;
  const fg = [];
  let lt = performance.now();
  let go = true;
  const fn = (n) => { fg.push(n - lt); lt = n; if (go) requestAnimationFrame(fn); };
  requestAnimationFrame(fn);
  const totalH = document.documentElement.scrollHeight;
  for (let y = 0; y <= totalH; y += 300) {
    window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 45));
  }
  await new Promise((r) => setTimeout(r, 150));
  go = false;
  const maxScrollW = document.documentElement.scrollWidth;
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 150));
  const h1 = document.querySelector("[data-hero-title]").getBoundingClientRect();
  const btn = document.querySelector("[data-hero-actions] [data-open-pc-sheet]").getBoundingClientRect();
  return {
    vpW, vpH, maxScrollW,
    h1Bottom: Math.round(h1.bottom),
    btnBottom: Math.round(btn.bottom),
    frames: fg.length,
    jankOver50ms: fg.filter((x) => x > 50).length,
    maxGapMs: Math.round(Math.max(0, ...fg)),
  };
})()`);
const shot = await send("Page.captureScreenshot", { format: "png" });
fs.writeFileSync(
  path.join(OUT_DIR, "vivo-393-hero.png"),
  Buffer.from(shot.data, "base64"),
);
await send("Emulation.clearDeviceMetricsOverride");

const report = { homeAudit, interactions, dlAudit, mobile393Audit };
fs.writeFileSync(
  path.join(OUT_DIR, "vivo-report.json"),
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
ws.close();
