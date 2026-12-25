// WCAG AA for every colour pair the site draws itself, light and dark, like the app's
// scripts/check-contrast.mjs. The build runs it and stops on a failure; run it alone with
//   node tools/contrast.mjs
// Soft colours with alpha (e.g. --accent-soft) are composited over the surface they sit on first.
import { THEMES, IRIS, TINTS, WARM, INK, PALETTE } from "../colors.mjs";

export const HERO = { from: IRIS[950], mid: "#241a6b", to: IRIS[800], text: "#ffffff", text2: IRIS[100], glow: IRIS[400] };
export const FOOT = "#0e0c1f";

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const alpha = hex => (hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1);
/** A colour with alpha, painted over an opaque one. */
export const over = (top, under) => {
  const a = alpha(top), [r, g, b] = rgb(top), [R, G, B] = rgb(under);
  return `#${[r * a + R * (1 - a), g * a + G * (1 - a), b * a + B * (1 - a)].map(v => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
};
const lum = hex => { const [r, g, b] = rgb(hex).map(c => c / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const L = THEMES.web.light, D = THEMES.web.dark, P = THEMES.phone;
export const PAIRS = [
  // the hero, the dark bands and the footer
  ["hero text", HERO.text, HERO.from, 4.5], ["hero text on its lightest", HERO.text, HERO.to, 4.5], ["hero lead", HERO.text2, HERO.to, 4.5], ["hero lead (top)", HERO.text2, HERO.mid, 4.5],
  ["hero accent word", IRIS[200], HERO.to, 3], ["hero secondary button", HERO.text, IRIS[800], 4.5], ["hero light button", IRIS[800], "#ffffff", 4.5],
  ["ink band", "#ffffff", INK, 4.5], ["ink band muted", IRIS[200], INK, 4.5], ["ink band icon", IRIS[300], INK, 3],
  ["footer text", IRIS[200], FOOT, 4.5], ["footer heading", "#ffffff", FOOT, 4.5],
  ["code block", "#e9e5ff", "#14112e", 4.5], ["code block muted", IRIS[300], "#14112e", 4.5],
  // buttons, links, chosen segments
  ["primary button", L["on-primary"], L.primary, 4.5], ["primary button, dark", D["on-primary"], D.primary, 4.5], ["primary hover", L["on-primary"], L["primary-hover"], 4.5], ["primary hover, dark", D["on-primary"], D["primary-hover"], 4.5],
  ["accent link", L.accent, L.surface, 4.5], ["accent link, dark", D.accent, D.surface, 4.5], ["accent link on bg", L.accent, L.bg, 4.5], ["accent link on bg, dark", D.accent, D.bg, 4.5],
  ["eyebrow", L.accent, over(L["accent-soft"], L.bg), 4.5], ["eyebrow, dark", D.accent, over(D["accent-soft"], D.bg), 4.5],
  ["text-2 on bg", L["text-2"], L.bg, 4.5], ["text-2 on bg, dark", D["text-2"], D.bg, 4.5], ["text-3 on bg", L["text-3"], L.bg, 4.5], ["text-3 on bg, dark", D["text-3"], D.bg, 4.5],
  ["text-3 on surface-2", L["text-3"], L["surface-2"], 4.5], ["text-3 on surface-2, dark", D["text-3"], D["surface-2"], 4.5],
  // badges and chips
  ["coming soon", L.warning, over(L["warning-soft"], L.surface), 4.5], ["coming soon, dark", D.warning, over(D["warning-soft"], D.surface), 4.5],
  ["coming soon on bg", L.warning, over(L["warning-soft"], L.bg), 4.5], ["coming soon on bg, dark", D.warning, over(D["warning-soft"], D.bg), 4.5],
  ["success pill", L.success, over(L["success-soft"], L.surface), 4.5], ["success pill, dark", D.success, over(D["success-soft"], D.surface), 4.5],
  ["danger text", L.danger, over(L["danger-soft"], L.surface), 4.5], ["danger text, dark", D.danger, over(D["danger-soft"], D.surface), 4.5],
  ["warning icon", L.warning, L["surface-2"], 3], ["warning icon, dark", D.warning, D["surface-2"], 3],
  ["permission chip", L["text-2"], L["surface-2"], 4.5], ["permission chip, dark", D["text-2"], D["surface-3"], 4.5],
  ["warm on surface", WARM.light, L.surface, 3], ["warm on surface, dark", WARM.dark, D.surface, 3],
  // avatars and tinted tiles
  ["avatar initials", INK, PALETTE[0], 4.5], ["avatar initials (pale)", INK, PALETTE[9], 4.5],
  ...Object.entries(TINTS).flatMap(([k, t]) => [[`${k} tile`, t.deep, t.tint, 4.5], [`${k} tile, dark`, t.darkDeep, t.darkTint, 4.5], [`${k} on white`, t.deep, "#ffffff", 4.5],
    // the drawn phone: card titles and bundle senders on the tint, light and dark
    [`${k} phone card title`, P.light.text, t.tint, 4.5], [`${k} phone bundle senders`, P.light["text-2"], t.tint, 4.5],
    [`${k} phone card title, dark`, P.dark.text, t.darkTint, 4.5], [`${k} phone bundle senders, dark`, P.dark["text-2"], t.darkTint, 4.5],
    // text on a tinted plugin header
    [`${k} plugin header text`, L.text, t.tint, 4.5], [`${k} plugin header text-2`, L["text-2"], t.tint, 4.5], [`${k} plugin header text, dark`, D.text, t.darkTint, 4.5], [`${k} plugin header text-2, dark`, D["text-2"], t.darkTint, 4.5]]),
  ["phone header", P.light["on-hero"], P.light["hero-to"], 3], ["phone header, dark", P.dark["on-hero"], P.dark["hero-to"], 3],
  ["phone row", P.light["text-2"], P.light.bg, 4.5], ["phone row, dark", P.dark["text-2"], P.dark.bg, 4.5],
  ["phone bundle count", P.light.text, P.light.surface, 4.5], ["phone bundle count, dark", P.dark.text, P.dark["surface-3"], 4.5],
  // focus rings
  ["focus ring on the dark header", "#ffffff", HERO.from, 3], ["focus ring on the hero", "#ffffff", HERO.to, 3], ["focus ring on ink", IRIS[300], INK, 3], ["focus ring on the footer", IRIS[300], FOOT, 3],
  ["focus ring on the light header", L.focus, L.bg, 3], ["focus ring on the light header, dark", D.focus, D.bg, 3],
  ["chosen segment", L["on-primary"], L.primary, 4.5], ["chosen segment, dark", D["on-primary"], D.primary, 4.5],
];

/** Throws when a pair is below its minimum; returns how many pairs passed. */
export function check(pairs = PAIRS) {
  const failing = pairs.filter(([, fg, bg, min]) => ratio(fg, bg) < min);
  if (failing.length) throw new Error(`contrast below WCAG AA: ${failing.map(([name, fg, bg, min]) => `${name} ${fg} on ${bg} = ${ratio(fg, bg).toFixed(2)} (needs ${min})`).join("; ")}`);
  return pairs.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try { console.log(`${check()} colour pairs pass WCAG AA`); }
  catch (e) { console.error(e.message.replaceAll("; ", "\n")); process.exitCode = 1; }
}
