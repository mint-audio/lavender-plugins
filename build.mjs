// Builds Lavender's site, its plugin marketplace and its docs into dist/:
//
//   node build.mjs [SIGNED_FOLDER]
//
// SIGNED_FOLDER is a signed plugin source (lavender-source.json, its .sig and the .lavenderplugin
// packages, as `lavender source build` or lavender-sign-plugin make it); without one, ./signed is used
// when it exists. The build checks the signature and every package's size and SHA-256, stops if
// anything is not what was signed, and copies the source to the root of dist/: the address of the
// site is itself the source people add. Each plugin's page is made from the plugin.json inside its
// package, so the permissions shown are the ones the package asks for.
// Every link is relative, so dist/ works at any address (GitHub Pages serves it under /lavender-plugins/).
// Colours, icons and the setup flow come from the app through tools/vendor.mjs; screenshots of the real
// app are in shots/. The build stops if a colour pair it draws is below WCAG AA (tools/contrast.mjs).
// It needs only Node.js 22. Nothing on the site loads from anywhere else, and it counts nobody.
//
// Environment: SITE_URL (where dist/ is served, default https://mint-audio.github.io/lavender-plugins/),
// LAVENDER_REPO (a public repository address for "view the code" links; none by default),
// SITE_OUT (output folder, default dist).
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { createHash, createPublicKey, verify } from "node:crypto";
import { basename, join } from "node:path";
import { asks, sentences, wordsFor, chipsFor, SHELVES } from "./plugins.mjs";
import { render } from "./lib/markdown.mjs";
import { readZipEntry } from "./lib/zip.mjs";
import * as mock from "./lib/mock.mjs";
import * as art from "./lib/art.mjs";
import { THEMES, IRIS, TINTS, WARM, INK } from "./colors.mjs";
import { ICONS } from "./icons.mjs";
import { check, HERO } from "./tools/contrast.mjs";
import { soon } from "./features.mjs";

const { icon, hue, tile } = mock;
const { soonBadge } = art;
const here = import.meta.dirname, out = process.env.SITE_OUT ?? join(here, "dist");
const ADDRESS = (process.env.SITE_URL ?? "https://mint-audio.github.io/lavender-plugins/").replace(/\/?$/, "/");
const BASE = new URL(ADDRESS).pathname; // for 404.html, which is served at any depth
const REPO = (process.env.LAVENDER_REPO ?? "").replace(/\/$/, "");
const exists = path => stat(path).then(() => true, () => false);
const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ------------------------------------------------------------------ colours
// Every token of the apps, as CSS variables for light and dark, plus the site's own few.
const vars = (theme, dark) => [
  ...Object.entries(theme).map(([k, v]) => `--${k}:${v}`),
  ...Object.entries(TINTS).flatMap(([k, t]) => [`--tint-${k}:${dark ? t.darkTint : t.tint}`, `--tint-${k}-fg:${dark ? t.darkDeep : t.deep}`]),
  `--ink:${dark ? theme.text : INK}`, `--warm:${dark ? WARM.dark : WARM.light}`,
].join(";");
const phoneVars = theme => Object.entries(theme).map(([k, v]) => `--ph-${k}:${v}`).join(";");
const tokens = `:root{color-scheme:light dark;${vars(THEMES.web.light, false)};${phoneVars(THEMES.phone.light)};${Object.entries(IRIS).map(([k, v]) => `--iris-${k}:${v}`).join(";")};--hero-from:${HERO.from};--hero-mid:${HERO.mid};--hero-to:${HERO.to};--hero-text:${HERO.text};--hero-text-2:${HERO.text2};--hero-glow:${HERO.glow}}
@media (prefers-color-scheme:dark){:root{${vars(THEMES.web.dark, true)};${phoneVars(THEMES.phone.dark)}}}
`;
const pairs = check();

// ------------------------------------------------------------------ the signed source
const signed = process.argv[2] ?? ((await exists(join(here, "signed", "lavender-source.json"))) ? join(here, "signed") : null);
let list = null, fingerprint = null;
const packageBytes = new Map();
if (signed) {
  const bytes = await readFile(join(signed, "lavender-source.json"));
  const signature = Buffer.from((await readFile(join(signed, "lavender-source.json.sig"), "utf8")).trim(), "base64");
  list = JSON.parse(bytes.toString("utf8"));
  const raw = Buffer.from(list.key ?? "", "base64");
  if (raw.length !== 32) throw new Error("lavender-source.json has no 32-byte ed25519 key");
  const key = createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), raw]), format: "der", type: "spki" });
  if (!verify(null, bytes, key, signature)) throw new Error("lavender-source.json.sig does not match lavender-source.json and its key");
  if (list.format !== 1) throw new Error(`lavender-source.json has format ${list.format}; this site knows format 1`);
  // The fingerprint Lavender shows when the source is added (lavender_plugin::signing::fingerprint).
  const h = createHash("sha256").update(list.key.trim()).digest("hex");
  fingerprint = `lav:${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}`;
  for (const { versions } of list.plugins) for (const { packages } of versions) for (const { file, bytes: size, sha256 } of Object.values(packages)) {
    if (file.includes("..") || file.startsWith("/")) throw new Error(`${file} points outside the source`);
    const data = await readFile(join(signed, file));
    if (data.length !== size || createHash("sha256").update(data).digest("hex") !== sha256) throw new Error(`${file} isn't the one that was signed`);
    packageBytes.set(file, data);
  }
}

// ------------------------------------------------------------------ plugins
// One per plugin in the signed list; its manifest is the plugin.json inside its newest package.
const HUES = ["apricot", "orchid", "sky", "mint", "periwinkle", "rose", "lilac", "butter"];
const GLYPH_HUE = { package: "apricot", purchases: "apricot", reply: "orchid", heart: "rose", travel: "sky", bill: "mint", finance: "mint", calendar: "lilac", event: "lilac", label: "periwinkle", spam: "rose", shield: "rose", flower: "mint", leaf: "mint", paw: "apricot", palette: "lilac" };
const RESOURCE_GLYPH = { theme: "palette", scene: "image", sounds: "sparkle", relay: "sent", events: "lightning", widget: "sliders", spam: "shield", presend: "sent", classify: "bundles", card: "sparkle", action: "more", compose: "wand", page: "plugin", provider: "key" };
const plugins = (list?.plugins ?? []).map((listed, n) => {
  const newest = listed.versions?.[0];
  const file = newest && Object.values(newest.packages)[0]?.file;
  let manifest = null;
  try { manifest = file ? JSON.parse(readZipEntry(packageBytes.get(file), "plugin.json")?.toString("utf8") ?? "null") : null; }
  catch (e) { throw new Error(`${file}: can't read its plugin.json (${e.message})`); }
  if (!manifest) throw new Error(`${file} has no plugin.json`);
  if (manifest.id !== listed.id) throw new Error(`${file}: plugin.json says "${manifest.id}", the list says "${listed.id}"`);
  const m = { ...manifest, name: manifest.name ?? listed.name, description: manifest.description ?? listed.description, maker: manifest.maker ?? listed.maker };
  const words = wordsFor({ ...m, slug: listed.id });
  const named = m.pages?.[0]?.icon ?? m.widgets?.[0]?.icon ?? m.actions?.[0]?.icon ?? m.compose?.[0]?.icon ?? m.commands?.[0]?.icon ?? m.panels?.[0]?.icon;
  const glyph = ICONS[named] ? named : (RESOURCE_GLYPH[m.resources?.[0]] ?? "plugin");
  const keys = asks(m, "program");
  return { kind: "program", manifest: m, slug: listed.id, ...words, id: m.id, name: m.name ?? m.id, maker: m.maker ?? "", hue: GLYPH_HUE[glyph] ?? HUES[n % HUES.length], listed, glyph, may: sentences(keys), chips: chipsFor(keys) };
}).sort((a, b) => a.name.localeCompare(b.name));

const tileSvg = p => {
  const t = TINTS[p.hue];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="96" height="96" rx="26" fill="${t.tint}"/><rect width="96" height="96" rx="26" fill="url(#g)"/><rect x=".5" y=".5" width="95" height="95" rx="25.5" fill="none" stroke="${t.deep}" stroke-opacity=".14"/><g transform="translate(22 22) scale(.2031)" fill="${t.deep}" color="${t.deep}">${ICONS[p.glyph].duotone.replaceAll("currentColor", t.deep)}</g></svg>`;
};
const pluginTile = (p, up, size) => `<img class="ptile" src="${up}icons/plugins/${p.slug}.svg" alt="" width="${size}" height="${size}">`;

// ------------------------------------------------------------------ screenshots
const shotsDir = join(here, "shots");
const shots = new Set((await exists(shotsDir)) ? (await readdir(shotsDir)).filter(f => f.endsWith(".png")).map(f => f.slice(0, -4)) : []);
/** A screenshot of the real app in light and dark (follows the reader's theme), or null when missing. */
const shot = (name, up, alt, { eager = false } = {}) => {
  if (!shots.has(`${name}-light`)) return null;
  const [w, h] = name.endsWith("-phone") ? [390, 844] : [1280, 800];
  const dark = shots.has(`${name}-dark`) ? `<source srcset="${up}shots/${name}-dark.png" media="(prefers-color-scheme: dark)">` : "";
  return `<picture>${dark}<img src="${up}shots/${name}-light.png" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
};
/** One scheme of a desktop screenshot; below 600 px the phone picture of the same scheme, when there is one. */
const shotOf = (name, scheme, up, alt, phone = "inbox-phone") => {
  if (!shots.has(`${name}-${scheme}`)) return null;
  const small = shots.has(`${phone}-${scheme}`) ? `<source srcset="${up}shots/${phone}-${scheme}.png" media="(max-width: 600px)" width="390" height="844">` : "";
  return `<picture>${small}<img src="${up}shots/${name}-${scheme}.png" alt="${esc(alt)}" width="1280" height="800" loading="lazy" decoding="async"></picture>`;
};

// ------------------------------------------------------------------ docs
// docs/ are the app's user docs (tools/vendor.mjs copies them); guides/ are the site's own.
const docSources = [];
for (const dir of ["docs", "guides"]) for (const f of (await readdir(join(here, dir))).filter(f => f.endsWith(".md"))) docSources.push([f.slice(0, -3), join(here, dir, f)]);
const docNames = docSources.map(([n]) => n);
const docTitle = {};
const repoLink = path => (REPO ? `${REPO}/blob/develop/${path}` : null);
function docLink(from) {
  const up = from === "README" ? "" : "../";
  return href => {
    if (/^(https?:|mailto:|#)/.test(href)) return href;
    if (href.startsWith("../../")) return from === "README" ? href.slice(3) : href; // a page of this site (guides/)
    const [path, hash = ""] = href.split("#"), anchor = hash ? `#${hash}` : "";
    const name = basename(path, ".md");
    if (!path.startsWith("../") && path.endsWith(".md") && docNames.includes(name)) return name === "README" ? `${up || "./"}${anchor}` : `${up}${name}/${anchor}`;
    if (path.startsWith("../")) return repoLink(path.slice(3));
    return repoLink(`docs/${path}`);
  };
}
const doc = name => (docNames.includes(name) ? `docs/${name}/` : "docs/");

// ------------------------------------------------------------------ page frame
const css = tokens + (await readFile(join(here, "site.css"), "utf8"));
const style = createHash("sha256").update(css).digest("hex").slice(0, 8);
const script = createHash("sha256").update(await readFile(join(here, "site.js"))).digest("hex").slice(0, 8);
// An address breaks only after a slash, never at the hyphen in "mint-audio" or "lavender-plugins": each piece between
// slashes is kept whole (the copied text is unchanged: <wbr> and <span> add no characters).
const size = bytes => bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`;
const urlPieces = html => html.replace(/https?:\/\/[^\s<]+/g, u => u.split(/(?<=\/)(?!\/)/).map(p => `<span class="nb">${p}</span>`).join("<wbr>"));
const code = (text, label = "Copy") => `<div class="code"><pre tabindex="0"><code>${urlPieces(esc(text))}</code></pre><button type="button" aria-label="${label}">${icon("copy", 16)}<span>Copy</span></button></div>`;
/** The one place the logo is drawn (art: brand/mark.svg, swapped there). */
const logo = (up, size = 32) => `<img class="mark" src="${up}icons/mark.svg" alt="" width="${size}" height="${size}">`;
const wordmark = up => `<a class="logo" href="${up || "./"}">${logo(up)}<span>Lavender</span></a>`;
const btn = (href, text, { kind = "", ic = "" } = {}) => `<a class="btn ${kind}" href="${href}">${text}${ic ? icon(ic, 18) : ""}</a>`;
const sourceUrl = ADDRESS;

function page({ up, at, title, about, body, cls = "", base = null }) {
  const nav = [["Features", `${up}#features`, "", "opt"], ["Setup", `${up}#setup`, "", "opt"], ["Plugins", `${up}plugins/`, "plugins"], ["Docs", `${up}docs/`, "docs"]];
  const bar = `<header class="bar${cls === "home" || cls === "shop-page" ? " over" : ""}"><nav class="wrap" aria-label="Main">${wordmark(up)}<div class="links">${nav.map(([name, href, key, c]) => `<a href="${href}"${c ? ` class="${c}"` : ""}${key && at.startsWith(key) ? ' aria-current="page"' : ""}>${name}</a>`).join("")}</div><a class="btn sm" href="${up}#install">Get Lavender</a></nav></header>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${base ? `<base href="${base}">` : ""}<title>${esc(title)}</title><meta name="description" content="${esc(about)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${ADDRESS}icons/icon-512.png"><meta property="og:url" content="${ADDRESS}${at}">
<link rel="canonical" href="${ADDRESS}${at}"><link rel="icon" href="${up}icons/icon.svg" type="image/svg+xml"><link rel="icon" href="${up}favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="${up}icons/icon-180.png"><link rel="manifest" href="${up}manifest.webmanifest">
<meta name="theme-color" content="${IRIS[950]}">
<link rel="preload" href="${up}fonts/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${up}site.css?${style}">
<script>document.documentElement.classList.add("js")</script></head><body class="${cls}">
<a class="skip" href="#main">Skip to the page</a>
${bar}
${body({ up }).replaceAll("__UP__", up)}
<footer><div class="wrap"><div class="f-brand">${wordmark(up)}<p>Your own mail, beautifully. A mail app${soon("mail-server") ? "" : " and mail server"} you run yourself${REPO ? ", free and open source under the MIT license" : ", free, with no account with us"}.</p></div>
<div class="f-cols"><div><b>Lavender</b><a href="${up}#features">Features</a><a href="${up}#setup">How setup works</a><a href="${up}#devices">Apps</a><a href="${up}#install">Install</a></div>
<div><b>Plugins</b><a href="${up}plugins/">Marketplace</a><a href="${up}plugins/#source">Add the source</a><a href="${up}${doc("writing-plugins")}">Write one</a>${list ? `<a href="${up}lavender-source.json">Signed list</a>` : ""}</div>
<div><b>Self-hosting</b><a href="${up}docs/">Docs</a><a href="${up}${doc("install")}">Install</a><a href="${up}${doc("cloudflare")}">Cloudflare</a><a href="${up}${doc("deliverability")}">Deliverability</a><a href="${up}${doc("troubleshooting")}">Troubleshooting</a></div></div></div>
<div class="wrap fine-w"><div class="fine"><span>The people, companies and domains in the pictures are made up.</span><span>Figtree font: SIL Open Font License. Icons: Phosphor, MIT license.</span></div></div></footer>
<script src="${up}site.js?${script}" defer></script></body></html>
`;
}

// ------------------------------------------------------------------ home
const star = (cls, h, title, text, artHtml, more = "", badge = "") => `<section class="star ${cls}" style="${hue(h)}"><div class="wrap two"><div class="say" data-reveal><h2>${title}</h2>${badge}${text}${more}</div><div class="art" data-reveal>${artHtml}</div></div></section>`;
const feature = (ic, h, title, text, i) => `<div class="feat" data-reveal style="--i:${i}">${tile(ic, h, 48)}<h3>${title}</h3><p>${text}</p></div>`;
const heroArt = up => {
  const real = shot("thread-desk", up, "Lavender in a browser: the unified inbox with pinned mail, a flight highlight and bundles, and a conversation open beside it", { eager: true });
  const frame = real ? `<div class="browser"><div class="b-bar"><i></i><i></i><i></i><span>${icon("lock", 12)}mail.okafor.example</span></div>${real}</div>` : mock.webApp();
  return `<div class="stage" data-reveal>${frame}${mock.phoneApp()}</div>`;
};
const providers = ["Gmail", "Outlook", "iCloud", "Fastmail", "Yahoo", "Proton Bridge", "Any IMAP"];
const flow = mock.setupFlow();
const spamPlugin = plugins.find(p => p.id === "lavender-spam");

const home = page({
  up: "", at: "", cls: "home", title: "Lavender: your own mail, beautifully",
  about: "A mail app you run yourself, soon with its own mail server on your domain. One inbox for every account, Google Inbox-style bundles, highlights, snooze and Done, a private spam filter, plugins, and apps for the web, phones and Windows.",
  body: ({ up }) => `<div class="hero"><div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div><main id="main" class="wrap">
<div class="hero-say" data-reveal><span class="kicker">${icon("sparkle", 16, "fill")}Self-hosted mail, the friendly way</span><h1>Your own mail,<br><em>beautifully.</em></h1>
<p>Lavender is the mail app you run on your own computer: one calm inbox for every account you have, that sorts itself like Google Inbox did, keeps spam out and helps you get to Done. ${soon("mail-server") ? "Next: addresses on your own domain, served by Lavender itself." : "And a full mail server for addresses on your own domain."}</p>
<div class="row">${btn("#setup", "See how setup works", { kind: "light", ic: "arrowRight" })}${btn("plugins/", "Browse plugins", { kind: "glass" })}</div>
<ul class="hero-ticks">${[[REPO ? "Free and open source" : "Free, no subscription", "heart"], ["No account with us", "shield"], ["Web, phone and Windows", "devices"]].map(([t, i]) => `<li>${icon(i === "devices" ? "phone" : i, 16, "fill")}${t}</li>`).join("")}</ul></div>
<div class="hero-float" aria-hidden="true">
<div class="hf hf1" style="${hue("sky")}">${icon("travel", 26, "duotone")}<div><small>Travel · Fri 14 Mar</small><b>Lisbon, SK 214</b><span>07:25 · Gate B12 · Seat 14A</span></div></div>
<div class="hf hf2">${tile("snooze", "lilac", 40)}<div><b>Snoozed</b><span>Back tomorrow at ${mock.webClock(8)}</span></div></div>
<div class="hf hf3">${tile("shield", "rose", 40)}<div><b>Phishing caught</b><span>Moved to Spam, with the reasons</span></div></div>
<div class="hf hf4">${tile("done", "mint", 40)}<div><b>Done</b><span>Never lost, just out of the way</span></div></div></div>
${heroArt(up)}</main></div>

<section class="wrap accounts" aria-label="Works with" data-reveal><p>One inbox for all of them</p><ul>${providers.map(n => `<li>${icon("envelope", 16)}${n}</li>`).join("")}<li class="own">${icon("at", 16)}Your own domain${soon("mail-server") ? `<small>soon</small>` : ""}</li></ul></section>

<div id="features">
<section class="wrap intro" aria-labelledby="ib"><div data-reveal><span class="eyebrow">${icon("inbox", 14, "fill")}Inbox, reimagined</span><h2 id="ib">Mail that sorts itself</h2><p class="lead">The best ideas of Google Inbox, kept alive and made yours: bundles, highlights, snooze and Done.</p></div></section>
${star("s-bundles", "apricot", "Bundles tidy up the machine mail", `<p>Mail a person wrote shows on its own. Receipts, newsletters, statements and notifications gather into bundles you open, glance at and <b>sweep</b> away in one go. Teach it once with “Move to bundle” and it remembers.</p><ul class="btiles">${mock.BUNDLES.map((b, i) => `<li style="--i:${i}">${tile(b.icon, b.hue, 40)}<b>${b.name}</b><small>${b.about}</small></li>`).join("")}</ul>`, mock.bundleOpen())}
${star("s-high flip", "sky", "Highlights show what you opened it for", `<p>The parcel and where it is. The flight, its gate and seat. A receipt's total, a bill and its due date, an event, a sign-in code. Lavender pulls them out of the mail and puts them right on the row, and as cards in the conversation.</p>`, mock.highlightCards())}
${star("s-snooze", "lilac", "Snooze it. Pin it. Done.", `<p><b>Snooze</b> a conversation until later today, tomorrow, the weekend or a date: it comes back to the top when it's time. <b>Pin</b> what matters so a sweep keeps it. <b>Remind me</b> brings a thread back if nobody answers. And <b>Done</b> is the main button, not delete: done mail is never lost.</p>`, `<div class="snz">${mock.snoozeMenu()}${mock.inboxZero()}</div>`)}
${star("s-accts flip", "periwinkle", "One inbox for every account", `<p>Gmail, Outlook, iCloud, Fastmail, Yahoo and any IMAP mailbox in one list, each with its own colour. Replies go out from the address the mail came to, and everything you do is copied back to your provider, so other mail apps stay in step.</p><p>${soon("imports") ? "Coming soon: <b>bring your old mail</b> from an .mbox file, a Google Takeout or another account, labels and all, and export it again whenever you like." : "<b>Bring your old mail</b> from an .mbox file, a Google Takeout or another account, labels and all, and export it again whenever you like."}</p>`, art.accountsStack(), btn(doc("accounts"), "Every provider, step by step", { kind: "q", ic: "arrowRight" }))}

<section class="wrap intro" aria-labelledby="ob"><div data-reveal><span class="eyebrow">${icon("server", 14, "fill")}Yours, end to end</span><h2 id="ob">Your domain. Your server. Your inbox.</h2><p class="lead">Run your own mail without becoming a mail admin: Lavender sets up the hard parts and tells you, in plain words, when something needs you.</p></div></section>
${star("s-domain", "sky", "Your own mail server", `<p>Addresses on your own domain, like <b>maya@okafor.example</b>, served by Lavender itself: mailboxes for the family, aliases like hello@, and the same inbox, apps and plugins as every other account.</p><p>On a computer at home, <b>Cloudflare Email Routing</b> brings the mail in with no ports to open, and a sending service you pick takes it out. On a server with its own address, Lavender talks SMTP itself, and other mail apps can connect over IMAP. Every DNS change is shown to you first, recorded, and can be undone.</p>`, art.domainPanel(), "", soonBadge("mail-server"))}
${star("s-dns flip", "mint", "Lands in the inbox, not in spam", `<p>Mail from your domain only arrives if your domain vouches for it. Lavender checks <b>MX, SPF, DKIM and DMARC</b> and more for your domains, scores them, and gives you the exact record to add, ready to copy. On a Cloudflare domain it can make the fix for you, with your OK for each record. Outgoing mail is clean: no tracking headers, and never sent from an address you haven't proved is yours.</p>`, art.dnsCheck(), btn(doc("deliverability"), "How deliverability works", { kind: "q", ic: "arrowRight" }), soonBadge("dns-checker", "Checker coming soon"))}
${star("s-spam", "rose", "A spam filter that's yours alone", `<p>Lavender's own spam and phishing filter runs on your server, not someone else's. It checks who really sent each message, says <b>why</b> in plain words, and learns from every <b>Report spam</b> and <b>Not spam</b>. What it learns never leaves your server, and your contacts' mail never goes to Spam on its content alone.</p>`, art.spamWhy(), spamPlugin ? btn(`plugins/${spamPlugin.slug}/`, "Get the spam filter", { kind: "q", ic: "arrowRight" }) : "")}
${star("s-garden flip", "mint", "Inbox Zero, in bloom", `<p>Reach the end of your inbox and a lavender sprig grows in your <b>Garden</b>; keep it up and the bed fills in, through the seasons. Pick a theme like <b>Cozy Night</b> or <b>Sage</b>, a sound for Done, an Inbox Zero scene for the time of year. Quiet by design: nothing ever interrupts you, and each one switches off.</p><ul class="joys">${[["leaf", "mint", "Garden"], ["sun", "apricot", "Seasons"], ["palette", "lilac", "Themes"], ["sparkle", "rose", "Sounds"], ["keyboard", "slate", "Key practice"], ["clock", "sky", "Time capsule"]].map(([i, h, n]) => `<li>${tile(i, h, 28)}${n}</li>`).join("")}</ul>`, art.gardenCard(), "", soonBadge("fun-plugins", "Coming soon, as plugins"))}
${star("s-search", "orchid", "Find anything, as you type", `<p>Search every account at once, with the operators you know from Gmail, like <span class="opl">${["from:", "to:", "has:attachment", "is:unread", "label:", "before:", "after:"].map(o => `<code>${o}</code>`).join(" ")}</span> and more. People and labels are suggested while you type. Rules use the same words.</p>`, mock.searchBox(), btn(doc("search"), "Every operator", { kind: "q", ic: "arrowRight" }))}
</div>
${shots.has("snooze-desk-light") && shots.has("snooze-desk-dark") ? `
<section class="wrap plain theme-show" aria-labelledby="ld"><div class="ts-head" data-reveal><h2 id="ld">Light by day, dark by night</h2><p class="lead">Calm, high-contrast colours in both, following your system or your choice. These are pictures of the real app with the demo mail.</p>
<div class="seg" role="radiogroup" aria-label="Show the app in"><button type="button" role="radio" aria-checked="true" data-show="light">${icon("sun", 18)}Light</button><button type="button" role="radio" aria-checked="false" data-show="dark">${icon("moon", 18)}Dark</button><i aria-hidden="true"></i></div></div>
<div class="duo" data-reveal data-scheme="light"><div class="browser" data-for="light"><div class="b-bar"><i></i><i></i><i></i><span>${icon("lock", 12)}mail.okafor.example</span></div>${shotOf("snooze-desk", "light", "", "A conversation open in Lavender with the snooze menu, in the light theme")}</div><div class="browser dark" data-for="dark"><div class="b-bar"><i></i><i></i><i></i><span>${icon("lock", 12)}mail.okafor.example</span></div>${shotOf("snooze-desk", "dark", "", "The same, in the dark theme")}</div></div></section>` : ""}

<section class="wrap plain"><h2 data-reveal>And everything else you'd expect</h2><div class="feats">
${[["compose", "rose", "Writing feels light", "Rich text, drag-and-drop attachments, <b>undo send</b>, <b>schedule send</b>, a signature per account, drafts saved as you type."],
  ["label", "orchid", "Labels and folders", "Your provider's folders and Gmail labels, plus labels of your own in ten soft colours."],
  ["keyboard", "slate", "Keyboard first", "Gmail's shortcuts on the web and on Windows: <kbd>e</kbd> done, <kbd>b</kbd> snooze, <kbd>/</kbd> search, <kbd>c</kbd> compose."],
  ["undo", "mint", "Undo everything", "Every action ends in a toast with Undo. Nothing is a surprise."],
  ["eyeOff", "rose", "No tracking pixels", "Remote images wait until you ask, and then load through your own server."],
  ["unsubscribe", "apricot", "One-click unsubscribe", "Leave a mailing list from the conversation, the way the list asks for it."]].map(([ic, h, t, d], i) => feature(ic, h, t, d, i)).join("")}
</div></section>

<section class="s-setup" id="setup" aria-labelledby="hs"><div class="wrap"><div class="sj-head" data-reveal><span class="eyebrow">${icon("rocket", 14, "fill")}How setup works</span><h2 id="hs">From nothing to your inbox, in your browser</h2><p class="lead">Install it with one command. Everything after that happens in the browser, with a one-time setup code that keeps strangers out.</p></div>
${art.setupJourney({ code: `<div class="sj-code"><code>scripts/install.sh</code></div>`, flow: flow.steps, minutes: flow.minutes })}
<div class="two su-two"><div class="say" data-reveal><h3 class="h-mid">Anywhere, safely, with one sign-in</h3><ul class="ticks">${[["A real https:// address", "A free Cloudflare Tunnel gives you https://mail.yourdomain with no ports to open and no router to touch."], ["Lavender does the DNS work", "Sign in to Cloudflare once: Lavender makes the tunnel and the DNS name, and checks it works from outside."], ["Or keep it close", "Keep it on this computer, or open it to phones and laptops on your Wi-Fi."]].map(([t, d]) => `<li>${icon("success", 22, "fill")}<div><b>${t}</b><span>${d}</span></div></li>`).join("")}</ul>
<div class="row">${btn(doc("setup"), "Setting up, step by step", { ic: "arrowRight" })}${btn(doc("cloudflare"), "Cloudflare, explained", { kind: "q" })}</div></div><div class="art" data-reveal>${mock.setupSteps()}</div></div></div></section>

<section class="s-plugins"><div class="wrap two"><div data-reveal><span class="eyebrow">${icon("plugin", 14, "fill")}Plugins</span><h2>Plugins add the rest</h2><p class="lead">A screener for new senders, templates, Google and Microsoft sign-in, a garden that grows at Inbox Zero, themes, sounds, and whole pages of their own. Plugins come from signed sources, and Lavender shows what each one will see before you install it.</p><div class="row">${btn("plugins/", "Browse plugins", { ic: "arrowRight" })}${btn(doc("writing-plugins"), "Write your own", { kind: "q" })}</div></div>
<div class="pteaser" data-reveal>${plugins.slice(0, 4).map((p, i) => `<a href="plugins/${p.slug}/" style="--i:${i}">${pluginTile(p, "", 56)}<span><b>${esc(p.name)}</b><small>${esc(p.short)}</small></span>${icon("arrowRight", 20)}</a>`).join("")}
<div class="src-mini"><small>Add our plugins in Settings → Plugins</small>${code(sourceUrl, "Copy the source address")}</div></div></div></section>

<section class="wrap plain" id="devices"><h2 data-reveal>On every device you have</h2><p class="lead" data-reveal>The same places, the same one menu of actions, everywhere. Changes show up on your other devices at once.</p>
<div class="devices">${[["browser", "periwinkle", "In the browser", "Any modern browser. Install it as an app from the address bar."], ["phone", "orchid", "On your phone", "Swipe right for Done, left for snooze. Notifications only for people."], ["windows", "sky", "On Windows", "A real program with a tray icon, notifications and mailto: links."], ["terminal", "slate", "In a terminal", "The <code>lavender</code> command installs, checks, backs up and updates it."]].map(([ic, h, t, d], i) => `<div class="dev" data-reveal style="--i:${i}">${tile(ic, h, 52)}<h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>

<section class="s-private"><div class="wrap"><h2 data-reveal>Your mail stays yours</h2><div class="facts">
${[["server", "On your own computer", "Lavender runs where you put it. Your mail, your rules, your backups."], ["lock", "Passwords locked away", "Account passwords and tokens are encrypted on the server and never sent to your devices."], ["shield", "No ads, no tracking", "No telemetry, no account with us, no one reading your mail but you."], REPO ? ["heart", "Open source", "The license is MIT. This site counts nobody either."] : ["heart", "Nothing to pay", "No subscription and no plan to sell you one. This site counts nobody either."]].map(([ic, t, d], i) => `<div data-reveal style="--i:${i}"><span class="fi">${icon(ic, 26, "duotone")}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div></section>

<section class="wrap plain" id="install"><div class="two top-align"><div data-reveal><h2>Install it with one command</h2><p class="lead">On Linux, or on Windows with WSL 2. Two cores and 2 GB of memory are enough. The installer checks what's missing, starts Lavender and prints a link with your setup code. Open it and the browser does the rest.</p><p class="note">Want to look first? <code>lavender install --demo</code> fills it with made-up mail.</p></div>
<div data-reveal>${code("cd lavender\nscripts/install.sh")}<div class="printed"><small>It ends with</small><pre>Finish setting it up in your browser:
  http://127.0.0.1:8470/setup?code=XXXX-XXXX-XXXX</pre></div><p class="note">The <a href="${doc("install")}">install guide</a> goes from nothing to your first conversation, <a href="${doc("setup")}">setting up</a> walks through the browser steps, and <a href="${doc("accounts")}">accounts</a> has the steps for each provider.</p></div></div></section>`,
});

// ------------------------------------------------------------------ marketplace
const chipList = p => `<span class="perms">${p.chips.map(([ic, t]) => `<span>${icon(ic, 13)}${t}</span>`).join("")}</span>`;
const card = (p, up, i) => `<a class="item" href="${p.slug}/" data-kind="${p.kind}" data-reveal style="${hue(p.hue)};--i:${i}"><span class="f">${pluginTile(p, up, 64)}<span class="ver">${esc(p.listed?.versions?.[0]?.version ?? "")}</span></span><span class="t"><h3>${esc(p.name)}</h3><p>${esc(p.short)}</p>${chipList(p)}<small>${icon("seal", 14, "fill")}Signed${p.maker ? ` · ${esc(p.maker)}` : ""}</small></span></a>`;
const addSource = (up, { id = "source" } = {}) => `<div class="addsrc" id="${id}" data-reveal><h2>${icon("plugs", 26, "fill")}Add this source</h2><p>Once, as an administrator: open <b>Settings → Plugins</b> in Lavender, paste this address under <b>Add a source</b>, then install what you like.</p>
${code(sourceUrl, "Copy the source address")}
<details class="as-more"><summary>${icon("terminal", 16)}On the server instead</summary>${code(`lavender plugin add-source ${sourceUrl}`)}</details>
${fingerprint ? `<p class="as-key">${icon("seal", 16, "fill")}<span>Lavender shows the source's key when you add it. It should read <code>${fingerprint}</code>.</span></p>` : ""}</div>`;
const onShelf = p => SHELVES.some(([id]) => id === p.manifest.category) ? p.manifest.category : "other";
const shelves = SHELVES.map(([id, label, text]) => ({ id, label, text, plugins: plugins.filter(p => onShelf(p) === id) })).filter(s => s.plugins.length);
const shop = page({
  up: "../", at: "plugins/", cls: "shop-page", title: "Plugins for Lavender", about: "Give Lavender something new to do. Every plugin here is signed, and shows what it will see before you install it.",
  body: ({ up }) => `<div class="shop-head"><div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div><div class="wrap sh-grid"><div data-reveal><span class="kicker">${icon("plugin", 16, "fill")}Marketplace</span><h1>Plugins</h1><p class="lead">Give Lavender something new to do. Every plugin here is signed by Lavender, and tells you what it will see before you install it. Install one on your server and it shows up in the browser, on phones and on Windows.</p>
${plugins.length > 3 ? `<div class="finder"><label class="search">${icon("search", 20)}<input id="find" type="search" placeholder="Find a plugin" aria-label="Find a plugin" autocomplete="off"><button type="button" class="clear" aria-label="Clear" hidden>${icon("close", 14)}</button></label></div>` : ""}</div>${addSource(up)}</div></div>
<main id="main" class="wrap">${shelves.length > 1 ? `<nav class="shelfnav" aria-label="Categories">${shelves.map(s => `<a href="#${s.id}">${esc(s.label)} <small>${s.plugins.length}</small></a>`).join("")}</nav>` : ""}${shelves.map(s => `<section class="shelf" id="${s.id}" aria-labelledby="h-${s.id}"><h2 id="h-${s.id}">${esc(s.label)}</h2>${s.text ? `<p>${esc(s.text)}</p>` : ""}<div class="list">${s.plugins.map((p, i) => card(p, up, i)).join("")}</div></section>`).join("")}<div class="list">${plugins.length && plugins.length < 3 ? `<div class="item more" data-reveal style="--i:${plugins.length}">${tile("gift", "lilac", 52)}<b>More on the way</b><p>Add the source once: new plugins show up in <b>Settings → Plugins</b> as they're published.</p></div>` : ""}</div><div class="none" id="none" role="status" ${plugins.length ? "hidden" : ""}>${tile("search", "slate", 56)}<b>${plugins.length ? "Nothing here by that name" : "The first plugins are on their way"}</b><span>${plugins.length ? "Try another word." : "Add the source now and they'll show up in Lavender as they're published."}</span></div>
<div class="kindsx">${[["seal", "mint", "Signed, and pinned", "This source is signed. Lavender remembers its key when you add it and refuses a list signed by anyone else."], ["shield", "rose", "Nothing it didn't ask for", "Each plugin lists what it receives and what it adds. You see it before installing, and it gets nothing more."], ["users", "sky", "Each person chooses", "An administrator installs a plugin; each person can switch it off for themselves."]].map(([ic, h, t, d], i) => `<div data-reveal style="--i:${i}">${tile(ic, h, 44)}<h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
<div class="make" data-reveal><div><h2>Make your own</h2><p>A plugin can sort mail, draw cards, add menu actions and compose tools, sign in to a provider, check for spam, or bring whole pages. Any web address can be a source of your own.</p></div>${btn(`${up}${doc("writing-plugins")}`, "How to write one", { kind: "light", ic: "arrowRight" })}</div></main>`,
});

const PLATFORMS = { "linux-x86_64": "Linux on Intel and AMD", "linux-aarch64": "Linux on ARM", "windows-x86_64": "Windows", "macos-x86_64": "macOS on Intel", "macos-aarch64": "macOS on Apple silicon" };
const one = p => page({
  up: "../../", at: `plugins/${p.slug}/`, cls: "plugin-page", title: `${p.name}, a plugin for Lavender`, about: p.short,
  body: ({ up }) => {
    const newest = p.listed?.versions?.[0];
    const facts = [["Made by", esc(p.maker || "—")], ["Version", esc(newest?.version ?? p.manifest.version ?? "—")], ["Adds", (p.manifest.resources ?? []).join(", ")], ["Price", "Free"],
      ...(newest ? [["Runs on", Object.keys(newest.packages).map(k => PLATFORMS[k] ?? k).join("; ")], ["Size", size(Math.max(...Object.values(newest.packages).map(({ bytes }) => bytes)))]] : [])];
    const ic = name => (ICONS[name] ? name : null);
    const extras = [...(p.manifest.actions ?? []).map(a => [ic(a.icon) ?? "more", `Menu: ${a.name}`]), ...(p.manifest.pages ?? []).map(pg => [ic(pg.icon) ?? "plugin", `Page: ${pg.name}${pg.nav ? " (in the navigation)" : ""}`]), ...(p.manifest.compose ?? []).map(c => [ic(c.icon) ?? "wand", `Compose: ${c.name}`]), ...(p.manifest.cards ?? []).map(c => ["sparkle", `Cards for ${(c.kinds ?? []).join(", ")}`]),
      ...(p.manifest.widgets ?? []).map(w => [ic(w.icon) ?? "sliders", `Widget: ${w.name}`]), ...(p.manifest.commands ?? []).map(c => [ic(c.icon) ?? "keyboard", `Command: ${c.name}`]),
      ...(p.manifest.panels ?? []).map(pn => [ic(pn.icon) ?? "settings", `Settings: ${pn.name}`]), ...(p.manifest.themes ?? []).map(t => ["palette", `Theme: ${t.name}`]),
      ...((p.manifest.scenes ?? []).length ? [["image", `${p.manifest.scenes.length} Inbox Zero scene${p.manifest.scenes.length > 1 ? "s" : ""}`]] : []), ...(p.manifest.sounds ?? []).map(sp => ["sparkle", `Sounds: ${sp.name}`])].slice(0, 10);
    return `<div class="phead" style="${hue(p.hue)}"><div class="wrap"><a class="back" href="../">${icon("back", 16)}All plugins</a><div class="two"><div data-reveal>${pluginTile(p, up, 104)}<h1>${esc(p.name)}</h1><p>${esc(p.text || p.short)}</p><div class="row">${btn("#install", `Install ${esc(p.name)}`, { ic: "download" })}</div></div>
${extras.length ? `<ul class="adds" data-reveal>${extras.map(([i, t], n) => `<li style="--i:${n}">${tile(i, p.hue, 36)}${esc(t)}</li>`).join("")}</ul>` : `<div class="may-card" data-reveal><b>${icon("shield", 20, "fill")}What it may do</b><ul>${p.may.map(text => `<li>${icon("check", 16)}${esc(text)}</li>`).join("")}</ul></div>`}</div></div></div>
<main id="main"><div class="wrap plain two details top-align"><div data-reveal>${p.gets.length ? `<h2>What you get</h2><ul class="gets">${p.gets.map(([what, how]) => `<li>${icon("success", 22, "fill")}<div><h3>${esc(what)}</h3><p>${esc(how)}</p></div></li>`).join("")}</ul>` : `<h2>About it</h2><p class="lead">${esc(p.short)}</p>`}<dl>${facts.map(([what, is]) => `<dt>${what}</dt><dd>${is}</dd>`).join("")}</dl></div>
<div id="install" class="install-card" data-reveal><h2>Install it</h2><ol class="howto"><li><p>Add our source once, in <b>Settings → Plugins → Add a source</b>:</p>${code(sourceUrl, "Copy the source address")}</li><li><p>Then press <b>Install</b> next to ${esc(p.name)}. Or, on the server:</p>${code(`lavender plugin add-source ${sourceUrl}\nlavender plugin install ${p.id}`)}</li></ol><p class="note">Lavender first shows what the plugin will receive, and asks.${fingerprint ? ` The source's key should read <code>${fingerprint}</code>.` : ""}</p></div></div>
${extras.length ? `<div class="wrap plain may-wrap" data-reveal><h2 class="h-small">What it may do</h2><ul class="may">${p.may.map(text => `<li>${icon("shield", 20, "duotone")}${esc(text)}</li>`).join("")}</ul><p class="note">This is what Lavender shows an administrator before the plugin is installed. A plugin gets nothing it did not ask for.</p></div>` : `<div class="wrap may-note"><p class="note">${icon("shield", 16, "fill")}What it may do, at the top of this page, is what Lavender shows an administrator before the plugin is installed. A plugin gets nothing it did not ask for.</p></div>`}</main>`;
  },
});

// ------------------------------------------------------------------ docs pages
const DOCS = [
  ["Start", [["install", "Install", "download", "From nothing to your first conversation"], ["setup", "Setting up", "sparkle", "The setup code, your account and how people reach it"], ["cloudflare", "Cloudflare Tunnel", "cloud", "A free https:// address with no ports to open"], ["accounts", "Accounts", "envelope", "Gmail, Outlook, iCloud, Fastmail, IMAP and app passwords"]]],
  ["Use it", [["user-guide", "User guide", "book", "Bundles, highlights, snooze, pin and done on every device"], ["search", "Search", "search", "Every operator, and rules"], ["shortcuts", "Shortcuts", "keyboard", "Keys on the web and Windows, swipes on the phone"], ["spam", "Spam and phishing", "spam", "The spam filter, Report spam and Not spam"], ["troubleshooting", "Troubleshooting", "lifebuoy", "When something goes wrong"]]],
  ["Run it", [["self-hosting", "Self-hosting", "server", "HTTPS, proxies, your own PostgreSQL, backups, updates"], ["mail-server", "Your own mail server", "mailbox", "Addresses on your own domain (coming soon)"], ["deliverability", "Deliverability", "seal", "SPF, DKIM and DMARC, so your mail isn't spam"], ["cli", "The lavender command", "terminal", "Every command and the config file"], ["security", "Security", "shield", "What is stored where, and who sees what"]]],
  ["Extend it", [["plugins", "Plugins", "plugin", "How plugins work and where they come from"], ["writing-plugins", "Writing plugins", "code", "Providers, sorting, actions, cards, compose tools, pages"]]],
];
const known = new Set(DOCS.flatMap(([, items]) => items.map(([n]) => n)));
const docPages = [];
for (const [name, path] of docSources) {
  // Setup codes in examples are shown as a pattern, never as a code that could look like a real one.
  const md = (await readFile(path, "utf8")).replace(/\b(?=[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b)(?=[^\s]*\d)[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b/g, "XXXX-XXXX-XXXX");
  const { html, title, headings } = render(md, { link: docLink(name), code: text => code(text), icon });
  docTitle[name] = title || name;
  docPages.push({ name, html, title: title || name, headings });
}
const groups = [...DOCS, ["More", docPages.filter(d => d.name !== "README" && !known.has(d.name)).map(d => [d.name, d.title, "file"])]].map(([g, items]) => [g, items.filter(([n]) => docNames.includes(n))]).filter(([, items]) => items.length);
const docPage = d => {
  const isIndex = d.name === "README", up = isIndex ? "../" : "../../", rel = isIndex ? "" : "../";
  const side = `<nav class="dside" aria-label="Docs"><a href="${isIndex ? "./" : "../"}"${isIndex ? ' aria-current="page"' : ""}>${icon("house", 18, isIndex ? "fill" : "bold")}Overview</a>${groups.map(([g, items]) => `<b>${g}</b>${items.map(([n, t, ic]) => `<a href="${rel}${n}/"${n === d.name ? ' aria-current="page"' : ""}>${icon(ic, 18, n === d.name ? "fill" : "bold")}${esc(t)}</a>`).join("")}`).join("")}</nav>`;
  const toc = d.headings.filter(h => h.level === 2);
  const intro = isIndex ? groups.map(([g, items], gi) => `<h2 class="dgroup">${g}</h2><div class="dcards">${items.map(([n, t, ic, about], i) => `<a href="${n}/" data-reveal style="--i:${i}">${tile(ic, ["periwinkle", "orchid", "sky", "mint", "apricot", "rose", "lilac", "butter", "slate"][(gi * 3 + i) % 9], 40)}<b>${esc(t)}</b><span>${esc(about ?? docTitle[n] ?? t)}</span></a>`).join("")}</div>`).join("") : "";
  return page({
    up, at: isIndex ? "docs/" : `docs/${d.name}/`, cls: "docs-page", title: `${isIndex ? "Docs" : d.title} · Lavender`, about: `${d.title}: Lavender documentation.`,
    body: () => `<main id="main" class="wrap dgrid${isIndex ? " wide" : ""}">${side}<article class="doc">${isIndex ? `<h1>Docs</h1><p class="lead">Install it, set it up, use it, run it, extend it.</p>${intro}` : d.html}</article>${toc.length > 2 && !isIndex ? `<nav class="dtoc" aria-label="On this page"><b>On this page</b>${toc.map(h => `<a href="#${h.id}">${esc(h.text)}</a>`).join("")}</nav>` : ""}</main>`,
  });
};

// 404.html is served at any depth, so its links start from the site's own folder.
const lost = page({ up: "", base: BASE, at: "404.html", title: "Not here · Lavender", about: "This page isn’t here.", body: ({ up }) => `<main id="main" class="wrap plain lost">${mock.inboxZero("Nothing here", "This page may have moved.")}${btn(up || "./", "To the start", { ic: "arrowRight" })}</main>` });

// ------------------------------------------------------------------ write
await rm(out, { recursive: true, force: true });
await mkdir(join(out, "icons", "plugins"), { recursive: true });
for (const what of ["fonts", "site.js"]) await cp(join(here, what), join(out, what), { recursive: true });
await writeFile(join(out, "site.css"), css);
if (shots.size) await cp(shotsDir, join(out, "shots"), { recursive: true, filter: src => !src.endsWith(".md") });
const brand = join(here, "brand");
for (const file of ["icon.svg", "mark.svg", "mono.svg"]) await cp(join(brand, file), join(out, "icons", file));
await cp(join(brand, "favicon.ico"), join(out, "favicon.ico"));
for (const size of [180, 192, 512]) await cp(join(brand, "png", `icon-${size}.png`), join(out, "icons", `icon-${size}.png`));
for (const p of plugins) await writeFile(join(out, "icons", "plugins", `${p.slug}.svg`), tileSvg(p));
if (list) {
  // The source servers read, at the root of the site. Every file is the one that was signed.
  for (const file of ["lavender-source.json", "lavender-source.json.sig"]) await cp(join(signed, file), join(out, file));
  for (const { icon: listedIcon } of list.plugins) {
    if (listedIcon && !listedIcon.includes("..") && (await exists(join(signed, listedIcon)))) { await mkdir(join(out, listedIcon, ".."), { recursive: true }); await cp(join(signed, listedIcon), join(out, listedIcon)); }
  }
  for (const [file, data] of packageBytes) { await mkdir(join(out, file, ".."), { recursive: true }); await writeFile(join(out, file), data); }
}
const write = async (at, text) => { await mkdir(join(out, at, ".."), { recursive: true }); await writeFile(join(out, at), text); };
const pages = [["index.html", home], ["plugins/index.html", shop], ["404.html", lost], ...plugins.map(p => [`plugins/${p.slug}/index.html`, one(p)]),
  ...docPages.map(d => [d.name === "README" ? "docs/index.html" : `docs/${d.name}/index.html`, docPage(d)])];
for (const [at, text] of pages) await write(at, text);
await write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter(([at]) => at !== "404.html").map(([at]) => `<url><loc>${ADDRESS}${at.replace("index.html", "")}</loc></url>`).join("")}</urlset>`);
await write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${ADDRESS}sitemap.xml\n`);
await write(".nojekyll", "");
await write("manifest.webmanifest", JSON.stringify({ name: "Lavender", short_name: "Lavender", icons: [192, 512].map(s => ({ src: `icons/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })), theme_color: IRIS[950], background_color: THEMES.web.light.bg, display: "standalone", start_url: "./" }));
console.log(`${pages.length} pages, ${plugins.length} plugins${list ? ` from the signed source (key ${fingerprint})` : " (no signed source)"}, ${docPages.length} docs and ${shots.size} screenshots are in ${out}; ${pairs} colour pairs pass WCAG AA`);
