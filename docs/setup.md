# Setting up in your browser

After `lavandar install` everything happens in the browser: the setup code, your account, how people
reach Lavandar, your mail accounts and how it looks. It takes about five minutes. Every choice can be
changed later in **Settings**, and every step also has a `lavandar` command (see [the lavandar command](cli.md)) for
people who prefer a terminal.

> [!NOTE]
> The browser never runs programs on your server. When a step needs something done on the computer
> (starting a tunnel, restarting Lavandar), the web asks the `lavandar` launcher, which does it and
> reports back. If Lavandar was started without the launcher (for example with `cargo run`), those
> steps say so and show the command to run instead.

## The link and the setup code

`lavandar install` ends with a link like this:

```
http://127.0.0.1:8470/setup?code=XXXX-XXXX-XXXX
```

The **setup code** is there so that nobody else can make themselves the administrator of a new
server, even when its address is already public. It is 12 letters and digits, works once, and runs out
after 7 days or as soon as the first account exists.

- **Lost it?** Run `lavandar setup-code` on the server. `lavandar setup-code --new` makes a new one
  (the old one stops working).
- **The server has no screen?** When you installed over SSH, the installer printed a line like
  `ssh -L 8470:127.0.0.1:8470 you@server`. Run it on your own computer, then open the link there.
- **Typing it by hand?** Case, spaces and dashes don't matter, and `O`/`0` and `I`/`1` are the same.
- **Too many wrong tries?** After 5 wrong codes from one device Lavandar waits 15 minutes. Wait, or
  run `lavandar setup-code --new`.

The code is taken out of the address bar as soon as the page opens, so it doesn't stay in your history.

## The steps

| Step | What you do | Can skip |
| --- | --- | --- |
| **Welcome** | Get started | |
| **Setup code** | Filled in from the link and checked at once | |
| **Your account** | Name, email and a password of at least 8 characters. You manage this server and can add other people later | |
| **Where you open it** | Only this computer, your home network, anywhere with Cloudflare, or your own reverse proxy (below) | yes |
| **Add your mail** | Pick a provider, then email and (app) password | yes |
| **Make it yours** | Light or dark, density, which bundles to use and when they arrive, keyboard shortcuts | yes |
| **You're all set** | Open your Inbox. Mail keeps arriving in the background | |

If you close the browser halfway, signing in again brings you back to the step you were on, on any
device. People you add later only see *Add your mail*, *Make it yours* and *You're all set*.

## Where you open Lavandar

| Choice | Address | Good for |
| --- | --- | --- |
| **Just this computer** | `http://127.0.0.1:8470` | Trying it out. Nothing outside the computer can reach it |
| **My home network** | `http://192.168.1.20:8470` (your computer's address) | Phones and laptops on the same Wi-Fi. Not encrypted: fine at home, not on shared Wi-Fi |
| **Anywhere, with Cloudflare** | `https://mail.yourdomain` | Using it everywhere, with HTTPS and no ports to open. You need a domain on Cloudflare. See [cloudflare.md](cloudflare.md) |
| **My own reverse proxy** | the `https://` address you give | You already run Caddy, nginx or similar |

For a reverse proxy, the screen shows a Caddy example to copy:

```
mail.example.com {
  reverse_proxy 127.0.0.1:8470
}
```

and then checks that the address really reaches *this* server (every Lavandar has its own id, so a
proxy pointing at another server is caught). [self-hosting.md](self-hosting.md) has nginx and other setups.

Changing where Lavandar listens restarts it. The page says "Restarting Lavandar…" for a few seconds and
carries on by itself. When the address changes, sign in again at the new address: browsers keep
sign-ins per address.

## Add your mail

Pick your provider. Lavandar fills in the servers and tells you what kind of password it needs:

- **Gmail**: turn on 2-Step Verification, then make an app password at
  `myaccount.google.com/apppasswords` and paste it.
- **iCloud**: make an app-specific password at `account.apple.com`.
- **Outlook.com**: Microsoft no longer accepts passwords; install the Microsoft sign-in plugin.
- **Proton**: run Proton Mail Bridge and use the address and password it shows.
- **Anything else**: Lavandar looks the servers up; *Other settings* lets you type IMAP and SMTP by hand.

*Add* checks the IMAP and SMTP sign-ins step by step and shows which one failed and why.
[accounts.md](accounts.md) has every provider in detail.

## Later

- **Settings → Server → Access** changes how Lavandar is reached, or removes the tunnel.
- **Settings → Server** also shows updates and restarts Lavandar.
- **Settings → Accounts** adds and removes mail accounts.
- On the server, `lavandar status` shows whether setup is finished and how Lavandar is reached.

## When something goes wrong

| You see | Do this |
| --- | --- |
| "That code doesn't match." | Check it with `lavandar setup-code` on the server |
| "This code has expired." | `lavandar setup-code` makes a new one |
| "Too many tries." | Wait a few minutes, or `lavandar setup-code --new` |
| "The Lavandar launcher isn't running" | Start Lavandar with `lavandar start`, then try again |
| The page doesn't open at all | `lavandar status`, then `lavandar doctor`; see [troubleshooting.md](troubleshooting.md) |

The phone and Windows apps can't do the first setup: they ask you to open `/setup` in a browser on a
computer first.
