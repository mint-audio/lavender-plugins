# Keyboard shortcuts

Lavandar in the browser and on Windows can be driven entirely from the keyboard. The keys are the
ones Gmail uses wherever Gmail has one, so your fingers already know most of them. Press
<kbd>?</kbd> anywhere to see this list in the app.

Shortcuts are on by default; switch them off in **Settings → General → Keyboard shortcuts**. They
never fire while you are typing in a field, except the ones with <kbd>Ctrl</kbd> (<kbd>⌘</kbd> on a
Mac) and <kbd>Esc</kbd>. Two-key shortcuts like <kbd>g</kbd> <kbd>i</kbd> are pressed one after the other, not together.

## Anywhere

| Keys | Does |
| --- | --- |
| <kbd>c</kbd> | Compose |
| <kbd>/</kbd> | Search |
| <kbd>?</kbd> | Show the shortcuts |
| <kbd>z</kbd> | Undo the last action |

## Go to

| Keys | Place |
| --- | --- |
| <kbd>g</kbd> <kbd>i</kbd> | Inbox |
| <kbd>g</kbd> <kbd>p</kbd> | Pinned |
| <kbd>g</kbd> <kbd>b</kbd> | Snoozed |
| <kbd>g</kbd> <kbd>e</kbd> | Done |
| <kbd>g</kbd> <kbd>s</kbd> | Starred |
| <kbd>g</kbd> <kbd>t</kbd> | Sent |
| <kbd>g</kbd> <kbd>d</kbd> | Drafts |
| <kbd>g</kbd> <kbd>a</kbd> | All mail |
| <kbd>g</kbd> <kbd>c</kbd> | Contacts |
| <kbd>g</kbd> <kbd>,</kbd> | Settings |

## In a list

| Keys | Does |
| --- | --- |
| <kbd>j</kbd> / <kbd>k</kbd> | Next / previous conversation |
| <kbd>o</kbd> or <kbd>Enter</kbd> | Open (a bundle opens in place) |
| <kbd>x</kbd> | Select the conversation |
| <kbd>*</kbd> <kbd>a</kbd> | Select all |
| <kbd>*</kbd> <kbd>n</kbd> | Select none |
| <kbd>Shift</kbd>+<kbd>s</kbd> | **Sweep**: mark every unpinned conversation here done |

## On a conversation

These work on the open conversation, or on the one under the cursor in a list.

| Keys | Does |
| --- | --- |
| <kbd>e</kbd> or <kbd>y</kbd> | **Done** |
| <kbd>Shift</kbd>+<kbd>e</kbd> | Move back to the inbox |
| <kbd>b</kbd> | **Snooze…** |
| <kbd>Shift</kbd>+<kbd>b</kbd> | Remind me if no reply… |
| <kbd>p</kbd> | Pin / unpin |
| <kbd>s</kbd> | Star / unstar |
| <kbd>r</kbd> | Reply |
| <kbd>a</kbd> | Reply all |
| <kbd>f</kbd> | Forward |
| <kbd>l</kbd> | Labels… |
| <kbd>v</kbd> | Move to folder… |
| <kbd>m</kbd> | Mute / unmute |
| <kbd>Shift</kbd>+<kbd>i</kbd> | Mark read |
| <kbd>Shift</kbd>+<kbd>u</kbd> | Mark unread |
| <kbd>#</kbd> | Delete (to Trash) |
| <kbd>!</kbd> | Report spam |
| <kbd>n</kbd> / <kbd>Shift</kbd>+<kbd>n</kbd> | Next / previous message in the conversation |
| <kbd>Ctrl</kbd>+<kbd>p</kbd> | Print |
| <kbd>u</kbd> or <kbd>Esc</kbd> | Back to the list |

Every action shows a toast with **Undo** for a few seconds; <kbd>z</kbd> undoes it for up to 30 seconds.

## While writing

| Keys | Does |
| --- | --- |
| <kbd>Ctrl</kbd>+<kbd>Enter</kbd> | Send |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd> | Schedule send… |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>c</kbd> | Add Cc |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>b</kbd> | Add Bcc |
| <kbd>Ctrl</kbd>+<kbd>k</kbd> | Insert a link |
| <kbd>Ctrl</kbd>+<kbd>b</kbd> / <kbd>i</kbd> / <kbd>u</kbd> | Bold / italic / underline |
| <kbd>Esc</kbd> | Close (the draft is kept) |

On a Mac, use <kbd>⌘</kbd> wherever this page says <kbd>Ctrl</kbd>.

## On the phone

The phone has no shortcuts; it has swipes. By default, swipe a conversation **right for Done** and
**left for Snooze**. Change either side in **Settings → Swipes** (Done, Snooze, Archive, Delete,
Pin, Mark read or nothing).

## For developers

The list lives in `packages/client/src/shortcuts.ts` (`SHORTCUTS`) and is the one the apps use; the
actions it names are the entries of `THREAD_ACTIONS` in `packages/client/src/thread-menu.ts`
([CONTRACTS.md §7](../CONTRACTS.md#7-thread-menu-shortcuts-icons)). Change a key there and every app follows.
