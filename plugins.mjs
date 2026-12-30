// What the site says about each plugin. Everything a plugin may do comes from its own manifest
// (plugin.json inside its signed package), and versions, platforms and sizes from the signed list.
// A plugin without words here still gets a card and a page, with its manifest's description.

/** The shelves of Lavender's own Plugins page, in its order (packages/client/src/plugin-categories.ts there). */
export const SHELVES = [
  ["apothecary", "Apothecary apps", "Your other apps, linked with one press."],
  ["accounts", "Accounts and delivery", "Signing in to mail, and getting yours delivered."],
  ["safety", "Spam and privacy", "Who gets in, and who gets your address."],
  ["writing", "Writing", "Less typing."],
  ["flow", "Keeping up", "Fewer interruptions, nothing forgotten."],
  ["mail", "Inside your mail", "What is hidden in messages, made useful."],
  ["fun", "Look and fun", "Colours, sounds and small rewards."],
  ["other", "Other", ""],
];

export const words = {
  "lavender-spam": {
    short: "Spam and phishing kept out, with the reasons in plain words.",
    text: "Lavender's own spam and phishing filter runs on your server, so your mail is never sent anywhere to be judged. It checks who really sent each message, explains every decision in plain words, learns from Report spam and Not spam, and never sends your contacts' mail to Spam. It comes as one small signed program from Lavender: install it, and it works from the first message.",
    gets: [
      ["Reasons you can read", "A banner says why a message looks like spam or phishing: a sender that isn't who it says, a link that goes somewhere else, an urgent request to sign in."],
      ["Phishing, caught", "Lookalike addresses, a name that pretends to be your bank, links that say one place and go to another, sign-in pages off-site, \"our bank details changed\" and risky attachments."],
      ["It learns from you", "Every Report spam and Not spam teaches it, on your server only. Not spam also trusts that sender from then on."],
      ["Your contacts stay safe", "Mail from people you write to never goes to Spam on its content alone."],
      ["Checks your own mail too", "Before you send, it looks at your message the way a receiver's filter would."],
      ["Yours to tune", "Pick how strict it is. What it learns is kept per person, on your server, and never leaves it."],
    ],
  },
  "garden": {
    short: "A sprig of lavender for every day you reach Inbox Zero.",
    text: "Every day you clear your inbox, a sprig of lavender grows in your garden. Days in a row lay whole beds, the seasons turn, and a flower book keeps your milestones. A missed day only pauses it: nothing wilts. It's on for new people, and you can name your garden.",
    gets: [
      ["A garden in the sidebar", "A small panel shows today's sprig and your streak, and a bigger one waits at Inbox Zero."],
      ["Milestones worth keeping", "The flower book in Settings collects firsts and long streaks, with a little celebration when one lands."],
      ["No guilt", "It counts kinds of events, like Done and Inbox Zero, never your mail. Missed days pause it, they don't undo it."],
    ],
  },
  "seasons": {
    short: "Inbox Zero scenes that follow the time of year.",
    text: "When you reach Inbox Zero, Lavender shows a scene for the season: a lavender field in spring, summer sun, autumn leaves, first snow, and a few special nights like New Year fireworks and Halloween. It knows which hemisphere you're in. The scenes are pictures only, with no code. It's on for new people.",
    gets: [
      ["A scene for every season", "A lavender field, summer sun, autumn leaves, first snow and cocoa by the window."],
      ["A few special nights", "New Year fireworks, a Halloween moon and a lantern night, on their days."],
      ["Both hemispheres", "Summer is summer where you are."],
    ],
  },
  "themes": {
    short: "Five colour themes, light and dark, all easy to read.",
    text: "Cozy Night, Iris, Sage, Butter and High contrast give Lavender a different look. Every theme passes the contrast check in light and dark, so text stays easy to read. They are colours only, with no code.",
    gets: [
      ["Five looks", "Cozy Night, Iris, Sage, Butter and High contrast, each in light and dark."],
      ["Easy to read", "Every pair of text and background colours passes the contrast check."],
      ["Pick it in Settings", "Themes sit next to Lavender's own looks."],
    ],
  },
  "sounds": {
    short: "Little sounds for done, sweep, send and Inbox Zero.",
    text: "Three sound packs, Soft wood, Wind chimes and Typewriter, play a short sound when you mark something done, sweep, send, reach Inbox Zero or get new mail. Phones get matching haptics. Every sound is original, made for Lavender, and they are sounds only, with no code.",
    gets: [
      ["Three packs", "Soft wood, Wind chimes and Typewriter."],
      ["Haptics to match", "On phones, each sound comes with a small tap you can feel."],
      ["Yours to pick", "Turn it on and choose the pack you like."],
    ],
  },
  "screener": {
    short: "First-time senders wait outside until you say yes.",
    text: "Mail from someone who has never written to you before waits in the Screener instead of your inbox. Say yes and they're in for good; say no and their mail stays out of sight. People in your contacts and domains you trust skip it, and you choose whether newsletters and automatic mail get screened too.",
    gets: [
      ["A Screener page", "Everyone waiting, with Yes and No, one at a time or in bulk."],
      ["A count in the sidebar", "A small panel says how many new people are waiting."],
      ["Your rules", "Never screen certain domains, and decide whether lists and automatic mail are screened too."],
    ],
  },
  "reply-later": {
    short: "A stack for mail that needs a proper answer.",
    text: "Put conversations that need a real reply on a stack, from the ⋯ menu or a key in the command palette. When you have the time, Focus on replies takes you through them one by one.",
    gets: [
      ["Reply later, anywhere", "From a conversation's ⋯ menu or the command palette."],
      ["One focused run", "Focus on replies opens each conversation on the stack in turn."],
      ["Never forgotten", "A sidebar panel shows how many are waiting."],
    ],
  },
  "follow-up": {
    short: "A gentle nudge when something you sent got no answer.",
    text: "Follow-up keeps an eye on the mail you send. When there's still no reply after a few days, it shows you a notice, so you can follow up or let it go. You pick how many days.",
    gets: [
      ["A nudge, not a nag", "One notice per message, after the number of days you pick."],
      ["Answers cancel it", "When they reply, the nudge never comes."],
    ],
  },
  "batch-delivery": {
    short: "Mail arrives in a few calm batches a day.",
    text: "Instead of trickling in all day, new mail waits and arrives together at the times you pick, like 9:00, 13:00 and 17:00. Sign-in codes, people you mark as VIPs and replies to your own conversations still come right away.",
    gets: [
      ["Your times", "Add, remove or pick a preset of delivery times in Settings."],
      ["What matters gets through", "Codes, VIPs and replies to your conversations are never held."],
      ["Nothing is lost", "Held mail is on your server the whole time and lands at the next delivery."],
    ],
  },
  "templates": {
    short: "Save the replies you write again and again.",
    text: "Save a reply once and insert it from compose, the command palette, or by typing a ;shortcut. Names and dates fill themselves in, with variables like {first} and {date}. A few starters come with it.",
    gets: [
      ["Right in compose", "Insert template sits with the composer's other tools."],
      [";shortcuts", "Type ;thanks and it turns into your whole thank-you note."],
      ["Fills itself in", "{first}, {date} and {me} become the right name and day."],
    ],
  },
  "unsubscribe": {
    short: "Every mailing list that writes to you, and a way out.",
    text: "See every newsletter and mailing list that wrote to you in the last 90 days, with how often they send and when you last opened one. Unsubscribe and sweep their mail away, one by one or many at once.",
    gets: [
      ["Everything in one list", "Senders by how much they send, and when you last opened one of theirs."],
      ["In bulk", "Pick many and unsubscribe and sweep them all at once."],
      ["From any message", "Unsubscribe and sweep everything from a sender in the ⋯ menu."],
    ],
  },
  "newsletters": {
    short: "Your newsletters in a calm feed of their own.",
    text: "Newsletters gathers what you subscribe to into Reading: a quiet feed with read times, Save for later and one-tap unsubscribe. It looks at a newsletter's HTML only to find an unsubscribe link when the sender doesn't put one in the headers. Nothing leaves your server.",
    gets: [
      ["Reading", "A feed of its own, with how long each one takes to read."],
      ["Save for later", "Keep the good ones, clear the rest."],
      ["New reads", "A small panel says what's new since you last looked."],
    ],
  },
  "insights": {
    short: "Who writes to you most, and how quickly you answer.",
    text: "Insights shows who writes to you most, how much of your mail comes from people rather than machines, how quickly you reply, and which senders you never open, with Unsubscribe and Sweep right there. Everything is counted on your own server.",
    gets: [
      ["Your mail in numbers", "Top senders, people versus machines, and your reply times."],
      ["Senders you never open", "With Unsubscribe and Sweep next to each one."],
      ["For one sender", "Insights for this sender in a conversation's ⋯ menu."],
    ],
  },
  "attachments": {
    short: "Every file and picture in your mail, in one gallery.",
    text: "Attachments gathers every file and picture people sent you into one gallery. Filter by type or by person, and open the conversation a file came in with one tap.",
    gets: [
      ["One gallery", "Pictures, documents and everything else."],
      ["Filters", "By kind of file, or by who sent it."],
      ["Back to the conversation", "Every file opens the mail it came in."],
    ],
  },
  "calendar": {
    short: "Answer invitations right from the message.",
    text: "An invitation becomes a card with Accept, Maybe and Decline. Pick one and Calendar writes a proper calendar reply into a draft for you to send. Agenda lists every upcoming event in your mail, with clashes marked. It reads your address so it can answer as you.",
    gets: [
      ["A card for every invitation", "When, where and who, with Accept, Maybe and Decline."],
      ["Replies you check first", "Your answer goes into a draft; nothing is sent until you send it."],
      ["Agenda", "Everything coming up from your mail on one page, with clashes marked."],
    ],
  },
  "masked": {
    short: "A different address for every site you sign up to.",
    text: "Make an address like quiet-otter-42@yourdomain for each site, right from compose, the ⋯ menu or the command palette. Mail to it comes to you, marked with where it's from, so you can see which one leaked, and retire it in one tap. You need a mailbox on a domain this server hosts.",
    gets: [
      ["New address in a tap", "From compose, a conversation's ⋯ menu or the command palette."],
      ["See who leaked", "Mail to a masked address shows which site it was made for."],
      ["Retire it", "One tap, and that address stops getting mail."],
    ],
  },
  "time-capsule": {
    short: "Write a letter to future you.",
    text: "Write a letter and seal it for a month, a year or a day you pick. It lands in your inbox that morning. On quiet days, it also reminds you what your inbox held a year ago.",
    gets: [
      ["Sealed from compose", "Seal for a month, a year or until a day you choose."],
      ["Arrives on the day", "The letter comes to your own inbox that morning, with a small celebration."],
      ["A year ago today", "On quiet days, a note in your inbox about what it held a year ago."],
    ],
  },
  "mail-review": {
    short: "A little card about your week in mail, and a year-end Wrapped.",
    text: "Every Sunday evening, Mail review shows a small card about your week: how much you cleared, received and sent, and your Inbox Zero days. At the end of the year comes Lavender Wrapped. It only keeps counts, never who or what, and you can erase them any time.",
    gets: [
      ["Your week", "A card in the sidebar every Sunday evening."],
      ["Lavender Wrapped", "Your year in mail, on a page of its own."],
      ["Counts only", "Never who wrote or what about. Erase it all from the page."],
    ],
  },
  "key-practice": {
    short: "Learn the shortcuts with a twenty-message race.",
    text: "A race through twenty pretend messages using the real shortcuts: j and k to move, e for done, b to snooze, p to pin and # to delete. It shows your time and accuracy and keeps your best. It doubles as the shortcuts tutorial.",
    gets: [
      ["Pretend mail", "Twenty made-up messages; your real mail is never touched."],
      ["Beat your best", "Time and accuracy, with your best run kept."],
    ],
  },
  "deliverability": {
    short: "A health check for every domain this server hosts.",
    text: "For admins: a health ring for every domain on this server, a test message you can send yourself with SPF, DKIM and DMARC badges, a short digest every Monday, and a heads-up when something breaks.",
    gets: [
      ["Domain health", "A ring per domain in the sidebar, green when everything checks out."],
      ["Test yourself", "Send a message to yourself and see whether SPF, DKIM and DMARC pass."],
      ["Monday digest", "A short note in your inbox, and a notice the moment something breaks."],
    ],
  },
  "dmarc-reports": {
    short: "See who sends mail as your domain.",
    text: "Mail providers send daily DMARC and TLS reports to dmarc@ and tls-reports@ on your domain. This plugin reads them and shows who sends mail as you, what passes and what doesn't, and when it's safe to turn on p=reject.",
    gets: [
      ["Who sends as you", "Every service that sent mail with your domain, and whether it passed."],
      ["Reports labelled", "Report mail gets a label, so it's easy to find and to skip."],
      ["When to be strict", "It tells you when p=reject is safe to turn on."],
    ],
  },
  "google-signin": {
    short: "Add Gmail and Google Workspace by signing in with Google.",
    text: "Sign in with Google to add a Gmail or Google Workspace account. No app passwords: Lavender signs in with OAuth and keeps the tokens encrypted on your server. An admin creates the Google app once, with a step-by-step guide in Settings.",
    gets: [
      ["No app passwords", "Sign in the normal Google way."],
      ["Set up once", "A guide in Settings → Server walks an admin through making the Google app."],
    ],
  },
  "ms-signin": {
    short: "Add Outlook.com and Microsoft 365 by signing in with Microsoft.",
    text: "Sign in with Microsoft to add Outlook.com, Hotmail, Live, MSN or Microsoft 365 mail. No app passwords: Lavender signs in with OAuth and keeps the tokens encrypted on your server. An admin creates the Microsoft app once, with a step-by-step guide in Settings.",
    gets: [
      ["No app passwords", "Sign in the normal Microsoft way."],
      ["Personal and work accounts", "The admin chooses who can sign in."],
      ["Set up once", "A guide in Settings → Server walks an admin through making the Microsoft app."],
    ],
  },
  "relay-smtp": {
    short: "Send your domain's mail through SES, Postmark, Resend or any SMTP service.",
    text: "When your server can't send mail straight out, this plugin carries it through Amazon SES, Postmark, Resend, Mailgun or any SMTP service you choose. Lavender signs every message with your domain's DKIM keys first; the plugin only delivers it.",
    gets: [
      ["Any SMTP service", "Server, port, encryption, user name and password or API key."],
      ["Signed by you", "Messages leave already signed with your domain's DKIM keys."],
    ],
  },
  "relay-cloudflare": {
    short: "Send your domain's mail through Cloudflare Email Sending.",
    text: "Send your own domains' mail through Cloudflare Email Sending, the partner of Email Routing. It works from a home server behind a tunnel, because nothing needs port 25. Lavender signs every message with your domain's DKIM keys first.",
    gets: [
      ["No port 25", "Works from home, behind a Cloudflare tunnel."],
      ["Signed by you", "Messages leave already signed with your domain's DKIM keys."],
    ],
  },
  "package-tracker": {
    short: "Where every parcel in your mail is, right now.",
    text: "Shipping notices from Parcelwing, Lumen Freight and Hopper Post turn into one card that follows the parcel from Ordered to Delivered, and a Deliveries page lists everything on its way.",
    gets: [
      ["A card that keeps up", "The package highlight shows where the parcel is now, not where it was when the mail came, with the expected day if you like."],
      ["Every delivery on one page", "Deliveries sits in the navigation, with what arrives soonest at the top."],
      ["Sorted for you", "Shipping mail goes to the Purchases bundle and gets a package highlight, so search finds it with has:package."],
    ],
  },
  "quick-replies": {
    short: "Short, friendly replies in one tap.",
    text: "Thanks, on it, I'll get back to you, or a reply from a few words you type: Quick Replies writes it into your draft in your tone, with your sign-off. You read it, you send it.",
    gets: [
      ["Right in the composer", "Four tools sit with the composer's other buttons, on the web, phones and Windows."],
      ["One tap from the menu", "Quick thanks in a conversation's ⋯ menu starts the reply for you."],
      ["Sounds like you", "Pick warm or brief, and the line before your name."],
    ],
  },
};

const fallback = manifest => ({
  short: manifest.description || `A plugin for Lavender by ${manifest.maker || "its maker"}.`,
  text: manifest.description || "",
  gets: [],
});
export const wordsFor = manifest => {
  return { ...fallback(manifest), ...(words[manifest.slug] ?? words[manifest.id] ?? {}) };
};

// The sentences shown before install. A permission without a sentence stops the build.
const says = {
  "receives:message": "Is sent the sender, subject and plain text of the messages it works on.",
  "receives:html": "Is also sent the HTML of those messages.",
  "receives:user": "Learns the email address of the person using it.",
  "resource:provider": "Adds a way to sign in to a mail provider. The tokens it gets stay encrypted on your server.",
  "resource:classify": "Can sort incoming mail into bundles, add highlights and suggest labels.",
  "resource:action": "Adds entries to the ⋯ menu of a conversation.",
  "resource:card": "Draws highlight cards, such as live tracking, from what it is sent.",
  "resource:compose": "Offers tools while you write. It sees your draft only when you use one of them.",
  "resource:page": "Has pages of its own. They run sealed off from the rest of Lavender and from your cookies.",
  "may:threads:read": "May list and read your conversations.",
  "may:threads:act": "May mark conversations done, snooze, pin or label them.",
  "may:contacts:read": "May look up your contacts.",
  "may:compose": "May start a draft for you to check and send.",
  "settings:secret": "Keeps a key or password that an administrator enters, encrypted on your server.",
  "resource:spam": "Checks incoming mail for spam and phishing, and may move it to Spam.",
  "resource:spam-feedback": "Learns from Report spam, Not spam, your Junk folder and your replies. What it learns stays on your server.",
  "resource:presend": "Looks at a message you are about to send, and only gives advice: it can't change or stop it.",
  "resource:events": "Is told when things happen in your mail, like Done, a sweep or Inbox Zero: counts and kinds, not the mail itself.",
  "resource:schedule": "Runs small jobs at set times.",
  "resource:widget": "Adds a small panel to the sidebar, above the inbox or at Inbox Zero.",
  "resource:panel": "Adds a section to Settings, drawn by Lavender itself.",
  "resource:command": "Adds commands to the command palette, and keys for them.",
  "resource:scene": "Brings Inbox Zero scenes. They are pictures only, with no code.",
  "resource:theme": "Brings colour themes. They are colours only, with no code.",
  "resource:sounds": "Brings sounds for your actions. They are sounds only, with no code.",
  "resource:relay": "Sends mail from your own domains through a service you choose.",
  "resource:screen": "Can hold first-time senders out of your inbox until you say yes.",
  "may:notices": "Can show you notices, at most 20 a day.",
  "may:celebrate": "Can play little celebrations.",
  "may:storage": "Keeps its own notes for you, on your server.",
  "may:inbox:hold": "Can hold mail out of your inbox until later.",
  "may:mail:self": "Can put messages in your own inbox.",
  "may:domains:read": "Can see your domains' health.",
  "may:aliases": "Can make addresses for you on your domains, and retire them.",
  "may:suite:sage": "Can use your key for Sage and act there as you.",
  "may:suite:mango": "Can use your key for Mango and act there as you.",
  "may:suite:melon": "Can use your key for Melon and act there as you.",
  "may:suite:squash": "Can use your key for Squash and act there as you.",
  "may:suite:nettle": "Can use your key for Nettle and act there as you.",
  "may:suite:clove": "Can use your key for Clove and act there as you.",
  "may:suite:cherry": "Can use your key for Cherry and act there as you.",
  "kind:program": "Runs as a program on your server, with the same rights as Lavender. It comes signed.",
  "kind:web": "Lives at a web address. Lavender talks to it over HTTPS only, and only to send what is listed here.",
};
const quiet = new Set(["receives:none"]);

// The short label of each permission, for the chips on the marketplace cards.
const chips = {
  "receives:message": ["envelope", "Reads mail it works on"], "receives:html": ["code", "Also its HTML"], "receives:user": ["user", "Your address"],
  "resource:provider": ["key", "Sign-in"], "resource:classify": ["bundles", "Sorts mail"], "resource:action": ["more", "Menu actions"],
  "resource:card": ["sparkle", "Cards"], "resource:compose": ["wand", "Compose tools"], "resource:page": ["plugin", "Own pages"],
  "resource:spam": ["spam", "Spam checks"], "resource:spam-feedback": ["sparkle", "Learns"], "resource:presend": ["sent", "Pre-send advice"],
  "settings:secret": ["lock", "Keeps a key"],
  "resource:events": ["lightning", "Hears events"], "resource:schedule": ["clock", "Timed jobs"], "resource:widget": ["sliders", "Widget"],
  "resource:panel": ["settings", "Settings panel"], "resource:command": ["keyboard", "Commands"], "resource:scene": ["image", "Scenes"],
  "resource:theme": ["palette", "Themes"], "resource:sounds": ["sparkle", "Sounds"], "resource:relay": ["sent", "Sends mail"], "resource:screen": ["filter", "Screens senders"],
  "may:inbox:hold": ["clock", "Holds mail"], "may:mail:self": ["inbox", "Writes to you"], "may:domains:read": ["globe", "Domain health"], "may:aliases": ["at", "Makes addresses"], "may:suite:sage": ["link", "Works with Sage"], "may:suite:mango": ["link", "Works with Mango"], "may:suite:melon": ["link", "Works with Melon"], "may:suite:squash": ["link", "Works with Squash"], "may:suite:nettle": ["link", "Works with Nettle"], "may:suite:clove": ["link", "Works with Clove"], "may:suite:cherry": ["link", "Works with Cherry"], "kind:program": ["server", "Runs on your server"], "kind:web": ["globe", "Web address"],
};
/** [icon, label] chips for a plugin's permissions (page permissions fold into "Own pages"). */
export const chipsFor = keys => keys.filter(k => chips[k]).map(k => chips[k]);

/** Everything a manifest asks for, as stable keys. */
export function asks(manifest, kind) {
  const out = [`kind:${kind}`];
  const receives = manifest.receives?.length ? manifest.receives : ["none"];
  for (const r of receives) out.push(`receives:${r}`);
  for (const r of manifest.resources ?? []) out.push(`resource:${r}`);
  for (const may of manifest.may ?? []) out.push(`may:${may}`);
  for (const page of manifest.pages ?? []) for (const may of page.may ?? []) out.push(`may:${may}`);
  if ((manifest.settings?.server ?? []).some(field => field.kind === "secret")) out.push("settings:secret");
  return [...new Set(out)];
}

export function sentences(keys) {
  return keys.flatMap(key => {
    if (quiet.has(key)) return [];
    if (says[key]) return [says[key]];
    throw new Error(`plugins.mjs has no sentence for "${key}"`);
  });
}
