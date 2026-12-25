# Install Lavender

From nothing to your first conversation: one command to install, then about five minutes of setup in your browser. Lavender runs on a computer of yours
(a home server, a spare PC, a small VPS) and you open it in a browser, on your phone or on Windows.

> Lavender is a mail **client** you host. It does not receive mail for a domain and it does not need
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

From a checkout of the Lavender repository:

```sh
cd lavender
scripts/install.sh
```

`scripts/install.sh` builds the server, the web app and the `lavender` command (it needs Rust and
Node.js 22 for that) in the checkout, links `lavender` into `~/.local/bin`, sets `update.repo` to the
checkout so `lavender update` pulls and rebuilds it, and then runs `lavender install` for you.
Options after `--` go to `lavender install` (`scripts/install.sh -- --demo`); `--dry-run` only
says what it would do.

If you already have a built `lavender` binary, run it directly:

```sh
lavender install
```

## 2. Let the installer set things up

`lavender install`:

1. checks dependencies, and on Debian/Ubuntu prints the exact `apt install` line for anything missing;
2. writes `~/.config/lavender/config.toml` and a secret key (`secret.key`, readable only by you);
3. starts a private PostgreSQL in `~/.local/share/lavender/pg` on port 8478 (it never touches a
   PostgreSQL you already run);
4. creates the tables;
5. installs a systemd **user** service, `lavender.service`, so Lavender starts with the computer
   (skip with `--no-service`);
6. starts Lavender and prints a link with a one-time **setup code**:

```
Lavender is running. Finish setting it up in your browser:

  http://127.0.0.1:8470/setup?code=XXXX-XXXX-XXXX

Setup code: XXXX-XXXX-XXXX  (valid until setup is done or 2026-12-29; `lavender setup-code` shows it again)
```

Over SSH it also prints the `ssh -L` line to open the link from your own computer.

Want to look around first? `lavender install --demo` fills Lavender with about 150 fictional emails
instead: sign in as `demo@lavender.local` with the password `lavender-demo`. Nothing is ever sent.

## 3. Finish in your browser

Open the link. The browser walks you through the rest, and each step can be done again later in
**Settings**:

1. the setup code (already filled in when you use the link);
2. your account, the administrator;
3. where you will open Lavender: only this computer, your home network, **anywhere with a free
   Cloudflare Tunnel**, or behind a reverse proxy you already run;
4. your mail accounts. For Gmail, Outlook, iCloud, Fastmail and Yahoo Lavender already knows the
   servers; most of them want an **app password**, and the screen says how to make one;
5. theme, bundles and shortcuts.

[setup.md](setup.md) shows every step, [cloudflare.md](cloudflare.md) the Cloudflare one in detail, and
[accounts.md](accounts.md) has the steps for each provider. The first sync brings in your newest mail
within a minute and the rest in the background.

## 4. Get the apps

- **Browser**: the address the installer printed. Add it to your home screen or dock, it works as an app.
- **Phone**: the Lavender app; type your server's address on the first screen.
- **Windows**: the Lavender program; same first screen. It can be your `mailto:` handler.

To use Lavender away from home, pick **Anywhere** in setup ([cloudflare.md](cloudflare.md)), or put it
behind HTTPS yourself: see [self-hosting.md](self-hosting.md).

## Everyday commands

```sh
lavender status        # is it running, which accounts sync, which plugins run
lavender logs -f       # follow the log
lavender restart
lavender doctor        # checks everything and says what to fix
lavender backup        # one file with your database, settings, key and attachments
lavender update        # newest version
```

Everything else is in [cli.md](cli.md). If something does not work, see
[troubleshooting.md](troubleshooting.md).

## Try it without installing (developers)

```sh
npm install && npm run build                 # the web app
scripts/dev-db.sh start                      # a throwaway PostgreSQL on 127.0.0.1:8479
export PATH=$HOME/.cargo/bin:$PATH
LAVENDER_DEMO=1 cargo run -p lavenderd       # http://127.0.0.1:8470, demo@lavender.local / lavender-demo
```

## Remove it

```sh
lavender backup --to ~/lavender-last.tar.gz   # if you might want it back
lavender stop
systemctl --user disable --now lavender.service
rm -r ~/.local/share/lavender ~/.config/lavender ~/.local/bin/lavender
```

Removing Lavender never deletes anything in your mail accounts: your mail stays with your providers.
