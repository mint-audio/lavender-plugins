# Running Lavender for real

[install.md](install.md) gets Lavender running on one computer. This page is about running it well:
reaching it from anywhere, using your own PostgreSQL, backups, updates, moving it and resources.

## The first admin

`lavender install` (and `scripts/install.sh`) ends by starting Lavender and printing a link with a
one-time **setup code**:

```
lavender is running. Finish setting it up in your browser:

  http://127.0.0.1:8470/setup?code=XXXX-XXXX-XXXX

Setup code: XXXX-XXXX-XXXX  (valid until setup is done or 2026-12-29; `lavender setup-code` shows it again)
```

Only someone who can read that (on the server, or its file `<data_dir>/setup-code`) can make the
first admin. On a server you reach over SSH, open the link through a tunnel from your own computer:
`ssh -L 8470:127.0.0.1:8470 you@server`. The browser then walks through the admin account, how
Lavender is reached (below) and the first mail account. `lavender setup-code --new` makes a new code.

## The parts

```
             ┌──────────── your server ─────────────────────────────┐
 browser ─┐  │  reverse proxy ──► lavenderd :8470 ──► PostgreSQL :8478 │
 phone   ─┼─►│   (https)          │   │                               │
 Windows ─┘  │                    │   └──► program plugins :8480+     │
             │                    └──► IMAP / SMTP of your providers ─┼──► Gmail, Fastmail, …
             └──────────────────────────────────────────────────────┘
```

- **`lavenderd`**: the server. API, sync, sending, search, realtime and the web app, all in one program.
- **PostgreSQL**: everything Lavender knows, except attachments (files in `<data_dir>/attachments`).
- **Program plugins**: optional, started by the launcher next to the server.
- **`lavender`**: the launcher you talk to. It starts and watches the others ([cli.md](cli.md)).

## Reaching it from outside

Lavender listens on `127.0.0.1:8470` and should stay there. Choose one way in: in the browser
(**Settings → Server → Access**, or during setup), or with `lavender access` and `lavender tunnel`.
Each change saves, restarts what is needed, and checks the new address reaches this server.

### The home network

`lavender access network` listens on `0.0.0.0:8470` and shows the address for phones and laptops on
the same network. Plain http: only on a network you trust.

### A private network (simplest)

Install Tailscale, WireGuard or ZeroTier on the server and your devices, then either listen on the
private address (`lavender config set server.listen 100.64.0.10:8470`) or use the network's own HTTPS
feature in front of `127.0.0.1:8470`. Nothing is open to the internet.

### A reverse proxy with HTTPS

Point a name at your server, and let a proxy take care of the certificate. Then tell Lavender its address
(it saves it, restarts and checks the address reaches it):

```sh
lavender access proxy https://mail.home.example
```

**Caddy** (`/etc/caddy/Caddyfile`), certificates included:

```caddyfile
mail.home.example {
    reverse_proxy 127.0.0.1:8470
}
```

**nginx**:

```nginx
server {
    listen 443 ssl http2;
    server_name mail.home.example;
    ssl_certificate     /etc/letsencrypt/live/mail.home.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mail.home.example/privkey.pem;

    client_max_body_size 30m;                       # attachments up to 25 MB

    location / {
        proxy_pass http://127.0.0.1:8470;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;       # realtime updates (WebSocket /api/ws)
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 1h;
    }
}
```

### A Cloudflare Tunnel (no open ports)

If you can't open ports 80 and 443, a Cloudflare Tunnel reaches `127.0.0.1:8470` from Cloudflare's
edge; it passes WebSockets and gives you HTTPS. You need a domain on Cloudflare. The launcher
installs, runs and watches `cloudflared` itself (its readiness on `127.0.0.1:8473`), so there is no
separate service to set up. In the browser: **Settings → Server → Access → Cloudflare Tunnel**. Or:

```sh
lavender tunnel install                   # cloudflared, when it's missing
lavender tunnel login                     # prints Cloudflare's sign-in link; choose the domain
lavender tunnel create mail.home.example  # tunnel, DNS name, config, start, check, switch
lavender tunnel status
```

Everything it keeps is in `~/.config/lavender/cloudflare/` (0700). It never reads or changes
`~/.cloudflared`, and runs cloudflared with its own HOME. If the name already points somewhere else,
`create` stops and says so; `--overwrite-dns` replaces it.

**A tunnel you made in Cloudflare's dashboard** (Zero Trust → Networks → Tunnels): give it a public
hostname `mail.home.example` → `http://127.0.0.1:8470`, copy its token, and

```sh
lavender tunnel set-token --hostname mail.home.example    # paste it; it isn't shown or logged
```

**A tunnel already on this computer** (a cloudflared `.yml` you run yourself): stop the cloudflared
that runs it, then `lavender tunnel adopt` lists what it finds and `--config FILE` takes one over;
its file stays as it is. A config another cloudflared still runs is refused.

`lavender tunnel remove` goes back to this computer only; `--delete` also deletes a tunnel Lavender
made (and says which DNS record to remove). `lavender logs cloudflared` shows cloudflared's log.

Behind a tunnel or proxy every visitor arrives from `127.0.0.1`, so the sign-in limit (10 tries a
minute per address and email, 30 per account) applies per account.

Whatever you use, it must pass **WebSockets** on `/api/ws` (new mail appears without reloading) and
allow uploads of about 30 MB.

`server.public_url` matters: it is used for OAuth sign-in callbacks and links in notifications, and
when it starts with `https://` the session cookie is marked Secure.

## Your own PostgreSQL

The managed database is a private PostgreSQL cluster that only Lavender uses. To use a PostgreSQL
you already run (15 or newer, with the `unaccent` extension available):

```sql
CREATE ROLE lavender LOGIN PASSWORD 'choose-one';
CREATE DATABASE lavender OWNER lavender;
\c lavender
CREATE EXTENSION IF NOT EXISTS unaccent;
```

```sh
lavender config set database.managed false
lavender config set database.url postgres://lavender:choose-one@127.0.0.1:5432/lavender
lavender restart
```

Lavender creates its tables at start and upgrades them on every update. It refuses a database that
already holds other tables.

## Backups

```sh
lavender backup                          # <data_dir>/backups/lavender-<date>.tar.gz
lavender backup --to /mnt/usb/lavender.tar.gz
lavender restore /mnt/usb/lavender.tar.gz
```

A backup has the database, config, secret key, attachments and plugin data. Your mail is also still
at your providers, so the worst a lost backup costs is your Lavender-only state (pins, snoozes,
bundles, labels that are not folders, rules, settings). A nightly user timer:

```ini
# ~/.config/systemd/user/lavender-backup.service
[Service]
Type=oneshot
ExecStart=%h/.local/bin/lavender backup

# ~/.config/systemd/user/lavender-backup.timer
[Timer]
OnCalendar=*-*-* 03:30
Persistent=true
[Install]
WantedBy=timers.target
```

```sh
systemctl --user enable --now lavender-backup.timer
```

Keep a few and copy them somewhere else, encrypted: they contain the key to your stored passwords.

## Moving to a new computer

On the old one, `lavender backup --to lavender-move.tar.gz` (then `lavender stop`, so mail isn't
synced twice). On the new one, install Lavender (`scripts/install.sh --no-deps` if it has
everything), then:

```sh
lavender restore lavender-move.tar.gz --settings
```

That brings back the database, secret key, attachments, plugins and their data, and with
`--settings` also the address, tunnel, mail, plugin and update settings with the tunnel's files, made
to fit the new computer (its folders, key file and database). A tunnel keeps its name: once the new
computer runs it, `https://mail.home.example` reaches it. Then `lavender doctor`.

## Updates

```sh
lavender update --check
lavender update
lavender update --rollback
lavender update --schedule apply --hour 4   # or notify (the default), or off
```

From a git checkout (`update.repo`; `scripts/install.sh` sets it), `update` fetches, fast-forwards,
builds, keeps the build in `<data_dir>/releases/<commit>/`, switches to it and restarts. If the new
version doesn't answer within 90 seconds, or keeps stopping, Lavender goes back to the one before by
itself and says why (`lavender status`, `lavender logs update`, Settings → Server). With the
schedule on `notify` it only says there are updates; `apply` installs them in the quiet hour, once a
night, and never one that was rolled back. Without a checkout it would download the release for
`update.channel`; no release feed is published yet, so for now build from a checkout. Database
changes run on their own at start.

After an update the launcher also builds the **Windows app** (and the **Android app** with
`apps.build = ["windows", "android"]` and the Android SDK) for the new version and offers it to the
apps, which update themselves. `lavender apps` shows them.

## Starting with the computer

`lavender install` installs a systemd user service (`lavender.service`; `lavender-<folder>.service`
with `--home`) and turns on linger, so it runs after a reboot without anyone logging in.
`lavender service status` says how it stands; `lavender service install --system` makes one for the
whole computer instead. `lavender doctor` warns when linger is off.

## Several people

Each person signs in with their own Lavender account and adds their own mail accounts; nobody sees
anyone else's mail, admins included. Add people in **Settings → Admin → People** or with
`lavender user add`. There is no sign-up page.

## How much it needs

Lavender keeps a copy of your mail in PostgreSQL, so plan for the database to be roughly the size
of your mailboxes without their attachments, plus the attachments as files. Memory use is highest
during the first sync of a large account and settles afterwards; 2 GB is enough for a household. Bodies of very old mail can be fetched only when opened,
which keeps the database smaller.

## Ports

| Port | |
| --- | --- |
| 8470 | `lavenderd` (web app and API) |
| 8478 | managed PostgreSQL, local only |
| 8480–8499 | program plugins, local only |
| 8473 | cloudflared's readiness, local only |

Only the proxy (443) needs to be reachable from other devices; with a tunnel, nothing. The launcher's
control socket is a file (`<data_dir>/run/launcher.sock`, 0600), not a port.

## Windows

Lavender's server runs in WSL 2. Install it inside your Linux distribution as on Linux. To have it
start with Windows, enable systemd in WSL (`/etc/wsl.conf`: `[boot]` `systemd=true`); the service
`lavender install` makes turns on linger for you. The Windows program and phones reach it at the address you set up above.
