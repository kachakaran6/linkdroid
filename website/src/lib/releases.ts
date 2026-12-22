import { SITE_CONFIG } from "./siteConfig";

export interface ReleaseAssetInfo {
  name: string;
  url: string;
  sizeBytes: number;
  sizeFormatted: string;
  sha256: string | null;
}

export interface ReleaseInfo {
  available: boolean;
  version: string;
  tagName: string;
  name: string;
  isPrerelease: boolean;
  publishedAt: string;
  publishedDateFormatted: string;
  htmlUrl: string;
  body: string;
  windowsAsset: ReleaseAssetInfo | null;
  androidAsset: ReleaseAssetInfo | null;
  checksumsAsset: ReleaseAssetInfo | null;
}

interface GithubApiAsset {
  name: string;
  browser_download_url: string;
  size: number;
  digest?: string | null;
}

interface GithubApiRelease {
  tag_name: string;
  name: string;
  prerelease: boolean;
  draft: boolean;
  published_at: string;
  html_url: string;
  body: string;
  assets: GithubApiAsset[];
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function parseSha256Sums(text: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^([a-fA-F0-9]{64})\s+\*?(.+)$/);
    if (match) {
      map[match[2].trim()] = match[1].toLowerCase();
    }
  }
  return map;
}

function extractDigest(
  asset: GithubApiAsset,
  sums: Record<string, string>,
): string | null {
  if (sums[asset.name]) return sums[asset.name];
  if (asset.digest && asset.digest.startsWith("sha256:")) {
    return asset.digest.slice("sha256:".length).toLowerCase();
  }
  return null;
}

function mapAsset(
  asset: GithubApiAsset | undefined,
  sums: Record<string, string>,
): ReleaseAssetInfo | null {
  if (!asset) return null;
  return {
    name: asset.name,
    url: asset.browser_download_url,
    sizeBytes: asset.size,
    sizeFormatted: formatBytes(asset.size),
    sha256: extractDigest(asset, sums),
  };
}

let cachedReleasesPromise: Promise<ReleaseInfo[]> | null = null;

async function fetchGithubReleases(): Promise<ReleaseInfo[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "linkdroid-website-build",
  };

  try {
    const res = await fetch(
      `https://api.github.com/repos/${SITE_CONFIG.githubRepo}/releases?per_page=10`,
      { headers },
    );
    if (!res.ok) {
      return [];
    }
    const raw = (await res.json()) as GithubApiRelease[];
    const published = raw.filter((r) => !r.draft);
    if (published.length === 0) return [];

    const results: ReleaseInfo[] = [];
    for (const rel of published) {
      let sums: Record<string, string> = {};
      const sumsAsset = rel.assets.find((a) => a.name === "SHA256SUMS.txt");
      if (sumsAsset) {
        try {
          const sumRes = await fetch(sumsAsset.browser_download_url, {
            headers: { "User-Agent": "linkdroid-website-build" },
          });
          if (sumRes.ok) {
            sums = parseSha256Sums(await sumRes.text());
          }
        } catch {
          // Digest field fallback handles checksums if SHA256SUMS fetch fails
        }
      }

      const winRaw = rel.assets.find((a) =>
        a.name.toLowerCase().endsWith(".exe"),
      );
      const apkRaw = rel.assets.find((a) =>
        a.name.toLowerCase().endsWith(".apk"),
      );

      results.push({
        available: Boolean(winRaw || apkRaw),
        version: rel.tag_name.replace(/^v/, ""),
        tagName: rel.tag_name,
        name: rel.name || rel.tag_name,
        isPrerelease: rel.prerelease,
        publishedAt: rel.published_at,
        publishedDateFormatted: formatDate(rel.published_at),
        htmlUrl: rel.html_url,
        body: rel.body || "",
        windowsAsset: mapAsset(winRaw, sums),
        androidAsset: mapAsset(apkRaw, sums),
        checksumsAsset: mapAsset(sumsAsset, sums),
      });
    }

    return results;
  } catch {
    return [];
  }
}

export async function getAllReleases(): Promise<ReleaseInfo[]> {
  if (!cachedReleasesPromise) {
    cachedReleasesPromise = fetchGithubReleases();
  }
  return cachedReleasesPromise;
}

export async function getLatestRelease(): Promise<ReleaseInfo> {
  const releases = await getAllReleases();
  const stable = releases.find((r) => !r.isPrerelease && r.available);
  if (stable) return stable;
  const anyAvailable = releases.find((r) => r.available);
  if (anyAvailable) return anyAvailable;

  return {
    available: false,
    version: "0.2.0",
    tagName: "v0.2.0",
    name: "LinkDroid v0.2.0",
    isPrerelease: true,
    publishedAt: "",
    publishedDateFormatted: "Not published",
    htmlUrl: `${SITE_CONFIG.githubUrl}/releases`,
    body: "",
    windowsAsset: null,
    androidAsset: null,
    checksumsAsset: null,
  };
}
