import type { ReleaseInfo } from "./releases";
import { SITE_CONFIG } from "./siteConfig";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.domain,
    sameAs: [SITE_CONFIG.githubUrl],
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.brandName,
    url: SITE_CONFIG.domain,
    description: SITE_CONFIG.tagline,
  };
}

export function buildWindowsAppJsonLd(release: ReleaseInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LinkDroid for Windows",
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
    softwareVersion: release.version,
    downloadUrl:
      release.windowsAsset?.url ?? `${SITE_CONFIG.githubUrl}/releases`,
    url: `${SITE_CONFIG.domain}/download`,
    applicationSubCategory: "Screen Mirroring",
  };
}

export function buildAndroidAppJsonLd(release: ReleaseInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "LinkDroid for Android",
    operatingSystem: "Android 8.0+",
    applicationCategory: "UtilitiesApplication",
    softwareVersion: release.version,
    downloadUrl:
      release.androidAsset?.url ?? `${SITE_CONFIG.githubUrl}/releases`,
    url: `${SITE_CONFIG.domain}/download`,
    applicationSubCategory: "Screen Sharing Companion",
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: new URL(item.path, SITE_CONFIG.domain).toString(),
    })),
  };
}

export function buildArticleJsonLd(opts: {
  headline: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    description: opts.description,
    mainEntityOfPage: new URL(opts.path, SITE_CONFIG.domain).toString(),
    author: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.brandName,
    },
  };
}
