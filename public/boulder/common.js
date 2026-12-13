// =========================================================
// Boulder-Datenbank – gemeinsame Bausteine für alle Seiten
// =========================================================
import { STYLE_GROUPS, ANGLES, GRADES, GRADE_SYSTEMS, gradeSystem, gradeLabel, gradeInRange, gradeIn, tagLabel, groupLabel, angleLabel, ALIASES, IMPLIES } from "./taxonomy.js";
export { STYLE_GROUPS, ANGLES, GRADES, GRADE_SYSTEMS, gradeSystem, gradeLabel, gradeInRange, gradeIn, tagLabel, groupLabel, angleLabel };

// Wandneigungen eines Eintrags (mehrere möglich, gespeichert als "platte,senkrecht")
export const anglesOf = e => (e.angle ? String(e.angle).split(",").filter(Boolean) : []);

// ---------- Gradsystem (Fb oder MS), wird pro Gerät gemerkt ----------
let gradeSys = "ms"; // Standard beim ersten Besuch: MS (Hallengrade); danach gilt die gespeicherte Wahl
const SYS = ["fb", "ms", "v"];
try { const s = localStorage.getItem("gradeSys"); if (SYS.includes(s)) gradeSys = s; } catch {}
const sysListeners = new Set();
export const getGradeSys = () => gradeSys;
export function setGradeSys(s) {
  gradeSys = SYS.includes(s) ? s : "ms";
  try { localStorage.setItem("gradeSys", gradeSys); } catch {}
  sysListeners.forEach(fn => fn(gradeSys));
}
export const onGradeSys = fn => sysListeners.add(fn);
// Umschalter "Fb | MS | V"
export function gradeSysToggle(root) {
  const draw = () => {
    root.innerHTML = `<div class="chips sys">${[["fb", "Fb"], ["ms", "MS"], ["v", "V"]].map(([k, l]) =>
      `<button type="button" class="chip" data-sys="${k}" aria-pressed="${gradeSys === k}">${l}</button>`).join("")}</div>`;
  };
  root.addEventListener("click", ev => { const b = ev.target.closest("[data-sys]"); if (b) setGradeSys(b.dataset.sys); });
  draw(); onGradeSys(draw);
}

export const lang = () => (window.JTTM && window.JTTM.lang) || "en";
export const t = (k, vars) => {
  let s = window.JTTM ? window.JTTM.t(k) : k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.split("{" + a + "}").join(b);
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
const ME_ICON = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z"/></svg>`;
export function navHTML(u, active) {
  return `<a href="/boulder/"${active === "list" ? ' aria-current="page"' : ""}>${esc(t("b_list"))}</a>
    <a href="/boulder/random"${active === "random" ? ' aria-current="page"' : ""}>${esc(t("b_random"))}</a>
    ${u && u.role === "admin" ? `<a href="/boulder/admin"${active === "admin" ? ' aria-current="page"' : ""}>${esc(t("b_admin"))}</a>` : ""}
    ${isSetter(u) ? `<a class="new" href="/boulder/new">${esc(t("b_new"))}</a>`
      // Ohne Routesetter-Konto: ausgegraut sichtbar, Tippen zeigt den Hinweis
      : `<button type="button" class="new locked" data-newlocked aria-expanded="false">${esc(t("b_new"))}</button>
         <p class="new-note" hidden>${esc(t("b_new_locked"))} <a href="mailto:jackingtothemax@gmail.com">jackingtothemax@gmail.com</a>
           ${esc(t("b_new_locked_or"))} <a href="https://www.instagram.com/jackingtothemax/" target="_blank" rel="noopener">@jackingtothemax</a>.</p>`}`;
}
// Nur einmal anmelden, auch wenn diese Datei über verschiedene Adressen (?v=) mehrfach geladen wird
if (!window.__newLockedWired) window.__newLockedWired = true, document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-newlocked]"); if (!b) return;
  const note = b.parentElement.querySelector(".new-note");
  note.hidden = !note.hidden; b.setAttribute("aria-expanded", String(!note.hidden));
}, true); // capture: die Boulder-Fläche fängt Klicks sonst ab
// Eintragen dürfen nur Routesetter und Admins (normale Konten nicht)
export const isSetter = u => Boolean(u && (u.role === "setter" || u.role === "admin"));
export const avatarURL = u => (u && u.avatar_at ? `/api/avatar/${u.id}?v=${u.avatar_at}` : "");
// Profil sitzt seit Dez. 2026 oben rechts in der Leiste (für die ganze Seite), hier kein eigener Knopf mehr
export function meButtonHTML(u, size = 46) {
  return "";
  if (!u) return "";
  const a = avatarURL(u);
  return `<button type="button" class="me-btn" data-profile data-size="${size}" style="width:${size}px;height:${size}px${a ? `;background-image:url('${a}')` : ""}" aria-label="Profil">${a ? "" : ME_ICON(Math.round(size * .52))}</button>`;
}
// Bild im Browser quadratisch zuschneiden und auf 256 px verkleinern
async function shrinkImage(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height), c = document.createElement("canvas");
  c.width = c.height = 256;
  c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 256, 256);
  let url = c.toDataURL("image/webp", 0.8);
  if (!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", 0.82);
  return url;
}
// Normaler Kopf (alle Seiten außer der Sammlung, die hat den Bild-Kopf)
export async function renderHead(active) {
  const u = await me();
  const head = $("#b-head");
  const draw = () => {
    head.innerHTML = `
      <div class="b-titlebox"><h1>${esc(t("b_title"))}</h1>
        ${u ? `<div class="hello">${esc(t("b_hello", { n: u.name }))}</div>` : ""}</div>
      ${meButtonHTML(u)}
      <nav class="b-nav">${navHTML(u, active)}</nav>`;
  };
  draw(); onLang(draw);
  wireProfile(u);
  return u;
}

// ---------- Profil (Tipp aufs Personen-Icon) ----------
let profileWired = false;
export function wireProfile(u) {
  // Ersetzt durch das Konto-Fenster der ganzen Seite: [data-profile] öffnet jetzt dieses
  if (!profileWired) document.addEventListener("click", ev => { if (ev.target.closest("[data-profile]")) window.JTTMAccount?.open(); });
  profileWired = true;
  return;
  if (!u || profileWired) return;
  profileWired = true;
  const back = document.createElement("div"); back.className = "pback";
  const sheet = document.createElement("div"); sheet.className = "psheet"; sheet.setAttribute("role", "dialog");
  document.body.append(back, sheet);
  const close = () => document.body.classList.remove("popen");
  back.addEventListener("click", close);
  async function open() {
    const a = avatarURL(u);
    sheet.innerHTML = `<div class="grab"></div>
      <div class="prof"><label class="ava" title="${esc(t("b_avatar"))}" ${a ? `style="background-image:url('${a}')"` : ""}>${a ? "" : ME_ICON(34)}
          <span class="ava-plus"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg></span><input type="file" accept="image/*" id="p-file" hidden></label>
        <div><div class="pn" id="p-name">${esc(u.name)}</div>
          <div class="muted small">${u.role === "admin" ? "Admin" : "Routesetter"} · <a href="#" class="link" id="p-rename">${esc(t("b_rename"))}</a></div></div>
        <button type="button" class="btn ghost sm pclose" aria-label="close" style="margin-left:auto">✕</button></div>
      <div class="row small" style="margin-top:.6rem;gap:.8rem">
        <label class="link" for="p-file">${esc(t(a ? "b_avatar_change" : "b_avatar"))}</label>
        ${a ? `<a href="#" class="link" id="p-rm">${esc(t("b_avatar_rm"))}</a>` : ""}
        <span class="muted" id="p-msg"></span></div>
      <div id="p-renamebox" class="row hidden" style="margin-top:.7rem">
        <input class="b-input" id="p-newname" maxlength="40" value="${esc(u.name)}" style="flex:1">
        <button type="button" class="btn sm" id="p-savename">${esc(t("b_save"))}</button></div>
      ${u.can_invite ? `<span class="b-label">${esc(t("b_invite"))}</span>
        <div class="row"><input class="b-input" id="p-invname" placeholder="${esc(t("b_invite_ph"))}" style="flex:1;min-width:150px">
        <button type="button" class="btn sm" id="p-invite">${esc(t("b_create"))}</button></div>
        <div id="p-invlink"></div>` : ""}
      <span class="b-label">${esc(t("b_mine"))}</span>
      <div class="list" id="p-mine"><p class="muted small">…</p></div>
      <button type="button" class="btn danger" id="p-logout" style="width:100%;justify-content:center;margin-top:1.2rem">${esc(t("b_logout"))}</button>
      ${u.role === "admin" ? `<p class="small" style="margin-top:1rem;text-align:center"><a class="link" href="/boulder/admin">${esc(t("b_admin"))} →</a></p>`
        : `<p class="small" style="margin-top:1rem;text-align:center"><a href="#" class="link muted" id="p-adminlink">${esc(t("b_admin_as"))}</a></p>
        <div id="p-adminbox" class="row hidden"><input class="b-input" type="password" id="p-key" placeholder="${esc(t("b_admin_key"))}" autocomplete="current-password" style="flex:1">
        <button type="button" class="btn sm" id="p-adminlogin">${esc(t("b_login"))}</button></div>`}`;
    document.body.classList.add("popen");
    sheet.querySelector(".pclose").addEventListener("click", close);
    const setAvatar = at => {
      u.avatar_at = at;
      document.querySelectorAll(".me-btn").forEach(b => { b.outerHTML = meButtonHTML(u, Number(b.dataset.size) || 46); });
      open();
    };
    sheet.querySelector("#p-file").addEventListener("change", async ev => {
      const f = ev.target.files[0]; if (!f) return;
      sheet.querySelector("#p-msg").textContent = "…";
      try {
        const data = await shrinkImage(f);
        const r = await api("/me/avatar", { method: "POST", body: { data } });
        setAvatar(r.avatar_at);
      } catch { sheet.querySelector("#p-msg").textContent = t("b_save_err"); }
    });
    sheet.querySelector("#p-rm")?.addEventListener("click", async ev => {
      ev.preventDefault();
      await api("/me/avatar", { method: "DELETE" }).catch(() => {});
      setAvatar(0);
    });
    // Name ändern
    sheet.querySelector("#p-rename").addEventListener("click", ev => {
      ev.preventDefault(); sheet.querySelector("#p-renamebox").classList.toggle("hidden"); sheet.querySelector("#p-newname").focus();
    });
    sheet.querySelector("#p-savename").addEventListener("click", async () => {
      try {
        const r = await api("/me/name", { method: "POST", body: { name: sheet.querySelector("#p-newname").value } });
        u.name = r.name; location.reload();
      } catch { sheet.querySelector("#p-msg").textContent = t("b_save_err"); }
    });
    // Jemanden einladen (Admin oder mit Einlade-Recht)
    sheet.querySelector("#p-invite")?.addEventListener("click", async () => {
      const name = sheet.querySelector("#p-invname").value.trim(); if (!name) return;
      try {
        const r = await api("/admin/users", { method: "POST", body: { name } });
        const link = `${location.origin}/boulder/join#${r.code}`;
        sheet.querySelector("#p-invlink").innerHTML = `<div class="linkbox"><div class="small muted">${esc(t("b_link_for", { n: r.name }))}</div>
          <div style="margin:.4rem 0 .6rem"><strong>${esc(link)}</strong></div>
          <button class="btn sm" type="button" id="p-copy">${esc(t("b_copy"))}</button></div>`;
        sheet.querySelector("#p-invname").value = "";
        sheet.querySelector("#p-copy").addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(link); sheet.querySelector("#p-copy").textContent = t("b_copied"); } catch {}
        });
      } catch { sheet.querySelector("#p-invlink").innerHTML = `<p class="err small">${esc(t("b_save_err"))}</p>`; }
    });
    // Als Admin anmelden
    sheet.querySelector("#p-adminlink")?.addEventListener("click", ev => {
      ev.preventDefault(); sheet.querySelector("#p-adminbox").classList.toggle("hidden"); sheet.querySelector("#p-key").focus();
    });
    const adminLogin = async () => {
      try { await api("/admin/login", { method: "POST", body: { key: sheet.querySelector("#p-key").value } }); location.reload(); }
      catch { sheet.querySelector("#p-key").value = ""; sheet.querySelector("#p-key").placeholder = t("b_wrong"); }
    };
    sheet.querySelector("#p-adminlogin")?.addEventListener("click", adminLogin);
    sheet.querySelector("#p-key")?.addEventListener("keydown", e => { if (e.key === "Enter") adminLogin(); });
    sheet.querySelector("#p-logout").addEventListener("click", async () => {
      await api("/logout", { method: "POST" }).catch(() => {});
      location.href = "/boulder/";
    });
    try {
      const mine = (await api("/entries")).entries.filter(e => e.author_id === u.id);
      sheet.querySelector("#p-mine").innerHTML = mine.length ? mine.map(itemHTML).join("") : `<p class="muted small">${esc(t("b_mine_none"))}</p>`;
    } catch { sheet.querySelector("#p-mine").innerHTML = ""; }
  }
  document.addEventListener("click", ev => { if (ev.target.closest("[data-profile]")) open(); });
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
// Erkennt Grade im Suchtext. Gibt den Grad im internen Format zurück oder null.
export function gradeToken(w) {
  const s = String(w).trim().toUpperCase().replace(/\s+/g, "");
  if (/^MS[1-9]$/.test(s)) return s;
  if (/^V(B|[0-9]|1[0-5])$/.test(s)) return s;
  if (GRADE_SYSTEMS.fb.includes(s) && /[A-C]/.test(s)) return s; // reine Zahlen ("5") bleiben Text
  return null;
}
// Zerlegt eine Suche in Grade und restlichen Text ("ms 9" wird zu MS9)
export function splitGradeQuery(query) {
  const words = String(query).trim().split(/\s+/).filter(Boolean);
  const grades = [], rest = [];
  for (let i = 0; i < words.length; i++) {
    const pair = /^ms$/i.test(words[i]) && words[i + 1] ? gradeToken("MS" + words[i + 1]) : null;
    if (pair) { grades.push(pair); i++; continue; }
    const g = gradeToken(words[i]);
    if (g) grades.push(g); else rest.push(words[i]);
  }
  return { grades, text: rest.join(" ") };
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
// Platte zählt bei der Umrechnung von MS etwas leichter
export const isSlab = e => anglesOf(e).includes("platte");
// Passt der Grad eines Eintrags zu einem Bereich, auch über Gradsysteme hinweg
export const entryGradeIn = (e, min, max) => gradeInRange(e.grade, min, max, isSlab(e));
// Grad mit ungefährer Entsprechung im gerade gewählten System, z. B. "MS 8 (≈ 6C–7A+)"
export function gradeText(e) {
  const alt = gradeIn(e.grade, gradeSys, isSlab(e));
  return gradeLabel(e.grade) + (alt ? ` (≈ ${alt})` : "");
}
export function entryMeta(e) {
  return [gradeText(e), anglesOf(e).map(a => angleLabel(a, lang())).join(" / ")].filter(Boolean).join(" · ");
}
export function itemHTML(e) {
  const l = lang();
  const thumb = e.thumb ? `style="background-image:url('${esc(thumbURL(e))}')"` : "";
  const label = !e.thumb ? (e.video_kind === "instagram" ? "Instagram" : t("b_novideo")) : "";
  return `<a class="item" href="/boulder/entry?id=${encodeURIComponent(e.id)}">
    <div class="thumb" ${thumb}>${esc(label)}</div>
    <div>
      ${e.featured || e.inspiration ? `<div class="star">${e.featured ? `★ ${esc(t("b_featured"))} ` : ""}${e.inspiration ? `💡 ${esc(t("b_insp"))}` : ""}</div>` : ""}
      <div class="t">${esc(entryTitle(e))}</div>
      <div class="meta">${esc(entryMeta(e))}</div>
      <div class="chips">${(e.tags || []).map(x => `<span class="chip static">${esc(tagLabel(x, l))}</span>`).join("")}</div>
      <div class="item-by">${authorPicHTML(e)} ${esc(e.author || t("b_former"))}</div>
    </div>
  </a>`;
}

// Kleines Profilbild des Autors (sonst Standard-Symbol)
export function authorPicHTML(e) {
  return e.author && e.author_avatar
    ? `<span class="by-ava" style="background-image:url('/api/avatar/${encodeURIComponent(e.author_id)}?v=${e.author_avatar}')"></span>`
    : `<span class="by-ava none"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z" fill="currentColor"/></svg></span>`;
}

// Vorschaubild: YouTube-Bilder laufen über unseren Server statt direkt von Google (Datenschutz)
export function thumbURL(e) {
  const m = String(e.thumb || "").match(/^https:\/\/i\.ytimg\.com\/vi\/([\w-]{11})\//);
  return m ? `/api/thumb/yt/${m[1]}` : e.thumb;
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
      ${e.thumb ? `style="background:#000 url('${esc(thumbURL(e))}') center/cover"` : ""}>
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
