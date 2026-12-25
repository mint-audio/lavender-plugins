# Using Lavandar

Lavandar puts all your email accounts in one calm inbox: Gmail, Outlook, iCloud, Fastmail, and any other IMAP account. It works the same in the browser, on your phone and on Windows. This guide covers the ideas first, then each device.

## The inbox is a to-do list

What's in your inbox is what you still have to deal with. When you've dealt with something, mark it **Done** (the check mark, or `e`). Done mail isn't deleted. It moves to **Done**, which is also your archive, and search still finds it. If someone replies, the conversation comes back.

- **Pin** (`p`) keeps a conversation at the top of the inbox. A sweep leaves pinned mail alone.
- **Snooze** (`b`) puts something away until later today, tomorrow, this weekend, next week, or a date you pick. When the time comes it returns to the top as unread. Snoozed mail waits under **Snoozed**.
- **Remind me** (`Shift+B`) on mail you sent brings the conversation back if nobody answers by a given time.
- Everything else is in the **⋯** menu on a conversation: reply, forward, labels, move, mute, spam, delete, print, show original, unsubscribe, and "filter mail like this". Web, phone and Windows share the same menu.

When the inbox is empty you'll see Inbox Zero, and it's worth a small celebration.

## Bundles: people first

Mail from people shows on its own. Mail sent by machines is gathered into **bundles**: Updates, Promotions, Social, Finance, Travel, Purchases, Forums and Low priority. Open a bundle, skim it, and **sweep** it (`Shift+S`) to mark everything in it Done except what you pinned.

- If something landed in the wrong bundle, use **Move to bundle** in the ⋯ menu. Choose "always for this sender" and Lavandar remembers.
- In **Settings → Bundles** you can turn a bundle off or have it arrive once a day or once a week instead of as mail comes in.

## Highlights

Lavandar finds the important part of some mail and shows it as a card:

- a parcel and where it is
- a flight or train and its times
- a receipt's total
- a bill and its due date
- an event, which you can add to your calendar
- a sign-in code, which you can copy

In the list, the first highlight shows as a small chip, so you often don't need to open the mail at all. Plugins can add more kinds of card.

## All your accounts

**Settings → Accounts → Add account** asks for your address and password, and works out the rest for most providers.

- Gmail, Outlook, iCloud and Yahoo may need an *app password*; see [accounts.md](accounts.md).
- Each account gets a colour, which shows next to its mail.
- When you reply, Lavandar sends from the address the mail came to.

**Sent**, **Drafts**, **Scheduled**, **Done**, **Spam** and **Trash** cover all accounts together. Every folder and label from your providers is in the side menu. Archiving, deleting, read and starred are copied back to your provider, so other mail apps stay in step.

## Writing

Press **Compose** (or `c`):

- Type a name and pick a contact.
- Format text, and drag files in to attach them.
- Each account can have its own signature (Settings → Signatures).
- Drafts are saved as you type, on every device.

Send with `Ctrl+Enter`. For a few seconds after sending you can **undo**. To send later, open the arrow next to Send and pick a time (`Ctrl+Shift+Enter`); scheduled mail waits under **Scheduled** until then.

## Finding things

Search (`/`) looks through everything as you type. You can narrow it down with operators:

| Example | Finds |
| --- | --- |
| `from:ada` | mail from anyone named or addressed "ada" |
| `to:me is:unread` | unread mail sent to you |
| `has:attachment before:2027-01-01` | mail with attachments, before New Year |
| `label:Trips subject:"boarding pass"` | in the Trips label, with those words in the subject |
| `in:done newer_than:7d` | done mail from the last week |

The full list is in [search.md](search.md).

## Keyboard

Shortcuts work like Gmail's:

| Keys | Do |
| --- | --- |
| `j` / `k` | move down / up |
| `o` | open |
| `e` | done |
| `r`, `a`, `f` | reply, reply all, forward |
| `g` then `i` | go to the inbox (other letters go elsewhere) |
| `?` | list every shortcut |

Turn them off in Settings if you don't want them. The full list is in [shortcuts.md](shortcuts.md).

## On your phone

On the phone Lavandar is brighter and swipeable:

- Swipe right for Done and left for Snooze. You can change both in Settings → Swipes.
- Notifications only come for mail from people, never for bundles or muted conversations.
- Tap the account switcher at the top to see one account at a time, or all of them together.

## On Windows

Get the installer from your Lavandar server: in the browser, go to **Settings → Apps**. The first time, Windows may say it doesn't know the publisher; choose **More info → Run anyway**. Lavandar installs for you alone and doesn't need an administrator.

- **Three panes.** In a wide window you see your labels, the list and the open conversation side by side. A narrow window switches to the phone layout.
- **The tray.** The Lavandar icon next to the clock gets a dot when there's unread mail, and the taskbar button shows how many (up to 9+). Closing the window keeps Lavandar running there, so mail keeps arriving. Right-click it to write a new message, check for mail, turn notifications on or off, or quit. To quit when you close the window, turn off **Keep running in the tray** in Settings.
- **Notifications.** New mail from people shows as a Windows notification, and clicking it opens the conversation. You won't get any while you're looking at Lavandar. Lots of mail at once becomes a single notification. Turn them off in the tray menu, in Settings, or with Windows' own Focus settings.
- **Email links.** To make `mailto:` links on web pages and in other programs open a new Lavandar message, go to **Settings → Windows → Make Lavandar my email app**. Windows then opens *Default apps*; pick **Lavandar** for **MAILTO**. Email links inside your mail always open in Lavandar.
- **New message from the taskbar.** Right-click Lavandar's taskbar button and choose **New message**.
- **Start with Windows.** You can turn this on in Settings; Lavandar then starts quietly in the tray.
- **Updates.** Lavandar asks your own server for new versions. It only installs one if it was signed by whoever built your copy, so a server can offer an update but can't fake one.
- **Your sign-in** on this computer is encrypted by Windows for your Windows account. Your mail passwords never leave the server.
- Zoom with `Ctrl` `+` / `Ctrl` `-` / `Ctrl+0`. Right-click a misspelt word for suggestions.

## Plugins

Plugins can add new kinds of account, smarter sorting, menu actions, cards, writing helpers and whole pages. Your server's admin installs them from signed sources. Before a plugin is installed, you're told what it will see, and it gets nothing else. Turn individual plugins on or off for yourself in **Settings → Plugins**.

## Privacy

Pictures in mail are blocked until you load them or trust the sender. They load through your server, so senders can't tell where you are or when you opened the mail. Nobody but you, and the plugins you allow, reads your mail.
