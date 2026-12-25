// What the site says about each plugin. Everything a plugin may do comes from its own manifest
// (plugin.json inside its signed package), and versions, platforms and sizes from the signed list.
// A plugin without words here still gets a card and a page, with its manifest's description.

export const words = {
  "lavandar-spam": {
    short: "Spam and phishing kept out, with the reasons in plain words.",
    text: "Lavandar's own spam and phishing filter runs on your server, so your mail is never sent anywhere to be judged. It checks who really sent each message, explains every decision in plain words, learns from Report spam and Not spam, and never sends your contacts' mail to Spam. It comes as one small signed program from Lavandar: install it, and it works from the first message.",
    gets: [
      ["Reasons you can read", "A banner says why a message looks like spam or phishing: a sender that isn't who it says, a link that goes somewhere else, an urgent request to sign in."],
      ["Phishing, caught", "Lookalike addresses, a name that pretends to be your bank, links that say one place and go to another, sign-in pages off-site, \"our bank details changed\" and risky attachments."],
      ["It learns from you", "Every Report spam and Not spam teaches it, on your server only. Not spam also trusts that sender from then on."],
      ["Your contacts stay safe", "Mail from people you write to never goes to Spam on its content alone."],
      ["Checks your own mail too", "Before you send, it looks at your message the way a receiver's filter would."],
      ["Yours to tune", "Pick how strict it is. What it learns is kept per person, on your server, and never leaves it."],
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
  short: manifest.description || `A plugin for Lavandar by ${manifest.maker || "its maker"}.`,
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
  "resource:page": "Has pages of its own. They run sealed off from the rest of Lavandar and from your cookies.",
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
  "resource:panel": "Adds a section to Settings, drawn by Lavandar itself.",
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
  "kind:program": "Runs as a program on your server, with the same rights as Lavandar. It comes signed.",
  "kind:web": "Lives at a web address. Lavandar talks to it over HTTPS only, and only to send what is listed here.",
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
  "may:inbox:hold": ["clock", "Holds mail"], "may:mail:self": ["inbox", "Writes to you"], "may:domains:read": ["globe", "Domain health"], "may:aliases": ["at", "Makes addresses"], "kind:program": ["server", "Runs on your server"], "kind:web": ["globe", "Web address"],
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
