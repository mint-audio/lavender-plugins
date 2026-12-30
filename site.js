// Everything on the site works without this. It adds: things rising into view as you scroll, the
// copy buttons, the plugin search and kind filter, the light/dark switch on the home page, the
// "On this page" highlight in the docs, and the header's shadow once the page has scrolled.
const root = document.documentElement;

// ------------------------------------------------------------------ reveal on scroll
const shown = el => el.classList.add("in");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { shown(e.target); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  for (const el of document.querySelectorAll("[data-reveal]")) {
    // Already on screen at load: show at once (no flash of hidden content above the fold).
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) requestAnimationFrame(() => shown(el));
    else io.observe(el);
  }
} else for (const el of document.querySelectorAll("[data-reveal]")) shown(el);
root.classList.add("ready");

// ------------------------------------------------------------------ header
// Over a dark page head (home, plugins) the bar is dark; once the head has gone by it turns light.
const bar = document.querySelector(".bar");
const head = bar?.classList.contains("over") ? document.querySelector(".hero .aurora, .shop-head") : null;
const onScroll = () => {
  bar?.classList.toggle("scrolled", scrollY > 8);
  if (head) bar.classList.toggle("over", head.getBoundingClientRect().bottom > bar.offsetHeight / 2);
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

// ------------------------------------------------------------------ copy
document.addEventListener("click", async event => {
  const button = event.target.closest(".code button");
  if (!button) return;
  const code = button.parentElement.querySelector("code"), label = button.querySelector("span");
  try {
    await navigator.clipboard.writeText(code.textContent);
    label.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(code);
    label.textContent = "Selected";
  }
  button.classList.add("done");
  clearTimeout(button.t);
  button.t = setTimeout(() => { label.textContent = "Copy"; button.classList.remove("done"); }, 2200);
});

// ------------------------------------------------------------------ segmented controls
// Radio semantics: arrows move and choose, the thumb slides under the chosen one.
function segmented(group, onPick) {
  const buttons = [...group.querySelectorAll("button")], thumb = group.querySelector("i");
  const place = b => { if (thumb) { thumb.style.width = `${b.offsetWidth}px`; thumb.style.transform = `translateX(${b.offsetLeft}px)`; } };
  const pick = (b, focus) => {
    for (const x of buttons) { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; }
    place(b); if (focus) b.focus(); onPick(b);
  };
  buttons.forEach(b => {
    b.tabIndex = b.getAttribute("aria-checked") === "true" ? 0 : -1;
    b.addEventListener("click", () => pick(b));
    b.addEventListener("keydown", e => {
      const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!n) return;
      e.preventDefault();
      pick(buttons[(buttons.indexOf(b) + n + buttons.length) % buttons.length], true);
    });
  });
  const current = () => buttons.find(b => b.getAttribute("aria-checked") === "true") ?? buttons[0];
  requestAnimationFrame(() => { place(current()); group.classList.add("live"); });
  addEventListener("resize", () => place(current()));
  document.fonts?.ready.then(() => place(current()));
}

// The light/dark pictures of the app.
const duo = document.querySelector(".duo");
const showSeg = document.querySelector(".theme-show .seg");
if (duo && showSeg) {
  // Start on the picture that matches the reader's own theme.
  const own = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  for (const b of showSeg.querySelectorAll("button")) b.setAttribute("aria-checked", String(b.dataset.show === own));
  duo.dataset.scheme = own;
  segmented(showSeg, b => { duo.dataset.scheme = b.dataset.show; });
}

// The plugin list: words and kind.
const find = document.getElementById("find");
const kindSeg = document.querySelector(".finder .seg");
let kind = "";
function filter() {
  const wanted = (find?.value ?? "").trim().toLowerCase();
  let count = 0;
  for (const item of document.querySelectorAll(".item")) {
    item.hidden = !(item.textContent.toLowerCase().includes(wanted) && (!kind || item.dataset.kind === kind));
    count += !item.hidden;
  }
  for (const shelf of document.querySelectorAll(".shelf")) shelf.hidden = !shelf.querySelector(".item:not([hidden])");
  const shelfNav = document.querySelector(".shelfnav");
  if (shelfNav) shelfNav.hidden = !!wanted;
  const none = document.getElementById("none");
  if (none) none.hidden = count > 0;
  const clear = document.querySelector(".finder .clear");
  if (clear) clear.hidden = !find.value;
}
find?.addEventListener("input", filter);
find?.addEventListener("keydown", e => { if (e.key === "Escape" && find.value) { find.value = ""; filter(); } });
document.querySelector(".finder .clear")?.addEventListener("click", () => { find.value = ""; filter(); find.focus(); });
if (kindSeg) segmented(kindSeg, b => { kind = b.dataset.kind; filter(); });

// ------------------------------------------------------------------ docs: where am I
const toc = [...document.querySelectorAll(".dtoc a")];
if (toc.length) {
  const heads = toc.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  let queued = false;
  const spy = () => {
    queued = false;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const above = heads.filter(h => h.getBoundingClientRect().top < innerHeight * 0.3);
    const id = (atEnd ? heads.at(-1) : above.at(-1) ?? heads[0]).id;
    toc.forEach(a => a.classList.toggle("on", decodeURIComponent(a.hash.slice(1)) === id));
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
}

// ------------------------------------------------------------------ docs: keep the current page in view in the side list
const side = document.querySelector(".dside"), here = side?.querySelector("[aria-current]");
if (side && here && side.scrollWidth > side.clientWidth) side.scrollLeft = here.offsetLeft - (side.clientWidth - here.offsetWidth) / 2;
