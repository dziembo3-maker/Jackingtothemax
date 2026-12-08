// =========================================================
// Push-Nachrichten für den Friction Forecast (Dez. 2026)
// - Nur mit Konto. Ein Konto kann mehrere Geräte (Abos) haben.
// - Einmal am Tag eine Zusammenfassung, zur eingestellten Uhrzeit (Ortszeit des Nutzers)
// - Web Push ohne fremde Bibliotheken: VAPID-Signatur + Verschlüsselung (RFC 8291, aes128gcm)
// - Das VAPID-Schlüsselpaar wird beim ersten Mal erzeugt und in der Tabelle kv gespeichert
// =========================================================
import { AREAS } from "../public/frictionforecast/areas.js";
import { fetchForecast, PAST_DAYS } from "../public/frictionforecast/openmeteo.js";
import { buildForecast } from "../public/frictionforecast/score.js";

const CONTACT = "mailto:jackingtothemax@gmail.com"; // Pflichtangabe für Push-Dienste
const PUSH_HOSTS = [/\.googleapis\.com$/, /\.push\.apple\.com$/, /\.mozilla\.com$/, /\.notify\.windows\.com$/, /\.mozaws\.net$/];
const MODES = ["daily", "good", "weekend"];
const DISC = ["boulder", "rope", "both"];

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const concat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};

// ---------- VAPID-Schlüssel ----------
let vapidCache = null;
async function vapid(env) {
  if (vapidCache) return vapidCache;
  let row = await env.DB.prepare(`SELECT v FROM kv WHERE k = 'vapid'`).first();
  if (!row) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
    const pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
    // INSERT OR IGNORE: falls zwei Aufrufe gleichzeitig kommen, gewinnt der erste
    await env.DB.prepare(`INSERT OR IGNORE INTO kv (k, v) VALUES ('vapid', ?)`).bind(JSON.stringify({ jwk, pub })).run();
    row = await env.DB.prepare(`SELECT v FROM kv WHERE k = 'vapid'`).first();
  }
  const { jwk, pub } = JSON.parse(row.v);
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  vapidCache = { key, pub };
  return vapidCache;
}
async function vapidHeader(env, endpoint) {
  const { key, pub } = await vapid(env);
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: CONTACT })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(`${head}.${claims}`));
  return `vapid t=${head}.${claims}.${b64u(sig)}, k=${pub}`;
}

// ---------- Verschlüsselung (RFC 8291) ----------
async function hkdf(salt, ikm, info, bytes) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, bytes * 8));
}
export async function encryptPayload(text, p256dh, auth) {
  const uaPub = unb64u(p256dh), authSecret = unb64u(auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc.encode("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aes, concat(enc.encode(text), new Uint8Array([2]))));
  const head = new Uint8Array(21);
  head.set(salt, 0);
  new DataView(head.buffer).setUint32(16, 4096);
  head[20] = 65;
  return concat(head, asPub, ct);
}

// Eine Nachricht an ein Gerät. Gibt false zurück, wenn das Abo nicht mehr gilt (dann löschen).
async function sendOne(env, sub, msg) {
  const res = await fetch(sub.endpoint, {
    method: "POST",
    headers: {
      authorization: await vapidHeader(env, sub.endpoint),
      "content-encoding": "aes128gcm",
      "content-type": "application/octet-stream",
      ttl: String(12 * 3600),
      urgency: "normal",
    },
    body: await encryptPayload(JSON.stringify(msg), sub.p256dh, sub.auth),
  });
  if (res.status === 404 || res.status === 410) {
    await env.DB.prepare(`DELETE FROM push_subs WHERE endpoint = ?`).bind(sub.endpoint).run();
    return false;
  }
  if (!res.ok) console.error("push", res.status, await res.text().catch(() => ""));
  return res.ok;
}
async function sendToUser(env, userId, msg) {
  const { results } = await env.DB.prepare(`SELECT endpoint, p256dh, auth FROM push_subs WHERE user_id = ?`).bind(userId).all();
  let ok = 0;
  for (const s of results) if (await sendOne(env, s, msg).catch((e) => (console.error(e), false))) ok++;
  return { devices: results.length, ok };
}

// ---------- Einstellungen ----------
function cleanPrefs(b) {
  const num = (v, lo, hi, d) => (Number.isFinite(Number(v)) ? Math.min(hi, Math.max(lo, Number(v))) : d);
  const ids = new Set(AREAS.map((a) => a.id));
  let tz = String(b.tz || "Europe/Berlin");
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "Europe/Berlin"; }
  const home = b.home && Number.isFinite(Number(b.home.lat)) && Number.isFinite(Number(b.home.lon))
    ? { lat: num(b.home.lat, -90, 90, 0), lon: num(b.home.lon, -180, 180, 0), name: String(b.home.name || "").slice(0, 80) } : null;
  return {
    on: Boolean(b.on),
    until: /^\d{4}-\d{2}-\d{2}$/.test(b.until || "") ? b.until : null,
    mode: MODES.includes(b.mode) ? b.mode : "daily",
    hour: Math.round(num(b.hour, 0, 23, 19)),
    areas: (Array.isArray(b.areas) ? b.areas : []).filter((id) => ids.has(id)).slice(0, 100),
    home,
    radius: Math.round(num(b.radius, 0, 500, 0)),
    disc: DISC.includes(b.disc) ? b.disc : "both",
    tz,
    lang: b.lang === "en" ? "en" : "de",
  };
}
const readPrefs = (s) => { try { return s ? cleanPrefs(JSON.parse(s)) : null; } catch { return null; } };

function validEndpoint(e) {
  try {
    const u = new URL(e);
    return u.protocol === "https:" && PUSH_HOSTS.some((r) => r.test(u.hostname)) && e.length < 1000;
  } catch { return false; }
}

export async function pushApi(request, env, url, H) {
  const p = url.pathname, method = request.method;

  if (p === "/api/push/key" && method === "GET") return H.json({ key: (await vapid(env)).pub });

  if (p === "/api/push/subscribe" && method === "POST") {
    const me = await H.requireUser(request, env);
    const b = await H.body(request);
    const keys = b.keys || {};
    if (!validEndpoint(b.endpoint) || !/^[\w-]{80,100}$/.test(keys.p256dh || "") || !/^[\w-]{16,30}$/.test(keys.auth || "")) H.fail(400, "bad subscription");
    await env.DB.prepare(`INSERT INTO push_subs (endpoint, user_id, p256dh, auth, created_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`)
      .bind(b.endpoint, me.id, keys.p256dh, keys.auth, H.now()).run();
    return H.json({ ok: true });
  }
  if (p === "/api/push/unsubscribe" && method === "POST") {
    const me = await H.requireUser(request, env);
    const b = await H.body(request);
    await env.DB.prepare(`DELETE FROM push_subs WHERE endpoint = ? AND user_id = ?`).bind(String(b.endpoint || ""), me.id).run();
    return H.json({ ok: true });
  }
  if (p === "/api/me/notif") {
    const me = await H.requireUser(request, env);
    if (method === "GET") {
      const row = await env.DB.prepare(`SELECT notif FROM users WHERE id = ?`).bind(me.id).first();
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM push_subs WHERE user_id = ?`).bind(me.id).first();
      return H.json({ prefs: readPrefs(row && row.notif), devices: n.n });
    }
    if (method === "PUT") {
      const prefs = cleanPrefs(await H.body(request));
      // notif_sent zurücksetzen, damit eine geänderte Uhrzeit heute noch greift
      await env.DB.prepare(`UPDATE users SET notif = ?, notif_sent = NULL WHERE id = ?`).bind(JSON.stringify(prefs), me.id).run();
      return H.json({ prefs });
    }
  }
  // Probe-Nachricht: schickt die Zusammenfassung sofort (oder einen Hinweis, wenn nichts passt)
  if (p === "/api/push/test" && method === "POST") {
    const me = await H.requireUser(request, env);
    const row = await env.DB.prepare(`SELECT notif FROM users WHERE id = ?`).bind(me.id).first();
    const prefs = readPrefs(row && row.notif) || cleanPrefs({});
    const local = localParts(prefs.tz);
    const plan = planFor(prefs, local, true);
    let msg = null;
    if (plan.areas.length) {
      const fc = await forecastFor(plan.areas);
      msg = messageFor(prefs, plan, fc, true);
    }
    if (!msg) msg = { title: prefs.lang === "en" ? "Friction Forecast" : "Friction Forecast", body: prefs.lang === "en" ? "Notifications work. Choose areas or a radius to get forecasts." : "Benachrichtigungen funktionieren. Wähle Gebiete oder einen Umkreis, um Vorhersagen zu bekommen.", url: "/frictionforecast/" };
    return H.json(await sendToUser(env, me.id, msg));
  }
  return null;
}

// ---------- Tägliche Zusammenfassung ----------
function localParts(tz, d = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" });
  const o = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${o.year}-${o.month}-${o.day}`, hour: Number(o.hour), weekday: o.weekday };
}
const addDays = (date, n) => {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
function distKm(a, b) {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}
const discOk = (area, disc) => disc === "both" || area.type === "both" || area.type === disc;

// Welche Gebiete, welcher Tag? test = true: Uhrzeit/Wochentag egal
function planFor(prefs, local, test = false) {
  const chosen = new Set(prefs.areas);
  const areas = AREAS.filter((a) => discOk(a, prefs.disc) &&
    (chosen.has(a.id) || (prefs.home && prefs.radius > 0 && distKm(prefs.home, a) <= prefs.radius)));
  // Abends (ab 12 Uhr) geht es um morgen, morgens um heute
  const day = local.hour >= 12 ? addDays(local.date, 1) : local.date;
  if (prefs.mode === "weekend" && (test || local.weekday === "Thu")) {
    // Nächster Samstag und Sonntag
    const wd = new Date(local.date + "T12:00:00Z").getUTCDay();
    const sat = addDays(local.date, (6 - wd + 7) % 7 || 7);
    return { areas, days: [sat, addDays(sat, 1)], weekend: true };
  }
  return { areas, days: [day], weekend: false };
}

async function forecastFor(areas) {
  const raw = await fetchForecast(areas);
  return buildForecast(raw, areas, PAST_DAYS);
}

function messageFor(prefs, plan, fc, test = false) {
  const de = prefs.lang !== "en";
  const name = (a) => a.name;
  const wd = (date) => new Date(date + "T12:00:00Z").toLocaleDateString(de ? "de-DE" : "en-GB", { weekday: "short", timeZone: "UTC" });
  // Bester Tag je Gebiet unter den Zieltagen
  const rows = fc.areas.map((a) => {
    const ds = a.days.filter((d) => plan.days.includes(d.date));
    const best = ds.sort((x, y) => y.score - x.score)[0];
    return best ? { a, d: best } : null;
  }).filter(Boolean).sort((x, y) => y.d.score - x.d.score);
  if (!rows.length) return null;
  const good = rows.filter((r) => r.d.rating === "good");
  if (prefs.mode === "good" && !good.length && !test) return null;

  const show = (prefs.mode === "good" && good.length ? good : rows).slice(0, 5);
  // Eine Zeile je Gebiet: Bewertung · Wert · Grund · Temperatur (helle Stunden) · bestes Fenster
  const RATING = de ? { good: "Gut", okay: "Okay", bad: "Schlecht", wet: "Nass" } : { good: "Good", okay: "Okay", bad: "Bad", wet: "Wet" };
  const REASON = de ? { rain: "Regen", wet: "Fels nass", dew: "schmierig", hot: "zu warm", cold: "zu kalt", humid: "feucht", wind: "windig", snow: "Schnee" }
    : { rain: "rain", wet: "wet rock", dew: "greasy", hot: "too warm", cold: "too cold", humid: "humid", wind: "windy", snow: "snow" };
  const lineFor = (r) => {
    const d = r.d, hrs = (d.hours || []).filter((h) => !h.dark);
    const temps = (hrs.length ? hrs : d.hours || []).map((h) => h.temp);
    // Nass: kein Wert (wäre immer 0), sonst Bewertung + Wert + Hauptgrund
    const parts = d.rating === "wet" ? [RATING.wet] : [RATING[d.rating] || d.rating, String(d.score)];
    if (d.reason && d.reason !== "wet") parts.push(REASON[d.reason] || d.reason);
    if (temps.length) {
      const lo = Math.min(...temps), hi = Math.max(...temps);
      parts.push(lo === hi ? `${lo} °C` : `${lo}–${hi} °C`);
    }
    if (d.rating === "good" || d.rating === "okay") parts.push(d.window.replace(/:00/g, "").replace(/\b0(\d)/g, "$1") + (de ? " Uhr" : ""));
    return `${name(r.a)}${plan.weekend ? ` (${wd(d.date)})` : ""}: ${parts.join(" · ")}`;
  };
  const line = show.map(lineFor).join("\n");
  const day = plan.weekend ? (de ? "Wochenende" : "Weekend")
    : `${plan.days[0] === localParts(prefs.tz).date ? (de ? "Heute" : "Today") : (de ? "Morgen" : "Tomorrow")} (${wd(plan.days[0])})`;
  const n = rows.length;
  const title = good.length
    ? (de ? `${day}: ${good.length} von ${n} ${n === 1 ? "Gebiet" : "Gebieten"} gut` : `${day}: ${good.length} of ${n} area${n === 1 ? "" : "s"} good`)
    : (de ? `${day}: kein Gebiet gut` : `${day}: no area good`);

  // Hinweis auf einen deutlich besseren Tag in den 3 Tagen danach
  let hint = "";
  if (!plan.weekend) {
    const later = [1, 2, 3].map((n) => addDays(plan.days[0], n));
    let top = null;
    for (const a of fc.areas) for (const d of a.days) {
      if (later.includes(d.date) && d.rating === "good" && (!top || d.score > top.d.score)) top = { a, d };
    }
    if (top && top.d.score >= rows[0].d.score + 10) {
      hint = de ? `\nBesser am ${wd(top.d.date)}: ${name(top.a)} ${top.d.score}` : `\nBetter on ${wd(top.d.date)}: ${name(top.a)} ${top.d.score}`;
    }
  }
  const one = show.length === 1 ? show[0].a.id : null;
  return { title, body: line + hint, url: one ? `/frictionforecast/#${one}` : "/frictionforecast/", tag: "ff-daily" };
}

// Läuft jede Stunde (Cron in wrangler.jsonc)
export async function runDaily(env) {
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.notif, u.notif_sent FROM users u
     WHERE u.notif IS NOT NULL AND u.revoked = 0 AND EXISTS (SELECT 1 FROM push_subs s WHERE s.user_id = u.id)`).all();
  const due = [];
  for (const u of results) {
    const prefs = readPrefs(u.notif);
    if (!prefs || !prefs.on) continue;
    const local = localParts(prefs.tz);
    // Enddatum erreicht: ausschalten
    if (prefs.until && local.date > prefs.until) {
      prefs.on = false;
      await env.DB.prepare(`UPDATE users SET notif = ? WHERE id = ?`).bind(JSON.stringify(prefs), u.id).run();
      continue;
    }
    if (local.hour !== prefs.hour || u.notif_sent === local.date) continue;
    if (prefs.mode === "weekend" && local.weekday !== "Thu") continue;
    const plan = planFor(prefs, local);
    if (!plan.areas.length) continue;
    due.push({ id: u.id, prefs, local, plan });
  }
  if (!due.length) return;
  // Eine Wetter-Abfrage für alle benötigten Gebiete zusammen
  const need = [...new Map(due.flatMap((d) => d.plan.areas).map((a) => [a.id, a])).values()];
  const fc = await forecastFor(need);
  const byId = new Map(fc.areas.map((a) => [a.id, a]));
  for (const d of due) {
    const own = { areas: d.plan.areas.map((a) => byId.get(a.id)).filter(Boolean) };
    const msg = messageFor(d.prefs, d.plan, own);
    // Auch ohne Nachricht (Modus "nur wenn gut") als erledigt markieren
    await env.DB.prepare(`UPDATE users SET notif_sent = ? WHERE id = ?`).bind(d.local.date, d.id).run();
    if (msg) await sendToUser(env, d.id, msg);
  }
}


// Nur für lokale Tests
export const _test = { planFor, messageFor, localParts };
