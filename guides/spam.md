# Spam and phishing

Lavandar checks every new message for spam and phishing on your own server. Nothing about your mail
is sent anywhere to be checked, and what the filter learns stays on your server.

## Who decides

- **Lavandar checks who sent it.** For every incoming message it verifies DKIM, SPF, DMARC and ARC
  itself, and keeps the result with the message. A message that says it is from your bank but was
  not sent by your bank's domain is caught here.
- **A spam plugin scores it.** With the [Lavandar Spam Filter](../../plugins/lavandar-spam/) installed,
  each new message gets a verdict: *inbox*, *suspicious* (a warning above it) or *spam* (it moves to
  Spam, on your provider too). Without a spam plugin, your provider's Junk folder decides, as it
  always did.
- **Your contacts are safe.** Mail from someone you know or have marked as trusted never goes to
  Spam on its content alone. Only a forged message (its domain's DMARC policy says reject or
  quarantine) can.

## Why it went to Spam

A message that looks like spam or phishing shows a banner that says why, in plain words: for
example *"It says it's from Northbank, but northbank.example didn't send it"* or *"The link reads
northbank.example but goes somewhere else"*. Phishing also gets a warning not to sign in, pay or open
attachments.

## Teaching it

- **Report spam** (<kbd>!</kbd> on the web and Windows, or the ⋯ menu) moves the conversation to Spam
  and teaches the filter.
- **Not spam** moves it back to your inbox, teaches the filter, and trusts that sender from then on.
- The filter also learns from mail you move to your provider's Junk folder and from your replies.

> [!NOTE]
> The filter is a signed program plugin from [our source](../../plugins/). Install it from
> **Settings → Plugins** after adding the source.
