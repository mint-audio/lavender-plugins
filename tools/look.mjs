// Photographs every page of a built site at 1440, 1024 and 390 px, light and dark, for a look-over.
//
//   node tools/look.mjs DIST OUT [--only index,plugins] [--light] [--base /lavandar-plugins/]
//
// It serves DIST on 127.0.0.1:$LOOK_PORT (default 19210) under BASE (default /lavandar-plugins/, like
// GitHub Pages), so relative links are tested the way they will be served. Needs playwright-core:
// PLAYWRIGHT=/path/to/playwright-core/index.mjs, CHROME=/path/to/chrome (both optional).
import { createServer } from "node:http";
import { readFile, readdir, stat, mkdir } from "node:fs/promises";
import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { extname, join } from "node:path";

const [dist, outDir] = process.argv.slice(2);
if (!dist || !outDir) throw new Error("usage: node tools/look.mjs DIST OUT [--only a,b] [--light]");
const flag = name => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const only = flag("--only")?.split(",");
const base = flag("--base") ?? "/lavandar-plugins/";
const schemes = process.argv.includes("--light") ? ["light"] : process.argv.includes("--dark") ? ["dark"] : ["light", "dark"];
const widths = (flag("--widths") ?? "1440,1024,390").split(",").map(Number);
const port = Number(process.env.LOOK_PORT ?? 19210);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".xml": "application/xml" };

const server = createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!path.startsWith(base)) { res.writeHead(404); res.end(await readFile(join(dist, "404.html"))); return; }
  path = join(dist, path.slice(base.length));
  try {
    if ((await stat(path)).isDirectory()) path = join(path, "index.html");
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(await readFile(path));
  } catch { res.writeHead(404, { "content-type": TYPES[".html"] }); res.end(await readFile(join(dist, "404.html"))); }
});
await new Promise(r => server.listen(port, "127.0.0.1", r));

async function pages(dir, at = "") {
  const out = [];
  for (const e of await readdir(join(dir, at), { withFileTypes: true })) {
    if (e.isDirectory()) out.push(...(await pages(dir, `${at}${e.name}/`)));
    else if (e.name === "index.html") out.push(at);
  }
  return out;
}
let list = (await pages(dist)).filter(p => !p.startsWith("web-plugins/")).sort();
list.push("404-test/");
if (only) list = list.filter(p => only.some(o => (o === "index" ? p === "" : p.startsWith(o))));

function findPlaywright() {
  if (process.env.PLAYWRIGHT) return process.env.PLAYWRIGHT;
  const local = join(import.meta.dirname, "..", "node_modules", "playwright-core", "index.mjs");
  if (existsSync(local)) return local;
  throw new Error("set PLAYWRIGHT=/path/to/playwright-core/index.mjs");
}
function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), ".cache", "ms-playwright");
  for (const d of existsSync(cache) ? readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort().reverse() : []) { const exe = join(cache, d, "chrome-linux64", "chrome"); if (existsSync(exe)) return exe; }
  return undefined;
}
const { chromium } = await import(findPlaywright());
const browser = await chromium.launch({ executablePath: findChrome() });
await mkdir(outDir, { recursive: true });
const problems = [];
try {
  for (const scheme of schemes) for (const width of widths) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on("console", m => { if (m.type() === "error" && !page.url().includes("404-test")) problems.push(`${m.text()} (${page.url()})`); });
    page.on("pageerror", e => problems.push(`${e.message} (${page.url()})`));
    page.on("response", r => { if (r.status() >= 400 && !r.url().includes("404-test")) problems.push(`${r.status()} ${r.url()} (from ${page.url()})`); });
    for (const at of list) {
      await page.goto(`http://127.0.0.1:${port}${base}${at}`, { waitUntil: "networkidle" });
      // Scroll through so everything that reveals on scroll has revealed, then back to the top.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: "instant" }); await new Promise(r => setTimeout(r, 60)); } scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 300)); });
      const missed = await page.evaluate(() => { const m = document.querySelectorAll("[data-reveal]:not(.in)").length; for (const el of document.querySelectorAll("[data-reveal]")) el.classList.add("in"); return m; });
      if (missed) problems.push(`${missed} not revealed by scrolling on ${at || "index"} at ${width} ${scheme}`);
      await page.waitForTimeout(900);
      const wide = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      if (wide[0] > wide[1] + 1) problems.push(`sideways scroll ${wide[0]} > ${wide[1]} on ${at || "index"} at ${width} ${scheme}`);
      const name = `${(at || "index").replace(/\/$/, "").replaceAll("/", "_")}-${width}-${scheme}.png`;
      if (process.argv.includes("--slices")) {
        // Screen-sized pictures down the page, as a reader sees them (easier to look at than one tall one).
        const [total, vh] = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
        for (let y = 0, n = 0; y < total; y += vh - 80, n++) {
          await page.evaluate(top => scrollTo({ top, behavior: "instant" }), y);
          await page.waitForTimeout(250);
          await page.screenshot({ path: join(outDir, name.replace(".png", `-s${String(n).padStart(2, "0")}.png`)) });
        }
      } else await page.screenshot({ path: join(outDir, name), fullPage: true });
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log(`${list.length} pages × ${widths.length} widths × ${schemes.length} schemes in ${outDir}`);
if (problems.length) { console.log([...new Set(problems)].join("\n")); process.exitCode = 1; }
