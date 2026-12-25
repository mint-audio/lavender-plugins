# Lavender's site and plugins

The site of Lavender, the self-hosted mail app, and the place servers get Lavender's own plugins from:
**https://mint-audio.github.io/lavender-plugins/**

That address is a signed plugin source. In Lavender, as an administrator, open **Settings → Plugins**,
paste it under **Add a source**, and install what you like. Or on the server:

```sh
lavender plugin add-source https://mint-audio.github.io/lavender-plugins/
lavender plugin install lavender-spam
```

Lavender shows the source's key when you add it; the marketplace page prints the fingerprint it should have.

## Change the site

It needs only Node.js 22:

```sh
node build.mjs SIGNED          # SIGNED: a signed source folder (lavender-source.json, .sig, packages)
node --test tools/build.test.mjs
node tools/contrast.mjs        # WCAG AA for every colour pair the site draws (the build runs it too)
```

`build.mjs` fills `dist/` with the pages, the docs and, at its root, the signed source, checked file by
file: it stops if the signature or any package is not what was signed. Without a folder it uses
`./signed/` when there is one (gitignored), or builds the site with no plugins. Every link is relative,
so `dist/` works at any address; `404.html` gets a `<base>` from `SITE_URL`.

| File | What |
| --- | --- |
| `build.mjs` | the pages: home, marketplace, one page per plugin, docs, 404 |
| `site.css`, `site.js` | the looks, and the little that needs a script (reveal on scroll, copy buttons, the light/dark switch, plugin search, docs "on this page") |
| `features.mjs` | what is still **coming soon**: those parts get a badge until they ship. Delete a line when it has |
| `plugins.mjs` | what the site says about each plugin, and the sentence and chip for every permission. The build stops if a permission has no sentence |
| `lib/mock.mjs`, `lib/art.mjs` | the pictures drawn in HTML and CSS with the app's colours and icons; the people and domains in them are made up |
| `lib/markdown.mjs` | renders the docs, with `> [!NOTE]`, `[!TIP]` and `[!WARNING]` callouts |
| `lib/zip.mjs` | reads `plugin.json` out of each package, so a plugin's page shows the permissions its package asks for |
| `docs/` | the app's user docs (copied by `tools/vendor.mjs`; edit them in the app) |
| `guides/` | the site's own pages: spam, deliverability, your own mail server |
| `shots/` | screenshots of the real app with the demo mail, light and dark |
| `brand/`, `fonts/`, `colors.mjs`, `icons.mjs`, `lib/setup-flow.json` | copied from the app by `tools/vendor.mjs` |

Environment: `SITE_URL` (default `https://mint-audio.github.io/lavender-plugins/`), `LAVENDER_REPO`
(a public code address for links from the docs; none by default), `SITE_OUT` (default `dist`).

### From the app

```sh
LAVENDER_SRC=~/lavender node tools/vendor.mjs   # colours, icons, setup steps, docs, brand art, font
LAVENDER_SRC=~/lavender node shots.mjs          # retake shots/ from the app in demo mode
LAVENDER_SRC=~/lavender node --test tools/build.test.mjs   # also checks colors.mjs/icons.mjs are current
```

### Looking at it

```sh
node tools/look.mjs dist OUT [--only index,plugins] [--light|--dark] [--widths 1440,1024,390] [--slices]
```

serves `dist/` under `/lavender-plugins/` like GitHub Pages and photographs every page at 1440, 1024
and 390 px, light and dark. It reports sideways scrolling, missing files, script errors and anything that
did not reveal on scroll. It needs `playwright-core` (`PLAYWRIGHT=…/index.mjs`) and Chromium (`CHROME=…`).

## Publishing

`main` holds this source; `gh-pages` holds `dist/`. Plugins are signed in the private plugin
repository (never here: this repository holds no plugin source and no keys), then:

```sh
node build.mjs ~/path/to/signed
git worktree add /tmp/pages gh-pages && rsync -a --delete --exclude .git dist/ /tmp/pages/
git -C /tmp/pages add -A && git -C /tmp/pages commit -m "Site and plugins" && git -C /tmp/pages push
git worktree remove /tmp/pages
```

Everything here is public: no private source, keys, live addresses, setup codes or personal data.
`tools/build.test.mjs` fails if the built site contains a private key, a home folder path or a setup code.

The site is under the [MIT license](LICENSE), the font Figtree under the [SIL Open Font License](fonts/OFL.txt),
the icons are [Phosphor](https://phosphoricons.com) (MIT).
