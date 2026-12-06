// =========================================================
// O-Grader: neue Begehungen von Adam Ondra nach dem Daten-Stand der Seite.
// Holt sie höchstens etwa einmal am Tag von climbing-history.org.
// Erreichbar unter /api/ograder/latest (unsere Seite) und /ograder/latest.json
// (alte Adresse, die Jacks Kopie auf jackvermaak.com noch abfragt).
// Ursprünglich aus Jacks eigenem Worker "ograder" übernommen.
// =========================================================

const SOURCE = "https://climbing-history.org/api/v1/climber/467/ascents";
const SINCE = "2026-11-01"; // etwas vor dem Daten-Stand; was die Seite schon hat, überspringt sie
const TTL = 86400;          // Sekunden, die eine gute Antwort gilt
const RETRY = 600;          // Sekunden bis zum nächsten Versuch nach einem Fehler

let memo = null; // { at, body } im Speicher, zweite Ebene hinter dem Cache

const ORDINALS = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6 };
const HINT = /session|\bgo\b|\btry\b/i;

function stripHtml(s) {
  return (s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

// Macht aus den Notizen von climbing-history unsere Kürzel: s4 = 4 Sessions, g2 = zweiter Versuch
function sessionCode(a) {
  const body = (a.notes || "").split("### References")[0];
  const text = (stripHtml(a.subtitle) + " " + body).split(/(?<=[.!?])\s+|\n+/).filter((s) => HINT.test(s)).join(" ");
  let m;
  if ((m = text.match(/(\d+)\s+sessions?/i))) return "s" + m[1];
  if ((m = text.match(/\b(first|second|third|fourth|fifth|sixth)\s+(go|try)/i))) return "g" + ORDINALS[m[1].toLowerCase()];
  if ((m = text.match(/(\d+)(st|nd|rd|th)\s+(go|try)/i))) return "g" + m[1];
  return "";
}

export function compact(ascents, since = SINCE) {
  const out = [];
  for (const a of ascents || []) {
    if (!a || !a.successful || a.project || a.deleted_on) continue;
    const date = a.ascent_dt_end || a.ascent_dt_start || "";
    if (date < since) continue;
    const kind = a.climb_type || "";
    const t = kind.startsWith("Sport") ? "S" : kind.startsWith("Boulder") ? "B" : kind.startsWith("Trad") ? "T" : "";
    if (!t || !a.climb_name || !a.climb_grade) continue;
    const k = a.ascent_style === "Onsight" ? "o" : a.ascent_style === "Flash" ? "f" : sessionCode(a) || "w";
    out.push({ n: a.climb_name, g: a.climb_grade, t, k, y: date.slice(2, 4), fa: !!a.fa });
  }
  return out;
}

async function load() {
  const res = await fetch(SOURCE, {
    headers: { accept: "application/json", "user-agent": "O-Grader (https://jackingtothemax.com/ograder/)" },
  });
  if (!res.ok) throw new Error("climbing-history answered " + res.status);
  const data = await res.json();
  return { updated: new Date().toISOString(), source: "climbing-history.org", ascents: compact(data.ascents) };
}

function reply(body, maxAge) {
  return new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=" + maxAge,
      // Öffentliche Daten: Jacks Kopie auf jackvermaak.com darf sie auch lesen
      "access-control-allow-origin": "*",
      "x-robots-tag": "noindex",
    },
  });
}

export async function ograderLatest(request, ctx) {
  if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });
  const url = new URL(request.url);
  const cache = caches.default;
  const key = new Request(url.origin + "/api/ograder/latest");
  const hit = await cache.match(key);
  if (hit) return new Response(hit.body, hit);

  let body;
  let maxAge = TTL;
  if (memo && Date.now() - memo.at < TTL * 1000) {
    body = memo.body;
  } else {
    try {
      body = JSON.stringify(await load());
      memo = { at: Date.now(), body };
    } catch (err) {
      // climbing-history ist nicht erreichbar: alte Antwort (oder leere) und später neu versuchen
      body = memo ? memo.body : JSON.stringify({ updated: null, source: "climbing-history.org", ascents: [] });
      maxAge = RETRY;
    }
  }
  const res = reply(body, maxAge);
  if (ctx) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
