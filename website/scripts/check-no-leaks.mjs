import fs from "node:fs";
import path from "node:path";

const distDir = path.resolve(import.meta.dirname, "..", "dist");
const qaDir = path.resolve(import.meta.dirname, "..", "qa");

const FORBIDDEN_PATTERNS = [
  { name: "open template braces", regex: /\{\{/g },
  { name: "close template braces", regex: /\}\}/g },
  { name: "REPLACE WITH REAL CAPTURE", regex: /REPLACE WITH REAL CAPTURE/gi },
  { name: "Real capture pending", regex: /Real capture pending/gi },
  { name: "TODO", regex: /\bTODO\b/g },
  { name: "lorem", regex: /\blorem\b/gi },
];

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

if (!fs.existsSync(distDir)) {
  console.error(`Build directory not found: ${distDir}`);
  process.exit(1);
}

const htmlFiles = walkHtml(distDir);
const violations = [];

for (const file of htmlFiles) {
  const rawHtml = fs.readFileSync(file, "utf8");
  // Strip inline CSS and JS blocks so minified `}}` in styles/scripts do not false-positive
  const stripped = rawHtml
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ");
  const rel = path.relative(distDir, file);
  for (const pat of FORBIDDEN_PATTERNS) {
    const matches = stripped.match(pat.regex);
    if (matches && matches.length > 0) {
      violations.push(`${rel}: matched ${pat.name} (${matches[0]})`);
    }
  }
}

if (violations.length > 0) {
  console.error("Content leak check failed:");
  for (const v of violations) console.error(" -", v);
  process.exit(1);
}

const missingAssetsDoc = `# Missing Real Captures (Generated on Build)

Replace these with real captures from a clean demo phone (no personal accounts, contacts, messages, notifications, or location):

| Asset ID | Type | Placement | Notes |
|---|---|---|---|
| \`desktop-home-ready\` | Still PNG/AVIF/WebP | Meetings section | Desktop Home Ready state (light and dark) |
| \`desktop-live-toolbar\` | Still PNG/AVIF/WebP | Hero desktop stage & \`og-image.png\` | Desktop Live view with floating toolbar visible |
| \`android-consent-dialogs\` | Still PNG/AVIF/WebP | How it works Step 3 | Real Android "Allow USB debugging?" and "Start now" dialogs |
| \`desktop-live-control\` | Muted H.264 MP4 + WebM (<1.5 MB) + poster | Features card 1 | 8-12s loop of mouse/keyboard control |
| \`floating-window-loop\` | Muted H.264 MP4 + WebM (<1.5 MB) + poster | Features card 2 | 8-12s loop of borderless always-on-top window |
| \`meeting-mode-presets\` | Still PNG/AVIF/WebP | Features card 3 | Meeting mode with a layout preset |
| \`drawing-tools-active\` | Muted H.264 MP4 + WebM (<1.5 MB) + poster | Features card 4 | 8-12s loop of pen stroke and laser pointer |
| \`privacy-hide-loop\` | Muted H.264 MP4 + WebM (<1.5 MB) + poster | Features card 5 | 8-12s loop of Ctrl+H Privacy Hide toggle |
| \`capture-library\` | Still PNG/AVIF/WebP | Features card 6 | Library with a screenshot and a recording |
| \`android-home-settings\` | Still PNG/AVIF/WebP | Guides & optional Android showcase | Android Home (Ready and Sharing timer) + Settings |
| \`cabled-photo\` (optional) | Still JPG/WebP | Optional editorial slot | Real photograph of a phone cabled to a Windows laptop |
`;

fs.mkdirSync(qaDir, { recursive: true });
fs.writeFileSync(path.join(qaDir, "MISSING-ASSETS.md"), missingAssetsDoc);

console.log(
  `check-no-leaks: scanned ${htmlFiles.length} HTML files, 0 leaks found. Updated qa/MISSING-ASSETS.md.`,
);
