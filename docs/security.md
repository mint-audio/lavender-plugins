# Security and privacy

Lavandar exists so that your mail is handled by a computer you control. This page says what it
keeps, where, who can see it, and what you should do to keep it that way.

## What Lavandar stores

| What | Where | Protected by |
| --- | --- | --- |
| Copies of your mail: headers, text, HTML, highlights | PostgreSQL (`<data_dir>/pg` for the managed one) | file permissions of your user |
| Attachments | `<data_dir>/attachments/` | file permissions |
| Account passwords, app passwords and OAuth tokens | the database, column `secret_enc` | **AES-256-GCM**, key in `secret.key` |
| Plugin secrets (API keys an admin enters) | the database | AES-256-GCM, same key |
| Lavandar passwords | the database | **argon2id** hashes; the password itself is never stored |
| Sessions | the database | only the SHA-256 of each token is stored |
| The key | `~/.config/lavandar/secret.key` | created with mode `0600`; `lavandar doctor` warns if it is readable by others |

The secret key is what makes the stored passwords useless to someone who copies your database.
Keep it out of the database backup's hands: `lavandar backup` puts both in one file, so **store
backups somewhere private**, ideally encrypted.

## What never leaves the server

- Account passwords and tokens. The apps only ever learn `hasSecret: true`.
- Plugin secrets: they are sent only to the plugin they belong to.
- Your mail, except to the devices you are signed in on, and to plugins exactly as described below.

Lavandar has no telemetry, no crash reporting, no "phone home". It talks only to your mail
providers, to the plugin addresses an admin chose, to image hosts when you ask to load images
(through the proxy, below), and to the update channel when you run `lavandar update`.

## Signing in

- Every person has their own Lavandar account; the first one is the administrator. There is no sign-up page.
- Browsers get an HttpOnly, SameSite=Lax cookie (Secure when your public address is `https`), valid
  30 days from the last use. Apps get a bearer token, valid 180 days from the last use.
- Every change made with a cookie must carry the header `x-lavandar-csrf: 1`, which another site
  cannot add, so a page elsewhere cannot act in your name.
- Sign-in is limited to 10 tries a minute per address and network address.
- **Settings → Security** lists your sessions; end any of them. Changing your password ends all others.
- Admins manage users but **cannot read other people's mail** in the app.

## Mail content

- HTML mail is sanitised on the server: scripts, forms, event handlers, frames and dangerous URLs are
  removed before any app sees it, and the apps show it in a sandbox as well.
- **Remote images are blocked** until you click **Show images**, or trust the sender. When they load,
  they load **through your server** (`/api/proxy/image`, with signed addresses, no cookies sent,
  images only, at most 10 MB). The sender learns neither your address nor when you opened the mail,
  apart from the fact that your server fetched the picture.
- Links open outside the app; attachments download with `Content-Disposition: attachment` unless they
  are images, PDFs or plain text you chose to preview.
- **Unsubscribe** uses the one-click standard (RFC 8058) when the sender supports it, so you do not
  have to visit their page.

## Plugins

A plugin can do a lot, so Lavandar is careful about what it gets:

- Before an admin installs a plugin, Lavandar shows **what it receives**: message headers and text,
  the HTML too, or the person's email address. It receives nothing else.
- Each person is known to a plugin by an id that is stable but **reveals nothing** about them.
- **Program plugins** come only from **signed sources**: the source's ed25519 key is pinned when it is
  added, every listing must be signed by that key with a growing serial, and every package must match
  its size and SHA-256 before it is unpacked. A program plugin runs on your server with the same
  rights as Lavandar itself, so only add sources you trust.
- **Web plugins** are an address an admin typed. Lavandar only talks to them over HTTPS, never
  follows redirects, and stops reading after 2 MB or 15 seconds.
- **Plugin pages** run in a sealed frame with no access to cookies or the API, `connect-src 'none'`,
  and talk to Lavandar only through a short list of messages, each allowed by a permission the page
  declared.
- A plugin that fails is shown as failing. It never makes your mail look empty.

See [writing-plugins.md](writing-plugins.md) for the full contract.

## Running it safely

1. **Use HTTPS** for anything beyond your own computer. Put Lavandar behind a reverse proxy with a
   certificate, or reach it through a private network such as Tailscale or WireGuard
   ([self-hosting.md](self-hosting.md)). Set `server.public_url` to the `https://` address so cookies are marked Secure.
2. **Leave it listening on `127.0.0.1`** (the default) and let the proxy be the only door. Do not open
   port 8470 to the internet.
3. **Keep `secret.key` private** and back it up together with the database; without it the stored
   passwords cannot be read, and you would have to enter them again.
4. **Use app passwords** for your mail accounts ([accounts.md](accounts.md)), so you can revoke
   Lavandar's access without changing your main password.
5. **Update** with `lavandar update`, and run `lavandar doctor` now and then.
6. Run Lavandar as an ordinary user, not root. The installer sets it up as a user service.

## Demo mode

With `LAVANDAR_DEMO=1` (or `lavandar install --demo`) there is a demo account with a **published
password** (`demo@lavandar.local` / `lavandar-demo`) and fictional mail. Never run demo mode on a
server that can be reached by others, and never add real accounts to it.

## Reporting a problem

If you find a security problem in Lavandar, please do not open a public issue. Write to the
maintainers privately, with what you found and how to reproduce it, and give them time to fix it
before you publish.
