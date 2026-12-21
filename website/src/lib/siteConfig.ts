export const SITE_CONFIG = {
  brandName: "LinkDroid",
  tagline: "Your Android. Your Desktop. Connected.",
  desktopId: "com.samyukt.linkdroid",
  androidId: "com.linkdroid.flow",
  githubRepo: "kachakaran6/linkdroid",
  githubUrl: "https://github.com/kachakaran6/linkdroid",
  domain: process.env.SITE_URL || "https://linkdroid.samyukt.pro",
  supportEmail: "support@linkdroid.example",
  pricingPlaceholder: "{{PRICING}}",
  setupTimePlaceholder: "{{SETUP_TIME}}",
  analyticsOrigin: "https://www.googletagmanager.com",
  gaMeasurementId: "G-1E9XK59SF2",
} as const;
