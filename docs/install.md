# Install Lavandar

From nothing to your first conversation: one command to install, then about five minutes of setup in your browser. Lavandar runs on a computer of yours
(a home server, a spare PC, a small VPS) and you open it in a browser, on your phone or on Windows.

> Lavandar is a mail **client** you host. It does not receive mail for a domain and it does not need
> an MX record. It signs in to the mail accounts you already have.

## What you need

| | Minimum | Comfortable |
| --- | --- | --- |
| System | Linux (x86-64 or ARM64), or Windows with WSL 2 | Debian 12, Ubuntu 24.04, Fedora 40 |
| Processor and memory | 2 cores, 2 GB | 4 cores, 4 GB |
| Disk | 5 GB + about 1.5× the size of your mailboxes | an SSD |
| Software | PostgreSQL 15 or newer (server binaries) | `git`, Rust and Node.js 22 to build from source |

The installer checks all of this and tells you what is missing before it changes anything.

## 1. Get the program

From a checkout of the Lavandar repository:

```sh
cd lavandar
scripts/install.sh
```

`scripts/install.sh` builds the server, the web app and the `lavandar` command (it needs Rust and
Node.js 22 for that) in the checkout, links `lavandar` into `~/.local/bin`, sets `update.repo` to the
checkout so `lavandar update` pulls and rebuilds it, and then runs `lavandar install` for you.
Options after `--` go to `lavandar install` (`scripts/install.sh -- --demo`); `--dry-run` only
says what it would do.

If you already have a built `lavandar` binary, run it directly:

```sh
lavandar install
```

## 2. Let the installer set things up

`lavandar install`:

1. checks dependencies, and on Debian/Ubuntu prints the exact `apt install` line for anything missing;
2. writes `~/.config/lavandar/config.toml` and a secret key (`secret.key`, readable only by you);
3. starts a private PostgreSQL in `~/.local/share/lavandar/pg` on port 8478 (it never touches a
   PostgreSQL you already run);
4. creates the tables;
5. installs a systemd **user** service, `lavandar.service`, so Lavandar starts with the computer
   (skip with `--no-service`);
6. starts Lavandar and prints a link with a one-time **setup code**:

```
Lavandar is running. Finish setting it up in your browser:

  http://127.0.0.1:8470/setup?code=XXXX-XXXX-XXXX

Setup code: XXXX-XXXX-XXXX  (valid until setup is done or 2026-12-29; `lavandar setup-code` shows it again)
```

Over SSH it also prints the `ssh -L` line to open the link from your own computer.

Want to look around first? `lavandar install --demo` fills Lavandar with about 150 fictional emails
instead: sign in as `demo@lavandar.local` with the password `lavandar-demo`. Nothing is ever sent.

## 3. Finish in your browser

Open the link. The browser walks you through the rest, and each step can be done again later in
**Settings**:

1. the setup code (already filled in when you use the link);
2. your account, the administrator;
3. where you will open Lavandar: only this computer, your home network, **anywhere with a free
   Cloudflare Tunnel**, or behind a reverse proxy you already run;
4. your mail accounts. For Gmail, Outlook, iCloud, Fastmail and Yahoo Lavandar already knows the
   servers; most of them want an **app password**, and the screen says how to make one;
5. theme, bundles and shortcuts.

[setup.md](setup.md) shows every step, [cloudflare.md](cloudflare.md) the Cloudflare one in detail, and
[accounts.md](accounts.md) has the steps for each provider. The first sync brings in your newest mail
within a minute and the rest in the background.

## 4. Get the apps

- **Browser**: the address the installer printed. Add it to your home screen or dock, it works as an app.
- **Phone**: the Lavandar app; type your server's address on the first screen.
- **Windows**: the Lavandar program; same first screen. It can be your `mailto:` handler.

To use Lavandar away from home, pick **Anywhere** in setup ([cloudflare.md](cloudflare.md)), or put it
behind HTTPS yourself: see [self-hosting.md](self-hosting.md).

## Everyday commands

```sh
lavandar status        # is it running, which accounts sync, which plugins run
lavandar logs -f       # follow the log
lavandar restart
lavandar doctor        # checks everything and says what to fix
lavandar backup        # one file with your database, settings, key and attachments
lavandar update        # newest version
```

Everything else is in [cli.md](cli.md). If something does not work, see
[troubleshooting.md](troubleshooting.md).

## Try it without installing (developers)

```sh
npm install && npm run build                 # the web app
scripts/dev-db.sh start                      # a throwaway PostgreSQL on 127.0.0.1:8479
export PATH=$HOME/.cargo/bin:$PATH
LAVANDAR_DEMO=1 cargo run -p lavandard       # http://127.0.0.1:8470, demo@lavandar.local / lavandar-demo
```

## Remove it

```sh
lavandar backup --to ~/lavandar-last.tar.gz   # if you might want it back
lavandar stop
systemctl --user disable --now lavandar.service
rm -r ~/.local/share/lavandar ~/.config/lavandar ~/.local/bin/lavandar
```

Removing Lavandar never deletes anything in your mail accounts: your mail stays with your providers.
