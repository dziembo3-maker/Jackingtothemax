// =========================================================
// Boulder-Datenbank – gemeinsame Bausteine für alle Seiten
// =========================================================
import { STYLE_GROUPS, ANGLES, GRADES, GRADE_SYSTEMS, gradeSystem, gradeLabel, tagLabel, groupLabel, angleLabel, ALIASES, IMPLIES } from "./taxonomy.js";
export { STYLE_GROUPS, ANGLES, GRADES, GRADE_SYSTEMS, gradeSystem, gradeLabel, tagLabel, groupLabel, angleLabel };

// Wandneigungen eines Eintrags (mehrere möglich, gespeichert als "platte,senkrecht")
export const anglesOf = e => (e.angle ? String(e.angle).split(",").filter(Boolean) : []);

// ---------- Gradsystem (Fb oder MS), wird pro Gerät gemerkt ----------
let gradeSys = "fb";
try { gradeSys = localStorage.getItem("gradeSys") === "ms" ? "ms" : "fb"; } catch {}
const sysListeners = new Set();
export const getGradeSys = () => gradeSys;
export function setGradeSys(s) {
  gradeSys = s === "ms" ? "ms" : "fb";
  try { localStorage.setItem("gradeSys", gradeSys); } catch {}
  sysListeners.forEach(fn => fn(gradeSys));
}
export const onGradeSys = fn => sysListeners.add(fn);
// Umschalter "Fb | MS"
export function gradeSysToggle(root) {
  const draw = () => {
    root.innerHTML = `<div class="chips sys">${[["fb", "Fb"], ["ms", "MS"]].map(([k, l]) =>
      `<button type="button" class="chip" data-sys="${k}" aria-pressed="${gradeSys === k}">${l}</button>`).join("")}</div>`;
  };
  root.addEventListener("click", ev => { const b = ev.target.closest("[data-sys]"); if (b) setGradeSys(b.dataset.sys); });
  draw(); onGradeSys(draw);
}

export const lang = () => (window.JTTM && window.JTTM.lang) || "en";
export const t = (k, vars) => {
  let s = window.JTTM ? window.JTTM.t(k) : k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace("{" + a + "}", b);
  return s;
};
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);

export async function api(path, opts = {}) {
  const r = await fetch("/api" + path, {
    method: opts.method || "GET",
    headers: opts.body ? { "content-type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "same-origin"
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.error || r.status); e.status = r.status; throw e; }
  return data;
}

let mePromise;
export const me = () => (mePromise ||= api("/me").then(d => d.user).catch(() => null));

// Wiederholt rendern, wenn die Sprache wechselt
export function onLang(fn) { document.addEventListener("langchange", fn); }

// ---------- Kopf mit Navigation ----------
export async function renderHead(active) {
  const u = await me();
  const head = $("#b-head");
  const draw = () => {
    head.innerHTML = `
      <h1>${esc(t("b_title"))}</h1>
      ${u ? `<span class="hello">${esc(t("b_hello", { n: u.name }))} · <a href="#" id="b-logout">${esc(t("b_logout"))}</a></span>` : ""}
      <nav class="b-nav">
        <a href="/boulder"${active === "list" ? ' aria-current="page"' : ""}>${esc(t("b_list"))}</a>
        <a href="/boulder/random"${active === "random" ? ' aria-current="page"' : ""}>${esc(t("b_random"))}</a>
        ${u && u.role === "admin" ? `<a href="/boulder/admin"${active === "admin" ? ' aria-current="page"' : ""}>${esc(t("b_admin"))}</a>` : ""}
        ${u ? `<a class="new" href="/boulder/new">${esc(t("b_new"))}</a>` : ""}
      </nav>`;
  };
  // Abmelden (nur auf diesem Gerät)
  head.addEventListener("click", async ev => {
    if (!ev.target.closest("#b-logout")) return;
    ev.preventDefault();
    await api("/logout", { method: "POST" }).catch(() => {});
    location.href = "/boulder/";
  });
  draw(); onLang(draw);
  return u;
}

// ---------- Styles: Treffer-Logik ----------
// Ein Filter-Eintrag ist entweder ein ganzer Style ("dyno.pogo") oder eine Gruppe ("dyno").
export function tagMatches(entryTags, filter) {
  return filter.includes(".") ? entryTags.includes(filter) : entryTags.some(x => x.startsWith(filter + "."));
}
export function filterLabel(f, l = lang()) { return f.includes(".") ? tagLabel(f, l) : groupLabel(f, l); }

// ---------- Suche: Groß/klein, Umlaute und kleine Tippfehler egal ----------
export function norm(s) {
  return String(s || "").toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9+]+/g, " ").trim();
}
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}
// Text vorbereiten, damit man ihn schnell durchsuchen kann
export function searchable(text) {
  const n = norm(text);
  return { text: n, flat: n.replace(/ /g, ""), words: [...new Set(n.split(" "))] };
}
// Passt ein Suchwort? Enthalten, als Wortanfang oder mit 1–2 Tippfehlern
export function wordHits(h, w) {
  if (!w) return true;
  if (h.text.includes(w) || h.flat.includes(w)) return true;
  if (w.length < 4) return false;
  const max = w.length >= 7 ? 2 : 1;
  return h.words.some(x => x.length >= 3 && (lev(w, x, max) <= max || (x.length > w.length && lev(w, x.slice(0, w.length), max) <= max)));
}
export function queryHits(h, query) {
  return norm(query).split(" ").filter(Boolean).every(w => wordHits(h, w));
}
export function tagSearchText(full) {
  const g = full.split(".")[0];
  return [tagLabel(full, "de"), tagLabel(full, "en"), groupLabel(g, "de"), groupLabel(g, "en"), full.split(".")[1], ALIASES[full] || ""].join(" ");
}
// Suchtext eines Eintrags (beide Sprachen und Zusatzwörter, damit "swinger" und "Henkel" gefunden werden)
export function haystack(e) {
  const parts = [e.title, e.body, e.author, e.grade, gradeLabel(e.grade),
    ...anglesOf(e).flatMap(a => [angleLabel(a, "de"), angleLabel(a, "en")])];
  for (const tg of e.tags || []) parts.push(tagSearchText(tg));
  return searchable(parts.join(" "));
}

// ---------- Style-Auswahl in zwei Ebenen ----------
// mode "pick": nur einzelne Styles wählbar (Eintrag anlegen)
// mode "filter": zusätzlich ganze Gruppe wählbar (Suche, Zufall)
export function stylePicker(root, { mode = "pick", selected = [], onChange = () => {} } = {}) {
  const sel = new Set(selected);
  const auto = new Set(); // automatisch mit angeklickt
  const open = new Set(STYLE_GROUPS.filter(g => [...sel].some(s => s === g.key || s.startsWith(g.key + "."))).map(g => g.key));
  let query = "";
  function draw() {
    const l = lang(), q = norm(query);
    root.innerHTML = `<div class="picker">
      <input class="b-input p-search" type="search" placeholder="${esc(t("b_style_search"))}" value="${esc(query)}">
      ${STYLE_GROUPS.map(g => {
        const gHit = q && queryHits(searchable(g.de + " " + g.en + " " + g.key), q);
        const tags = g.tags.filter(tg => !q || gHit || queryHits(searchable(tagSearchText(g.key + "." + tg[0])), q));
        if (q && !tags.length) return "";
        const n = g.tags.filter(tg => sel.has(g.key + "." + tg[0])).length;
        const isOpen = q || open.has(g.key);
        return `<div class="p-group${isOpen ? " open" : ""}" data-g="${g.key}">
          <div class="p-head">
            <span class="chev">▸</span><span class="name">${esc(groupLabel(g.key, l))}</span>
            ${mode === "filter" ? `<button type="button" class="chip grp" data-tag="${g.key}" aria-pressed="${sel.has(g.key)}">${l === "de" ? "alle" : "any"}</button>` : ""}
            <span class="cnt">${n || ""}</span>
          </div>
          <div class="p-body"><div class="chips">
            ${tags.map(tg => { const k = g.key + "." + tg[0];
              return `<button type="button" class="chip" data-tag="${k}" aria-pressed="${sel.has(k)}">${esc(l === "de" ? tg[1] : tg[2])}</button>`; }).join("")}
          </div></div>
        </div>`;
      }).join("")}
    </div>`;
    const s = root.querySelector(".p-search");
    s.addEventListener("input", () => { query = s.value; const pos = s.selectionStart; draw(); const n = root.querySelector(".p-search"); n.focus(); n.setSelectionRange(pos, pos); });
  }
  root.addEventListener("click", ev => {
    const chip = ev.target.closest("[data-tag]");
    if (chip) {
      const k = chip.dataset.tag;
      if (sel.has(k)) {
        sel.delete(k); auto.delete(k);
        // automatisch Mitgewähltes wieder weg, wenn es nichts anderes mehr verlangt
        if (mode === "pick") for (const x of IMPLIES[k] || []) {
          if (auto.has(x) && ![...sel].some(s => (IMPLIES[s] || []).includes(x))) { sel.delete(x); auto.delete(x); }
        }
      } else {
        sel.add(k);
        if (mode === "pick") for (const x of IMPLIES[k] || []) {
          if (!sel.has(x)) { sel.add(x); auto.add(x); open.add(x.split(".")[0]); }
        }
      }
      draw(); onChange([...sel]); return;
    }
    const head = ev.target.closest(".p-head");
    if (head) { const g = head.parentElement.dataset.g; open.has(g) ? open.delete(g) : open.add(g); draw(); }
  });
  draw(); onLang(draw);
  return {
    get: () => [...sel],
    set: v => { sel.clear(); v.forEach(x => sel.add(x)); draw(); }
  };
}

// Einfache Chip-Auswahl (Wandneigung, Grad)
export function chipSelect(root, items, { multi = false, selected = [], onChange = () => {} } = {}) {
  const sel = new Set(selected);
  function draw() {
    root.innerHTML = `<div class="chips">${items().map(([k, label]) =>
      `<button type="button" class="chip" data-k="${esc(k)}" aria-pressed="${sel.has(k)}">${esc(label)}</button>`).join("")}</div>`;
  }
  root.addEventListener("click", ev => {
    const c = ev.target.closest("[data-k]"); if (!c) return;
    const k = c.dataset.k;
    if (sel.has(k)) sel.delete(k); else { if (!multi) sel.clear(); sel.add(k); }
    draw(); onChange([...sel]);
  });
  draw(); onLang(draw);
  return { get: () => [...sel], set: v => { sel.clear(); v.forEach(x => sel.add(x)); draw(); } };
}
export const angleItems = () => ANGLES.map(a => [a[0], angleLabel(a[0], lang())]);
export const gradeItems = () => GRADE_SYSTEMS[gradeSys].map(g => [g, gradeLabel(g)]);

// ---------- Darstellung eines Eintrags in der Liste ----------
export function entryTitle(e) {
  if (e.title) return e.title;
  const l = lang();
  return (e.tags || []).slice(0, 3).map(x => tagLabel(x, l)).join(" · ") || t("b_untitled");
}
export function entryMeta(e) {
  return [gradeLabel(e.grade), anglesOf(e).map(a => angleLabel(a, lang())).join(" / ")].filter(Boolean).join(" · ");
}
export function itemHTML(e) {
  const l = lang();
  const thumb = e.thumb ? `style="background-image:url('${esc(e.thumb)}')"` : "";
  const label = !e.thumb ? (e.video_kind === "instagram" ? "Instagram" : t("b_novideo")) : "";
  return `<a class="item" href="/boulder/entry?id=${encodeURIComponent(e.id)}">
    <div class="thumb" ${thumb}>${esc(label)}</div>
    <div>
      ${e.featured || e.inspiration ? `<div class="star">${e.featured ? `★ ${esc(t("b_featured"))} ` : ""}${e.inspiration ? `💡 ${esc(t("b_insp"))}` : ""}</div>` : ""}
      <div class="t">${esc(entryTitle(e))}</div>
      <div class="meta">${esc(entryMeta(e))}</div>
      <div class="chips">${(e.tags || []).map(x => `<span class="chip static">${esc(tagLabel(x, l))}</span>`).join("")}</div>
    </div>
  </a>`;
}

// ---------- Video einbetten ----------
export function videoHTML(e) {
  if (e.video_kind === "stream") {
    const src = e.thumb.includes("/thumbnails/")
      ? e.thumb.split("/thumbnails/")[0] + "/iframe"
      : `https://iframe.videodelivery.net/${e.video_ref}`;
    return `<div class="video"><iframe src="${esc(src)}" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;" allowfullscreen></iframe></div>`;
  }
  if (e.video_kind === "youtube" || e.video_kind === "instagram") {
    const site = e.video_kind === "youtube" ? "YouTube" : "Instagram";
    return `<div class="video" data-ext="${e.video_kind}" data-ref="${esc(e.video_ref)}"
      ${e.thumb ? `style="background:#000 url('${esc(e.thumb)}') center/cover"` : ""}>
      <div class="ext"><button class="btn" type="button">▶ ${esc(t("b_ext_load"))}</button>
      <div class="small">${esc(t("b_ext_note", { s: site }))}</div></div></div>`;
  }
  return "";
}
export function wireVideo(root) {
  root.querySelectorAll(".video[data-ext]").forEach(box => {
    box.querySelector("button").addEventListener("click", () => {
      const ref = encodeURIComponent(box.dataset.ref);
      const src = box.dataset.ext === "youtube"
        ? `https://www.youtube-nocookie.com/embed/${ref}?autoplay=1&playsinline=1`
        : `https://www.instagram.com/p/${ref}/embed/`;
      box.innerHTML = `<iframe src="${src}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  });
}
