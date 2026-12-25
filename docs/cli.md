# The `lavender` command

One program installs, runs, checks, backs up and updates Lavender, and looks after users, mail
accounts and plugins. It works on the computer that runs the server.

```sh
lavender --help
lavender <command> --help
```

**Exit codes**: `0` ok · `1` failed (the reason is on stderr) · `2` wrong usage or not available here ·
`3` not running (from `status`).

Commands that change data (users, accounts, plugins) talk to the database directly, not to the web
API, so they work whether the server is running or not, and need no sign-in.

`lavender` on its own, in a terminal, opens a small dashboard with four pages (`1`–`4`, or Tab):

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
| `--home DIR` (or `LAVENDER_HOME`) | Keep everything in one folder: `DIR/config.toml`, `DIR/secret.key`, `DIR/data`. Handy for trying Lavender out, or for a second server |
| `--dry-run` | Say what would happen; start, change and delete nothing |
| `--no-color` | Plain output (also `NO_COLOR=1`, and whenever the output is not a terminal) |

Scripts give passwords with `LAVENDER_PASSWORD=…` or one line on standard input instead of the prompt.

## Install and run

| Command | Does |
| --- | --- |
| `lavender install [--demo] [--no-service] [--yes] [--listen ADDR] [--admin-email E] [--admin-name N]` | Checks dependencies, writes the config and secret key, starts a private PostgreSQL in `<data_dir>/pg` on port 8478, creates the tables, installs the systemd user service (with linger), starts Lavender and prints the **setup link and code**: the first person opens it and makes the admin account in the browser. `--admin-email` makes the admin here instead. `--listen 0.0.0.0:8470` for a headless machine on a trusted network (it also prints a link with the LAN address). `--demo` fills it with fictional mail; `--yes` takes every default |
| `lavender setup-code [--new] [--json]` | The setup code and link again (`<data_dir>/setup-code`, valid 7 days or until setup is done). `--new` makes another one; the old one stops working. Exit 2 "Setup is finished." once someone has an account. On a server you reach over SSH it prints the `ssh -L` line to open the link from your own computer |
| `lavender start` · `stop` · `restart` | Through the service when there is one, otherwise as a supervised background process (pid in `<data_dir>/lavender.pid`) |
| `lavender run` | In the foreground: PostgreSQL, the program plugins and the server, restarting any that stop. What the service runs |
| `lavender status [--json]` | Running or not, version, address, setup code while pending, database, tunnel, service, waiting updates, each account's sync state, each plugin's state, and any part that keeps stopping. Exit 3 when not running |
| `lavender logs [WHICH] [-f] [--lines N] [--plugin ID]` | The server's log (`<data_dir>/logs/lavenderd.log`, 5 files of 10 MB), or `cloudflared`, `update` (builds), `apps`, `launcher` (control calls), or one plugin's |
| `lavender doctor [--offline] [--json] [--install [--all] [--yes]]` | Checks config, key permissions, database, migrations, disk space, ports, the programs Lavender needs, the setup code, the control socket, the tunnel (connected, reachable), the service and linger, the last update and app builds, every account's IMAP and SMTP login and every plugin source's signature (`--offline` skips what needs the network). Prints what to fix; exit 1 when something must be fixed. `--install` installs what is missing (PostgreSQL, git, a C compiler, Rust, Node.js, and cloudflared when a tunnel is set up; `--all` also the optional ones) after showing each step: packages with apt/dnf/pacman (`sudo`), Rust with rustup (checked), Node.js 22 from nodejs.org (checked against SHA256SUMS) into `<data_dir>/tools/node` |
| `lavender service install [--system]` · `uninstall` · `status [--json]` | The systemd service: `lavender.service`, or `lavender-<folder>.service` with `--home`. User services get linger (`loginctl enable-linger`, with `sudo` when needed) so Lavender runs without anyone logged in; `--system` installs one for the whole computer. Exit 2 where there is no systemd |

## Updates

| Command | Does |
| --- | --- |
| `lavender update` | With `update.repo` set: `git fetch`, fast-forward, build (`cargo build --release`, `npm ci`, `npm run build`), keep the build in `<data_dir>/releases/<commit>/`, switch `releases/current` to it, restart, and check it answers and keeps running. When it doesn't, Lavender goes back to the version before by itself and says why (`lavender logs update`). Runs inside the running launcher when there is one, so the web shows its progress |
| `lavender update --check` | Whether there are new commits, and which |
| `lavender update --rollback` | Back to the version before |
| `lavender update --schedule off\|notify\|apply [--hour H] [--every N]` | Look for updates every N hours (6). `notify` says so in Settings → Server, `status` and the dashboard; `apply` also installs them at H o'clock (4), once a night. A version that was rolled back is not installed again by itself |

The three newest releases are kept, and always the current and the previous one.

## Reaching it from elsewhere

| Command | Does |
| --- | --- |
| `lavender access [show] [--json]` | How people reach Lavender now: `local`, `network`, `cloudflare` or `proxy`, with the addresses |
| `lavender access local` | Only this computer (`127.0.0.1`) |
| `lavender access network [--address IP] [--port N]` | Phones and laptops on the same network (plain http; listens on `0.0.0.0`) |
| `lavender access proxy https://mail.example.com` | Your own Caddy or nginx serves that address; Lavender stays on `127.0.0.1` and checks the address reaches it |
| `lavender tunnel install` | Gets cloudflared: Cloudflare's apt/dnf package, or the release into `<data_dir>/bin` |
| `lavender tunnel login` | Prints Cloudflare's sign-in link (opens it when there is a display), waits up to 10 minutes, and keeps the certificate in `~/.config/lavender/cloudflare/cert.pem` (0600). It never uses or changes `~/.cloudflared` |
| `lavender tunnel create HOSTNAME [--name N] [--overwrite-dns]` | Creates a tunnel, points `HOSTNAME` at it (a CNAME), writes its config, starts cloudflared, checks `https://HOSTNAME` reaches this server and switches `public_url` to it. A name that already points somewhere else stops with `dns_exists` unless `--overwrite-dns` |
| `lavender tunnel route HOSTNAME [--overwrite-dns]` | Another or a moved name for the tunnel there is |
| `lavender tunnel set-token [--hostname H]` | A tunnel made in Cloudflare's dashboard: paste its token (hidden; or one line on stdin). It is kept in `~/.config/lavender/cloudflare/token` (0600) and given to cloudflared with `--token-file`, never on a command line |
| `lavender tunnel adopt [--config FILE] [--hostname H] [--rewrite]` | Use a tunnel already on this computer: lists the cloudflared `.yml` files it finds (and whether a cloudflared runs them); its file runs as it is, or with `--rewrite` its credentials are copied and Lavender writes its own config. A config another cloudflared runs is refused (`tunnel_in_use`) |
| `lavender tunnel status [--json]` · `check` | What cloudflared does (`/ready` on `127.0.0.1:8473`), connections, and whether the public name reaches *this* server |
| `lavender tunnel remove [--delete] [--yes]` | Stops the tunnel and goes back to `local`. `--delete` also deletes the tunnel (and says which CNAME to remove), only for one Lavender made |

The launcher runs cloudflared itself and restarts it when it stops. Its log is `lavender logs cloudflared`.

## The apps

| Command | Does |
| --- | --- |
| `lavender apps [list] [--json]` | The Windows and Android apps built from this server's version, and whether each is built, building, failed or off |
| `lavender apps build [windows\|android]` | Build now. Normally they are built after an update, when the version changed (three tries, then hourly) |

They need `update.repo` (the source). Windows: `apps/desktop/build.sh`. Android: the Android SDK
(`ANDROID_HOME`) and a JDK 17+; the signing key is made once in `~/.config/lavender/android-release.keystore` (its password beside it)
and must stay the same. Builds are offered at `<data_dir>/apps/<name>/latest.json`. Which are built:
`apps.build` (default `["windows"]`).

## People

| Command | Does |
| --- | --- |
| `lavender user add EMAIL [--name NAME] [--admin]` | Adds a person; asks for the password twice, without showing it |
| `lavender user passwd EMAIL` | Sets a new password; their sessions end |
| `lavender user list [--json]` | Everyone, with role and number of mail accounts |
| `lavender user remove EMAIL [--yes]` | Removes a person and Lavender's copy of their mail (nothing at their providers) |

## Mail accounts

| Command | Does |
| --- | --- |
| `lavender account add --user EMAIL ADDRESS [--imap HOST:PORT] [--smtp HOST:PORT] [--label L] [--name N] [--no-test]` | Finds the servers for `ADDRESS` (or uses the ones given), asks for the password, checks both servers answer, stores it encrypted. The server's first sync checks the password (a wrong one shows as `auth_error`) |
| `lavender account list [--user EMAIL] [--json]` | Accounts with their state and last sync |
| `lavender account sync [--user EMAIL] [ACCOUNT]` | Asks the running server to sync now (within seconds); all accounts of the user when none is given |
| `lavender account remove [--user EMAIL] ACCOUNT [--yes]` | Removes the account and Lavender's copy of its mail |

`ACCOUNT` is the account's address, its label ("Work") or its id.

## Plugins

| Command | Does |
| --- | --- |
| `lavender plugin add-source URL [--yes]` | Adds a signed source (`https://…`, or a folder / `file://` for testing); prints its key so you can compare it with the one its maker publishes, and pins it |
| `lavender plugin remove-source URL` · `plugin sources` | |
| `lavender plugin install ID [--version V]` | Installs a program plugin from your sources, after showing what it will receive |
| `lavender plugin list` | Installed plugins, versions, states |
| `lavender plugin enable ID` · `disable ID` · `remove ID` | |

Web plugins (a `manifest.json` address) are added by an admin in **Settings → Plugins**.

## Making a plugin source

| Command | Does |
| --- | --- |
| `lavender source key` | Makes your signing key (`~/.config/lavender/plugin-source.key`, or `LAVENDER_PLUGIN_KEY`) if there is none, and prints the public key |
| `lavender source build FOLDER --plugin DIR… [--name NAME]` | Packs each plugin folder into `.lavenderplugin` files, writes `lavender-source.json` with sizes and SHA-256s, raises the serial, and signs it into `lavender-source.json.sig` |

Put `FOLDER` on any HTTPS server (GitHub Pages works) and people add it with
`lavender plugin add-source https://…/`. See [writing-plugins.md](writing-plugins.md).

## Backups

| Command | Does |
| --- | --- |
| `lavender backup [--to FILE]` | One archive with the database (`pg_dump`), config, secret key, attachments and plugin data. Default: `<data_dir>/backups/lavender-<date>.tar.gz` |
| `lavender restore FILE [--yes] [--settings]` | Stops Lavender, restores into an empty database (the managed one is emptied first), puts files back (what was there is kept as `*.before-restore-<date>`), starts again. Your current config stays; the backup's is saved as `config.from-backup.toml`. `--settings` also puts back the backup's settings and tunnel files, with this computer's folders, key file and database: for moving Lavender to a new computer |

A backup contains the key that unlocks your stored passwords, and the tunnel's credentials. Keep it private.

## Config

| Command | Does |
| --- | --- |
| `lavender config path` | Where the config file is |
| `lavender config get [KEY]` | One value, or everything |
| `lavender config set KEY VALUE` | Changes one value (`lavender restart` to apply) |

Keys are dotted: `server.listen`, `server.public_url`, `server.access`, `database.managed`,
`mail.sync_interval_seconds`, `plugins.enabled`, `demo.enabled`, `update.channel`, `update.schedule`,
`tunnel.metrics_port`, `apps.build`.

## The config file

`~/.config/lavender/config.toml` (or the file named by `LAVENDER_CONFIG`). Every key is optional;
these are the defaults:

```toml
[server]
listen = "127.0.0.1:8470"
public_url = "http://localhost:8470"
data_dir = "~/.local/share/lavender"
secret_key_file = "~/.config/lavender/secret.key"
log_level = "info"
access = "local"        # local | network | cloudflare | proxy (set by `lavender access` and `tunnel`)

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
sources = []            # added with `lavender plugin add-source`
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
config_file = ""        # an adopted cloudflared .yml; empty = ~/.config/lavender/cloudflare/cloudflared.yml
credentials_file = ""
origin_cert = ""        # another cert.pem, only referenced
metrics_port = 8473     # cloudflared's /ready on 127.0.0.1

[apps]
build = ["windows"]     # and/or "android"
```

What the launcher keeps for the tunnel is in `~/.config/lavender/cloudflare/` (0700): `cert.pem`,
the tunnel's credentials JSON, `cloudflared.yml`, `token`, and `login-home/` (the HOME
cloudflared runs with, so it never reads `~/.cloudflared`).

## Environment of the server

`lavender run` starts `lavenderd` with these, made from the config. You only need them when you run
`lavenderd` yourself:

| Variable | From |
| --- | --- |
| `LAVENDER_LISTEN` | `server.listen` |
| `LAVENDER_DATABASE_URL` | the managed cluster, or `database.url` |
| `LAVENDER_DATA` | `server.data_dir` |
| `LAVENDER_PUBLIC_URL` | `server.public_url` |
| `LAVENDER_WEB_DIST` | the installed web app |
| `LAVENDER_SECRET_KEY_FILE` | `server.secret_key_file` |
| `LAVENDER_DEMO` | `demo.enabled` |
| `LAVENDER_LOCAL_PLUGINS` | `<data_dir>/run/plugins.json`, the running program plugins |
| `LAVENDER_PLUGINS` | `plugins.enabled` |
| `LAVENDER_LOG` | `server.log_level` |
| `LAVENDER_SETUP_CODE_FILE` | `<data_dir>/setup-code`, the code the setup page checks |
| `LAVENDER_LAUNCHER_SOCKET` | `<data_dir>/run/launcher.sock`, the launcher's control socket (Settings → Server) |

## The control socket

While `lavender run` (or the service) runs, it answers HTTP on the Unix socket
`<data_dir>/run/launcher.sock` (0600, only this user): `GET /v1`, `/v1/tunnel`, `/v1/access`,
`/v1/update`, `/v1/jobs/<id>` and the `POST` calls that start jobs (CONTRACTS.md §10.4). The
server passes admins' calls from Settings → Server through to it. Jobs are kept in
`<data_dir>/run/jobs/` for a day; one tunnel or address change runs at a time, from the web or
from the command line. Each call is logged to `lavender logs launcher`.

```sh
curl --unix-socket ~/.local/share/lavender/run/launcher.sock http://lavender/v1/tunnel
```

## For tests

| Variable | |
| --- | --- |
| `LAVENDER_SERVER_BIN` · `LAVENDER_WEB_DIST` | Use this `lavenderd` and web build |
| `LAVENDER_CLOUDFLARED` | Use this cloudflared (`services/lavender-launcher/tests/fake-cloudflared` talks to nobody) |
| `LAVENDER_TEST=1` | Allows the ones below |
| `LAVENDER_TUNNEL_REACH_OVERRIDE=URL` | The reachability check asks this URL instead of `https://<hostname>` |
| `LAVENDER_TUNNEL_REACH_SECONDS=N` | How long the reachability check retries (default 180) |
| `LAVENDER_CLOUDFLARE_API=URL` | Where zone names are looked up |
| `LAVENDER_UPDATE_BUILD='sh command'` | Runs instead of the real build during `lavender update` |
| `LAVENDER_ANDROID_KEY_DIR` | Where the Android signing key is kept |

Use `--home` with your own ports (`config set server.listen`, `database.managed_port`,
`plugins.port_base`, `tunnel.metrics_port`) so a test never touches a real install.
