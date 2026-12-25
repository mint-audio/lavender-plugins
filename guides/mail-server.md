# Your own mail server

> [!NOTE]
> **Coming soon.** Lavender is growing a full mail server of its own. This page describes what is
> being built; until it ships, Lavender works with the mail accounts you already have (Gmail,
> Outlook, iCloud, Fastmail and any IMAP account).

Today Lavender is a mail app: it brings the accounts you already have into one inbox. Next, it will
also **be** the mail server for addresses on your own domain, such as `maya@okafor.example`:

- **Mailboxes on your domain** for you and the people you live or work with, plus aliases such as
  `hello@` that go to one of them.
- **The same inbox** as every other account: bundles, highlights, snooze, Done, search, plugins and the
  apps on phones and Windows.
- **Two ways in.** On a computer at home, mail can come in through **Cloudflare Email Routing**, with
  no ports to open; Lavender sets it up after you sign in to Cloudflare, the same way it sets up the
  [tunnel](cloudflare.md). On a server with its own public address, Lavender talks SMTP directly.
- **Deliverability built in.** The [SPF, DKIM and DMARC records](deliverability.md) for your domain,
  checked, with the exact fix when something is missing.
- **Old mail comes along.** Imports from `.mbox` files and other services are coming too.

This page will become a step-by-step guide when the server ships.
