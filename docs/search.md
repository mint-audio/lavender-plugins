# Searching your mail

Press <kbd>/</kbd> (or tap Search on the phone) and type. Results come as you type, across every
account, with people, labels and recent searches suggested under the field. Plain words find mail
that contains them anywhere: sender, recipients, subject, text and attachment names. Add
**operators** to narrow it down. The same grammar is used by [rules](#rules) and by plugins.

## Quick examples

| You type | You get |
| --- | --- |
| `invoice` | everything that says "invoice" (also "invoices" while you are still typing) |
| `from:maya has:attachment` | mail from Maya with files attached |
| `"garden club" after:2027/01/01` | the exact phrase, since New Year |
| `is:unread -bundle:promotions` | unread mail that is not a promotion |
| `has:package newer_than:7d` | parcels from the past week |
| `from:@airline.example OR from:@rail.example` | mail from either company |
| `in:anywhere label:taxes filename:pdf` | PDFs labelled Taxes, also in Spam and Trash |
| `to:me larger:5M before:2026-06-01` | big mail sent to you before June 2026 |

## The grammar

Words are combined with AND: every term has to match. Case does not matter, and accents are
ignored (`cafe` finds "café").

| Syntax | Means |
| --- | --- |
| `word` | full text; the last word you type also matches as a prefix |
| `"exact phrase"` | these words in this order |
| `-term` | NOT: leaves out what `term` matches; works with any term (`-from:me`, `-"weekly digest"`) |
| `a OR b`, `{a b}` | either one (`OR` in capitals; braces hold a list of alternatives) |
| `from:` `to:` `cc:` `bcc:` | address or name contains the value: `from:maya`, `to:robin@lavender.example` |
| `from:me`, `to:me` | your own addresses (all your accounts) |
| `from:@domain.example` | anyone at that domain |
| `subject:word`, `subject:"two words"` | in the subject only |
| `label:name`, `label:"Trips/2027"` | has the label; a parent label includes its children |
| `in:` | where it is: `inbox`, `done`, `archive`, `sent`, `drafts`, `snoozed`, `pinned`, `spam`, `trash`, `anywhere` |
| `is:` | state: `unread`, `read`, `starred`, `pinned`, `snoozed`, `done`, `muted`, `important` (written by a person, not bundled), `vip` |
| `has:` | contents: `attachment`, `link`, `highlight`, and each highlight kind: `package`, `trip`, `receipt`, `bill`, `event`, `code` |
| `filename:` | attachment name or extension: `filename:pdf`, `filename:report.pdf` |
| `bundle:` | `updates`, `promotions`, `social`, `finance`, `travel`, `purchases`, `forums`, `low_priority` |
| `account:` | one of your accounts, by its label or address: `account:work` |
| `before:` `after:` | dates as `2027/01/31` or `2027-01-31`, in your time zone. `before` is strictly before that day; `after` includes that day |
| `older_than:` `newer_than:` | age: `2d` days, `3w` weeks, `6m` months, `1y` years |
| `larger:` `smaller:` | message size: `5M`, `200K` (bytes when no unit) |
| `list:` | mailing list id contains: `list:news.example` |

Without an `in:` operator, Spam and Trash are left out. Add `in:anywhere` to include them.

A few things are forgiving on purpose:

- An operator Lavandar does not know (`foo:bar`) is searched as the plain text `foo:bar`.
- A search never fails: if something does not make sense (an unclosed quote, a bad date), the rest
  is searched as text.
- `OR` binds tighter than the AND between terms: `from:maya OR from:jun invoice` means
  "(from Maya or from Jun) and says invoice".

## How results are ordered

With words in the search, the best matches come first, nudged towards recent mail. With only
operators (`from:maya is:unread`) the newest comes first. Search looks at whole conversations: a
thread matches when any of its messages does.

Your last 20 searches are kept on your server so you can pick them again.

## Rules

**Settings → Rules** runs searches automatically on new mail. A rule is a search plus what to do:
add a label, move to a bundle, mark read, star, pin, mark done, archive, snooze for some hours,
mute, or send to Spam/Trash. For
example `from:@garden-club.example` → label **Garden club**. Rules run on every new message, in
the order you put them, before the message is sorted into a bundle; **Run now** applies one to the mail you already have.

The quickest way to make one: open a conversation, choose **⋯ → Filter messages like this…**, and
Lavandar starts a rule with the sender filled in.

## For developers

The parser is `lavandar_mail::search::parse(input, now, tz_offset_minutes)` and returns a
`SearchQuery` (`packages/client/src/types.ts`). The API is `GET /api/search?q=` and
`GET /api/search/suggest?q=`; the normative grammar is [CONTRACTS.md §4](../CONTRACTS.md#4-search-grammar).
