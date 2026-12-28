// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  replyAddress: "Reply email (optional)", noteLabel: "Message", sendNote: "Send message", sendingNote: "Sending…", sentNote: "Message saved. Thank you.", failedNote: "Message not saved. Check your email address and connection, then try again.", noteRequired: "Please describe the issue before sending.", returnMic: "Open Mic Test",
  skip: "Skip to content",
  policyContents: "On this page",
  mainNav: "Main navigation",
  contactNav: "Contact",
  menu: "Menu",
  faq: "Frequently asked questions",
  footerNav: "Footer navigation",
  homeLink: "Mic Test home",
  credit: "Built with ShipSite",
  mic: "Microphone",
  defaultMic: "System default",
  unnamedMic: "Microphone {number}",
  activeMic: "Active input: {name}",
  startMic: "Start test",
  waitingMic: "Waiting for microphone permission…",
  switchingMic: "Connecting to your microphone…",
  cancel: "Cancel",
  recordMic: "Record",
  recordingLimit: "Record up to 10 seconds.",
  stopMic: "Stop recording",
  retryMic: "Try again",
  againMic: "Record again",
  micHint: "Record a short line, then listen back.",
  signal: "Sound detected",
  quiet: "No sound detected yet",
  liveWave: "Live microphone signal",
  recordedWave: "Recorded waveform",
  finalizing: "Preparing your recording…",
  recordingTime: "Recording: {time} of 10 seconds",
  yourRecording: "Your recording",
  timeSeconds: "{time} seconds",
  play: "Play",
  pause: "Pause",
  seek: "Playback position",
  save: "Download recording",
  clear: "Clear recording",
  micBlocked: "Microphone access was blocked. Allow it in your browser settings, then try again.",
  micMissing: "No microphone was found. Connect an input, then try again.",
  micSelectedMissing: "The selected microphone is unavailable. Reconnect it and retry, or choose System default in the microphone list.",
  micUnavailable: "Your microphone couldn’t be opened. Check the connection or close another app using it, then try again.",
  micUnsupported: "This browser cannot record here. Open Mic Test in an up-to-date browser over HTTPS.",
  micEnded: "The microphone disconnected. Reconnect it and start the test again.",
  micNoSamples: "No microphone samples arrived. Check your input and try again.",
  micLoadFailed: "The recording engine couldn’t load. Check your connection and try again.",
  recordFailed: "The recording couldn’t be prepared. Try recording again.",
  playFailed: "Playback couldn’t start. Try Play again or save the recording to listen locally.",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
