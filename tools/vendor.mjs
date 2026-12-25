// Copies what the site needs from a Lavandar checkout into this repository, so that `node build.mjs`
// itself needs nothing but Node.js 22 and this repository stays free of the app's source:
//   LAVANDAR_SRC=~/lavandar node tools/vendor.mjs
// - Icons: Phosphor (MIT), the one family the apps use, in the weights the site draws (bold,
//   regular, fill, duotone), plus Lavandar's own glyphs (Done, Sweep, Bundles, Inbox Zero) from
//   packages/client/src/icons.ts, drawn the same way the apps draw them. → icons.mjs
// - Colours: THEMES, IRIS, TINTS, PALETTE, WARM and BUNDLE_LOOK from packages/client/src/colors.ts. → colors.mjs
// - The browser setup (steps, labels, access choices, its time) from apps/web/src/onboarding. → lib/setup-flow.json
// - The user docs (docs/*.md) and the brand art (assets/brand). → docs/, brand/
// - Font: Figtree (SIL OFL 1.1). → fonts/
// Needs Node.js ≥ 22.18 (it reads the TypeScript sources with type stripping).
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const site = join(import.meta.dirname, "..");
const root = process.env.LAVANDAR_SRC;
if (!root) throw new Error("set LAVANDAR_SRC to a Lavandar checkout");
const modules = join(root, "node_modules");
const client = join(root, "packages/client/src");
const { ICONS, GLYPHS, glyphParts, GLYPH_STROKE } = await import(pathToFileURL(join(client, "icons.ts")).href);
const colors = await import(pathToFileURL(join(client, "colors.ts")).href);

// Names from the app's vocabulary (ICONS) are used as they are; these are the site's own extras.
const EXTRA = {
  phone: "DeviceMobile", desktop: "Desktop", laptop: "Laptop", terminal: "TerminalWindow", shield: "ShieldCheck",
  server: "HardDrives", arrowRight: "ArrowRight", arrowUpRight: "ArrowUpRight", tunnel: "CloudArrowUp", key: "Key",
  wand: "MagicWand", truck: "Truck", lightning: "Lightning", envelope: "Envelope", house: "House", rocket: "Rocket",
  plugs: "PlugsConnected", browser: "Browser", windows: "WindowsLogo", linux: "LinuxLogo", listChecks: "ListChecks",
  book: "BookOpen", lifebuoy: "Lifebuoy", users: "Users", at: "At", network: "Network", translate: "Translate",
  calendarDots: "CalendarDots", wifi: "WifiHigh", qr: "QrCode",
  mailbox: "Mailbox", trayDown: "TrayArrowDown", seal: "SealCheck", gauge: "Gauge", flower: "Flower", paw: "PawPrint",
  brush: "PaintBrush", fingerprint: "Fingerprint", brain: "Brain", funnel: "Funnel", plant: "Plant", stack: "Stack",
  github: "GithubLogo", cursorClick: "CursorClick", hourglass: "HourglassMedium", smiley: "Smiley", gift: "Gift",
};
const WEIGHTS = ["bold", "regular", "fill", "duotone"];

// Phosphor's defs are React fragments: render them to SVG children without React DOM.
const attr = (k, v) => `${k === "className" ? "class" : k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}="${v}"`;
function toSvg(node) {
  if (node == null || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map(toSvg).join("");
  if (typeof node !== "object") return String(node);
  const { children, ...props } = node.props ?? {};
  if (typeof node.type !== "string") return toSvg(children); // Fragment
  return `<${node.type} ${Object.entries(props).map(([k, v]) => attr(k, v)).join(" ")}/>`;
}
async function phosphor(name) {
  const defs = (await import(pathToFileURL(join(modules, "@phosphor-icons/react/dist/defs", `${name}.es.js`)).href)).default;
  return Object.fromEntries(WEIGHTS.map(w => [w, toSvg(defs.get(w))]));
}
function glyph(name) {
  const out = {};
  for (const w of WEIGHTS) {
    const parts = glyphParts(name, w), sw = GLYPH_STROKE[w === "fill" ? "regular" : w], rot = GLYPHS[name].rotate;
    const turn = p => (p.rotate && rot ? ` transform="rotate(${rot} 128 128)"` : "");
    const cuts = parts.filter(p => p.paint === "cut");
    const mask = cuts.length ? `<mask id="lv-${name}-k" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256"><rect width="256" height="256" fill="#fff"/>${cuts.map(p => `<path d="${p.d}" fill="none" stroke="#000" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${turn(p)}/>`).join("")}</mask>` : "";
    const body = parts.filter(p => p.paint !== "cut").map(p => {
      const knock = p.knock && cuts.length ? ` mask="url(#lv-${name}-k)"` : "";
      if (p.paint === "stroke") return `<path d="${p.d}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${turn(p)}${knock}/>`;
      return `<path d="${p.d}" fill="currentColor"${p.paint === "faint" ? ' opacity="0.2"' : ""}${turn(p)}${knock}/>`;
    }).join("");
    out[w] = mask + body;
  }
  return out;
}

const icons = {};
for (const [name, def] of Object.entries(ICONS)) icons[name] = def.glyph ? glyph(def.glyph) : await phosphor(def.phosphor);
for (const [name, ph] of Object.entries(EXTRA)) icons[name] = await phosphor(ph);
await writeFile(join(site, "icons.mjs"), `// Generated by tools/vendor.mjs from Phosphor (MIT, https://phosphoricons.com) and Lavandar's own glyphs\n// (packages/client/src/icons.ts). Do not edit. 256-unit grid; weights: ${WEIGHTS.join(", ")}.\nexport const ICONS = ${JSON.stringify(icons)};\n`);

const { THEMES, IRIS, TINTS, PALETTE, WARM, INK, PALETTE_DEEP, BUNDLE_LOOK } = colors;
await writeFile(join(site, "colors.mjs"), `// Generated by tools/vendor.mjs from packages/client/src/colors.ts. Do not edit.\n${Object.entries({ THEMES, IRIS, TINTS, PALETTE, WARM, INK, PALETTE_DEEP, BUNDLE_LOOK }).map(([k, v]) => `export const ${k} = ${JSON.stringify(v)};`).join("\n")}\n`);

await copyFile(join(modules, "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2"), join(site, "fonts/figtree.woff2"));
await copyFile(join(modules, "@fontsource-variable/figtree/LICENSE"), join(site, "fonts/OFL.txt")).catch(() => {});

// The browser setup, read from the web app's own source. Stops if it can't be found.
const onboarding = file => readFile(join(root, "apps/web/src/onboarding", file), "utf8");
function found(text, re, what) {
  const m = text.match(re);
  if (!m) throw new Error(`can't find ${what} in apps/web/src/onboarding: update tools/vendor.mjs`);
  return m;
}
{
  const flow = await onboarding("Onboarding.tsx"), access = await onboarding("access.tsx"), steps = await onboarding("steps.tsx");
  const order = [...found(flow, /const FULL: FlowStep\[\] = \[([^\]]+)\]/, "the step list (FULL)")[1].matchAll(/"([a-z]+)"/g)].map(m => m[1]);
  const labels = Object.fromEntries([...found(flow, /const LABELS[^=]*= \{([^}]+)\}/, "the step labels (LABELS)")[1].matchAll(/(\w+): "([^"]+)"/g)].map(m => [m[1], m[2]]));
  const choicesSrc = found(access, /const CHOICES\b[\s\S]*?\}\[\] = \[([\s\S]*?)\n\];/, "the access choices (CHOICES)")[1];
  const choices = [...choicesSrc.matchAll(/\{ id: "(\w+)", icon: "(\w+)", tint: "(\w+)", title: "([^"]+)"(?:, badge: "([^"]+)")?/g)].map(([, id, ic, tint, title, badge]) => ({ id, icon: ic, tint, title, ...(badge ? { badge } : {}) }));
  const heading = found(access, /<StepHead title="([^"]+)"/, "the access step's heading")[1];
  const minutes = found(steps, /It takes about ([a-z]+) minutes/, "the welcome step's time")[1];
  if (!order.includes("access") || order.some(s => !labels[s]) || choices.length < 2) throw new Error("the setup flow in apps/web looks different: update tools/vendor.mjs");
  await writeFile(join(site, "lib/setup-flow.json"), JSON.stringify({ steps: order.map(id => ({ id, label: labels[id] })), choices, heading, minutes }, null, 1) + "\n");
}

// Docs and brand art.
// Example setup codes become a pattern, so nothing here looks like a real code.
const SETUP_CODE = /\b(?=[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b)(?=\S*\d)[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}\b/g;
for (const f of (await readdir(join(root, "docs"))).filter(f => f.endsWith(".md"))) await writeFile(join(site, "docs", f), (await readFile(join(root, "docs", f), "utf8")).replace(SETUP_CODE, "XXXX-XXXX-XXXX"));
for (const f of ["favicon.ico", "icon.svg", "mark.svg", "mono.svg"]) await copyFile(join(root, "assets/brand", f), join(site, "brand", f));
await mkdir(join(site, "brand/png"), { recursive: true });
for (const n of [180, 192, 512]) await copyFile(join(root, "assets/brand/png", `icon-${n}.png`), join(site, "brand/png", `icon-${n}.png`));
console.log(`${Object.keys(icons).length} icons, the colours, the setup flow, the docs, the brand art and the font are in ${site}`);
