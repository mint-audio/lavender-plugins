// A small Markdown renderer for Lavender's own docs: headings, paragraphs, lists, tables, fenced
// code, block quotes and callouts (> [!NOTE] / [!TIP] / [!WARNING]), inline code, bold, italics, links and the few HTML tags the docs use (<kbd>).
// It is not a general Markdown engine; it only has to render docs/*.md well.

const esc = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const slug = text => text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[`*_]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");

/** Inline text. `link(href)` rewrites link targets (e.g. `cli.md` → `../cli/`); null drops the link. */
export function inline(text, link = href => href) {
  const codes = [];
  let out = text.replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`);
  out = esc(out)
    .replace(/&lt;(\/?)kbd&gt;/g, "<$1kbd>")
    .replace(/\\\|/g, "|")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const to = link(href.replace(/&amp;/g, "&"));
      return to == null ? label : `<a href="${esc(to)}">${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[i].replace(/\\\|/g, "|"))}</code>`);
}

const cells = row => row.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(cell => cell.trim());

/** Returns {html, title, headings: [{level, text, id}]}. */
export function render(markdown, { link, code = (text, lang) => `<pre><code>${esc(text)}</code></pre>`, icon = () => "" } = {}) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [], headings = [];
  let title = "", i = 0;
  const para = [];
  const flush = () => { if (para.length) html.push(`<p>${inline(para.join(" "), link)}</p>`); para.length = 0; };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush();
      const lang = line.slice(3).trim(), body = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) body.push(lines[i]);
      html.push(code(body.join("\n"), lang));
      i++; continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      flush();
      const level = h[1].length, text = h[2].trim(), id = slug(text);
      if (level === 1 && !title) { title = text.replace(/`/g, ""); html.push(`<h1>${inline(text, link)}</h1>`); }
      else { headings.push({ level, text: text.replace(/`/g, ""), id }); html.push(`<h${level} id="${id}">${inline(text, link)}</h${level}>`); }
      i++; continue;
    }
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      flush();
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && /^\s*\|/.test(lines[i]); i++) rows.push(cells(lines[i]));
      html.push(`<div class="table"><table><thead><tr>${head.map(c => `<th>${inline(c, link)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c, link)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      flush();
      const body = [];
      for (; i < lines.length && /^>\s?/.test(lines[i]); i++) body.push(lines[i].replace(/^>\s?/, ""));
      // GitHub-style callouts: "> [!NOTE]", "> [!TIP]", "> [!WARNING]".
      const kind = /^\[!(NOTE|TIP|WARNING)\]\s*$/.exec(body[0] ?? "")?.[1];
      if (kind) {
        const [cls, ic, label] = { NOTE: ["note", "info", "Note"], TIP: ["tip", "sparkle", "Tip"], WARNING: ["warn", "warning", "Careful"] }[kind];
        html.push(`<aside class="callout ${cls}">${icon(ic, 20, "fill")}<div><b>${label}</b>${render(body.slice(1).join("\n"), { link, code, icon }).html}</div></aside>`);
      } else html.push(`<blockquote>${render(body.join("\n"), { link, code, icon }).html}</blockquote>`);
      continue;
    }
    const item = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
    if (item) {
      flush();
      const ordered = /\d/.test(item[2]), items = [];
      for (; i < lines.length; i++) {
        const m = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[i]);
        if (m) items.push(m[3]);
        else if (/^\s{2,}\S/.test(lines[i]) && items.length) items[items.length - 1] += " " + lines[i].trim();
        else break;
      }
      const tag = ordered ? "ol" : "ul";
      html.push(`<${tag}>${items.map(t => `<li>${inline(t, link)}</li>`).join("")}</${tag}>`);
      continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line.trim());
    i++;
  }
  flush();
  return { html: html.join("\n"), title, headings };
}
