// Drawn pictures of Lavender for the site, in HTML and CSS, with the same colours, icons, bundle
// hues and avatar colours the apps use (site/colors.mjs and site/icons.mjs, made by tools/vendor.mjs
// from packages/client). The people and companies are made up (.example domains).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ICONS } from "../icons.mjs";
import { PALETTE, INK, TINTS, BUNDLE_LOOK, THEMES } from "../colors.mjs";

export { PALETTE, INK, TINTS };

/**
 * An icon from the one Lavender family (Phosphor + Lavender's own glyphs). Weight as in the apps:
 * bold at ≤ 22 px, regular above, `fill` for "on", `duotone` in tinted tiles.
 */
export function icon(name, size = 20, weight) {
  const set = ICONS[name];
  if (!set) throw new Error(`site/icons.mjs has no icon "${name}": add it to tools/vendor.mjs`);
  const w = weight ?? (size <= 22 ? "bold" : "regular");
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">${set[w]}</svg>`;
}

// Same as packages/client/src/colors.ts.
function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text.trim().toLowerCase())) { hash ^= byte; hash = Math.imul(hash, 0x01000193) >>> 0; }
  return hash >>> 0;
}
export const avatarColor = email => PALETTE[fnv1a(email) % 10];
const initials = name => { const w = name.split(/\s+/); return (w.length > 1 ? w[0][0] + w.at(-1)[0] : w[0][0]).toUpperCase(); };
export const avatar = (name, email, size = 36) => `<span class="av" style="--c:${avatarColor(email)};--s:${size}px" aria-hidden="true">${initials(name)}</span>`;

/** A hue's CSS variables: `--t` fill and `--d` deep partner, which switch with the theme. */
export const hue = name => `--t:var(--tint-${name});--d:var(--tint-${name}-fg)`;

const ABOUT = { updates: "Confirmations, statements and notices", promotions: "Deals and newsletters from shops", social: "Networks, invites and friends' news", finance: "Banks, bills and money", travel: "Flights, trains and hotels", purchases: "Receipts, orders and deliveries", forums: "Mailing lists and groups", low_priority: "Mail you rarely open" };
export const BUNDLES = Object.entries(BUNDLE_LOOK).map(([id, b]) => ({ id, name: b.name, hue: b.hue, icon: b.icon, about: ABOUT[id] ?? b.description }));
const bundle = id => BUNDLES.find(b => b.id === id);
export const tile = (iconName, hueName, size = 36) => `<span class="tile" style="${hue(hueName)};--s:${size}px" aria-hidden="true">${icon(iconName, Math.round(size * 0.56), "duotone")}</span>`;
const btile = (b, size) => tile(b.icon, b.hue, size);

/**
 * Clock times as each app shows them for the en-GB demo user the screenshots use (shots.mjs): the web
 * app's clockTime() (apps/web/src/lib/format.ts: the locale's clock, no leading zero, "8:00") and the
 * phone app's clock() (apps/mobile/src/format.ts: always two digits, "08:00").
 */
const LOCALE = "en-GB";
export const webClock = (h, m = 0) => {
  const parts = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).formatToParts(new Date(Date.UTC(2027, 0, 1, h, m)));
  return parts.map((p, i) => (p.type === "hour" && i === 0 ? p.value.replace(/^0(?=\d)/, "") : p.value)).join("");
};
export const phoneClock = (h, m = 0) => `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

const ACCOUNTS = { personal: "periwinkle", work: "orchid" };

const rows = [
  { section: "Pinned" },
  { who: "Maya Okafor", email: "maya@okafor.example", subject: "Saturday at the allotment?", snippet: "Bring the seed trays, I've got tea and far too many courgettes", time: "9:41", unread: true, pin: true, acct: "personal" },
  { section: "Today" },
  { bundle: "purchases", senders: "Parcelwing, Fernhouse Books, Tidy Shop", count: 3, time: "9:12", chip: ["package", "Out for delivery · Parcelwing"] },
  { who: "Jun Park", email: "jun@quillworks.example", subject: "Final cover for the spring catalogue", snippet: "Three options attached. I lean towards the lilac one", time: "8:30", unread: true, acct: "work", clip: true },
  { who: "Skylark Air", email: "trips@skylark.example", subject: "Your trip to Lisbon", snippet: "Flight SK 214 · Fri 14 Mar, 07:25 from Gate B12", time: "7:58", acct: "personal", chip: ["travel", `SK 214 · Fri, ${webClock(7, 25)}`] },
  { bundle: "promotions", senders: "Bloom & Co, Tidy Shop, Café Noor", count: 5, time: "7:02" },
  { section: "Yesterday" },
  { who: "Garden club", email: "news@garden-club.example", subject: "Plant swap list is up", snippet: "Thirty-two kinds of seedlings and one very large fern", time: "Mon", acct: "personal", label: ["Garden club", "mint"] },
  { bundle: "finance", senders: "Elm & Oak Bank", count: 1, time: "Mon", chip: ["bill", "Bill · due Friday"] },
];

function webRow(r) {
  if (r.section) return `<div class="m-sec">${r.section}</div>`;
  if (r.bundle) {
    const b = bundle(r.bundle);
    return `<div class="m-row bundle">${btile(b, 34)}<div class="m-main"><div class="m-top"><b>${b.name}</b><span class="m-n">${r.count} new</span><time>${r.time}</time></div><div class="m-snip">${r.senders}</div>${r.chip ? `<span class="chip">${icon(r.chip[0], 14)}${r.chip[1]}</span>` : ""}</div></div>`;
  }
  return `<div class="m-row${r.unread ? " unread" : ""}${r.pin ? " sel" : ""}">${avatar(r.who, r.email, 34)}<div class="m-main"><div class="m-top"><span class="dot" style="${hue(ACCOUNTS[r.acct])}"></span><b>${r.who}</b>${r.clip ? icon("attachment", 14) : ""}<time>${r.time}</time></div><div class="m-subj">${r.subject}</div><div class="m-snip">${r.snippet}</div>${r.chip ? `<span class="chip">${icon(r.chip[0], 14)}${r.chip[1]}</span>` : ""}${r.label ? `<span class="chip lab" style="${hue(r.label[1])}">${r.label[0]}</span>` : ""}</div>${r.pin ? `<span class="m-pin">${icon("pin", 16, "fill")}</span>` : ""}</div>`;
}

/** The web app, drawn (used when there is no screenshot in site/shots/). */
export function webApp() {
  const nav = [["inbox", "Inbox", "12", true], ["snooze", "Snoozed", "4"], ["done", "Done"], ["pin", "Pinned", "3"], ["sent", "Sent"], ["drafts", "Drafts", "3"], ["scheduled", "Scheduled", "1"]];
  const labels = [["Garden club", "mint"], ["Quillworks", "orchid"], ["Trips/2027", "sky"], ["Receipts", "apricot"]];
  return `<div class="m-web" role="img" aria-label="Lavender in a browser: the unified inbox with a pinned conversation, bundles for purchases, promotions and finance, a flight highlight, and an open conversation with a parcel tracking card">
<div class="m-bar"><i></i><i></i><i></i><span>mail.home.example</span></div>
<div class="m-app"><aside class="m-nav"><div class="m-brand"><img src="__UP__icons/mark.svg" alt="" width="26" height="26">Lavender</div><span class="m-compose">${icon("compose", 18)}Compose</span>
${nav.map(([ic, name, n, on]) => `<span class="m-link${on ? " on" : ""}">${icon(ic, 18, on ? "fill" : "bold")}${name}${n ? `<em>${n}</em>` : ""}</span>`).join("")}
<div class="m-head">Labels</div>${labels.map(([name, c]) => `<span class="m-link"><span class="dot" style="${hue(c)}"></span>${name}</span>`).join("")}</aside>
<section class="m-list"><div class="m-search">${icon("search", 18)}<span>Search mail</span><kbd>/</kbd></div>${rows.map(webRow).join("")}</section>
<section class="m-read"><div class="m-actions"><span title="Done">${icon("done", 20)}</span><span title="Snooze">${icon("snooze", 20)}</span><span title="Pin">${icon("pin", 20)}</span><span class="sp"></span><span title="Reply">${icon("reply", 20)}</span><span title="More">${icon("more", 20)}</span></div>
<h4>Your order is on its way</h4><div class="m-from">${avatar("Parcelwing", "hello@parcelwing.example", 30)}<div><b>Parcelwing</b><small>to robin@lavender.example · 9:12</small></div><span class="chip b" style="${hue("apricot")}">${icon("purchases", 13)}Purchases</span></div>
<div class="card" style="${hue("apricot")}"><div class="card-h">${icon("package", 22, "duotone")}<div><b>Out for delivery</b><small>Fernhouse Books · arrives today by ${webClock(18)}</small></div></div><ol class="steps" aria-hidden="true"><li class="d">Ordered</li><li class="d">Shipped</li><li class="d now">Out for delivery</li><li>Delivered</li></ol><div class="card-b"><span>${icon("truck", 16)}Track</span><span>${icon("updates", 16)}Tell me when it arrives</span></div></div>
<p class="m-body">Hi Robin, good news: your parcel with <i>The Quiet Garden</i> and <i>Seeds of Spring</i> left our depot this morning and will be with you today.</p></section></div></div>`;
}

/** The phone app: brighter, a deep gradient header, bundles and highlights in full tint fills, light or dark with the reader (the phone app's own tokens, --ph-*). */
export function phoneApp() {
  const purchases = bundle("purchases"), promotions = bundle("promotions");
  return `<div class="m-phone" role="img" aria-label="Lavender on a phone: a deep violet header, a pinned conversation, a travel highlight card and bundles, with a raised compose button">
<div class="p-top"><div class="p-status"><span>9:41</span><span class="p-sig"><i></i><i></i><i></i><b></b></span></div><div class="p-title"><b>Inbox</b>${avatar("Robin Lavender", "robin@lavender.example", 34)}</div><div class="p-search">${icon("search", 16)}Search</div></div>
<div class="p-body">
<div class="p-row pin">${avatar("Maya Okafor", "maya@okafor.example", 40)}<div><b>Maya Okafor</b><span>Saturday at the allotment?</span></div>${icon("pin", 16, "fill")}</div>
<div class="p-card" style="${hue("sky")}">${icon("travel", 24, "duotone")}<div><small>Travel · Fri 14 Mar</small><b>Lisbon, SK 214</b><span>${phoneClock(7, 25)} · Gate B12 · Seat 14A</span></div></div>
<div class="p-bundle" style="${hue(purchases.hue)}">${btile(purchases, 38)}<div><b>Purchases</b><span>Parcelwing, Fernhouse Books</span></div><em>3</em></div>
<div class="p-row">${avatar("Jun Park", "jun@quillworks.example", 40)}<div><b>Jun Park</b><span>Final cover for the spring catalogue</span></div></div>
<div class="p-bundle" style="${hue(promotions.hue)}">${btile(promotions, 38)}<div><b>Promotions</b><span>Bloom &amp; Co, Café Noor</span></div><em>5</em></div>
</div>
<div class="p-tabs"><span class="on">${icon("inbox", 24, "fill")}</span><span>${icon("search", 22)}</span><span class="p-fab">${icon("compose", 24, "bold")}</span><span>${icon("snooze", 22)}</span><span>${icon("menu", 22)}</span></div></div>`;
}

export function bundleOpen() {
  const items = [["Parcelwing", "hello@parcelwing.example", "Your order is on its way", "Out for delivery"], ["Fernhouse Books", "orders@fernhouse.example", "Receipt for order #40817", "€ 32.90"], ["Tidy Shop", "news@tidyshop.example", "We've shipped part of your order", "Shipped"]];
  const b = bundle("purchases");
  return `<div class="m-bundle" role="img" aria-label="The Purchases bundle opened in the inbox: three conversations and a Sweep button">
<div class="mb-head">${btile(b, 44)}<div><b>Purchases</b><small>3 new · Parcelwing, Fernhouse Books, Tidy Shop</small></div><span class="sweep">${icon("sweep", 18, "fill")}Sweep</span></div>
${items.map(([n, e, s, c], i) => `<div class="mb-row" style="--i:${i}">${avatar(n, e, 32)}<div><b>${n}</b><span>${s}</span></div><span class="chip">${c}</span></div>`).join("")}</div>`;
}

export function highlightCards() {
  const cards = [
    ["apricot", "package", "Parcelwing", "Out for delivery", `Arrives today by ${webClock(18)}`, "-2.5deg", `<div class="prog"><i style="width:72%"></i></div>`],
    ["sky", "travel", "Skylark Air · SK 214", `Lisbon, Fri ${webClock(7, 25)}`, "Gate B12 · Seat 14A · Check-in open", "2deg"],
    ["orchid", "receipt", "Fernhouse Books", "€ 32.90", "2 items · paid by card", "-1.5deg"],
    ["mint", "bill", "Elm &amp; Oak Bank", "Bill due Friday", "€ 64.00 · water, March", "2.5deg"],
    ["lilac", "event", "Garden club", "Plant swap", `Sat, ${webClock(10)} · Add to calendar`, "-2deg"],
    ["butter", "code", "Quillworks sign-in", "482 913", "Tap to copy · expires in 10 min", "1.5deg"],
  ];
  return `<div class="hl">${cards.map(([h, ic, small, big, line, r, extra = ""], i) => `<div class="hl-c" style="${hue(h)};--r:${r};--i:${i}" data-reveal>${icon(ic, 28, "duotone")}<small>${small}</small><b${ic === "code" ? ' class="otp"' : ""}>${big}</b>${extra}<span>${line}</span></div>`).join("")}</div>`;
}

export function snoozeMenu() {
  // As the web app's snooze menu shows them (wakeTime without "Today, "/"Tomorrow, ").
  const opts = [["sun", "Later today", webClock(18)], ["snooze", "Tomorrow", webClock(8)], ["leaf", "This weekend", `Sat, ${webClock(8)}`], ["calendar", "Next week", `Mon, ${webClock(8)}`], ["scheduled", "Pick date & time", ""]];
  return `<div class="m-snooze" role="img" aria-label="The snooze menu: later today, tomorrow, this weekend, next week, or a date and time of your choice">
<b>Snooze until…</b>${opts.map(([ic, name, when], n) => `<span${n === 1 ? ' class="on"' : ""}>${icon(ic, 20, n === 1 ? "fill" : "bold")}${name}<em>${when}</em></span>`).join("")}</div>`;
}

export function inboxZero(title = "You're all done", line = "Nothing left in your inbox. Enjoy the quiet.") {
  const sprig = (x, delay, scale = 1) => `<g class="sprig" style="animation-delay:${delay}s" transform="translate(${x} 0) scale(${scale})"><path d="M0 160 C 4 120, 8 80, 16 30" stroke="#5b47e0" stroke-width="3" fill="none" stroke-linecap="round"/>${[[14, 40, "#7c69f2"], [9, 62, "#9887fb"], [18, 60, "#b7abff"], [6, 86, "#cbb2fe"], [15, 84, "#dab6fc"], [16, 24, "#e0c3fc"]].map(([cx, cy, c]) => `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="8" fill="${c}"/>`).join("")}</g>`;
  return `<div class="zero" role="img" aria-label="Inbox Zero: lavender sprigs sway under a rising sun and a floating envelope, with the words ${title}">
<svg viewBox="0 0 320 200" aria-hidden="true"><g class="sun"><circle cx="250" cy="52" r="22" fill="#ffab73"/><circle cx="250" cy="52" r="34" fill="#ffab73" opacity=".22"/></g>
<g class="env"><rect x="122" y="40" width="76" height="54" rx="12" fill="#fff"/><path d="M130 50 L160 72 L190 50" stroke="#5b47e0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M154 80 c-3-4 -9-2 -8 3 c1 4 8 8 8 8 s7-4 8-8 c1-5 -5-7 -8-3z" fill="#e0457b"/></g>
<g transform="translate(0 40)">${sprig(40, 0)}${sprig(78, .4, .8)}${sprig(230, .2, .9)}${sprig(268, .6)}</g></svg>
<b>${title}</b><span>${line}</span></div>`;
}

export function searchBox() {
  const ops = ["from:maya", "has:attachment", "is:unread", "label:receipts", "before:2027/01/31", "has:package", "-bundle:promotions", "in:anywhere"];
  return `<div class="m-find"><div class="f-field">${icon("search", 20)}<span class="typed"><span>from:jun has:attachment cover</span></span></div>
<div class="f-sug"><div class="f-h">People</div><div class="f-p">${avatar("Jun Park", "jun@quillworks.example", 28)}<b>Jun Park</b><small>jun@quillworks.example</small></div>
<div class="f-h">Conversations</div><div class="f-t">${icon("attachment", 16)}<b>Final cover for the spring catalogue</b><small>3 files</small></div><div class="f-t">${icon("attachment", 16)}<b>Cover sketches, round two</b><small>Feb 12</small></div></div>
<div class="ops">${ops.map(o => `<code>${o}</code>`).join("")}</div></div>`;
}

export function composer() {
  return `<div class="m-comp" role="img" aria-label="Writing a reply: recipients with autocomplete, rich text, a signature, and a send button with schedule and undo">
<div class="c-head"><b>New message</b><span>${icon("chevronDown", 18)}</span></div>
<div class="c-f"><small>To</small><span class="pill">${avatar("Maya Okafor", "maya@okafor.example", 22)}Maya Okafor</span></div>
<div class="c-f"><small>Subject</small>Seed trays and tea</div>
<div class="c-b"><p>Saturday is perfect. I'll bring the trays <b>and</b> the good biscuits.</p><p class="sig">Robin<br><span>sent from my garden shed</span></p></div>
<div class="c-tools"><span class="send">${icon("sent", 18, "fill")}Send</span><span class="sched" title="Schedule send">${icon("scheduled", 18)}</span><span>${icon("attachment", 18)}</span><span>${icon("wand", 18)}</span></div>
<div class="toast">${icon("sent", 16, "fill")}Sending… <b>Undo</b></div></div>`;
}

// ------------------------------------------------------------------ setup
// The browser setup as the app draws it: its steps and labels, the access choices and the time it
// says it takes. tools/vendor.mjs reads them from the app's source (apps/web/src/onboarding) into
// lib/setup-flow.json, so this drawing can't drift from the app.
const FLOW = JSON.parse(readFileSync(join(import.meta.dirname, "setup-flow.json"), "utf8"));
export function setupFlow() {
  if (!FLOW.steps?.some(s => s.id === "access") || FLOW.choices?.length < 2) throw new Error("lib/setup-flow.json looks wrong: run tools/vendor.mjs");
  return FLOW;
}
// What the drawing says under each access choice (the app's own lines hold live addresses).
const CHOICE_LINE = { local: "Open it at 127.0.0.1. Nothing outside can reach it.", network: "Phones and laptops on the same Wi-Fi.", cloudflare: "https://mail.yourdomain with no open ports.", proxy: "You already run Caddy, nginx or similar." };
const STEP_ICON = { welcome: "sparkle", code: "key", admin: "user", access: "globe", accounts: "envelope", preferences: "palette", done: "inboxZero" };

/** The setup screen, drawn from setupFlow(): the stepper, "Step n of m" and the access choices. */
export function setupSteps() {
  const { steps, choices, heading } = setupFlow();
  for (const c of choices) if (!CHOICE_LINE[c.id]) throw new Error(`site/lib/mock.mjs: no CHOICE_LINE for the access choice "${c.id}"`);
  const at = steps.findIndex(s => s.id === "access");
  const pick = choices.find(c => c.badge) ?? choices[0];
  return `<div class="m-setup" role="img" aria-label="Setting Lavender up in the browser, step ${at + 1} of ${steps.length}: ${steps.map(s => s.label).join(", ")}. ${heading} ${choices.map(c => c.title).join(", ")}">
<ol class="su-steps">${steps.map((s, i) => `<li class="${i < at ? "d" : i === at ? "now" : ""}"><span>${i < at ? icon("check", 16, "bold") : icon(STEP_ICON[s.id] ?? "check", 16, "bold")}</span><b>${s.label}</b></li>`).join("")}</ol>
<div class="su-main"><small>Step ${at + 1} of ${steps.length}</small><b class="su-h">${heading}</b>
${choices.map(c => { const on = c === pick; return `<div class="su-opt${on ? " on" : ""}"><span class="su-i" style="${hue(c.tint)}">${icon(c.icon, 22, on ? "fill" : "bold")}</span><div><b>${c.title}${c.badge ? `<em>${c.badge}</em>` : ""}</b><small>${CHOICE_LINE[c.id]}</small></div><span class="su-r"></span></div>`; }).join("")}
<div class="su-btns"><span class="q">Skip for now</span><span class="p">Continue${icon("chevronRight", 16)}</span></div></div></div>`;
}
