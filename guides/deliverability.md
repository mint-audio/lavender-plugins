# Deliverability: keeping your mail out of spam

Whether your mail reaches someone's inbox depends mostly on one question their server asks: *did
this domain really send it?* Your domain answers with three DNS records. Lavender checks them for each
of your addresses and keeps its own outgoing mail clean.

> [!NOTE]
> The deliverability screen in the apps, which shows these checks for each address with the exact
> record to copy, is **coming soon**. The checks themselves are in the server today.

## The three records

| Record | What it says | Where it lives |
| --- | --- | --- |
| **SPF** | Which servers may send mail for your domain | a `TXT` record on the domain itself, starting `v=spf1` |
| **DKIM** | The public key that checks the signature on each message | a `TXT` or `CNAME` record at `<selector>._domainkey` |
| **DMARC** | What receivers should do with mail that fails the other two | a `TXT` record at `_dmarc`, starting `v=DMARC1` |

For an address at a big provider (Gmail, Outlook, iCloud and so on) the provider looks after all
three, and there is nothing for you to do. For an address on **your own domain**, sent through any
provider, Lavender works out which records are missing or wrong and gives you each one exactly:
its kind, its name and its value, with a sentence on why. **Lavender never changes your DNS itself.**

A typical DMARC record to start with:

```
_dmarc   TXT   v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.example
```

## What Lavender does for every message you send

- It sends only from your account's own address or from aliases you have verified, never from an
  address you haven't proved is yours.
- It writes clean, standard mail: a Message-ID on your own domain, a plain-text part beside the
  formatted one, and no tracking or mail-program headers.
- It does not add an unsubscribe header to personal mail.
- With the [spam filter](../../plugins/lavender-spam/) installed, it can also look at a message
  before you send it the way a receiver's filter would, and tell you what might look suspicious.
  It only gives advice; it never stops you sending.

## When mail still lands in spam

1. Check the three records above. DMARC with `p=none` is a fine start; move to `quarantine` once
   everything passes.
2. Send from the address people expect. A new domain has no reputation yet: start with people who
   know you and will reply.
3. Avoid link shorteners and large images with little text.
