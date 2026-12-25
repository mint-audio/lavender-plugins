# When something goes wrong

Start with the two commands that know the most:

```sh
lavandar doctor     # checks config, key, database, migrations, disk, ports, every account and plugin source
lavandar status     # running or not, the address, each account's sync state, each plugin's state
```

`doctor` prints what is wrong and what to do about it. The log is one command away:

```sh
lavandar logs -f                 # follow the server's log
lavandar logs --lines 500        # the last 500 lines
lavandar logs --plugin parcels   # one plugin's log
```

For more detail, `lavandar config set server.log_level debug` and `lavandar restart`.

## Lavandar does not start

| What you see | What to do |
| --- | --- |
| `address already in use` on 8470 | Something else uses the port. `ss -ltnp \| grep 8470` shows what. Change `server.listen` (for example `127.0.0.1:8475`) and `server.public_url` |
| `could not connect to database` | With the managed database: `lavandar logs` shows PostgreSQL's own message; check free disk (`df -h ~/.local/share/lavandar`). With your own database: check `database.url`, that the user may connect, and that PostgreSQL is 15 or newer |
| `the database has tables that are not Lavandar's` | Lavandar refuses to write into a database something else uses. Give it an empty database of its own |
| `secret key … permissions` | `chmod 600 ~/.config/lavandar/secret.key` |
| `secret key does not match` / accounts say **Sign in again** after a restore | The database was restored without its key. Restore the key from the same backup, or enter the account passwords again |
| `pg_ctl: command not found` | Install the PostgreSQL server binaries (Debian/Ubuntu: `postgresql`; Fedora: `postgresql-server`). `lavandar doctor` prints the exact line |
| The service does not start at boot | `loginctl enable-linger $USER` lets user services run without you signed in |

## I can't sign in

- Wrong email or password gives the same message for both, on purpose.
- Ten wrong tries in a minute pause sign-in for that address for a minute.
- Forgot the password? On the server: `lavandar user passwd you@home.example`.
- Lost the only admin? `lavandar user add new@home.example --admin`.
- The browser keeps sending you back to sign in: if you reach Lavandar over `https`, set
  `server.public_url` to that `https://` address; if over plain `http`, make sure it is **not** set to
  `https` (cookies marked Secure are not sent over http).

## An account does not sync

Open **Settings → Accounts**: each account shows its state and the provider's own words.

| State | Usually means | What to do |
| --- | --- | --- |
| **Sign in again** (`auth_error`) | The password was changed, the app password was revoked, or an OAuth token expired | Make a new app password ([accounts.md](accounts.md)) and paste it in; for OAuth, sign in again |
| `AUTHENTICATIONFAILED` with the right password | The provider does not accept normal passwords | Use an app password, or a provider plugin with OAuth sign-in |
| `connection timed out` / `refused` | Wrong server or port, or a firewall blocks outgoing 993/465/587 | Check the values in [accounts.md](accounts.md); try `nc -vz imap.provider.example 993` on the server |
| `certificate` errors | The server's certificate does not match its name, or the clock is wrong | Use the exact host name your provider documents; check the time with `timedatectl` |
| Stuck at the first sync | A large mailbox is being read; newest mail comes first | Leave it; `lavandar status` shows progress per folder |
| New mail arrives late | The server has no IMAP IDLE | It is checked every `mail.sync_interval_seconds` (120 by default). **Sync now** or `lavandar account sync` asks at once |

Lavandar never shows an empty inbox for an account it cannot reach. If you see "Couldn't reach
Work — retrying", your mail is still there; only new mail is waiting.

## Sending fails

Mail that could not be sent stays in **Outbox** (under Scheduled) and is retried after 1, 5, 15 and 60
minutes, then marked **Failed** with the provider's reason. Open it to **Retry** or edit.

- `550` / `relay denied`: the address you send from is not allowed on that account. Send from the
  account that owns the address, or add it as an alias at your provider.
- `535 authentication`: as for syncing, the password or app password is wrong or revoked.
- Message too large: most providers stop at 25 MB including attachments; share a link instead.
- Gmail shows your sent mail twice? It should not: Lavandar does not upload a copy to Gmail's Sent,
  because Gmail keeps its own. If it does happen, tell us which settings the account has.

**Undo send** holds mail for the seconds set in **Settings → Compose** (5 to 30, or off).
Scheduled mail is sent by the server, so your computer or phone can be off.

## Mail looks wrong

- **Images are missing**: remote images are blocked until you click **Show images** or trust the
  sender. This is deliberate ([security.md](security.md)).
- **A message is sorted into the wrong bundle**: **⋯ → Move to bundle…** and leave "Do this for
  future mail from this sender" on. Lavandar remembers it for that address (or domain).
- **A conversation is split in two**: Lavandar threads by the `References`/`In-Reply-To` headers (and
  Gmail's own thread id), never by subject alone, so that unrelated mails with the same subject stay
  apart. Some senders do not set those headers.
- **Search does not find something**: check that it is not in Spam or Trash (add `in:anywhere`), and
  see [search.md](search.md) for operators. Attachments are found by their names, not their contents.

## The apps

- **Phone or Windows cannot connect**: type the full address including `https://`, and make sure the
  device can reach the server (same network, or your VPN / reverse proxy). `http://localhost` only works
  on the server itself.
- **No notifications**: allow them for Lavandar in the phone's settings; in Lavandar, **Settings →
  Notifications**. By default only mail from people is announced, never bundles or muted conversations.
- **After an update the browser shows the old version**: reload once; the web app is cached.

## Plugins

`lavandar status` lists each plugin with its state; **Settings → Plugins** shows the last error.

- **failing**: the plugin did not answer in time or answered nonsense. Lavandar retries it later and
  carries on without it. `lavandar logs --plugin ID` shows why.
- `signature does not match` when refreshing a source: the source was signed with another key than the
  one pinned when you added it. If you trust the change, remove the source and add it again; otherwise
  leave it, because this is exactly what the pinning protects against.
- To switch off all plugins at once while you investigate: `lavandar config set plugins.enabled false`
  and `lavandar restart`.

## Still stuck

Collect `lavandar doctor`, `lavandar status --json` and the last few hundred log lines
(`lavandar logs --lines 300`), **remove addresses and subjects you would rather not share**, and open an
issue with what you did, what you expected and what happened.
