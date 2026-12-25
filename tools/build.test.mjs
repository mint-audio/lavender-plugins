// node --test tools/  — builds the site into temporary folders with throwaway signed sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";

const build = join(import.meta.dirname, "..", "build.mjs");
const run = (signed, out) => execFileSync(process.execPath, [build, ...(signed ? [signed] : [])], { env: { ...process.env, SITE_OUT: out }, encoding: "utf8", stdio: "pipe" });
const out = () => join(mkdtempSync(join(tmpdir(), "lavender-site-out-")), "dist");

// A tiny zip writer (deflate), enough for a .lavenderplugin with plugin.json and bin/.
function crc32(buf) {
  let c = ~0;
  for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
}
function zip(files) {
  const locals = [], centrals = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text), packed = deflateRawSync(data), n = Buffer.from(name), crc = crc32(data);
    const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8); local.writeUInt32LE(crc, 14); local.writeUInt32LE(packed.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(n.length, 26);
    const central = Buffer.alloc(46); central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt16LE(8, 10); central.writeUInt32LE(crc, 16); central.writeUInt32LE(packed.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(n.length, 28); central.writeUInt32LE(offset, 42);
    locals.push(local, n, packed); centrals.push(central, n);
    offset += 30 + n.length + packed.length;
  }
  const dir = Buffer.concat(centrals), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(centrals.length / 2, 8); end.writeUInt16LE(centrals.length / 2, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, dir, end]);
}

const MANIFEST = { id: "parcels", version: "1.2.0", name: "Parcels", description: "Live tracking for package emails.", maker: "Test maker", resources: ["classify", "card"], receives: ["message"], protocol: 1, program: "parcels" };
function source({ tamper = false, badSig = false, manifest = MANIFEST } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "lavender-site-src-"));
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const key = publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("base64");
  const pkg = zip({ "plugin.json": JSON.stringify(manifest), "bin/parcels": "#!/bin/sh\n" });
  mkdirSync(join(dir, "parcels"));
  const file = "parcels/parcels-1.2.0-linux-x86_64.lavenderplugin";
  writeFileSync(join(dir, file), tamper ? Buffer.concat([pkg, Buffer.from("!")]) : pkg);
  const listing = { format: 1, name: "Test plugins", description: "", key, serial: 1, plugins: [{ id: "parcels", name: "Parcels", description: "", maker: "Test maker", icon: null, resources: ["classify", "card"], protocol: 1,
    versions: [{ version: "1.2.0", packages: { "linux-x86_64": { file, bytes: pkg.length, sha256: createHash("sha256").update(pkg).digest("hex") } } }] }] };
  const bytes = Buffer.from(JSON.stringify(listing, null, 2));
  writeFileSync(join(dir, "lavender-source.json"), bytes);
  writeFileSync(join(dir, "lavender-source.json.sig"), sign(null, badSig ? Buffer.concat([bytes, Buffer.from(" ")]) : bytes, privateKey).toString("base64"));
  const h = createHash("sha256").update(key).digest("hex");
  return { dir, key, fingerprint: `lav:${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}` };
}
const pagesIn = dir => readdirSync(dir, { recursive: true }).filter(f => f.endsWith(".html")).map(f => [f, readFileSync(join(dir, f), "utf8")]);

test("builds without a signed source", () => {
  const dist = out();
  const log = run(null, dist);
  assert.match(log, /colour pairs pass WCAG AA/);
  for (const file of ["index.html", "plugins/index.html", "docs/index.html", "docs/search/index.html", "docs/deliverability/index.html", "docs/mail-server/index.html", "404.html", "sitemap.xml", "robots.txt", ".nojekyll", "icons/mark.svg", "fonts/figtree.woff2"]) assert.ok(existsSync(join(dist, file)), file);
  assert.ok(!existsSync(join(dist, "lavender-source.json")));
  const home = readFileSync(join(dist, "index.html"), "utf8");
  assert.match(home, /Your own mail,/);
  assert.match(home, /id="setup"/);
  assert.doesNotMatch(home, /__UP__/);
  assert.match(readFileSync(join(dist, "plugins/index.html"), "utf8"), /The first plugins are on their way/);
});

test("every link is relative, so the site works under /lavender-plugins/ (404.html uses a base)", () => {
  const dist = out();
  run(source().dir, dist);
  for (const [file, html] of pagesIn(dist)) {
    const rooted = [...html.matchAll(/(?:href|src|srcset)="(\/[^"]*)"/g)].map(m => m[1]);
    if (file === "404.html") { assert.match(html, /<base href="\/lavender-plugins\/">/); continue; }
    assert.deepEqual(rooted, [], `${file} has links from the root`);
  }
});

test("publishes a correctly signed source at the root, with the plugin's own permissions", () => {
  const { dir, key, fingerprint } = source(), dist = out();
  run(dir, dist);
  assert.ok(existsSync(join(dist, "lavender-source.json.sig")));
  assert.equal(JSON.parse(readFileSync(join(dist, "lavender-source.json"), "utf8")).key, key);
  assert.ok(existsSync(join(dist, "parcels/parcels-1.2.0-linux-x86_64.lavenderplugin")));
  const shop = readFileSync(join(dist, "plugins/index.html"), "utf8");
  assert.ok(shop.includes(fingerprint));
  assert.ok(shop.includes("https://mint-audio.github.io/lavender-plugins/"));
  assert.match(shop, /Reads mail it works on/);
  const one = readFileSync(join(dist, "plugins/parcels/index.html"), "utf8");
  assert.match(one, /lavender plugin install parcels/);
  assert.match(one, /Linux on Intel and AMD/);
  assert.match(one, /Is sent the sender, subject and plain text/);
  assert.match(one, /Can sort incoming mail into bundles/);
});

test("refuses a listing whose signature does not match", () => {
  assert.throws(() => run(source({ badSig: true }).dir, out()), /does not match/);
});

test("refuses a package that is not the one that was signed", () => {
  assert.throws(() => run(source({ tamper: true }).dir, out()), /isn't the one that was signed/);
});

test("refuses a package whose plugin.json names another plugin", () => {
  assert.throws(() => run(source({ manifest: { ...MANIFEST, id: "other" } }).dir, out()), /plugin.json says "other"/);
});

test("stops when a permission has no sentence", () => {
  assert.throws(() => run(source({ manifest: { ...MANIFEST, resources: ["teleport"] } }).dir, out()), /no sentence for "resource:teleport"/);
});

test("nothing private ends up on the site", () => {
  const dist = out();
  run(source().dir, dist);
  for (const f of readdirSync(dist, { recursive: true })) {
    const path = join(dist, f);
    if (statSync(path).isDirectory() || /\.(png|ico|woff2|lavenderplugin)$/.test(f)) continue;
    const text = readFileSync(path, "utf8");
    assert.doesNotMatch(text, /PRIVATE KEY|\/home\/[a-z]/, f);
    assert.doesNotMatch(text.replaceAll("XXXX-XXXX-XXXX", ""), /\b(?=[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b)(?=\S*\d)[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b/, `${f} shows a setup code`);
  }
});

test("design: Phosphor icons, reveal motion, reduced motion, tokens from the app", () => {
  const dist = out();
  run(null, dist);
  const home = readFileSync(join(dist, "index.html"), "utf8");
  assert.match(home, /viewBox="0 0 256 256"/); // Phosphor grid
  assert.match(home, /data-reveal/);
  const css = readFileSync(join(dist, "site.css"), "utf8");
  assert.match(css, /--primary:#5b47e0/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /prefers-color-scheme:dark/);
});

test("colors.mjs and icons.mjs are up to date with the app (with LAVENDER_SRC)", async t => {
  const src = process.env.LAVENDER_SRC;
  if (!src) return t.skip("set LAVENDER_SRC to a Lavender checkout");
  const live = await import(join(src, "packages/client/src/colors.ts"));
  const copy = await import(new URL("../colors.mjs", import.meta.url));
  for (const name of ["THEMES", "IRIS", "TINTS", "PALETTE", "WARM", "INK", "BUNDLE_LOOK"]) assert.deepEqual(JSON.parse(JSON.stringify(live[name])), copy[name], `${name}: run tools/vendor.mjs`);
  const { ICONS } = await import(join(src, "packages/client/src/icons.ts"));
  const icons = (await import(new URL("../icons.mjs", import.meta.url))).ICONS;
  for (const name of Object.keys(ICONS)) assert.ok(icons[name], `icon ${name}: run tools/vendor.mjs`);
});
