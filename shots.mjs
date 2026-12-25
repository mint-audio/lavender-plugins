// Retakes the screenshots of the real app that the site shows (shots/*.png), from a Lavender checkout:
//
//   LAVENDER_SRC=~/lavender node shots.mjs
//
// It builds the web app into a temporary folder, makes a throwaway database with
// scripts/dev-db.sh, starts lavenderd in demo mode (fictional mail only) on a private port, signs in
// as the demo user and photographs the inbox, a conversation, search and the snooze menu at
// desktop width, light and dark. The phone pictures are of the phone app (apps/mobile, exported for
// the web with `expo export`), served on the next port with /api passed through to the same server,
// at 390×844. Then it stops the server and drops the database. The demo user is set to en-GB, so
// both apps show the 24-hour clock the site's drawings use (lib/mock.mjs).
// Run it once the app looks right; `node build.mjs` uses whatever is in shots/ and falls
// back to the drawn pictures for any picture that is missing.
//
// Needs: a built lavenderd (`cargo build -p lavenderd`, or LAVENDERD=path), the dev PostgreSQL
// (`scripts/dev-db.sh start`), and Playwright with Chromium. Environment:
//   SHOTS_PORT        port for the demo server (default 18320)
//   SHOTS_WEB_DIST    use this built web app instead of building one
//   SHOTS_PHONE_DIST  use this web export of apps/mobile instead of exporting one
//   LAVENDERD         the lavenderd binary (default target/release, then target/debug)
//   PLAYWRIGHT        path to playwright-core (default: found in node_modules)
//   CHROME            Chromium executable (default: Playwright's own)
//   SHOTS_KEEP=1      leave the server and database running afterwards (prints how to stop them)
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync } from "node:fs";
import { mkdir, readFile, rm } from "node:fs/promises";
import { createServer, request } from "node:http";
import { tmpdir, homedir } from "node:os";
import { extname, join, normalize } from "node:path";

const here = import.meta.dirname, outDir = join(here, "shots");
const root = process.env.LAVENDER_SRC;
if (!root) throw new Error("set LAVENDER_SRC to a Lavender checkout (the app is built and run from there)");
const port = Number(process.env.SHOTS_PORT ?? 18320), base = `http://127.0.0.1:${port}`;
const db = `lavender_shots_${port}`;
const work = mkdtempSync(join(tmpdir(), "lavender-shots-"));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function findPlaywright() {
  if (process.env.PLAYWRIGHT) return process.env.PLAYWRIGHT;
  for (const dir of ["node_modules", "apps/mobile/node_modules", "apps/desktop/node_modules"]) {
    for (const name of ["playwright-core", "playwright"]) if (existsSync(join(root, dir, name, "index.mjs"))) return join(root, dir, name, "index.mjs");
  }
  throw new Error("Playwright isn't installed: `npm i -D playwright-core` somewhere, or set PLAYWRIGHT=/path/to/playwright-core/index.mjs");
}
function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), ".cache", "ms-playwright");
  const dirs = existsSync(cache) ? readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split("-")[1] - a.split("-")[1]) : [];
  for (const d of dirs) { const exe = join(cache, d, "chrome-linux64", "chrome"); if (existsSync(exe)) return exe; }
  return undefined; // Playwright's default
}
function findServer() {
  if (process.env.LAVENDERD) return process.env.LAVENDERD;
  for (const kind of ["release", "debug"]) { const exe = join(root, "target", kind, "lavenderd"); if (existsSync(exe)) return exe; }
  throw new Error("No lavenderd: run `cargo build -p lavenderd` first, or set LAVENDERD");
}

// ------------------------------------------------------------------ server
const devDb = (...args) => execFileSync(join(root, "scripts", "dev-db.sh"), args, { encoding: "utf8" }).trim();
let web = process.env.SHOTS_WEB_DIST;
if (!web) {
  web = join(work, "web");
  console.log("building the web app…");
  execFileSync(process.execPath, [join(root, "apps/web/scripts/build-static.mjs")], { env: { ...process.env, LAVENDER_STATIC_OUTPUT: web }, stdio: "inherit" });
}
let phone = process.env.SHOTS_PHONE_DIST;
if (!phone) {
  phone = join(work, "phone");
  console.log("exporting the phone app for the web…");
  execFileSync("npx", ["expo", "export", "--platform", "web", "--output-dir", phone], { cwd: join(root, "apps/mobile"), env: { ...process.env, CI: "1" }, stdio: "inherit" });
}
devDb("drop", db);
const url = devDb("create", db).split("\n").at(-1);
const server = spawn(findServer(), [], {
  env: { ...process.env, LAVENDER_DEMO: "1", LAVENDER_LISTEN: `127.0.0.1:${port}`, LAVENDER_DATABASE_URL: url, LAVENDER_DATA: join(work, "data"), LAVENDER_WEB_DIST: web, LAVENDER_PLUGINS: "0", LAVENDER_LOG: "warn" },
  stdio: ["ignore", "inherit", "inherit"],
});
// The phone app's web export on the next port, /api passed to lavenderd (one origin, as in
// apps/mobile/scripts/web-preview.mjs); any other path that isn't a file is the app (index.html).
const phonePort = port + 1, phoneBase = `http://127.0.0.1:${phonePort}`;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".ttf": "font/ttf", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
const phoneServer = createServer(async (req, res) => {
  if (req.url.startsWith("/api/")) {
    const headers = { ...req.headers, host: `127.0.0.1:${port}`, origin: base };
    delete headers.cookie; delete headers.referer;
    const up = request({ host: "127.0.0.1", port, path: req.url, method: req.method, headers }, r => { res.writeHead(r.statusCode ?? 502, r.headers); r.pipe(res); });
    up.on("error", () => { res.writeHead(502); res.end(); });
    req.pipe(up);
    return;
  }
  const path = normalize(decodeURIComponent(req.url.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  for (const file of [join(phone, path), join(phone, "index.html")]) {
    try { const body = await readFile(file); res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }); res.end(body); return; } catch {}
  }
  res.writeHead(404); res.end();
}).listen(phonePort, "127.0.0.1");
let stopped = false;
async function stop() {
  if (stopped) return; stopped = true;
  phoneServer.close();
  if (process.env.SHOTS_KEEP) { console.log(`left running: kill ${server.pid}; scripts/dev-db.sh drop ${db}`); return; }
  server.kill("SIGTERM");
  await new Promise(r => { server.once("exit", r); setTimeout(r, 5000); });
  try { devDb("drop", db); } catch {}
  await rm(work, { recursive: true, force: true });
}
process.on("SIGINT", () => stop().then(() => process.exit(130)));

async function ready() {
  for (let i = 0; i < 240; i++) {
    if (server.exitCode !== null) throw new Error("lavenderd stopped while starting");
    try { const r = await fetch(`${base}/api/status`); if (r.ok) return; } catch {}
    await sleep(500);
  }
  throw new Error("lavenderd did not start");
}

// ------------------------------------------------------------------ pictures
const SHOTS = [
  // name, path, viewport, what to do before the picture
  ["inbox", "/inbox", "desk"],
  ["thread", "/inbox", "desk", async page => { await page.locator("[data-thread]").filter({ hasNotText: /Promotions|Updates|Social|Purchases|Finance|Travel|Forums|Low priority/ }).first().click(); await sleep(900); }],
  ["search", "/inbox", "desk", async page => { await page.keyboard.press("/"); await page.keyboard.type("has:attachment", { delay: 30 }); await page.keyboard.press("Enter"); await sleep(1200); }],
  ["snooze", "/inbox", "desk", async page => { await page.locator("[data-thread]").first().click(); await sleep(700); await page.keyboard.press("b"); await sleep(700); }],
];
const VIEW = { desk: { width: 1280, height: 800, deviceScaleFactor: 2 }, phone: { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true } };

try {
  await ready();
  const { chromium } = await import(findPlaywright());
  const browser = await chromium.launch({ executablePath: findChrome() });
  await mkdir(outDir, { recursive: true });
  // Sign in once (sign-ins are rate-limited) and reuse the session for every picture.
  const first = await browser.newContext();
  const login = await first.request.post(`${base}/api/auth/login`, { data: { email: "demo@lavender.local", password: "lavender-demo" } });
  if (!login.ok()) throw new Error(`demo sign-in failed: ${login.status()}`);
  // Same clock as the site's drawings (lib/mock.mjs): 24-hour, en-GB, London.
  const prefs = await first.request.patch(`${base}/api/settings`, { data: { locale: "en-GB", timezone: "Europe/London" }, headers: { "x-lavender-csrf": "1" } });
  if (!prefs.ok()) throw new Error(`could not set the demo user's locale: ${prefs.status()}`);
  // The demo mail is seeded in the background: wait until the counts stop changing.
  let last = "", same = 0;
  for (let i = 0; i < 120 && same < 3; i++) {
    const me = await (await first.request.get(`${base}/api/me`)).json();
    const now = JSON.stringify(me.counts ?? me);
    same = now === last ? same + 1 : 0; last = now;
    await sleep(1500);
  }
  const storageState = await first.storageState();
  await first.close();
  for (const scheme of ["light", "dark"]) for (const [name, path, view, before] of SHOTS) {
    const { width, height, deviceScaleFactor } = VIEW[view];
    const context = await browser.newContext({ storageState, viewport: { width, height }, deviceScaleFactor, colorScheme: scheme, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London" });
    const page = await context.newPage();
    for (let i = 0; i < 60; i++) {
      await page.goto(base + path, { waitUntil: "networkidle" });
      if (await page.locator("[data-thread]").count() > 4) break;
      await sleep(1000);
    }
    await sleep(600);
    if (before) await before(page);
    await page.mouse.move(width - 2, height - 2); // no hover toolbars in the picture
    await sleep(300);
    const file = join(outDir, `${name}-${view}-${scheme}.png`);
    await page.screenshot({ path: file });
    console.log("took", file);
    await context.close();
  }

  // The phone app: sign in once through its own screen (it keeps a bearer token), then each scheme.
  const phoneView = { viewport: { width: VIEW.phone.width, height: VIEW.phone.height }, deviceScaleFactor: VIEW.phone.deviceScaleFactor, isMobile: true, hasTouch: true, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London" };
  const signIn = await browser.newContext(phoneView);
  const sp = await signIn.newPage();
  await sp.goto(phoneBase + "/", { waitUntil: "load" });
  await sp.getByLabel("Lavender server").waitFor({ timeout: 30000 });
  await sp.getByLabel("Lavender server").fill(phoneBase);
  await sp.getByLabel("Email").fill("demo@lavender.local");
  await sp.getByLabel("Password").fill("lavender-demo");
  await sp.getByRole("button", { name: "Sign in" }).click();
  await sp.getByText("Pinned", { exact: false }).first().waitFor({ timeout: 30000 });
  const phoneState = await signIn.storageState();
  await signIn.close();
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({ ...phoneView, storageState: phoneState, colorScheme: scheme });
    const page = await context.newPage();
    await page.goto(phoneBase + "/", { waitUntil: "networkidle" });
    await page.getByText("Pinned", { exact: false }).first().waitFor({ timeout: 30000 });
    await sleep(1500);
    const file = join(outDir, `inbox-phone-${scheme}.png`);
    await page.screenshot({ path: file });
    console.log("took", file);
    await context.close();
  }
  await browser.close();
} finally {
  await stop();
}
