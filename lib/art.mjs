// More drawn pictures for the home page: accounts, your own domain, deliverability, the spam
// banner and the setup journey. Same rules as mock.mjs: the app's colours, icons and words, and
// only made-up people and companies on .example domains.
import { icon, avatar, hue, tile } from "./mock.mjs";
import { soon } from "../features.mjs";

export const soonBadge = (key, text = "Coming soon") => (soon(key) ? `<span class="soon">${icon("hourglass", 14, "fill")}${text}</span>` : "");

/** Every account in one inbox, each with its colour, plus where imports will go. */
export function accountsStack() {
  const rows = [
    ["periwinkle", "Personal", "maya@okafor.example", "Gmail", "Up to date"],
    ["orchid", "Work", "maya@quillworks.example", "Outlook", "Up to date"],
    ["sky", "Family", "home@okafor.example", "iCloud", "Syncing 1,204"],
    ["mint", "Shop", "orders@fernhouse.example", "Fastmail", "Up to date"],
  ];
  return `<div class="m-accts" role="img" aria-label="Four mail accounts, Gmail, Outlook, iCloud and Fastmail, in one inbox">
<div class="ma-head">${tile("inbox", "periwinkle", 40)}<div><b>All inboxes</b><small>4 accounts · 1 list</small></div><span class="ma-count">42</span></div>
<ul>${rows.map(([h, name, email, provider, state], i) => `<li style="${hue(h)};--i:${i}"><span class="ma-dot"></span><div><b>${name}</b><small>${email}</small></div><span class="ma-prov">${provider}</span><em class="${state.startsWith("Sync") ? "sync" : ""}">${state.startsWith("Sync") ? icon("sync", 14) : icon("check", 14)}${state}</em></li>`).join("")}</ul>
<div class="ma-import${soon("imports") ? " is-soon" : ""}">${icon("trayDown", 20)}<div><b>Bring your old mail</b><small>An .mbox file, a Google Takeout or another server</small></div>${soonBadge("imports")}</div>
<div class="ma-reply">${icon("reply", 16)}Replies go out from the address the mail came to</div></div>`;
}

/** Your own domain on your own server: its mailboxes and the Cloudflare part. */
export function domainPanel() {
  const boxes = [["Maya Okafor", "maya@okafor.example", "Mailbox"], ["Theo Okafor", "theo@okafor.example", "Mailbox"], ["Hello", "hello@okafor.example", "Goes to Maya"]];
  return `<div class="m-domain" role="img" aria-label="The domain okafor.example on your own Lavandar server: three addresses, with Cloudflare handling the DNS">
<div class="md-head">${tile("globe", "sky", 44)}<div><b>okafor.example</b><small>On your Lavandar server</small></div><span class="md-ok">${icon("success", 16, "fill")}Receiving</span></div>
<ul>${boxes.map(([n, e, k], i) => `<li style="--i:${i}">${avatar(n, e, 34)}<div><b>${e}</b><small>${n}</small></div><span>${k}</span></li>`).join("")}</ul>
<button type="button" class="md-add" tabindex="-1">${icon("plus", 16)}New address</button>
<div class="md-cf"><span class="md-cfl">${icon("cloud", 20, "fill")}</span><div><b>Cloudflare</b><small>Email Routing and DNS, set up for you</small></div><span class="md-ticks">${["MX", "SPF", "DKIM", "DMARC"].map((r, i) => `<i style="--i:${i}">${icon("check", 12)}${r}</i>`).join("")}</span></div></div>`;
}

/** The deliverability check: SPF, DKIM, DMARC, and the exact record to add. */
export function dnsCheck() {
  const rows = [["ok", "SPF", "Your provider may send for quillworks.example"], ["ok", "DKIM", "Signed, and the key is published"], ["missing", "DMARC", "No policy yet, so receivers have to guess"]];
  return `<div class="m-dns" role="img" aria-label="A deliverability check for quillworks.example: SPF and DKIM are fine, DMARC is missing, with the record to add">
<div class="dn-head"><div class="dn-ring" style="--p:.67"><b>2/3</b></div><div><small>Deliverability</small><b>quillworks.example</b><span>One record to add, then you're set</span></div></div>
<ul>${rows.map(([s, name, what], i) => `<li class="${s}" style="--i:${i}"><span class="dn-s">${icon(s === "ok" ? "check" : "warning", 16, "bold")}</span><b>${name}</b><span>${what}</span></li>`).join("")}</ul>
<div class="dn-fix"><small>Add this TXT record</small><div class="dn-rec"><code><span>_dmarc</span> v=DMARC1; p=quarantine; rua=mailto:dmarc@quillworks.example</code><span class="dn-copy">${icon("copy", 14)}Copy</span></div></div>
<div class="dn-send">${icon("shield", 18, "fill")}Before you send, Lavandar checks your mail the way receivers will</div></div>`;
}

/** The spam banner as the web app shows it, above a phishing message. */
export function spamWhy() {
  const reasons = ["It says it's from Northbank, but northbank.example didn't send it.", "The link reads northbank.example but goes somewhere else.", "It wants you to sign in within 24 hours."];
  return `<div class="m-spam" role="img" aria-label="A phishing message moved to Spam, with the reasons in plain words and a Not spam button">
<div class="sp-msg">${avatar("Northbank Security", "alerts@northbank-verify.example", 40)}<div><b>Northbank Security</b><small>alerts@northbank-verify.example</small></div><span class="sp-where">${icon("spam", 14, "fill")}Spam</span></div>
<b class="sp-subj">Action required: your account will be suspended</b>
<div class="sp-banner">${icon("warning", 22, "fill")}<div><b>This looks like a phishing message</b><ul>${reasons.map((r, i) => `<li style="--i:${i}">${r}</li>`).join("")}</ul><p>Don't sign in, pay or open attachments from it unless you are sure who sent it.</p><span class="sp-btn">Not spam</span></div></div>
<div class="sp-learn">${icon("sparkle", 16, "fill")}<span>Learns from every <b>Report spam</b> and <b>Not spam</b>, on your server only</span></div></div>`;
}

/** How setup works, in four steps. */
export function setupJourney({ code, flow, minutes }) {
  const steps = [
    ["terminal", "slate", "Install it", "One command on Linux or Windows (WSL 2). It checks what's missing and starts Lavandar.", code],
    ["key", "apricot", "Open your setup link", "It prints a link with a one-time setup code, so only you can finish setting it up.", `<div class="sj-link">${icon("lock", 14)}<span>…/setup?code=<b>····</b></span></div>`],
    ["cloud", "sky", "Sign in to Cloudflare", "Optional and free. Lavandar opens Cloudflare, you pick your domain, and it makes the tunnel and the address and checks it works.", `<div class="sj-cf"><span class="sj-btn">${icon("cloud", 16, "fill")}Open Cloudflare</span><span class="sj-live">${icon("success", 16, "fill")}https://mail.yourdomain</span></div>`],
    ["envelope", "orchid", "Bring your mail", "Add Gmail, Outlook, iCloud, Fastmail or any IMAP account, with the app-password steps for each.", `<div class="sj-chips">${["Gmail", "Outlook", "iCloud", "IMAP"].map(n => `<span>${n}</span>`).join("")}<span class="${soon("mail-server") ? "s" : ""}">@yourdomain${soon("mail-server") ? " · soon" : ""}</span></div>`],
  ];
  return `<ol class="sj" aria-label="Setting Lavandar up, in four steps">${steps.map(([ic, h, t, d, art], i) => `<li data-reveal style="${hue(h)};--i:${i}"><span class="sj-n" aria-hidden="true">${i + 1}</span>${tile(ic, h, 48)}<h3>${t}</h3><p>${d}</p><div class="sj-art">${art}</div></li>`).join("")}</ol>
<p class="sj-foot">${icon("clock", 18)}<span>About ${minutes} minutes in the browser, in ${flow.length} steps: ${flow.map(s => s.label).join(", ")}.</span></p>`;
}

/** The Garden widget: a lavender sprig for each Inbox Zero day, and the themes beside it. */
export function gardenCard() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], grown = 4;
  const sprig = (on, i) => `<svg class="gd-sprig${on ? " on" : ""}" style="--i:${i}" viewBox="0 0 24 64" aria-hidden="true"><path d="M12 62 C 12 44, 12 30, 14 8" stroke="${on ? "#5b47e0" : "currentColor"}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${on ? [[15, 12, "#e0c3fc"], [10, 20, "#b7abff"], [17, 22, "#9887fb"], [9, 31, "#cbb2fe"], [16, 33, "#7c69f2"]].map(([cx, cy, c]) => `<ellipse cx="${cx}" cy="${cy}" rx="3.4" ry="5.4" fill="${c}"/>`).join("") : ""}</svg>`;
  const themes = [["Cozy Night", "#1d1a38", "#ffab73"], ["Iris", "#5b47e0", "#e0c3fc"], ["Sage", "#2f6b55", "#cfe8dc"], ["Butter", "#7d4e00", "#fff1c2"], ["High contrast", "#000000", "#ffffff"]];
  return `<div class="m-garden" role="img" aria-label="The Garden: a lavender sprig grows for every day you reach Inbox Zero, four days so far this week; beside it five colour themes">
<div class="gd-head">${tile("leaf", "mint", 40)}<div><b>Your garden</b><small>4-day Inbox Zero streak</small></div><span class="gd-rose">${icon("heart", 14, "fill")}A rose for your domain</span></div>
<div class="gd-bed">${days.map((d, i) => `<div>${sprig(i < grown, i)}<small>${d}</small></div>`).join("")}</div>
<div class="gd-themes"><small>Themes</small><ul>${themes.map(([n, a, b], i) => `<li style="--a:${a};--b:${b};--i:${i}"><i></i>${n}</li>`).join("")}</ul></div></div>`;
}
