// =========================================================
// Konten für die ganze Seite (Dez. 2026)
// - Registrieren mit Benutzername + Passwort (keine E-Mail)
// - Routesetter mit Einladungslink funktionieren weiter wie bisher,
//   können aber zusätzlich Benutzername + Passwort setzen
// - Rollen: member (normales Konto), setter (darf eintragen), admin
// - Passwort vergessen: Admin erzeugt einen einmaligen Link
// - Konto löschen: Einträge bleiben, aber ohne Namen
// Hilfsfunktionen (json, fail, …) kommen aus worker.js über das Objekt H.
// =========================================================

const PBKDF2_ITER = 100000; // Höchstwert, den Cloudflare Workers erlauben
const USERNAME = /^[a-z0-9._-]{3,24}$/;
const MAX_FAILS = 8;              // Fehlversuche, danach kurz gesperrt
const LOCK_MS = 15 * 60 * 1000;   // 15 Minuten
const REG_PER_HOUR = 40;          // Schutz gegen massenhaft angelegte Konten (über alle Besucher)
const RESET_MS = 7 * 86400 * 1000; // Link zum Zurücksetzen gilt 7 Tage

const enc = new TextEncoder();
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

// Passwort als "pbkdf2$Durchläufe$Salz$Hash" speichern, nie im Klartext
async function hashPassword(pw, saltB64, iter = PBKDF2_ITER) {
  const salt = saltB64 ? unb64(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
  return `pbkdf2$${iter}$${b64(salt)}$${b64(bits)}`;
}
async function checkPassword(pw, stored) {
  if (!stored) return false;
  const [kind, iter, salt, hash] = stored.split("$");
  if (kind !== "pbkdf2") return false;
  const again = await hashPassword(pw, salt, Number(iter));
  return again.split("$")[3] === hash;
}

export async function ensureAccountSchema(env) {
  const add = async (sql) => { try { await env.DB.prepare(sql).run(); } catch (e) { /* Spalte gibt es schon */ } };
  await add(`ALTER TABLE users ADD COLUMN username TEXT`);
  await add(`ALTER TABLE users ADD COLUMN pass TEXT`);
  await add(`ALTER TABLE users ADD COLUMN reset_hash TEXT`);
  await add(`ALTER TABLE users ADD COLUMN reset_until INTEGER NOT NULL DEFAULT 0`);
  await add(`ALTER TABLE users ADD COLUMN fails INTEGER NOT NULL DEFAULT 0`);
  await add(`ALTER TABLE users ADD COLUMN locked_until INTEGER NOT NULL DEFAULT 0`);
  await add(`ALTER TABLE users ADD COLUMN favs TEXT NOT NULL DEFAULT '[]'`);
  await add(`ALTER TABLE users ADD COLUMN notif TEXT`);
  await add(`ALTER TABLE users ADD COLUMN notif_sent TEXT`);
  await env.DB.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS users_username ON users(username)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS push_subs (
    endpoint TEXT PRIMARY KEY, user_id TEXT NOT NULL, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created_at INTEGER NOT NULL)`).run();
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)`).run();
}

const cleanUsername = (s) => String(s || "").trim().toLowerCase();

export async function accountApi(request, env, url, H) {
  const p = url.pathname, method = request.method;
  let m;

  // ---------- Registrieren ----------
  if (p === "/api/register" && method === "POST") {
    const b = await H.body(request);
    if (b.website) H.fail(400, "bad request"); // unsichtbares Feld: nur Bots füllen es aus
    const username = cleanUsername(b.username);
    const password = String(b.password || "");
    const name = String(b.name || "").trim().slice(0, 40) || username;
    if (!USERNAME.test(username)) H.fail(400, "bad username");
    if (password.length < 8) H.fail(400, "password too short");
    const hourAgo = H.now() - 3600 * 1000;
    const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM users WHERE role = 'member' AND created_at > ?`).bind(hourAgo).first();
    if (recent && recent.n >= REG_PER_HOUR) H.fail(429, "too many registrations");
    const taken = await env.DB.prepare(`SELECT id FROM users WHERE username = ?`).bind(username).first();
    if (taken) H.fail(409, "username taken");
    const id = crypto.randomUUID();
    await env.DB.prepare(`INSERT INTO users (id, name, role, username, pass, created_at) VALUES (?, ?, 'member', ?, ?, ?)`)
      .bind(id, name, username, await hashPassword(password), H.now()).run();
    return H.json({ ok: true }, 200, { "set-cookie": await H.newSession(env, id) });
  }

  // ---------- Anmelden ----------
  if (p === "/api/login" && method === "POST") {
    const b = await H.body(request);
    const username = cleanUsername(b.username);
    const u = await env.DB.prepare(`SELECT id, pass, fails, locked_until, revoked FROM users WHERE username = ?`).bind(username).first();
    if (u && u.locked_until > H.now()) H.fail(429, "locked");
    const ok = u && !u.revoked && await checkPassword(String(b.password || ""), u.pass);
    if (!ok) {
      if (u) {
        const fails = (u.fails || 0) + 1;
        await env.DB.prepare(`UPDATE users SET fails = ?, locked_until = ? WHERE id = ?`)
          .bind(fails >= MAX_FAILS ? 0 : fails, fails >= MAX_FAILS ? H.now() + LOCK_MS : 0, u.id).run();
      }
      H.fail(403, "wrong login");
    }
    await env.DB.prepare(`UPDATE users SET fails = 0, locked_until = 0 WHERE id = ?`).bind(u.id).run();
    return H.json({ ok: true }, 200, { "set-cookie": await H.newSession(env, u.id) });
  }

  // ---------- Benutzername / Passwort setzen oder ändern ----------
  if (p === "/api/me/credentials" && method === "POST") {
    const me = await H.requireUser(request, env);
    const b = await H.body(request);
    const row = await env.DB.prepare(`SELECT username, pass FROM users WHERE id = ?`).bind(me.id).first();
    // Wer schon ein Passwort hat, muss das alte angeben
    if (row.pass && !(await checkPassword(String(b.current || ""), row.pass))) H.fail(403, "wrong password");
    const username = b.username !== undefined ? cleanUsername(b.username) : row.username;
    if (!username || !USERNAME.test(username)) H.fail(400, "bad username");
    if (username !== row.username) {
      const taken = await env.DB.prepare(`SELECT id FROM users WHERE username = ? AND id != ?`).bind(username, me.id).first();
      if (taken) H.fail(409, "username taken");
    }
    let pass = row.pass;
    if (b.password) {
      if (String(b.password).length < 8) H.fail(400, "password too short");
      pass = await hashPassword(String(b.password));
    }
    if (!pass) H.fail(400, "password required");
    await env.DB.prepare(`UPDATE users SET username = ?, pass = ? WHERE id = ?`).bind(username, pass, me.id).run();
    return H.json({ ok: true, username });
  }

  // ---------- Favoriten (Friction Forecast) ----------
  if (p === "/api/me/favs") {
    const me = await H.requireUser(request, env);
    if (method === "GET") {
      const row = await env.DB.prepare(`SELECT favs FROM users WHERE id = ?`).bind(me.id).first();
      return H.json({ favs: safeList(row && row.favs) });
    }
    if (method === "PUT") {
      const favs = safeList((await H.body(request)).favs).slice(0, 200);
      await env.DB.prepare(`UPDATE users SET favs = ? WHERE id = ?`).bind(JSON.stringify(favs), me.id).run();
      return H.json({ favs });
    }
  }

  // ---------- Konto löschen: Einträge bleiben, aber ohne Namen ----------
  if (p === "/api/me" && method === "DELETE") {
    const me = await H.requireUser(request, env);
    const b = await H.body(request);
    const row = await env.DB.prepare(`SELECT pass FROM users WHERE id = ?`).bind(me.id).first();
    if (row.pass && !(await checkPassword(String(b.current || ""), row.pass))) H.fail(403, "wrong password");
    if (me.role === "admin") {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM users WHERE role = 'admin'`).first();
      if (n.n <= 1) H.fail(400, "last admin");
    }
    await deleteUser(env, me.id);
    return H.json({ ok: true }, 200, { "set-cookie": H.cookieHeader("", 0) });
  }

  // ---------- Passwort zurücksetzen über Admin-Link ----------
  if (p === "/api/reset/check" && method === "POST") {
    const { code } = await H.body(request);
    const u = await env.DB.prepare(`SELECT name, username FROM users WHERE reset_hash = ? AND reset_until > ? AND revoked = 0`)
      .bind(await H.sha256(String(code || "")), H.now()).first();
    if (!u) H.fail(403, "invalid link");
    return H.json({ name: u.name, username: u.username || "" });
  }
  if (p === "/api/reset" && method === "POST") {
    const b = await H.body(request);
    const h = await H.sha256(String(b.code || ""));
    const u = await env.DB.prepare(`SELECT id, username FROM users WHERE reset_hash = ? AND reset_until > ? AND revoked = 0`).bind(h, H.now()).first();
    if (!u) H.fail(403, "invalid link");
    const password = String(b.password || "");
    if (password.length < 8) H.fail(400, "password too short");
    const username = b.username ? cleanUsername(b.username) : u.username;
    if (!username || !USERNAME.test(username)) H.fail(400, "bad username");
    const taken = await env.DB.prepare(`SELECT id FROM users WHERE username = ? AND id != ?`).bind(username, u.id).first();
    if (taken) H.fail(409, "username taken");
    await env.DB.prepare(`UPDATE users SET username = ?, pass = ?, reset_hash = NULL, reset_until = 0, fails = 0, locked_until = 0 WHERE id = ?`)
      .bind(username, await hashPassword(password), u.id).run();
    return H.json({ ok: true }, 200, { "set-cookie": await H.newSession(env, u.id) });
  }

  // ---------- Verwaltung: Konto löschen (Einträge bleiben ohne Namen) ----------
  if ((m = p.match(/^\/api\/admin\/users\/([\w-]+)\/delete$/)) && method === "POST") {
    const me = await H.requireAdmin(request, env);
    const id = m[1];
    if (id === me.id) H.fail(400, "use own profile"); // eigenes Konto nur im Profil löschen
    const u = await env.DB.prepare(`SELECT role FROM users WHERE id = ?`).bind(id).first();
    if (!u) H.fail(404, "not found");
    await deleteUser(env, id);
    return H.json({ ok: true });
  }

  // ---------- Verwaltung: Rolle ändern, Link zum Zurücksetzen ----------
  if ((m = p.match(/^\/api\/admin\/users\/([\w-]+)\/(make-setter|make-member|resetlink)$/)) && method === "POST") {
    await H.requireAdmin(request, env);
    const [, id, action] = m;
    if (action === "resetlink") {
      const code = H.randomToken(24);
      await env.DB.prepare(`UPDATE users SET reset_hash = ?, reset_until = ? WHERE id = ?`)
        .bind(await H.sha256(code), H.now() + RESET_MS, id).run();
      return H.json({ code });
    }
    await env.DB.prepare(`UPDATE users SET role = ? WHERE id = ? AND role != 'admin'`)
      .bind(action === "make-setter" ? "setter" : "member", id).run();
    return H.json({ ok: true });
  }

  return null; // nicht zuständig
}

// Konto entfernen: Einträge bleiben, aber ohne Namen ("ehemaliges Mitglied")
async function deleteUser(env, id) {
  await env.DB.batch([
    env.DB.prepare(`UPDATE entries SET author_id = NULL WHERE author_id = ?`).bind(id),
    env.DB.prepare(`UPDATE users SET invited_by = NULL WHERE invited_by = ?`).bind(id),
    env.DB.prepare(`DELETE FROM sessions WHERE user_id = ?`).bind(id),
    env.DB.prepare(`DELETE FROM push_subs WHERE user_id = ?`).bind(id),
    env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(id),
  ]);
}

function safeList(v) {
  try {
    const a = typeof v === "string" ? JSON.parse(v) : v;
    return Array.isArray(a) ? a.filter((x) => typeof x === "string" && x.length < 80) : [];
  } catch { return []; }
}
