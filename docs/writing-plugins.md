# Writing Lavandar plugins

Plugins add what Lavandar itself doesn't need to know about: live tracking for a carrier, a
sign-in for a mail provider, reply templates, a page of your own. A plugin is a small web
service that answers JSON. Lavandar calls it; it never calls into Lavandar, and it never sees
passwords, tokens or anything its manifest didn't ask for.

The contract is [CONTRACTS.md §6](../CONTRACTS.md#6-plugins). This guide walks through it with
the two examples in [`examples/plugins`](../examples/plugins):

- **package-tracker** — `classify` + `card` + `page`: finds tracking numbers of made-up
  carriers and draws a live tracking card.
- **quick-replies** — `compose` + `action`: one-tap reply templates and a "Quick thanks" entry
  in the thread menu.

Both are a single Node 22 file with no dependencies, and run either as a **web plugin** or as a
**program plugin** next to the server.

## Two kinds

| | Web plugin | Program plugin |
| --- | --- | --- |
| What | `manifest.json` at an `https://` address | a signed `.lavandarplugin` package from a source |
| Who runs it | you, anywhere | the `lavandar` launcher, on `127.0.0.1:<port>` next to the server |
| Requests go to | `<folder of manifest>/<path>` | `http://127.0.0.1:<port>/v1/<path>` with `Authorization: Bearer <token>` and `x-lavandar-plugin-protocol: 1` |
| Trust | the admin typed the address | ed25519-signed source, key pinned on first add |
| Id | reverse-DNS: `org.example.parcels` | `[a-z0-9-]+`: `parcels` |

Plain `http://` web plugins are only accepted on this computer or the local network; Lavandar
never follows redirects and caps every answer at 2 MB.

## The manifest

```json
{
  "id": "package-tracker",
  "version": "1.0.0",
  "name": "Package Tracker",
  "description": "Finds tracking numbers in your mail and shows where each parcel is.",
  "maker": "Lavandar examples",
  "logo": "icon.svg",
  "colors": ["#8e94f2", "#dab6fc"],
  "resources": ["classify", "card", "page"],
  "receives": ["message"],
  "classify": { "query": "", "sets": ["highlights", "bundle"] },
  "cards": [{ "id": "tracking", "kinds": ["package"] }],
  "pages": [{ "id": "deliveries", "name": "Deliveries", "icon": "package", "nav": true,
              "path": "pages/deliveries/index.html", "may": ["threads:read"] }],
  "settings": {
    "server": [{ "id": "region", "kind": "select", "label": "Carrier region",
                 "options": [{ "value": "eu", "label": "Europe" }, { "value": "na", "label": "North America" }], "default": "eu" }],
    "user":   [{ "id": "showEta", "kind": "toggle", "label": "Show the expected delivery day", "default": true }]
  },
  "protocol": 1,
  "program": "package-tracker"
}
```

- `protocol` and `program` are only for program plugins (`plugin.json`); a web plugin's
  `manifest.json` leaves them out. The examples serve their `plugin.json` as a web manifest with
  the id `org.example.<id>`.
- Every resource needs its definition (`classify`, `cards`, `actions`, `compose`, `pages`,
  `provider`) and the other way round. Up to 4 actions, 6 pages (2 in the navigation).
- **Icons** are names from the shared list (`packages/client/src/icons.ts`: `package`, `heart`,
  `reply`, `sweep`, …). Lavandar draws them in its own style on every device; an unknown name
  becomes `plugin`.
- **Colours** are hexes from the palette (DESIGN.md); anything else is dropped.
- **`receives`** is what the admin is shown before installing:
  - `"message"` — headers and plain text of the messages it is asked about;
  - `"html"` — also their original HTML;
  - `"user"` — the person's login address in `who.email`.

  Without `"message"`, messages arrive with an empty `text`.
- **Settings**: `settings.server` is filled in by the admin (kinds `text`, `secret`, `toggle`,
  `select`, `slider`, `number`; secrets are stored encrypted and shown as `••••`),
  `settings.user` by each person (no secrets). Values arrive in every request: `server` (secrets
  decrypted) and `who.settings`.

Check a manifest any time:

```sh
cargo run -p lavandar-plugin --bin lavandar-sign-plugin -- validate examples/plugins/package-tracker/plugin.json
```

It prints the "what it can see" sentences the admin will read.

## Requests

Everything is `POST` with JSON (camelCase), except pages and `GET about`. Every request has
`who` (`{id, locale, timezone, settings, email?}` — `id` is stable for this plugin and person, and
says nothing about them) and `server` (the admin's settings).

| Path | You get | You answer | Time |
| --- | --- | --- | --- |
| `classify` | `{who, server, message}` | `{bundle?, highlights[], labels[]}` | 2 s |
| `card` | `{who, server, cardId, message, highlight}` | `{card, cacheMaxAge?}` | 5 s |
| `card/act` | `{who, server, cardId, act, message}` | `ActionOutcome` | 15 s |
| `action` | `{who, server, actionId, threadId, messages[]}` | `ActionOutcome` | 15 s |
| `compose` | `{who, server, toolId, to, subject, bodyHtml, bodyText, instruction?, replyingTo?}` | `{subject?, bodyHtml?, notice?}` | 30 s |
| `provider/start`, `/finish`, `/refresh` | see CONTRACTS.md §6.4.1 | | 15 s |
| `spam` | `{who, server, sensitivity, message: SpamMessage}` | `{score, verdict, reasons[]}` | 2 s |
| `spam/feedback` | `{who, server, events[]}` | `{learned}` | 2 s |
| `spam/selfcheck` | `{who, server}` | `{ok, summary, metrics}` | 120 s |
| `presend` | `{who, server, message, recipients, visibleRecipients, attachmentBytes}` | `{warnings[]}` | 3 s |
| `GET about` (programs) | – | `{id, name, version, protocol, resources, troubles[]}` | 5 s |

How to answer:

- **200** with JSON — the answer.
- **404** — "nothing for this" (no tracking number here, not one of my carriers). Lavandar
  carries on: for cards it draws its own built-in card.
- **422** `{"error": "A sentence for people.", "why": "missing|denied|expired|rate_limited|unavailable"}` —
  an expected failure; the sentence is shown to the person.
- Anything else, a timeout, or JSON that doesn't fit, means the plugin is **out of order**:
  Lavandar marks it `failing`, leaves it alone for a minute, and shows the failure. It never
  pretends there was nothing.

Lavandar checks what you answer before using it:

- `classify` may only set what `classify.sets` lists; highlight `source` becomes
  `plugin:<id>`; at most 5 highlights and 10 labels. `classify.query` (the search grammar,
  e.g. `from:@shop.example has:attachment`) limits which messages you are sent at all.
- Cards are data, never HTML: `title`, `subtitle`, `icon`, `accent` (palette), up to 8 `rows`,
  `progress {steps, current}`, up to 3 `buttons` with `url` (https only) or `act` (posted back
  to `card/act`). Answers are cached for `cacheMaxAge` seconds (60 s if you say nothing, a
  day at most).
- `ActionOutcome`: `toast`, `openUrl` (https only), `openPage` (one of your pages),
  `compose` (a prefilled draft — the person presses Send, never you), `refresh`.
- Compose HTML is sanitised before it reaches the editor.

## Spam filters

A program plugin with the `spam` resource scores incoming mail; `spam-feedback` lets it learn;
`presend` lets it advise on outgoing mail. All three need `"receives": ["message"]` (add
`"html"` to see the HTML). Lavandar does the parts that must be exact itself and hands you the
results in `message.auth`: DKIM, SPF, DMARC and ARC, and which provider results it trusts. It
also tells you what the person knows about the sender (`message.contacts`), the links, the
attachment names (and names inside zips, and whether Office files carry macros) and the
headers that matter (no trace headers).

- Answer `{score: 0..100, verdict: "inbox" | "suspicious" | "spam", reasons: [{code, kind, text, points}]}`.
  `text` is shown to the person — write it in plain words ("Says it's from PayPal but was sent
  from paypal-security.example"). `suspicious` shows a warning banner; `spam` moves the message
  to Spam, on the server too.
- Whatever you answer, Lavandar never moves mail from a known contact or a trusted sender to
  Spam unless the sender's domain says the mail is forged (DMARC fail with quarantine/reject).
- `spam/feedback` events come from Report spam, Not spam, the provider's Junk folder and
  replies. Keep what you learn in `LAVANDAR_PLUGIN_DATA`, per `who.id`.
- `spam/selfcheck` is what the admin's "Check the spam filter" runs: evaluate yourself and say
  whether anything drifted.
- `presend` warnings (`{code, message, fix?}`) are advice; they never stop a send.
- Only one spam plugin is used (the first enabled one, by id). Without one, Lavandar trusts the
  provider's Junk folder. Full shapes: CONTRACTS.md §6.4.2.

## Pages

A page is a little web app in a sealed iframe, served by Lavandar at
`/plugin-frame/<pluginId>/<pageId>/`, from your manifest's folder (web) or from
`GET /v1/page/<pageId>/<file>` (program; files relative to the folder of `path`). It runs with
`sandbox allow-scripts allow-forms allow-popups` and `connect-src 'none'`: it can't read
cookies, call `/api` or reach the network. It talks to the app with `postMessage`:

```js
parent.postMessage({ lavandar: 1, type: "ready" }, "*");
window.addEventListener("message", (e) => {
  if (e.data?.lavandar !== 1) return;
  if (e.data.type === "init") { /* e.data.theme, palette, locale, params */ }
  if (e.data.type === "response") { /* e.data.id, status, body */ }
});
// ask Lavandar for data your `may` allows:
parent.postMessage({ lavandar: 1, type: "request", id: "1", method: "GET", path: "/search?q=has%3Apackage" }, "*");
// and: resize {height}, toast {text}, open_thread {threadId}, compose {draft}, open_url {url}
```

`may` decides what `request` can reach: `threads:read` (`GET /threads`, `/threads/:id`,
`/search`), `threads:act` (`POST /threads/actions`), `contacts:read`
(`GET /contacts/autocomplete`), `compose` (`POST /drafts`). Everything else is 403. The app side
is `packages/client/src/plugin-bridge.ts`, the same on web, phone and Windows. See
`examples/plugins/package-tracker/pages/deliveries/index.html`.

## Try it

```sh
# the examples' own tests
node --test examples/plugins/*/test/*.test.js

# a web plugin on this computer
node examples/plugins/package-tracker/bin/package-tracker web --port 8490
#   → Settings → Plugins → Add by address: http://127.0.0.1:8490/manifest.json

# as a program, the way the launcher starts it
LAVANDAR_PLUGIN_PORT=8480 LAVANDAR_PLUGIN_TOKEN=dev node examples/plugins/quick-replies/bin/quick-replies serve
curl -s -H 'authorization: Bearer dev' -H 'x-lavandar-plugin-protocol: 1' http://127.0.0.1:8480/v1/about
```

## Program plugins: packages, sources and signing

A program plugin is a folder with `plugin.json`, `bin/<program>` (any executable; a script
with `#!` works), and optionally `icon.*` and `pages/`. The launcher starts it as
`<program> serve` with:

| Variable | |
| --- | --- |
| `LAVANDAR_PLUGIN_PORT` | listen on `127.0.0.1:<port>` |
| `LAVANDAR_PLUGIN_TOKEN` | new each start; refuse requests without `Bearer <token>` (401) |
| `LAVANDAR_PLUGIN_DATA` | a folder to keep things in (backed up) |
| `LAVANDAR_PLUGIN_CACHE` | a folder that may be deleted |

To hand it out, put it in a **source**: a folder on any https server (or a local folder) with a
signed listing. The tool does everything:

```sh
alias sign-plugin='cargo run -q -p lavandar-plugin --bin lavandar-sign-plugin --'
sign-plugin keygen --out ~/.config/lavandar/plugin-source.key   # once; keep it secret, never commit it
sign-plugin source ./my-source --plugin examples/plugins/package-tracker --plugin examples/plugins/quick-replies --name "My plugins"
sign-plugin check-source ./my-source
```

(`scripts/sign-plugin` does the same.) This writes:

```
my-source/lavandar-source.json        the listing (snake_case keys, CONTRACTS.md §6.3)
my-source/lavandar-source.json.sig    base64 ed25519 over the exact bytes of the listing
my-source/package-tracker/package-tracker-1.0.0-linux-x86_64.lavandarplugin
my-source/package-tracker/icon.svg
```

- A `.lavandarplugin` is a zip with exactly `plugin.json`, `bin/<program>` and optionally
  `icon.*` and `pages/**` (tests and sources are left out). Packing is deterministic.
- Each rebuild raises `serial` and keeps the newest three versions of every plugin.
- Script plugins are listed for every Linux and macOS platform; compiled ones for the machine
  that built them, or the `--platform`s you name.
- The key file is PKCS#8 PEM, the format `openssl genpkey -algorithm ed25519` writes, so OpenSSL
  can sign too (see CONTRACTS.md §6.3).

An admin adds the source (`lavandar plugin add-source URL` or Settings → Plugins). Lavandar shows
the key's fingerprint and **pins** it: a listing signed with any other key is refused until the
source is removed and added again, and a listing with a lower serial is ignored. Before
anything is unpacked, each package's size and sha256 must match the signed listing.

## Writing one in Rust

`lavandar_plugin::server` is a small kit: implement `server::Plugin` (every method defaults to
"nothing for this") and call `server::serve(plugin).await` from `main` — it reads the port and
token, checks both headers and answers under `/v1/`. `server::web_router` serves the same plugin
as a web plugin. `lavandar_plugin::fake` (feature `fake`) is a complete example used by the tests.

## Rules of the road

- Only use fictional data in examples and tests (`.example` domains).
- Don't send mail, don't change mail behind the person's back: return a draft or a page, and let
  them act.
- Keep answers small and fast; `classify` runs during sync with 2 seconds.
- Ask `receives` for as little as you need: it's what the admin reads before saying yes.
