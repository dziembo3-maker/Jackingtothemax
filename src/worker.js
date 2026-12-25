// =========================================================
// Jacking to the Max – Worker
// Liefert die Website aus (Ordner public) und beantwortet /api/... für die
// Boulder-Datenbank: Einträge, Einladungen/Login, Video-Upload über Cloudflare Stream.
//
// Geheimnisse im Dashboard (Settings -> Variables and secrets):
//   STREAM_API_TOKEN  – Token mit "Stream: Edit"
//   ADMIN_KEY         – frei gewähltes Passwort für die Verwaltung
// =========================================================
import { ALL_TAGS, ANGLE_KEYS, GRADES } from "../public/boulder/taxonomy.js";
import { ograderLatest } from "./ograder.js";
import { ensureAccountSchema, accountApi } from "./accounts.js";
import { pushApi, runDaily } from "./push.js";

// Holt ein YouTube-Vorschaubild und speichert es im Cloudflare-Cache (ein Tag)
async function youtubeThumb(id, ctx) {
  const cache = caches.default;
  const key = new Request("https://jackingtothemax.com/api/thumb/yt/" + id);
  const hit = await cache.match(key);
  if (hit) return hit;
  const res = await fetch("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg");
  if (!res.ok) return new Response("not found", { status: 404 });
  const out = new Response(res.body, {
    headers: { "content-type": res.headers.get("content-type") || "image/jpeg", "cache-control": "public, max-age=86400" },
  });
  if (ctx) ctx.waitUntil(cache.put(key, out.clone()));
  return out;
}

const COOKIE = "jttm_s";
const NOINDEX = /^\/boulder\/(admin|join|new)/;
const SESSION_DAYS = 400;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // O-Grader: neue Begehungen von Adam Ondra (braucht keine Datenbank)
    if (url.pathname === "/api/ograder/latest" || url.pathname === "/ograder/latest.json") {
      return ograderLatest(request, ctx);
    }
    // YouTube-Vorschaubilder über unseren Server: so geht beim Anzeigen keine IP an Google
    {
      const m = url.pathname.match(/^\/api\/thumb\/yt\/([\w-]{11})$/);
      if (m) return youtubeThumb(m[1], ctx);
    }
    if (!url.pathname.startsWith("/api/")) {
      const res = await env.ASSETS.fetch(request);
      // Interne Seiten (Login, Einladung, Eintragen) nicht in Suchmaschinen aufnehmen
      if (NOINDEX.test(url.pathname)) {
        const r = new Response(res.body, res);
        r.headers.set("X-Robots-Tag", "noindex, nofollow");
        return r;
      }
      return res;
    }
    try {
      await ensureSchema(env);
      return await api(request, env, url);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "server error" }, 500);
    }
  },
  // Stündlich (Cron in wrangler.jsonc): tägliche Push-Zusammenfassung zur eingestellten Uhrzeit
  async scheduled(event, env, ctx) {
    await ensureSchema(env);
    ctx.waitUntil(runDaily(env).catch((e) => console.error("daily push", e)));
  }
};

// ---------- Hilfsfunktionen ----------
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new HttpError(status, msg); };
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...headers } });
const now = () => Date.now();
function randomToken(bytes = 24) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function body(request) {
  try { return await request.json(); } catch { fail(400, "invalid json"); }
}
function cookieHeader(token, maxAge) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

// ---------- Datenbank-Struktur (wird beim ersten Aufruf angelegt) ----------
let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'setter',
      invite_hash TEXT, revoked INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '',
      grade TEXT NOT NULL DEFAULT '', angle TEXT NOT NULL DEFAULT '', tags TEXT NOT NULL DEFAULT '[]',
      video_kind TEXT NOT NULL DEFAULT '', video_ref TEXT NOT NULL DEFAULT '', thumb TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0, author_id TEXT, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`)
  ]);
  // Spätere Ergänzungen an bestehenden Tabellen
  try { await env.DB.prepare(`ALTER TABLE entries ADD COLUMN inspiration INTEGER NOT NULL DEFAULT 0`).run(); }
  catch (e) { /* Spalte gibt es schon */ }
  // Profilbild: klein und komprimiert direkt in der Datenbank (als data:-URL), avatar_at = Zeitstempel für den Cache
  try { await env.DB.prepare(`ALTER TABLE users ADD COLUMN avatar TEXT`).run(); } catch (e) {}
  try { await env.DB.prepare(`ALTER TABLE users ADD COLUMN avatar_at INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) {}
  // Einladungslink: bleibt gespeichert, invite_used = 1 heißt "eingelöst" (Admin kann ihn wieder gültig machen)
  try { await env.DB.prepare(`ALTER TABLE users ADD COLUMN invite_used INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) {}
  // Darf andere einladen (ohne Admin zu sein)
  try { await env.DB.prepare(`ALTER TABLE users ADD COLUMN can_invite INTEGER NOT NULL DEFAULT 0`).run(); } catch (e) {}
  try { await env.DB.prepare(`ALTER TABLE users ADD COLUMN invited_by TEXT`).run(); } catch (e) {}
  // Konten mit Benutzername/Passwort und Push (Dez. 2026)
  await ensureAccountSchema(env);
  schemaReady = true;
}

// ---------- Wer ist angemeldet? ----------
async function currentUser(request, env) {
  const m = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return null;
  const row = await env.DB.prepare(
    `SELECT u.id, u.name, u.role, u.avatar_at, u.can_invite, u.username, (u.pass IS NOT NULL) AS has_pass FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND u.revoked = 0`).bind(await sha256(m[1])).first();
  return row || null;
}
async function requireUser(request, env) {
  return (await currentUser(request, env)) || fail(401, "not logged in");
}
async function requireAdmin(request, env) {
  const u = await requireUser(request, env);
  if (u.role !== "admin") fail(403, "admin only");
  return u;
}
// Eintragen und Videos hochladen dürfen nur Routesetter und Admins
async function requireSetter(request, env) {
  const u = await requireUser(request, env);
  if (u.role !== "admin" && u.role !== "setter") fail(403, "setters only");
  return u;
}
async function newSession(env, userId) {
  const token = randomToken(32);
  await env.DB.prepare(`INSERT INTO sessions (token_hash, user_id, created_at) VALUES (?, ?, ?)`)
    .bind(await sha256(token), userId, now()).run();
  return cookieHeader(token, SESSION_DAYS * 86400);
}

// ---------- Videos ----------
function parseLink(link) {
  link = String(link || "").trim();
  let m = link.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  if (m) return { kind: "youtube", ref: m[1], thumb: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` };
  m = link.match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/);
  if (m) return { kind: "instagram", ref: m[1], thumb: "" };
  return null;
}
async function streamApi(env, path, init = {}) {
  if (!env.STREAM_API_TOKEN) fail(500, "stream not configured");
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/stream${path}`, {
    ...init, headers: { authorization: `Bearer ${env.STREAM_API_TOKEN}`, "content-type": "application/json", ...(init.headers || {}) }
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.success === false) {
    console.error("stream api", r.status, JSON.stringify(data.errors || data));
    // Grund von Cloudflare Stream mitgeben (z. B. Speicher voll), damit man den Fehler auf der Seite sieht
    const why = data.errors && data.errors[0] ? `${data.errors[0].code}: ${data.errors[0].message}` : String(r.status);
    fail(502, "stream error (" + why.slice(0, 160) + ")");
  }
  return data.result;
}
async function streamVideo(env, uid) {
  const v = await streamApi(env, `/${uid}`);
  return { kind: "stream", ref: uid, thumb: v.thumbnail || `https://videodelivery.net/${uid}/thumbnails/thumbnail.jpg` };
}

// ---------- Eingaben prüfen ----------
async function cleanEntry(env, input) {
  const tags = [...new Set(Array.isArray(input.tags) ? input.tags : [])].filter(t => ALL_TAGS.includes(t));
  if (!tags.length) fail(400, "at least one style");
  const out = {
    title: String(input.title || "").trim().slice(0, 120),
    body: String(input.body || "").trim().slice(0, 6000),
    grade: GRADES.includes(input.grade) ? input.grade : fail(400, "grade required"),
    inspiration: input.inspiration ? 1 : 0,
    // mehrere Wandneigungen möglich, gespeichert als "platte,senkrecht"
    angle: (() => {
      const list = Array.isArray(input.angles) ? input.angles : String(input.angle || "").split(",");
      return ANGLE_KEYS.filter(k => list.includes(k)).join(",");
    })(),
    tags: JSON.stringify(tags),
    video_kind: "", video_ref: "", thumb: ""
  };
  if (input.stream_uid) {
    if (!/^[a-f0-9]{32}$/.test(input.stream_uid)) fail(400, "bad video id");
    const v = await streamVideo(env, input.stream_uid);
    Object.assign(out, { video_kind: v.kind, video_ref: v.ref, thumb: v.thumb });
  } else if (input.link) {
    const v = parseLink(input.link) || fail(400, "unknown link");
    Object.assign(out, { video_kind: v.kind, video_ref: v.ref, thumb: v.thumb });
  }
  return out;
}
function canEdit(user, entry) {
  return user && (user.role === "admin" || user.id === entry.author_id);
}

// ---------- Schnittstellen ----------
async function api(request, env, url) {
  const p = url.pathname, method = request.method;
  let m;

  if (p === "/api/health") return json({ ok: true, stream: Boolean(env.STREAM_API_TOKEN), admin: Boolean(env.ADMIN_KEY) });

  // Wer bin ich?
  if (p === "/api/me" && method === "GET") {
    const u = await currentUser(request, env);
    return json({ user: u ? { id: u.id, name: u.name, role: u.role, avatar_at: u.avatar_at || 0,
      can_invite: u.role === "admin" || Boolean(u.can_invite), username: u.username || null, has_pass: Boolean(u.has_pass) } : null });
  }

  // Eigenen Namen ändern
  if (p === "/api/me/name" && method === "POST") {
    const u = await requireUser(request, env);
    const name = String((await body(request)).name || "").trim().slice(0, 40) || fail(400, "name required");
    await env.DB.prepare(`UPDATE users SET name = ? WHERE id = ?`).bind(name, u.id).run();
    return json({ name });
  }

  // Eigenes Profilbild setzen oder entfernen (das Bild wird im Browser schon auf 256 px verkleinert)
  if (p === "/api/me/avatar" && (method === "POST" || method === "DELETE")) {
    const u = await requireUser(request, env);
    let data = null;
    if (method === "POST") {
      data = String((await body(request)).data || "");
      if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(data)) fail(400, "bad image");
      if (data.length > 160000) fail(413, "image too large");
    }
    const at = data ? now() : 0;
    await env.DB.prepare(`UPDATE users SET avatar = ?, avatar_at = ? WHERE id = ?`).bind(data, at, u.id).run();
    return json({ avatar_at: at });
  }
  // Profilbild ausliefern
  if ((m = p.match(/^\/api\/avatar\/([\w-]+)$/)) && method === "GET") {
    const row = await env.DB.prepare(`SELECT avatar FROM users WHERE id = ?`).bind(m[1]).first();
    if (!row || !row.avatar) fail(404, "no avatar");
    const [, type, b64] = row.avatar.match(/^data:([^;]+);base64,(.*)$/);
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    return new Response(bin, { headers: { "content-type": type, "cache-control": "public, max-age=31536000, immutable" } });
  }

  // Einladungslink: erst nur nachsehen, für wen er ist (verbraucht ihn nicht –
  // so lösen auch Link-Vorschauen in WhatsApp & Co. nichts aus)
  if (p === "/api/join/check" && method === "POST") {
    const { code } = await body(request);
    const u = await env.DB.prepare(`SELECT name FROM users WHERE invite_hash = ? AND invite_used = 0 AND revoked = 0`)
      .bind(await sha256(String(code || ""))).first();
    if (!u) fail(403, "invalid invite");
    return json({ name: u.name });
  }
  // Einladungslink einlösen: gilt nur EIN Mal, danach ist er ungültig
  if (p === "/api/join" && method === "POST") {
    const { code } = await body(request);
    const h = await sha256(String(code || ""));
    const u = await env.DB.prepare(`SELECT id, name FROM users WHERE invite_hash = ? AND invite_used = 0 AND revoked = 0`).bind(h).first();
    if (!u) fail(403, "invalid invite");
    const r = await env.DB.prepare(`UPDATE users SET invite_used = 1 WHERE id = ? AND invite_hash = ? AND invite_used = 0`).bind(u.id, h).run();
    if (!r.meta || r.meta.changes !== 1) fail(403, "invalid invite"); // zwei Klicks gleichzeitig
    return json({ ok: true, name: u.name }, 200, { "set-cookie": await newSession(env, u.id) });
  }

  // Verwaltung: Anmeldung mit ADMIN_KEY
  if (p === "/api/admin/login" && method === "POST") {
    const { key } = await body(request);
    if (!env.ADMIN_KEY || !safeEqual(String(key || ""), env.ADMIN_KEY)) fail(403, "wrong key");
    // Schon mit eigenem Konto angemeldet (z. B. Max): dieses Konto bekommt Admin-Rechte
    const cur = await currentUser(request, env);
    if (cur) {
      await env.DB.prepare(`UPDATE users SET role = 'admin' WHERE id = ?`).bind(cur.id).run();
      return json({ ok: true });
    }
    let admin = await env.DB.prepare(`SELECT id FROM users WHERE role = 'admin' ORDER BY created_at LIMIT 1`).first();
    if (!admin) {
      admin = { id: crypto.randomUUID() };
      await env.DB.prepare(`INSERT INTO users (id, name, role, created_at) VALUES (?, 'Admin', 'admin', ?)`)
        .bind(admin.id, now()).run();
    }
    await env.DB.prepare(`UPDATE users SET revoked = 0 WHERE id = ?`).bind(admin.id).run();
    return json({ ok: true }, 200, { "set-cookie": await newSession(env, admin.id) });
  }

  if (p === "/api/logout" && method === "POST") {
    const m2 = (request.headers.get("cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
    if (m2) await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?`).bind(await sha256(m2[1])).run();
    return json({ ok: true }, 200, { "set-cookie": cookieHeader("", 0) });
  }

  // Verwaltung: Setter
  if (p === "/api/admin/users" && method === "GET") {
    await requireAdmin(request, env);
    const { results } = await env.DB.prepare(
      `SELECT u.id, u.name, u.role, u.revoked, u.created_at, u.can_invite, u.username, (u.pass IS NOT NULL) AS has_pass,
        (u.reset_hash IS NOT NULL AND u.reset_until > ${now()}) AS reset_open,
        (u.invite_hash IS NOT NULL AND u.invite_used = 0) AS link_open,
        (u.invite_hash IS NOT NULL AND u.invite_used = 1) AS can_reopen,
        (SELECT b.name FROM users b WHERE b.id = u.invited_by) AS invited_by_name,
        (SELECT COUNT(*) FROM entries e WHERE e.author_id = u.id) AS entries
       FROM users u ORDER BY u.created_at`).all();
    return json({ users: results });
  }
  // Neuen Setter einladen: Admins und alle mit Einlade-Recht
  if (p === "/api/admin/users" && method === "POST") {
    const me = await requireUser(request, env);
    if (me.role !== "admin" && !me.can_invite) fail(403, "not allowed");
    const name = String((await body(request)).name || "").trim().slice(0, 60) || fail(400, "name required");
    const id = crypto.randomUUID(), code = randomToken(24);
    await env.DB.prepare(`INSERT INTO users (id, name, role, invite_hash, invited_by, created_at) VALUES (?, ?, 'setter', ?, ?, ?)`)
      .bind(id, name, await sha256(code), me.id, now()).run();
    return json({ id, name, code });
  }
  if ((m = p.match(/^\/api\/admin\/users\/([\w-]+)\/(revoke|restore|newlink|reopen|invite-on|invite-off)$/)) && method === "POST") {
    const me = await requireAdmin(request, env);
    const [, id, action] = m;
    if (id === me.id && action === "revoke") fail(400, "cannot revoke yourself");
    if (action === "revoke") {
      await env.DB.batch([
        env.DB.prepare(`UPDATE users SET revoked = 1 WHERE id = ?`).bind(id),
        env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(id)
      ]);
      return json({ ok: true });
    }
    if (action === "restore") {
      await env.DB.prepare(`UPDATE users SET revoked = 0 WHERE id = ?`).bind(id).run();
      return json({ ok: true });
    }
    // Bisher verschickten Link noch einmal gültig machen (führt zum selben Konto)
    if (action === "reopen") {
      const r = await env.DB.prepare(`UPDATE users SET invite_used = 0, revoked = 0 WHERE id = ? AND invite_hash IS NOT NULL`).bind(id).run();
      if (!r.meta || r.meta.changes !== 1) fail(400, "no old link");
      return json({ ok: true });
    }
    // Einlade-Recht geben / nehmen (keine Admin-Rechte)
    if (action === "invite-on" || action === "invite-off") {
      await env.DB.prepare(`UPDATE users SET can_invite = ? WHERE id = ? AND role != 'admin'`).bind(action === "invite-on" ? 1 : 0, id).run();
      return json({ ok: true });
    }
    // Neuer Link (z. B. für ein weiteres Gerät): bisherige Anmeldungen bleiben bestehen
    const code = randomToken(24);
    await env.DB.prepare(`UPDATE users SET invite_hash = ?, invite_used = 0, revoked = 0 WHERE id = ?`).bind(await sha256(code), id).run();
    return json({ code });
  }

  // Video-Upload vorbereiten: liefert eine einmalige Upload-Adresse bei Cloudflare Stream
  if (p === "/api/upload" && method === "POST") {
    const u = await requireSetter(request, env);
    const r = await streamApi(env, "/direct_upload", {
      method: "POST",
      body: JSON.stringify({ maxDurationSeconds: 600, meta: { uploader: u.name } })
    });
    return json({ uploadURL: r.uploadURL, uid: r.uid });
  }

  // Einträge
  if (p === "/api/entries" && method === "GET") {
    const { results } = await env.DB.prepare(
      `SELECT e.id, e.title, e.body, e.grade, e.angle, e.tags, e.inspiration, e.video_kind, e.video_ref, e.thumb,
              e.featured, e.author_id, e.created_at, u.name AS author, u.avatar_at AS author_avatar
       FROM entries e LEFT JOIN users u ON u.id = e.author_id
       ORDER BY e.featured DESC, e.created_at DESC`).all();
    for (const r of results) r.tags = JSON.parse(r.tags);
    return json({ entries: results });
  }
  if (p === "/api/entries" && method === "POST") {
    const u = await requireSetter(request, env);
    const e = await cleanEntry(env, await body(request));
    const id = randomToken(8), t = now();
    await env.DB.prepare(
      `INSERT INTO entries (id, title, body, grade, angle, tags, inspiration, video_kind, video_ref, thumb, author_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(id, e.title, e.body, e.grade, e.angle, e.tags, e.inspiration, e.video_kind, e.video_ref, e.thumb, u.id, t, t).run();
    return json({ id });
  }
  if ((m = p.match(/^\/api\/entries\/([\w-]+)$/))) {
    const id = m[1];
    const entry = await env.DB.prepare(
      `SELECT e.*, u.name AS author, u.avatar_at AS author_avatar FROM entries e LEFT JOIN users u ON u.id = e.author_id WHERE e.id = ?`).bind(id).first();
    if (!entry) fail(404, "not found");
    if (method === "GET") {
      entry.tags = JSON.parse(entry.tags);
      const u = await currentUser(request, env);
      return json({ entry, canEdit: canEdit(u, entry) });
    }
    const u = await requireUser(request, env);
    if (!canEdit(u, entry)) fail(403, "not allowed");
    if (method === "PUT") {
      const input = await body(request);
      // Video bleibt, wenn kein neues angegeben ist
      if (!input.stream_uid && !input.link && !input.remove_video) {
        input._keep = true;
      }
      const e = await cleanEntry(env, input);
      if (input._keep) Object.assign(e, { video_kind: entry.video_kind, video_ref: entry.video_ref, thumb: entry.thumb });
      if (entry.video_kind === "stream" && entry.video_ref !== e.video_ref) await deleteStream(env, entry.video_ref);
      await env.DB.prepare(
        `UPDATE entries SET title=?, body=?, grade=?, angle=?, tags=?, inspiration=?, video_kind=?, video_ref=?, thumb=?, updated_at=? WHERE id=?`)
        .bind(e.title, e.body, e.grade, e.angle, e.tags, e.inspiration, e.video_kind, e.video_ref, e.thumb, now(), id).run();
      return json({ id });
    }
    if (method === "DELETE") {
      if (entry.video_kind === "stream") await deleteStream(env, entry.video_ref);
      await env.DB.prepare(`DELETE FROM entries WHERE id = ?`).bind(id).run();
      return json({ ok: true });
    }
  }
  if ((m = p.match(/^\/api\/entries\/([\w-]+)\/feature$/)) && method === "POST") {
    await requireAdmin(request, env);
    const { featured } = await body(request);
    await env.DB.prepare(`UPDATE entries SET featured = ? WHERE id = ?`).bind(featured ? 1 : 0, m[1]).run();
    return json({ ok: true });
  }

  // Konten (Registrieren, Login, Passwort, Löschen …) und Push
  const H = { json, fail, body, now, sha256, randomToken, cookieHeader, currentUser, requireUser, requireAdmin, newSession };
  const res = (await accountApi(request, env, url, H)) || (await pushApi(request, env, url, H));
  if (res) return res;

  fail(404, "not found");
}

async function deleteStream(env, uid) {
  try { await streamApi(env, `/${uid}`, { method: "DELETE" }); } catch (e) { console.error("delete stream", uid); }
}
