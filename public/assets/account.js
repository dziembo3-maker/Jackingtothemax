// =========================================================
// Konto für die ganze Seite (Dez. 2026)
// Profil-Knopf oben rechts neben der Sprache. Öffnet ein Fenster mit:
// Anmelden/Registrieren (Benutzername + Passwort, keine E-Mail) oder dem Profil
// mit Favoriten, Push-Benachrichtigungen, Zugangsdaten, Einladen, Abmelden, Konto löschen.
// Andere Seiten können window.JTTMAccount.me() und .open() benutzen.
// =========================================================

const T = {
  en: {
    account: "Account", close: "Close", login: "Log in", register: "Create account",
    username: "Username", password: "Password", password2: "Repeat password", display: "Display name (optional)",
    user_hint: "3–24 characters: letters, numbers, . _ -", pw_hint: "At least 8 characters.",
    no_mail: "No email needed. Forgot your password? Ask Max or Jack for a reset link.",
    privacy: "Privacy", e_taken: "This username is taken.", e_user: "Username: 3–24 characters, letters, numbers, . _ -",
    e_short: "Password needs at least 8 characters.", e_login: "Username or password is wrong.",
    e_locked: "Too many attempts. Please wait 15 minutes.", e_many: "Too many new accounts right now. Try again later.",
    e_match: "Passwords don't match.", e_pw: "Current password is wrong.", e_any: "That didn't work. Please try again.",
    member: "Member", setter: "Route setter", admin: "Admin", only_link: "logged in via invite link",
    favs: "Favourite areas", favs_none: "Star areas in the Friction Forecast and they show up here.",
    set_creds: "Set a username and password so you can log in on any device without a new invite link.",
    set_creds_btn: "Set login", creds: "Login details", cur_pw: "Current password", new_pw: "New password (leave empty to keep)",
    save: "Save", saved: "Saved", rename: "Name", name_pic: "Name & picture", avatar: "Change picture", avatar_add: "Add picture", avatar_rm: "Remove picture",
    invite: "Invite a setter", invite_ph: "Name of the person", create_link: "Create link", link_for: "Link for {n} (works once):",
    copy: "Copy", copied: "Copied", mine: "My boulder entries", mine_none: "No entries yet.",
    admin_page: "Admin", admin_as: "Log in as admin", admin_key: "Admin password", wrong: "Wrong",
    logout: "Log out", delete: "Delete account",
    delete_note: "Your account, login and notification settings are deleted. Boulder entries you added stay in the database, shown as “former member”. If a video shows you and you want it removed, write to jackingtothemax@gmail.com.",
    delete_ok: "Yes, delete my account", delete_confirm: "I understand",
    // Push
    notif: "Notifications", notif_sub: "Daily friction summary on your phone",
    notif_on: "Notifications on", n_unsupported: "This browser can't receive notifications.",
    n_ios: "On iPhone: tap Share → “Add to Home Screen”, then open the site from the home screen and switch notifications on there.",
    n_denied: "Notifications are blocked for this site. Allow them in your browser or phone settings.",
    n_devices: "Active on {n} device(s).", n_this: "Also on this device",
    until: "Climbing trip until", until_hint: "Empty = permanent. Switches off by itself after this day.",
    mode: "When", m_daily: "Every day", m_good: "Only when good", m_weekend: "Weekend outlook (Thursday)",
    hour: "Time", hour_hint: "From 12:00 on it's about the next day, before that about the same day.",
    disc: "Climbing", d_boulder: "Bouldering", d_rope: "Rope", d_both: "Both",
    areas: "Areas", areas_pick: "Choose areas", from_favs: "Use favourites", search: "Search area",
    radius: "Radius around home", off: "off", home: "Home", home_none: "No home set", use_gps: "Use my location",
    home_search: "Search place", in_radius: "{n} areas in the radius", total: "You get a summary for {n} areas.",
    total0: "Choose areas or a radius first.", test: "Send test notification", test_ok: "Sent.", test_none: "No device active yet.",
    gps_err: "Location not available.",
  },
  de: {
    account: "Konto", close: "Schließen", login: "Anmelden", register: "Konto anlegen",
    username: "Benutzername", password: "Passwort", password2: "Passwort wiederholen", display: "Anzeigename (optional)",
    user_hint: "3–24 Zeichen: Buchstaben, Zahlen, . _ -", pw_hint: "Mindestens 8 Zeichen.",
    no_mail: "Keine E-Mail nötig. Passwort vergessen? Frag Max oder Jack nach einem Link zum Zurücksetzen.",
    privacy: "Datenschutz", e_taken: "Dieser Benutzername ist schon vergeben.", e_user: "Benutzername: 3–24 Zeichen, Buchstaben, Zahlen, . _ -",
    e_short: "Das Passwort braucht mindestens 8 Zeichen.", e_login: "Benutzername oder Passwort stimmt nicht.",
    e_locked: "Zu viele Versuche. Bitte 15 Minuten warten.", e_many: "Gerade werden zu viele Konten angelegt. Bitte später nochmal.",
    e_match: "Die Passwörter stimmen nicht überein.", e_pw: "Das aktuelle Passwort stimmt nicht.", e_any: "Hat nicht geklappt. Bitte nochmal versuchen.",
    member: "Mitglied", setter: "Routesetter", admin: "Admin", only_link: "angemeldet über Einladungslink",
    favs: "Lieblingsgebiete", favs_none: "Markiere Gebiete im Friction Forecast mit dem Stern, dann erscheinen sie hier.",
    set_creds: "Leg Benutzername und Passwort fest, dann kannst du dich auf jedem Gerät anmelden, ohne neuen Einladungslink.",
    set_creds_btn: "Login festlegen", creds: "Zugangsdaten", cur_pw: "Aktuelles Passwort", new_pw: "Neues Passwort (leer lassen = bleibt)",
    save: "Speichern", saved: "Gespeichert", rename: "Name", name_pic: "Name & Bild", avatar: "Bild ändern", avatar_add: "Bild hinzufügen", avatar_rm: "Bild entfernen",
    invite: "Setter einladen", invite_ph: "Name der Person", create_link: "Link erstellen", link_for: "Link für {n} (funktioniert einmal):",
    copy: "Kopieren", copied: "Kopiert", mine: "Meine Boulder-Einträge", mine_none: "Noch keine Einträge.",
    admin_page: "Verwaltung", admin_as: "Als Admin anmelden", admin_key: "Admin-Passwort", wrong: "Falsch",
    logout: "Abmelden", delete: "Konto löschen",
    delete_note: "Dein Konto, deine Zugangsdaten und Benachrichtigungen werden gelöscht. Boulder-Einträge, die du angelegt hast, bleiben in der Datenbank und erscheinen als „ehemaliges Mitglied“. Wenn ein Video dich zeigt und du es entfernt haben möchtest, schreib an jackingtothemax@gmail.com.",
    delete_ok: "Ja, Konto löschen", delete_confirm: "Verstanden",
    notif: "Benachrichtigungen", notif_sub: "Tägliche Friction-Zusammenfassung aufs Handy",
    notif_on: "Benachrichtigungen an", n_unsupported: "Dieser Browser kann keine Benachrichtigungen empfangen.",
    n_ios: "Auf dem iPhone: Teilen → „Zum Home-Bildschirm“, dann die Seite vom Home-Bildschirm aus öffnen und dort die Benachrichtigungen einschalten.",
    n_denied: "Benachrichtigungen sind für diese Seite blockiert. Erlaube sie in den Browser- oder Handy-Einstellungen.",
    n_devices: "Aktiv auf {n} Gerät(en).", n_this: "Auch auf diesem Gerät",
    until: "Klettertrip bis", until_hint: "Leer = dauerhaft. Schaltet sich nach diesem Tag von selbst ab.",
    mode: "Wann", m_daily: "Jeden Tag", m_good: "Nur wenn gut", m_weekend: "Wochenend-Ausblick (Donnerstag)",
    hour: "Uhrzeit", hour_hint: "Ab 12 Uhr geht es um den nächsten Tag, vorher um den selben Tag.",
    disc: "Klettern", d_boulder: "Bouldern", d_rope: "Seil", d_both: "Beides",
    areas: "Gebiete", areas_pick: "Gebiete wählen", from_favs: "Favoriten übernehmen", search: "Gebiet suchen",
    radius: "Umkreis um Zuhause", off: "aus", home: "Zuhause", home_none: "Kein Zuhause gesetzt", use_gps: "Meinen Standort nehmen",
    home_search: "Ort suchen", in_radius: "{n} Gebiete im Umkreis", total: "Du bekommst eine Zusammenfassung für {n} Gebiete.",
    total0: "Wähle zuerst Gebiete oder einen Umkreis.", test: "Probe-Nachricht senden", test_ok: "Gesendet.", test_none: "Noch kein Gerät aktiv.",
    gps_err: "Standort nicht verfügbar.",
  }
};
const L = () => (window.JTTM && window.JTTM.lang) === "de" ? "de" : "en";
const tr = (k, v) => { let s = T[L()][k] ?? T.en[k] ?? k; if (v) for (const [a, b] of Object.entries(v)) s = s.replace("{" + a + "}", b); return s; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function api(path, opts = {}) {
  const r = await fetch("/api" + path, {
    method: opts.method || "GET",
    headers: opts.body ? { "content-type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    credentials: "same-origin"
  });
  const data = await r.json().catch(() => ({}));
  // Nicht (mehr) angemeldet, z. B. abgemeldet auf anderem Gerät: Fenster zeigt wieder die Anmeldung
  if (r.status === 401 && user && path !== "/me") { user = null; drawButton(); if (isOpen) render(); }
  if (!r.ok) { const e = new Error(data.error || String(r.status)); e.status = r.status; throw e; }
  return data;
}
const ERR = { "username taken": "e_taken", "bad username": "e_user", "password too short": "e_short", "wrong login": "e_login",
  locked: "e_locked", "too many registrations": "e_many", "wrong password": "e_pw" };
const errText = e => tr(ERR[e && e.message] || "e_any");

let user = null;
const meP = api("/me").then(d => (user = d.user)).catch(() => null);

const ICON = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z" fill="currentColor"/></svg>`;
const avatarURL = u => (u && u.avatar_at ? `/api/avatar/${u.id}?v=${u.avatar_at}` : "");

// ---------- Knopf oben rechts ----------
function drawButton() {
  document.querySelectorAll("[data-account]").forEach(b => {
    const a = avatarURL(user);
    b.classList.toggle("in", Boolean(user));
    b.style.backgroundImage = a ? `url('${a}')` : "";
    b.innerHTML = a ? "" : ICON(20);
    b.setAttribute("aria-label", tr("account"));
  });
}

// ---------- Fenster ----------
const back = document.createElement("div"); back.className = "ac-back";
const sheet = document.createElement("div"); sheet.className = "ac-sheet"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
document.body.append(back, sheet);
let isOpen = false, tab = "login", openSection = null;
function close() { isOpen = false; document.body.classList.remove("ac-open"); }
back.addEventListener("click", close);
document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen) close(); });
// Profil-Knopf schaltet um (offen: wird zum ✕); Navigationsmenü dabei schließen
document.addEventListener("click", e => {
  if (!e.target.closest("[data-account]")) return;
  if (isOpen) return close();
  document.querySelector(".menu-btn[aria-expanded='true']")?.click();
  open();
});
document.addEventListener("langchange", () => { drawButton(); if (isOpen) render(); });

async function open(section) {
  await meP;
  // Stand frisch holen (Seite kann lange offen gewesen sein)
  try { user = (await api("/me")).user; drawButton(); } catch {}
  if (section) openSection = section;
  isOpen = true; document.body.classList.add("ac-open");
  render();
}
const $ = s => sheet.querySelector(s);
// Überschrift wie im Navigationsmenü (das Schließen-✕ ist der Profil-Knopf oben)
const headHTML = title => `<div class="ac-top"><strong>${esc(title)}</strong></div>`;

function render() {
  if (!user) renderLogin(); else renderProfile();
  sheet.insertAdjacentHTML("afterbegin", `<div class="ac-cap"></div>`);
}

// ---------- Anmelden / Registrieren ----------
function renderLogin() {
  const reg = tab === "register";
  sheet.innerHTML = `${headHTML(tr("account"))}
    <div class="ac-tabs"><button type="button" data-tab="login" aria-pressed="${!reg}">${esc(tr("login"))}</button>
      <button type="button" data-tab="register" aria-pressed="${reg}">${esc(tr("register"))}</button></div>
    <form class="ac-form" autocomplete="on">
      <label>${esc(tr("username"))}<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="24"></label>
      ${reg ? `<p class="ac-hint">${esc(tr("user_hint"))}</p>
      <label>${esc(tr("display"))}<input name="name" maxlength="40" autocomplete="nickname"></label>` : ""}
      <label>${esc(tr("password"))}<input name="password" type="password" autocomplete="${reg ? "new-password" : "current-password"}" required></label>
      ${reg ? `<label>${esc(tr("password2"))}<input name="password2" type="password" autocomplete="new-password" required></label>
      <p class="ac-hint">${esc(tr("pw_hint"))}</p>
      <input name="website" class="ac-hp" tabindex="-1" autocomplete="off" aria-hidden="true">` : ""}
      <p class="ac-err" id="ac-err"></p>
      <button class="ac-btn" type="submit">${esc(tr(reg ? "register" : "login"))}</button>
    </form>
    <p class="ac-hint">${esc(tr("no_mail"))} <a href="/datenschutz">${esc(tr("privacy"))}</a></p>
    <p class="ac-small"><a class="ac-link muted" href="/boulder/admin">${esc(tr("admin_as"))}</a></p>`;
  wireClose();
  sheet.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => { tab = b.dataset.tab; render(); }));
  $("form").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (reg && f.password !== f.password2) { $("#ac-err").textContent = tr("e_match"); return; }
    const btn = $(".ac-btn"); btn.disabled = true;
    try {
      await api(reg ? "/register" : "/login", { method: "POST", body: f });
      location.reload();
    } catch (err) { $("#ac-err").textContent = errText(err); btn.disabled = false; }
  });
}
function wireClose() {}

// ---------- Profil ----------
let areasMod = null;
const loadAreas = () => (areasMod ||= import("/frictionforecast/areas.js?v=12"));

let secNo = 0;
function section(id, title, inner, sub = "", small = false) {
  const num = small ? "" : `<span class="num">${String(++secNo).padStart(2, "0")}</span>`;
  return `<details class="ac-sec${small ? " small" : ""}" data-sec="${id}" ${openSection === id ? "open" : ""}><summary>${num}<span class="t">${esc(title)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</summary><div class="ac-body">${inner}</div></details>`;
}
function renderProfile() {
  const u = user, a = avatarURL(u);
  const role = tr(u.role === "admin" ? "admin" : u.role === "setter" ? "setter" : "member");
  const setter = u.role === "setter" || u.role === "admin";
  secNo = 0;
  sheet.innerHTML = `
    <div class="ac-prof">
      <label class="ac-ava" ${a ? `style="background-image:url('${a}')"` : ""} title="${esc(tr(a ? "avatar" : "avatar_add"))}">${a ? "" : ICON(34)}<input type="file" accept="image/*" id="ac-file" hidden></label>
      <div><div class="ac-name">${esc(u.name)}</div>
        <div class="ac-meta">${u.username ? "@" + esc(u.username) : esc(tr("only_link"))} <span class="ac-role ${u.role}">${esc(role)}</span></div></div>
    </div>
    <div class="ac-favs" id="ac-favs"><span class="ac-label">${esc(tr("favs"))}</span><div class="ac-chips">…</div></div>
    ${!u.has_pass ? `<div class="ac-note">${esc(tr("set_creds"))} <button type="button" class="ac-link" id="ac-gocreds">${esc(tr("set_creds_btn"))} →</button></div>` : ""}
    ${section("notif", tr("notif"), `<div id="ac-notif">…</div>`, tr("notif_sub"))}
    ${section("creds", tr("creds"), credsHTML(u))}
    ${section("name", tr("name_pic"), `
      <div class="ac-row"><input id="ac-newname" maxlength="40" value="${esc(u.name)}"><button type="button" class="ac-btn sm" id="ac-savename">${esc(tr("save"))}</button></div>
      <div class="ac-row"><label class="ac-link" for="ac-file">${esc(tr(a ? "avatar" : "avatar_add"))}</label>${a ? `<button type="button" class="ac-link" id="ac-rmava">${esc(tr("avatar_rm"))}</button>` : ""}</div>
      <p class="ac-err" id="ac-namemsg"></p>`)}
    ${u.can_invite ? section("invite", tr("invite"), `<div class="ac-row"><input id="ac-invname" placeholder="${esc(tr("invite_ph"))}"><button type="button" class="ac-btn sm" id="ac-invite">${esc(tr("create_link"))}</button></div><div id="ac-invlink"></div>`) : ""}
    ${setter ? section("mine", tr("mine"), `<div id="ac-mine">…</div>`) : ""}
    <div class="ac-foot">
      ${u.role === "admin" ? `<a class="ac-btn ghost" href="/boulder/admin">${esc(tr("admin_page"))} →</a>` : ""}
      <button type="button" class="ac-btn ghost" id="ac-logout">${esc(tr("logout"))}</button>
    </div>
    ${section("delete", tr("delete"), `<p class="ac-hint">${esc(tr("delete_note"))}</p>
      ${u.has_pass ? `<label>${esc(tr("cur_pw"))}<input type="password" id="ac-delpw" autocomplete="current-password"></label>` : ""}
      <label class="ac-check"><input type="checkbox" id="ac-delok"> ${esc(tr("delete_confirm"))}</label>
      <p class="ac-err" id="ac-delmsg"></p>
      <button type="button" class="ac-btn danger" id="ac-del" disabled>${esc(tr("delete_ok"))}</button>`, "", true)}
    ${u.role !== "admin" ? `<p class="ac-small"><button type="button" class="ac-link muted" id="ac-adminlink">${esc(tr("admin_as"))}</button></p>
      <div class="ac-row hidden" id="ac-adminbox"><input type="password" id="ac-key" placeholder="${esc(tr("admin_key"))}" autocomplete="off"><button type="button" class="ac-btn sm" id="ac-adminlogin">${esc(tr("login"))}</button></div>` : ""}`;
  wireClose();
  sheet.querySelectorAll(".ac-sec").forEach(d => d.addEventListener("toggle", () => {
    if (d.open) { openSection = d.dataset.sec; sheet.querySelectorAll(".ac-sec").forEach(o => { if (o !== d) o.open = false; }); lazy(d.dataset.sec); }
    else if (openSection === d.dataset.sec) openSection = null;
  }));
  if (openSection) lazy(openSection);
  drawFavs();
  $("#ac-gocreds")?.addEventListener("click", () => { const d = $('[data-sec="creds"]'); d.open = true; d.scrollIntoView({ block: "start", behavior: "smooth" }); });
  // Bild
  $("#ac-file").addEventListener("change", async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try { const r = await api("/me/avatar", { method: "POST", body: { data: await shrinkImage(f) } }); user.avatar_at = r.avatar_at; drawButton(); render(); }
    catch { alert(tr("e_any")); }
  });
  $("#ac-rmava")?.addEventListener("click", async () => { await api("/me/avatar", { method: "DELETE" }).catch(() => {}); user.avatar_at = 0; drawButton(); render(); });
  $("#ac-savename").addEventListener("click", async () => {
    try { const r = await api("/me/name", { method: "POST", body: { name: $("#ac-newname").value } }); user.name = r.name; location.reload(); }
    catch (e) { $("#ac-namemsg").textContent = errText(e); }
  });
  wireCreds();
  // Einladen
  $("#ac-invite")?.addEventListener("click", async () => {
    const name = $("#ac-invname").value.trim(); if (!name) return;
    try {
      const r = await api("/admin/users", { method: "POST", body: { name } });
      const link = `${location.origin}/boulder/join#${r.code}`;
      $("#ac-invlink").innerHTML = `<div class="ac-box"><div class="ac-hint">${esc(tr("link_for", { n: r.name }))}</div><strong class="ac-url">${esc(link)}</strong>
        <button class="ac-btn sm" type="button" id="ac-copy">${esc(tr("copy"))}</button></div>`;
      $("#ac-invname").value = "";
      $("#ac-copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(link); $("#ac-copy").textContent = tr("copied"); } catch {} });
    } catch (e) { $("#ac-invlink").innerHTML = `<p class="ac-err">${esc(errText(e))}</p>`; }
  });
  // Admin
  $("#ac-adminlink")?.addEventListener("click", () => { $("#ac-adminbox").classList.toggle("hidden"); $("#ac-key").focus(); });
  const adminLogin = async () => {
    try { await api("/admin/login", { method: "POST", body: { key: $("#ac-key").value } }); location.reload(); }
    catch { $("#ac-key").value = ""; $("#ac-key").placeholder = tr("wrong"); }
  };
  $("#ac-adminlogin")?.addEventListener("click", adminLogin);
  $("#ac-key")?.addEventListener("keydown", e => { if (e.key === "Enter") adminLogin(); });
  $("#ac-logout").addEventListener("click", async () => { await api("/logout", { method: "POST" }).catch(() => {}); location.reload(); });
  // Löschen
  $("#ac-delok").addEventListener("change", e => { $("#ac-del").disabled = !e.target.checked; });
  $("#ac-del").addEventListener("click", async () => {
    try {
      await api("/me", { method: "DELETE", body: { current: $("#ac-delpw")?.value || "" } });
      await unsubscribeDevice();
      location.href = "/";
    } catch (e) { $("#ac-delmsg").textContent = errText(e); }
  });
}

function credsHTML(u) {
  return `<form class="ac-form" id="ac-creds" autocomplete="on">
    ${u.has_pass ? `<label>${esc(tr("cur_pw"))}<input name="current" type="password" autocomplete="current-password" required></label>` : ""}
    <label>${esc(tr("username"))}<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="24" value="${esc(u.username || "")}"></label>
    <p class="ac-hint">${esc(tr("user_hint"))}</p>
    <label>${esc(u.has_pass ? tr("new_pw") : tr("password"))}<input name="password" type="password" autocomplete="new-password" ${u.has_pass ? "" : "required"}></label>
    <label>${esc(tr("password2"))}<input name="password2" type="password" autocomplete="new-password" ${u.has_pass ? "" : "required"}></label>
    <p class="ac-err" id="ac-credmsg"></p>
    <button class="ac-btn" type="submit">${esc(tr("save"))}</button></form>`;
}
function wireCreds() {
  $("#ac-creds").addEventListener("submit", async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if ((f.password || f.password2) && f.password !== f.password2) { $("#ac-credmsg").textContent = tr("e_match"); return; }
    try {
      const r = await api("/me/credentials", { method: "POST", body: { current: f.current, username: f.username, password: f.password || undefined } });
      user.username = r.username; user.has_pass = true; openSection = null; render();
    } catch (err) { $("#ac-credmsg").textContent = errText(err); }
  });
}

async function drawFavs() {
  const box = $("#ac-favs .ac-chips"); if (!box) return;
  try {
    const [{ favs }, { AREAS }] = await Promise.all([api("/me/favs"), loadAreas()]);
    user.favs = favs;
    const list = AREAS.filter(x => favs.includes(x.id));
    box.innerHTML = list.length ? list.map(x => `<a class="ac-chip" href="/frictionforecast/#${encodeURIComponent(x.id)}">★ ${esc(x.name)}</a>`).join("")
      : `<span class="ac-hint">${esc(tr("favs_none"))}</span>`;
    box.querySelectorAll("a").forEach(x => x.addEventListener("click", close));
  } catch { box.innerHTML = ""; }
}

function lazy(sec) {
  if (sec === "notif") renderNotif();
  if (sec === "mine") loadMine();
}
async function loadMine() {
  const box = $("#ac-mine"); if (!box) return;
  try {
    const mine = (await api("/entries")).entries.filter(e => e.author_id === user.id);
    box.innerHTML = mine.length ? mine.map(e => `<a class="ac-entry" href="/boulder/entry?id=${encodeURIComponent(e.id)}">${esc(e.title || e.grade)} <span class="ac-hint">${esc(e.grade)}</span></a>`).join("")
      : `<p class="ac-hint">${esc(tr("mine_none"))}</p>`;
  } catch { box.innerHTML = ""; }
}

// Bild quadratisch zuschneiden und auf 256 px verkleinern
async function shrinkImage(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height), c = document.createElement("canvas");
  c.width = c.height = 256;
  c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 256, 256);
  let url = c.toDataURL("image/webp", 0.8);
  if (!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", 0.82);
  return url;
}

// =========================================================
// Push-Benachrichtigungen
// =========================================================
const pushOK = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let notif = null; // { prefs, devices }

const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function deviceSub() {
  if (!pushOK) return null;
  const reg = await navigator.serviceWorker.getRegistration("/");
  return reg ? reg.pushManager.getSubscription() : null;
}
async function subscribeDevice() {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("denied");
  const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const { key } = await api("/push/key");
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: unb64u(key) });
  }
  await api("/push/subscribe", { method: "POST", body: sub.toJSON() });
}
async function unsubscribeDevice() {
  try {
    const sub = await deviceSub(); if (!sub) return;
    await api("/push/unsubscribe", { method: "POST", body: { endpoint: sub.endpoint } }).catch(() => {});
    await sub.unsubscribe();
  } catch {}
}

const defaults = () => ({ on: false, until: null, mode: "daily", hour: 19, areas: [], home: null, radius: 0, disc: "both",
  tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin", lang: L() });
function distKm(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}
const discOk = (a, d) => d === "both" || a.type === "both" || a.type === d;
let areaQuery = "", saveTimer = null, placeHits = [];

// Laden (einmal) und danach immer sofort neu zeichnen, ohne Warten.
// Vorher gab es hier ein Durcheinander: mehrere Zeichnungen liefen gleichzeitig und die
// Antwort des Servers überschrieb neuere Klicks.
let notifMod = null, devSub = null;
async function renderNotif() {
  const box = $("#ac-notif"); if (!box) return;
  if (!notif || !notifMod) {
    try { notif = await api("/me/notif"); } catch { box.innerHTML = `<p class="ac-err">${esc(tr("e_any"))}</p>`; return; }
    notif.prefs = notif.prefs || defaults();
    notifMod = await loadAreas();
    devSub = await deviceSub().catch(() => null);
  }
  drawNotif();
}
async function refreshSub() { devSub = await deviceSub().catch(() => null); drawNotif(); }
function drawNotif() {
  const box = $("#ac-notif"); if (!box || !notif || !notifMod) return;
  const { AREAS, COUNTRY_DE } = notifMod;
  const p = notif.prefs, sub = devSub;
  const perm = pushOK ? Notification.permission : "default";
  const pool = AREAS.filter(a => discOk(a, p.disc));
  const inRadius = p.home && p.radius ? pool.filter(a => distKm(p.home, a) <= p.radius) : [];
  const total = new Set([...pool.filter(a => p.areas.includes(a.id)).map(a => a.id), ...inRadius.map(a => a.id)]).size;
  const q = areaQuery.trim().toLowerCase();
  const shown = pool.filter(a => !q || (a.name + " " + a.place + " " + a.country).toLowerCase().includes(q));
  const countries = [...new Set(shown.map(a => a.country))];
  const cName = c => (L() === "de" && COUNTRY_DE && COUNTRY_DE[c]) || c;
  const today = new Date().toISOString().slice(0, 10);
  const chips = (name, list, val) => `<div class="ac-chips">${list.map(([k, l]) => `<button type="button" class="ac-chip" data-${name}="${k}" aria-pressed="${String(val) === String(k)}">${esc(l)}</button>`).join("")}</div>`;

  let status = "";
  if (!pushOK) status = `<div class="ac-note">${esc(tr(isIOS && !standalone ? "n_ios" : "n_unsupported"))}</div>`;
  else if (perm === "denied") status = `<div class="ac-note">${esc(tr("n_denied"))}</div>`;

  box.innerHTML = `${status}
    <label class="ac-switch"><input type="checkbox" id="n-on" ${p.on ? "checked" : ""} ${pushOK && perm !== "denied" ? "" : "disabled"}><span></span>${esc(tr("notif_on"))}</label>
    ${p.on ? `<p class="ac-hint">${esc(tr("n_devices", { n: notif.devices }))}${pushOK && !sub ? ` <button type="button" class="ac-link" id="n-this">${esc(tr("n_this"))}</button>` : ""}</p>` : ""}
    <span class="ac-label">${esc(tr("until"))}</span>
    <div class="ac-row"><input type="date" id="n-until" min="${today}" value="${esc(p.until || "")}">${p.until ? `<button type="button" class="ac-link" id="n-noend">✕</button>` : ""}</div>
    <p class="ac-hint">${esc(tr("until_hint"))}</p>
    <span class="ac-label">${esc(tr("mode"))}</span>
    ${chips("mode", [["daily", tr("m_daily")], ["good", tr("m_good")], ["weekend", tr("m_weekend")]], p.mode)}
    <span class="ac-label">${esc(tr("hour"))}</span>
    <div class="ac-row"><select id="n-hour">${Array.from({ length: 24 }, (_, h) => `<option value="${h}" ${h === p.hour ? "selected" : ""}>${String(h).padStart(2, "0")}:00</option>`).join("")}</select></div>
    <p class="ac-hint">${esc(tr("hour_hint"))}</p>
    <span class="ac-label">${esc(tr("disc"))}</span>
    ${chips("disc", [["boulder", tr("d_boulder")], ["rope", tr("d_rope")], ["both", tr("d_both")]], p.disc)}
    <span class="ac-label">${esc(tr("radius"))}</span>
    ${chips("radius", [[0, tr("off")], [10, "10 km"], [30, "30 km"], [50, "50 km"], [100, "100 km"], [200, "200 km"]], p.radius)}
    ${p.radius ? `<p class="ac-hint">${esc(tr("home"))}: <strong>${esc(p.home ? p.home.name || `${p.home.lat.toFixed(2)}, ${p.home.lon.toFixed(2)}` : tr("home_none"))}</strong>${p.home ? " · " + esc(tr("in_radius", { n: inRadius.length })) : ""}</p>
      <div class="ac-row"><button type="button" class="ac-btn sm ghost" id="n-gps">${esc(tr("use_gps"))}</button></div>
      <div class="ac-row"><input id="n-place" placeholder="${esc(tr("home_search"))}" autocomplete="off"></div>
      <div id="n-places" class="ac-chips">${placeHits.map((h, i) => `<button type="button" class="ac-chip" data-place="${i}">${esc(h.label)}</button>`).join("")}</div>` : ""}
    <span class="ac-label">${esc(tr("areas"))} (${p.areas.length})</span>
    <div class="ac-row"><input id="n-q" type="search" placeholder="${esc(tr("search"))}" value="${esc(areaQuery)}">${user.favs && user.favs.length ? `<button type="button" class="ac-btn sm ghost" id="n-favs">${esc(tr("from_favs"))}</button>` : ""}</div>
    <div class="ac-areas">${countries.map(c => `<div class="ac-country">${esc(cName(c))}</div>` + shown.filter(a => a.country === c).map(a =>
      `<label class="ac-area"><input type="checkbox" data-area="${esc(a.id)}" ${p.areas.includes(a.id) ? "checked" : ""}> ${esc(a.name)} <span>${esc(a.place)}</span></label>`).join("")).join("")}</div>
    <p class="ac-total">${esc(total ? tr("total", { n: total }) : tr("total0"))}</p>
    <div class="ac-row"><button type="button" class="ac-btn sm" id="n-test" ${notif.devices || sub ? "" : "disabled"}>${esc(tr("test"))}</button><span class="ac-hint" id="n-msg"></span></div>`;

  const set = (patch, redraw = true) => { Object.assign(notif.prefs, patch); queueSave(); if (redraw) drawNotif(); };
  $("#n-on").addEventListener("change", async e => {
    if (e.target.checked) {
      try { await subscribeDevice(); notif.devices = Math.max(1, notif.devices); set({ on: true }); }
      catch { e.target.checked = false; }
      await refreshSub();
    } else { set({ on: false }); await unsubscribeDevice(); notif.devices = Math.max(0, notif.devices - 1); await refreshSub(); }
  });
  $("#n-this")?.addEventListener("click", async () => { try { await subscribeDevice(); notif.devices++; } catch {} refreshSub(); });
  $("#n-until").addEventListener("change", e => set({ until: e.target.value || null }));
  $("#n-noend")?.addEventListener("click", () => set({ until: null }));
  $("#n-hour").addEventListener("change", e => set({ hour: Number(e.target.value) }, false));
  box.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => set({ mode: b.dataset.mode })));
  box.querySelectorAll("[data-disc]").forEach(b => b.addEventListener("click", () => set({ disc: b.dataset.disc })));
  box.querySelectorAll("[data-radius]").forEach(b => b.addEventListener("click", () => set({ radius: Number(b.dataset.radius) })));
  box.querySelectorAll("[data-area]").forEach(c => c.addEventListener("change", () => {
    const s = new Set(p.areas); c.checked ? s.add(c.dataset.area) : s.delete(c.dataset.area);
    set({ areas: [...s] });
  }));
  $("#n-favs")?.addEventListener("click", () => set({ areas: [...new Set([...p.areas, ...user.favs])] }));
  const q2 = $("#n-q");
  q2.addEventListener("input", () => { areaQuery = q2.value; const pos = q2.selectionStart; drawNotif(); const n = $("#n-q"); n.focus(); n.setSelectionRange(pos, pos); });
  $("#n-gps")?.addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
      pos => set({ home: { lat: +pos.coords.latitude.toFixed(3), lon: +pos.coords.longitude.toFixed(3), name: "" } }),
      () => { $("#n-msg").textContent = tr("gps_err"); }, { timeout: 10000 });
  });
  const place = $("#n-place");
  place?.addEventListener("keydown", async e => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place.value)}&count=5&language=${L()}`).then(r => r.json());
      placeHits = (r.results || []).map(x => ({ lat: x.latitude, lon: x.longitude, label: [x.name, x.admin1, x.country].filter(Boolean).join(", "), name: x.name }));
      drawNotif();
    } catch {}
  });
  box.querySelectorAll("[data-place]").forEach(b => b.addEventListener("click", () => {
    const h = placeHits[+b.dataset.place]; placeHits = [];
    set({ home: { lat: +h.lat.toFixed(3), lon: +h.lon.toFixed(3), name: h.name } });
  }));
  $("#n-test").addEventListener("click", async () => {
    $("#n-msg").textContent = "…";
    try { await flushSave(); const r = await api("/push/test", { method: "POST" }); $("#n-msg").textContent = tr(r.ok ? "test_ok" : "test_none"); }
    catch { $("#n-msg").textContent = tr("e_any"); }
  });
}
function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(flushSave, 500); }
async function flushSave() {
  clearTimeout(saveTimer);
  if (!notif) return;
  notif.prefs.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || notif.prefs.tz;
  notif.prefs.lang = L();
  // Antwort nicht übernehmen: sonst gehen Klicks verloren, die während des Speicherns passiert sind
  try { await api("/me/notif", { method: "PUT", body: { ...notif.prefs } }); } catch {}
}

// ---------- Für andere Seiten ----------
window.JTTMAccount = { me: () => meP, open, api };
meP.then(drawButton);
drawButton();
document.dispatchEvent(new CustomEvent("accountready"));
