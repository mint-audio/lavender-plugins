# Plugins

Plugins add things to Lavender: live parcel tracking, reply templates, a sign-in for your mail
provider, a page of their own. Lavender comes with none and never suggests third-party
addresses — an admin chooses every one. Writing one? See [writing-plugins.md](writing-plugins.md).

## What a plugin can and can't see

Before you install, Lavender shows what the plugin receives, in plain sentences
("Reads incoming messages matching “from:@shop.example”", "Knows your email address"…).

- It sees only the messages it is asked about, and only what its manifest asked for
  (plain text; the HTML only if it said so).
- It **never** sees passwords, sign-in tokens, other people's mail, or your session.
- Its pages run sealed: they can't reach the network or Lavender's API, only ask the app for
  what the page declared (for example "list conversations").
- It can't send mail. At most it prepares a draft that you look at and send.
- When a plugin is out of order, Lavender says so; it never shows "no mail" instead.

## Adding plugins (admins)

**Web plugins** are an address of a `manifest.json`:
Settings → Plugins → *Add by address*, or `POST /api/plugins/install {"manifestUrl": …}`.
They must be `https://` (plain `http://` only on this computer or your local network).

**Program plugins** run on your server, next to Lavender, and come from a signed **source**:

```sh
lavender plugin add-source https://plugins.example/lavender/   # shows the signing key's fingerprint
lavender plugin install package-tracker
lavender plugin list
```

or Settings → Plugins → *Sources*. The key is pinned when you add the source: an update signed
by anyone else is refused (you'll see why on the source). To trust a new key, remove the source
and add it again. Every package is checked against the signed list before it is unpacked.

## Turning them on and off

- Admins enable or disable a plugin for everyone, and fill in its server settings (API keys are
  stored encrypted and shown as `••••`).
- Everyone can switch a plugin off just for themselves and set its personal options in
  Settings → Plugins.
- `LAVENDER_PLUGINS=off` (or `[plugins] enabled = false`) turns all plugins off.

## Where plugins show up

| Resource | Where |
| --- | --- |
| classify | sorts incoming mail into bundles, adds highlights (parcel, trip…) and labels |
| card | draws the highlight cards at the top of a conversation |
| action | up to 4 entries in a conversation's 3-dot menu |
| compose | tools under the editor ("Say thanks", "Reply from a few words") |
| page | a page of its own, optionally in the navigation |
| provider | "Sign in with …" when adding an account |

## The examples

[`examples/plugins`](../examples/plugins) has two small, fictional plugins you can run locally:
**Package Tracker** (classify, card, page) and **Quick Replies** (compose, action).
