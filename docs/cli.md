# The `lavandar` command

One program installs, runs, checks, backs up and updates Lavandar, and looks after users, mail
accounts and plugins. It works on the computer that runs the server.

```sh
lavandar --help
lavandar <command> --help
```

**Exit codes**: `0` ok · `1` failed (the reason is on stderr) · `2` wrong usage or not available here ·
`3` not running (from `status`).

Commands that change data (users, accounts, plugins) talk to the database directly, not to the web
API, so they work whether the server is running or not, and need no sign-in.

`lavandar` on its own, in a terminal, opens a small dashboard with four pages (`1`–`4`, or Tab):

- **Status**: whether the server runs, its address, the setup code and link while setup is pending,
  the database, the tunnel, the service, mail accounts, updates and the health of each part.
- **Tunnel**: cloudflared, the Cloudflare sign-in, hostname, connections and reachability.
- **Plugins**: each plugin and its state.
- **Logs**: the server's, cloudflared's, the launcher's or the updates' log (`l` switches).

Keys: **s**tart, stop (**x**), **r**estart; on Status s**y**nc, **u**pdates, **d**octor and
**b**ackup; on Tunnel **c**heck and **i**nstall cloudflared; **q** quits.

**Options for every command**

| Option | |
| --- | --- |
| `--home DIR` (or `LAVANDAR_HOME`) | Keep everything in one folder: `DIR/config.toml`, `DIR/secret.key`, `DIR/data`. Handy for trying Lavandar out, or for a second server |
| `--dry-run` | Say what would happen; start, change and delete nothing |
| `--no-color` | Plain output (also `NO_COLOR=1`, and whenever the output is not a terminal) |

Scripts give passwords with `LAVANDAR_PASSWORD=…` or one line on standard input instead of the prompt.

## Install and run

| Command | Does |
| --- | --- |
| `lavandar install [--demo] [--no-service] [--yes] [--listen ADDR] [--admin-email E] [--admin-name N]` | Checks dependencies, writes the config and secret key, starts a private PostgreSQL in `<data_dir>/pg` on port 8478, creates the tables, installs the systemd user service (with linger), starts Lavandar and prints the **setup link and code**: the first person opens it and makes the admin account in the browser. `--admin-email` makes the admin here instead. `--listen 0.0.0.0:8470` for a headless machine on a trusted network (it also prints a link with the LAN address). `--demo` fills it with fictional mail; `--yes` takes every default |
| `lavandar setup-code [--new] [--json]` | The setup code and link again (`<data_dir>/setup-code`, valid 7 days or until setup is done). `--new` makes another one; the old one stops working. Exit 2 "Setup is finished." once someone has an account. On a server you reach over SSH it prints the `ssh -L` line to open the link from your own computer |
| `lavandar start` · `stop` · `restart` | Through the service when there is one, otherwise as a supervised background process (pid in `<data_dir>/lavandar.pid`) |
| `lavandar run` | In the foreground: PostgreSQL, the program plugins and the server, restarting any that stop. What the service runs |
| `lavandar status [--json]` | Running or not, version, address, setup code while pending, database, tunnel, service, waiting updates, each account's sync state, each plugin's state, and any part that keeps stopping. Exit 3 when not running |
| `lavandar logs [WHICH] [-f] [--lines N] [--plugin ID]` | The server's log (`<data_dir>/logs/lavandard.log`, 5 files of 10 MB), or `cloudflared`, `update` (builds), `apps`, `launcher` (control calls), or one plugin's |
| `lavandar doctor [--offline] [--json] [--install [--all] [--yes]]` | Checks config, key permissions, database, migrations, disk space, ports, the programs Lavandar needs, the setup code, the control socket, the tunnel (connected, reachable), the service and linger, the last update and app builds, every account's IMAP and SMTP login and every plugin source's signature (`--offline` skips what needs the network). Prints what to fix; exit 1 when something must be fixed. `--install` installs what is missing (PostgreSQL, git, a C compiler, Rust, Node.js, and cloudflared when a tunnel is set up; `--all` also the optional ones) after showing each step: packages with apt/dnf/pacman (`sudo`), Rust with rustup (checked), Node.js 22 from nodejs.org (checked against SHA256SUMS) into `<data_dir>/tools/node` |
| `lavandar service install [--system]` · `uninstall` · `status [--json]` | The systemd service: `lavandar.service`, or `lavandar-<folder>.service` with `--home`. User services get linger (`loginctl enable-linger`, with `sudo` when needed) so Lavandar runs without anyone logged in; `--system` installs one for the whole computer. Exit 2 where there is no systemd |

## Updates

| Command | Does |
| --- | --- |
| `lavandar update` | With `update.repo` set: `git fetch`, fast-forward, build (`cargo build --release`, `npm ci`, `npm run build`), keep the build in `<data_dir>/releases/<commit>/`, switch `releases/current` to it, restart, and check it answers and keeps running. When it doesn't, Lavandar goes back to the version before by itself and says why (`lavandar logs update`). Runs inside the running launcher when there is one, so the web shows its progress |
| `lavandar update --check` | Whether there are new commits, and which |
| `lavandar update --rollback` | Back to the version before |
| `lavandar update --schedule off\|notify\|apply [--hour H] [--every N]` | Look for updates every N hours (6). `notify` says so in Settings → Server, `status` and the dashboard; `apply` also installs them at H o'clock (4), once a night. A version that was rolled back is not installed again by itself |

The three newest releases are kept, and always the current and the previous one.

## Reaching it from elsewhere

| Command | Does |
| --- | --- |
| `lavandar access [show] [--json]` | How people reach Lavandar now: `local`, `network`, `cloudflare` or `proxy`, with the addresses |
| `lavandar access local` | Only this computer (`127.0.0.1`) |
| `lavandar access network [--address IP] [--port N]` | Phones and laptops on the same network (plain http; listens on `0.0.0.0`) |
| `lavandar access proxy https://mail.example.com` | Your own Caddy or nginx serves that address; Lavandar stays on `127.0.0.1` and checks the address reaches it |
| `lavandar tunnel install` | Gets cloudflared: Cloudflare's apt/dnf package, or the release into `<data_dir>/bin` |
| `lavandar tunnel login` | Prints Cloudflare's sign-in link (opens it when there is a display), waits up to 10 minutes, and keeps the certificate in `~/.config/lavandar/cloudflare/cert.pem` (0600). It never uses or changes `~/.cloudflared` |
| `lavandar tunnel create HOSTNAME [--name N] [--overwrite-dns]` | Creates a tunnel, points `HOSTNAME` at it (a CNAME), writes its config, starts cloudflared, checks `https://HOSTNAME` reaches this server and switches `public_url` to it. A name that already points somewhere else stops with `dns_exists` unless `--overwrite-dns` |
| `lavandar tunnel route HOSTNAME [--overwrite-dns]` | Another or a moved name for the tunnel there is |
| `lavandar tunnel set-token [--hostname H]` | A tunnel made in Cloudflare's dashboard: paste its token (hidden; or one line on stdin). It is kept in `~/.config/lavandar/cloudflare/token` (0600) and given to cloudflared with `--token-file`, never on a command line |
| `lavandar tunnel adopt [--config FILE] [--hostname H] [--rewrite]` | Use a tunnel already on this computer: lists the cloudflared `.yml` files it finds (and whether a cloudflared runs them); its file runs as it is, or with `--rewrite` its credentials are copied and Lavandar writes its own config. A config another cloudflared runs is refused (`tunnel_in_use`) |
| `lavandar tunnel status [--json]` · `check` | What cloudflared does (`/ready` on `127.0.0.1:8473`), connections, and whether the public name reaches *this* server |
| `lavandar tunnel remove [--delete] [--yes]` | Stops the tunnel and goes back to `local`. `--delete` also deletes the tunnel (and says which CNAME to remove), only for one Lavandar made |

The launcher runs cloudflared itself and restarts it when it stops. Its log is `lavandar logs cloudflared`.

## The apps

| Command | Does |
| --- | --- |
| `lavandar apps [list] [--json]` | The Windows and Android apps built from this server's version, and whether each is built, building, failed or off |
| `lavandar apps build [windows\|android]` | Build now. Normally they are built after an update, when the version changed (three tries, then hourly) |

They need `update.repo` (the source). Windows: `apps/desktop/build.sh`. Android: the Android SDK
(`ANDROID_HOME`) and a JDK 17+; the signing key is made once in `~/.config/lavandar/android-release.keystore` (its password beside it)
and must stay the same. Builds are offered at `<data_dir>/apps/<name>/latest.json`. Which are built:
`apps.build` (default `["windows"]`).

## People

| Command | Does |
| --- | --- |
| `lavandar user add EMAIL [--name NAME] [--admin]` | Adds a person; asks for the password twice, without showing it |
| `lavandar user passwd EMAIL` | Sets a new password; their sessions end |
| `lavandar user list [--json]` | Everyone, with role and number of mail accounts |
| `lavandar user remove EMAIL [--yes]` | Removes a person and Lavandar's copy of their mail (nothing at their providers) |

## Mail accounts

| Command | Does |
| --- | --- |
| `lavandar account add --user EMAIL ADDRESS [--imap HOST:PORT] [--smtp HOST:PORT] [--label L] [--name N] [--no-test]` | Finds the servers for `ADDRESS` (or uses the ones given), asks for the password, checks both servers answer, stores it encrypted. The server's first sync checks the password (a wrong one shows as `auth_error`) |
| `lavandar account list [--user EMAIL] [--json]` | Accounts with their state and last sync |
| `lavandar account sync [--user EMAIL] [ACCOUNT]` | Asks the running server to sync now (within seconds); all accounts of the user when none is given |
| `lavandar account remove [--user EMAIL] ACCOUNT [--yes]` | Removes the account and Lavandar's copy of its mail |

`ACCOUNT` is the account's address, its label ("Work") or its id.

## Plugins

| Command | Does |
| --- | --- |
| `lavandar plugin add-source URL [--yes]` | Adds a signed source (`https://…`, or a folder / `file://` for testing); prints its key so you can compare it with the one its maker publishes, and pins it |
| `lavandar plugin remove-source URL` · `plugin sources` | |
| `lavandar plugin install ID [--version V]` | Installs a program plugin from your sources, after showing what it will receive |
| `lavandar plugin list` | Installed plugins, versions, states |
| `lavandar plugin enable ID` · `disable ID` · `remove ID` | |

Web plugins (a `manifest.json` address) are added by an admin in **Settings → Plugins**.

## Making a plugin source

| Command | Does |
| --- | --- |
| `lavandar source key` | Makes your signing key (`~/.config/lavandar/plugin-source.key`, or `LAVANDAR_PLUGIN_KEY`) if there is none, and prints the public key |
| `lavandar source build FOLDER --plugin DIR… [--name NAME]` | Packs each plugin folder into `.lavandarplugin` files, writes `lavandar-source.json` with sizes and SHA-256s, raises the serial, and signs it into `lavandar-source.json.sig` |

Put `FOLDER` on any HTTPS server (GitHub Pages works) and people add it with
`lavandar plugin add-source https://…/`. See [writing-plugins.md](writing-plugins.md).

## Backups

| Command | Does |
| --- | --- |
| `lavandar backup [--to FILE]` | One archive with the database (`pg_dump`), config, secret key, attachments and plugin data. Default: `<data_dir>/backups/lavandar-<date>.tar.gz` |
| `lavandar restore FILE [--yes] [--settings]` | Stops Lavandar, restores into an empty database (the managed one is emptied first), puts files back (what was there is kept as `*.before-restore-<date>`), starts again. Your current config stays; the backup's is saved as `config.from-backup.toml`. `--settings` also puts back the backup's settings and tunnel files, with this computer's folders, key file and database: for moving Lavandar to a new computer |

A backup contains the key that unlocks your stored passwords, and the tunnel's credentials. Keep it private.

## Config

| Command | Does |
| --- | --- |
| `lavandar config path` | Where the config file is |
| `lavandar config get [KEY]` | One value, or everything |
| `lavandar config set KEY VALUE` | Changes one value (`lavandar restart` to apply) |

Keys are dotted: `server.listen`, `server.public_url`, `server.access`, `database.managed`,
`mail.sync_interval_seconds`, `plugins.enabled`, `demo.enabled`, `update.channel`, `update.schedule`,
`tunnel.metrics_port`, `apps.build`.

## The config file

`~/.config/lavandar/config.toml` (or the file named by `LAVANDAR_CONFIG`). Every key is optional;
these are the defaults:

```toml
[server]
listen = "127.0.0.1:8470"
public_url = "http://localhost:8470"
data_dir = "~/.local/share/lavandar"
secret_key_file = "~/.config/lavandar/secret.key"
log_level = "info"
access = "local"        # local | network | cloudflare | proxy (set by `lavandar access` and `tunnel`)

[database]
managed = true          # private cluster in <data_dir>/pg
managed_port = 8478
url = ""                # used when managed = false

[mail]
sync_interval_seconds = 120
idle = true
max_attachment_mb = 25
allow_local_servers = false   # true lets people add IMAP/SMTP servers on this machine or your network (a local bridge)

[plugins]
enabled = true
sources = []            # added with `lavandar plugin add-source`
port_base = 8480

[demo]
enabled = false

[update]
channel = "stable"      # stable | develop | off
repo = ""               # a git checkout to build from
schedule = "notify"     # off | notify | apply ("check" means notify)
apply_hour = 4          # local time, with schedule = "apply"
check_interval_hours = 6

[tunnel]
mode = "off"            # off | named | token
id = ""                 # named: the tunnel's UUID
name = ""
hostname = ""           # mail.example.com
created_here = false    # only these are deleted by `tunnel remove --delete`
config_file = ""        # an adopted cloudflared .yml; empty = ~/.config/lavandar/cloudflare/cloudflared.yml
credentials_file = ""
origin_cert = ""        # another cert.pem, only referenced
metrics_port = 8473     # cloudflared's /ready on 127.0.0.1

[apps]
build = ["windows"]     # and/or "android"
```

What the launcher keeps for the tunnel is in `~/.config/lavandar/cloudflare/` (0700): `cert.pem`,
the tunnel's credentials JSON, `cloudflared.yml`, `token`, and `login-home/` (the HOME
cloudflared runs with, so it never reads `~/.cloudflared`).

## Environment of the server

`lavandar run` starts `lavandard` with these, made from the config. You only need them when you run
`lavandard` yourself:

| Variable | From |
| --- | --- |
| `LAVANDAR_LISTEN` | `server.listen` |
| `LAVANDAR_DATABASE_URL` | the managed cluster, or `database.url` |
| `LAVANDAR_DATA` | `server.data_dir` |
| `LAVANDAR_PUBLIC_URL` | `server.public_url` |
| `LAVANDAR_WEB_DIST` | the installed web app |
| `LAVANDAR_SECRET_KEY_FILE` | `server.secret_key_file` |
| `LAVANDAR_DEMO` | `demo.enabled` |
| `LAVANDAR_LOCAL_PLUGINS` | `<data_dir>/run/plugins.json`, the running program plugins |
| `LAVANDAR_PLUGINS` | `plugins.enabled` |
| `LAVANDAR_LOG` | `server.log_level` |
| `LAVANDAR_SETUP_CODE_FILE` | `<data_dir>/setup-code`, the code the setup page checks |
| `LAVANDAR_LAUNCHER_SOCKET` | `<data_dir>/run/launcher.sock`, the launcher's control socket (Settings → Server) |

## The control socket

While `lavandar run` (or the service) runs, it answers HTTP on the Unix socket
`<data_dir>/run/launcher.sock` (0600, only this user): `GET /v1`, `/v1/tunnel`, `/v1/access`,
`/v1/update`, `/v1/jobs/<id>` and the `POST` calls that start jobs (CONTRACTS.md §10.4). The
server passes admins' calls from Settings → Server through to it. Jobs are kept in
`<data_dir>/run/jobs/` for a day; one tunnel or address change runs at a time, from the web or
from the command line. Each call is logged to `lavandar logs launcher`.

```sh
curl --unix-socket ~/.local/share/lavandar/run/launcher.sock http://lavandar/v1/tunnel
```

## For tests

| Variable | |
| --- | --- |
| `LAVANDAR_SERVER_BIN` · `LAVANDAR_WEB_DIST` | Use this `lavandard` and web build |
| `LAVANDAR_CLOUDFLARED` | Use this cloudflared (`services/lavandar-launcher/tests/fake-cloudflared` talks to nobody) |
| `LAVANDAR_TEST=1` | Allows the ones below |
| `LAVANDAR_TUNNEL_REACH_OVERRIDE=URL` | The reachability check asks this URL instead of `https://<hostname>` |
| `LAVANDAR_TUNNEL_REACH_SECONDS=N` | How long the reachability check retries (default 180) |
| `LAVANDAR_CLOUDFLARE_API=URL` | Where zone names are looked up |
| `LAVANDAR_UPDATE_BUILD='sh command'` | Runs instead of the real build during `lavandar update` |
| `LAVANDAR_ANDROID_KEY_DIR` | Where the Android signing key is kept |

Use `--home` with your own ports (`config set server.listen`, `database.managed_port`,
`plugins.port_base`, `tunnel.metrics_port`) so a test never touches a real install.
