// Jacking to the Max – Worker
// Liefert die Website aus (alles im Ordner public) und ist der Platz für
// die Schnittstellen der Boulder-Datenbank unter /api/...
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      if (url.pathname === "/api/health") {
        return Response.json({ ok: true, stream: Boolean(env.STREAM_API_TOKEN) });
      }
      return Response.json({ error: "not found" }, { status: 404 });
    }
    return env.ASSETS.fetch(request);
  }
};
