# Reach Lavender from anywhere with Cloudflare

A **Cloudflare Tunnel** gives your Lavender a real `https://` address, such as
`https://mail.example.com`, without opening a port on your router or getting a certificate. Your server
makes an outgoing connection to Cloudflare, and Cloudflare sends visitors of that address through it.
It is free. You can set it up entirely from the browser, during setup or later in
**Settings → Server → Access**.

## What you need

- A **domain on Cloudflare** (a free Cloudflare account is enough; the domain's name servers must be
  Cloudflare's). Lavender will use a name under it, `mail.example.com` by default.
- **cloudflared**, Cloudflare's small connector program. If it is missing, Lavender offers to install it.
- Lavender started by the launcher (`lavender start`, or the service the installer set up).

> [!TIP]
> Nothing about your mail goes through Cloudflare's dashboard or account. Cloudflare carries the
> encrypted connection to your server, as it does for any website behind it.

## Step by step

1. **Choose "Anywhere, with Cloudflare".** In setup it is the step *Where will you open Lavender?*;
   later it is **Settings → Server → Access**.
2. **Install cloudflared** if the page asks. Lavender uses your package manager when it can, or
   downloads Cloudflare's own build into its data folder.
3. **Sign in to Cloudflare.** Click *Open Cloudflare*. In the Cloudflare tab, pick the domain for
   Lavender and click **Authorize**. You can close that tab: the Lavender page carries on by itself.
   The sign-in certificate is kept in Lavender's own folder, never in your `~/.cloudflared`.
4. **Pick the address.** Type the name (`mail`); the domain you authorized is shown beside it.
5. **Create.** Lavender shows each step as it happens:
   - Create the tunnel
   - Point `mail.example.com` at it
   - Start the connection
   - Check it's reachable (it opens `https://mail.example.com` from the outside and makes sure it is
     *this* Lavender answering)
   - Switch Lavender to `https://mail.example.com`
6. **Done.** The page shows the new address with a copy button and *Open it there*. Sign in again at
   the new address, and use it in the phone and Windows apps.

New DNS names can take a few minutes to work everywhere. If the check runs out of time, *Check again*
later; nothing needs to be redone.

## Already have a tunnel?

Below the sign-in button are two other ways:

- **I have a tunnel token.** If you made a tunnel in Cloudflare's dashboard (Zero Trust → Networks →
  Tunnels), paste its token, or the whole install command Cloudflare shows. Set the tunnel's *public
  hostname* to `http://127.0.0.1:8470` in the dashboard and tell Lavender the hostname. The token is
  kept encrypted on disk and is never shown again.
- **Use a tunnel already on this computer.** Lavender lists the cloudflared configurations it finds
  (`~/.cloudflared/*.yml`). Pick one and Lavender runs it exactly as it is; it never rewrites a file it
  didn't write, and never deletes a tunnel it didn't make.

## From a terminal

The same steps exist as commands on the server:

```sh
lavender tunnel login                    # prints the Cloudflare link and waits
lavender tunnel create mail.example.com  # create, route, start, check, switch
lavender tunnel status                   # running? how many connections? reachable?
lavender tunnel check
```

`lavender tunnel set-token`, `lavender tunnel adopt` and `lavender tunnel remove` cover the other cases;
[cli.md](cli.md) has every option.

## Turning it off

In **Settings → Server → Access**, pick another way, or *Remove the tunnel*. Removing stops cloudflared
and switches Lavender back to its local address. A tunnel Lavender created can also be deleted in
Cloudflare, with its DNS name; a tunnel you brought along is left alone.

## When something goes wrong

| You see | What it means, and the fix |
| --- | --- |
| "cloudflared isn't installed" / "is too old" | *Install it*. Lavender needs cloudflared 2025.4 or newer |
| The sign-in ran out of time | *Sign in again*, and click **Authorize** in the Cloudflare tab within 10 minutes |
| "Use a name under example.com" | The sign-in covers one domain. Use a name under it, or sign in again and pick another domain |
| "mail.example.com already points somewhere else" | *Replace it* (the old DNS record is overwritten) or *Choose another name* |
| "The connection to Cloudflare didn't come up" | Usually the network blocks outgoing connections. The page shows cloudflared's last lines; *Try again* |
| "mail.example.com doesn't answer yet" | New DNS names can take a few minutes. *Check again* |
| "mail.example.com reaches a different server" | That name already belongs to another server. *Choose another name* |
| "The Lavender launcher isn't running" | Start Lavender with `lavender start`, then try again |

`lavender logs` shows cloudflared's own log too. [troubleshooting.md](troubleshooting.md) has more.
