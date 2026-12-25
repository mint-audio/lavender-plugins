# Adding your mail accounts

Lavandar reads mail over **IMAP** and sends it over **SMTP**, through your provider's own servers.
Add as many accounts as you like; they all land in one inbox, each with its own colour, and replies
go out from the address the mail came to.

Open **Settings → Accounts → Add an account** (or the first screen after signing in), type the
address, and Lavandar fills in the servers. Then it asks for a password, tests the login to both
IMAP and SMTP, and starts the first sync. Nothing is stored if the test fails; you see which side
failed and why.

From the command line the same thing is `lavandar account add --user you@home.example you@provider.example`.

## Passwords, app passwords and sign-in

Most big providers do not let mail apps use your normal password. They want an **app password**:
a separate, long password that only works for mail and that you can revoke on its own. Make one
with the steps below, paste it into Lavandar once, and you can forget it.

Some providers have stopped app passwords for some accounts and only allow **OAuth sign-in** (a
"Sign in with …" page). Lavandar does that through a **provider plugin** (see
[writing-plugins.md](writing-plugins.md)): once an admin has installed one for that provider, the
add-account screen shows a **Sign in with …** button instead of a password field.

Either way, the password or token is encrypted on your server (AES-256-GCM, with the key in
`secret.key`) and never sent to your browser or phone. See [security.md](security.md).

## Providers

Lavandar knows these already. The values are what it fills in; you only need them if you set
things up by hand.

### Gmail and Google Workspace

| | Server | Port | Security |
| --- | --- | --- | --- |
| IMAP | `imap.gmail.com` | 993 | TLS |
| SMTP | `smtp.gmail.com` | 465 | TLS |

User name: your full address.

1. Turn on **2-Step Verification** for your Google account (Google account → Security).
2. Open Google account → Security → **App passwords** (search "App passwords" in the account
   settings if you do not see it).
3. Name it "Lavandar", create it, and copy the 16-letter password (spaces do not matter).
4. Paste it into Lavandar.

In Gmail's own settings, IMAP is always on now. Gmail's labels appear as Lavandar labels; Gmail's
**All Mail** is used as the Done/Archive folder, and Lavandar does not upload sent mail again
(Gmail keeps its own copy). Google Workspace admins can switch app passwords off for their
organisation: then you need OAuth sign-in through a provider plugin.

### Outlook.com, Hotmail, Live and Microsoft 365

| | Server | Port | Security |
| --- | --- | --- | --- |
| IMAP | `outlook.office365.com` | 993 | TLS |
| SMTP | `smtp.office365.com` | 587 | STARTTLS |

Microsoft has turned off password sign-in for mail apps on most personal accounts and many
work accounts. Use **Sign in with Microsoft** from a provider plugin when your admin has
installed one. If your account still allows app passwords: Microsoft account → Security →
Advanced security options → **App passwords** (needs two-step verification), then paste it in.

### iCloud Mail

| | Server | Port | Security |
| --- | --- | --- | --- |
| IMAP | `imap.mail.me.com` | 993 | TLS |
| SMTP | `smtp.mail.me.com` | 587 | STARTTLS |

User name: your iCloud address (`name@icloud.com`, also for `@me.com` and `@mac.com`).

1. Sign in at the Apple Account website with two-factor authentication on.
2. Open **Sign-In and Security → App-Specific Passwords**, add one called "Lavandar".
3. Copy it (four groups of four letters) into Lavandar.

### Fastmail

| | Server | Port | Security |
| --- | --- | --- | --- |
| IMAP | `imap.fastmail.com` | 993 | TLS |
| SMTP | `smtp.fastmail.com` | 465 | TLS |

In Fastmail: Settings → **Privacy & Security → Manage app passwords and access** → New app
password. Choose access to **IMAP and SMTP** (mail), name it "Lavandar", and copy it.
Aliases and your own domains work as sender addresses if Fastmail lets you send from them.

### Yahoo Mail

| | Server | Port | Security |
| --- | --- | --- | --- |
| IMAP | `imap.mail.yahoo.com` | 993 | TLS |
| SMTP | `smtp.mail.yahoo.com` | 465 | TLS |

Yahoo account → **Account security → Generate app password** (or "Other ways to sign in").
Name it "Lavandar" and copy it.

### Proton Mail

Proton encrypts mail so that only its own apps can read it. Run **Proton Mail Bridge** on the same
computer as Lavandar and use the values the Bridge shows (normally IMAP `127.0.0.1:1143` and SMTP
`127.0.0.1:1025`, STARTTLS, with the Bridge's own password, not your Proton password).

### Any other provider

Type the address and Lavandar tries, in order:

1. the provider plugins installed on your server, for the domains they say they handle;
2. its built-in list (the providers above);
3. the provider's published settings (`autoconfig.<domain>`, the same files Thunderbird uses);
4. DNS service records (`_imaps._tcp`, `_submission._tcp`);
5. a guess: `imap.<domain>` on 993 and `smtp.<domain>` on 465.

If none fits, open **Set up by hand** and copy the values from your provider's help pages. Rules of
thumb: IMAP is 993 with TLS; SMTP is 465 with TLS or 587 with STARTTLS; the user name is almost
always the full address. Choose **None** for security only for a server on your own machine or
network (like Proton Mail Bridge): otherwise your password would travel unencrypted.

## What Lavandar does in your account

- **Reads** every folder and keeps a copy of headers, text and attachments on your server, so
  search is instant.
- **Mirrors back** what you do, so other mail apps stay in step: Done moves to Archive (or Gmail's All
  Mail), read/unread and star use the normal flags, Spam and Trash move to those folders, labels
  that mirror a folder move the mail there.
- **Keeps to itself** what IMAP has no word for: pinning, snoozing, reminders, bundles and highlights.
- **Sends** through the account's SMTP server and files a copy in its Sent folder.
- **Never deletes** anything on the provider unless you choose **Delete forever** or empty Trash.
  Removing an account from Lavandar deletes only Lavandar's copy.

## Account settings

Each account has a **label** ("Personal", "Work") that is shown everywhere instead of the
provider's name, a **colour** for its dot in the unified inbox, a **display name** for mail you send,
its own signatures, and a switch to pause syncing. **Sync now** (or `lavandar account sync`) asks
for new mail at once; normally new mail arrives within seconds through IMAP IDLE, or every two
minutes on servers without it.

If a provider stops accepting the password (you changed it, revoked the app password, or the token
expired), the account shows **Sign in again** and nothing else changes: your mail is still there,
and Lavandar never shows an empty inbox for an account it cannot reach.
