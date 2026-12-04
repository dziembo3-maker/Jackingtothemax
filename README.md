# jackingtothemax.com – Startseite

Statische Startseite, ausgeliefert als Cloudflare Worker (`jttm-home`).

- `public/` – alles, was auf der Website landet (`index.html`, `404.html`, `favicon.svg`)
- `wrangler.jsonc` – Cloudflare-Einstellungen (Name, Ordner, Routen)

## Routen
Der Worker übernimmt `jackingtothemax.com/*` und `www.jackingtothemax.com/*`.
`/ograder*` und `/robots.txt` bleiben beim Worker `ograder`, weil bei Cloudflare
immer die genaueste Route gewinnt.

## Veröffentlichen
Das Repo ist in Cloudflare über „Workers & Pages → Create → Import a repository“
verbunden. Jeder Push auf `main` wird automatisch veröffentlicht.
