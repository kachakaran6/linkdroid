/**
 * Single source of user-facing strings for LinkDroid Desktop.
 * Keys match docs/ld-ux/COPY-DECK.md verbatim.
 */
export const COPY = {
  // Names
  "nav.home": "Home",
  "nav.live": "Live",
  "nav.library": "Library",
  "nav.settings": "Settings",
  "brand.name": "LinkDroid",
  "brand.tagline": "Your Android. Your Desktop. Connected.",

  // Desktop · Home
  "home.title.nophone": "Connect your phone",
  "home.sub.nophone": "Plug in a USB cable. We'll take it from there.",
  "home.step.cable": "Cable",
  "home.step.debug": "USB debugging",
  "home.step.allow": "Allow on phone",
  "home.step.share": "Start sharing",
  "home.hint.time": "About 90 seconds. Android only. No account.",
  "home.link.help": "Show me how",
  "home.title.debug": "Turn on USB debugging",
  "home.body.debug":
    'On your phone, open Settings and search "Build number". Tap it 7 times. Then search "USB debugging" and switch it on.',
  "home.title.allow": "Tap Allow on your phone",
  "home.body.allow": 'Tick "Always allow" so you only do this once.',
  "home.title.install": "Setting up your phone…",
  "home.body.install": "This takes a few seconds.",
  "home.title.ready": (device: string) => `${device} is ready`,
  "home.sub.ready": "Your screen stays on the cable. Nothing goes online.",
  "home.btn.connect": "Connect",
  "home.title.live": (device: string) => `${device} · Live`,
  "home.sub.live": "Your phone is connected.",
  "home.btn.openlive": "Open live view",
  "home.title.error": "Something interrupted the connection",
  "home.sub.error": "We're ready when you are.",
  "home.btn.retry": "Try again",
  "home.toast.connected": "Connected",

  // Desktop · Live and tools
  "tool.back": "Back",
  "tool.home": "Home",
  "tool.recents": "Recents",
  "tool.pen": "Pen",
  "tool.highlighter": "Highlighter",
  "tool.laser": "Laser",
  "tool.clear": "Clear drawings",
  "tool.screenshot": "Screenshot",
  "tool.record": "Record",
  "tool.record.stop": "Stop recording",
  "tool.float": "Float window",
  "tool.meeting": "Meeting mode",
  "tool.privacy.hide": "Hide phone screen",
  "tool.privacy.show": "Show phone screen",
  "tool.more": "More",
  "tool.vol.up": "Volume up",
  "tool.vol.down": "Volume down",
  "tool.text": "Text input",
  "tool.clipboard": "Clipboard push",

  "rec.confirm.title": "Start recording?",
  "rec.confirm.body":
    "Your phone screen will be saved on this computer. Nothing is uploaded.",
  "rec.confirm.btn": "Start recording",
  "rec.confirm.cancel": "Cancel",
  "rec.indicator": (mmss: string) => `Recording ${mmss}`,

  "privacy.on": "Phone screen hidden",
  "privacy.body":
    "Your phone screen is blanked in this window so sensitive notifications stay private.",
  "privacy.restore": "Show phone screen",

  "meeting.guide.title": "Share in your meeting",
  "meeting.guide.body":
    'In Zoom, Meet or Teams, choose "Share window" and pick LinkDroid. Or share your whole screen to show both.',
  "meeting.guide.dismiss": "Got it",

  // Stage states (plain language)
  "stage.nophone.title": "Connect your phone",
  "stage.nophone.body":
    "Plug in a USB cable and turn on USB debugging to see your screen here.",
  "stage.unauthorized.title": "Tap Allow on your phone",
  "stage.unauthorized.body": 'Tick "Always allow" so you only do this once.',
  "stage.live.title": "Live",
  "stage.live.body": (device: string) =>
    `${device} is sharing over the cable.`,
  "stage.ready.title": (device: string) => `${device} is ready`,
  "stage.ready.body": "Connect your phone to see your screen here.",
  "stage.refresh": "Refresh preview",

  // Errors (plain language)
  "error.cable.title": "Cable disconnected",
  "error.cable.body": "Plug it back in. We'll continue automatically.",
  "error.install.blocked":
    'Install blocked on your phone. Tap Allow on the "Install via USB" prompt and try again.',
  "error.install.storage":
    "Not enough storage on your phone. Free up a little space and try again.",
  "error.consent.declined":
    "Sharing didn't start. Tap Start now when your phone asks.",
  "error.generic.title": "Something interrupted the connection",
  "error.generic.body": "We're ready when you are.",
} as const;
