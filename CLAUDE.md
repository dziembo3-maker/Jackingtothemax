# CLAUDE.md – Regeln für dieses Repo

Diese Datei liest Claude automatisch, wenn es mit dem Repo arbeitet. Bitte vor jeder Änderung lesen.

## Was das hier ist

Die Website **jackingtothemax.com** von Jack Vermaak und Max von Dziembowski. Sie läuft als **Cloudflare Worker** mit dem Namen `jackingtothemax`.

- `public/` – alle Seiten, Bilder, CSS und JS. Diese Dateien werden direkt ausgeliefert.
  - `index.html`, `about.html`, `logbook.html` – Startseite, Über uns, Logbuch (Daten in `public/data/logbook.json`)
  - `404.html` – Fehlerseite („You slipped off“)
  - `boulder/` – die Boulder-Datenbank für Routenbauer (Bibliothek, Zufall, Eintragen, Verwaltung)
  - `ograder/` – O-Grader (Adam Ondras Logbuch nach Sessions). Daten in `ograder/data.js`, gebaut mit `node ograder-data/build.mjs` aus `ograder-data/snapshot.txt` + `additions.txt`. Neue Begehungen per Hand nur in `additions.txt` eintragen, dann bauen.
  - `frictionforecast/` – Friction Forecast. `score.js`, `openmeteo.js` und die Gebietsliste in `areas.js` sind Jacks Modell, nur gezielt ändern. Wetter kommt direkt im Browser von Open-Meteo. Die Gebietsliste `areas.js` wird aus `tools/ff_areas.py` erzeugt (EN + DE zusammen): Gebiete dort ändern, dann `python3 tools/ff_areas.py`.
  - `assets/site.css`, `assets/site.js` – gemeinsames Menü, Sprachumschaltung EN/DE
- `src/worker.js` – das Programm hinter `/api/...`: Einträge, Einladungen/Login, Video-Upload über Cloudflare Stream. Daten liegen in der D1-Datenbank `boulder-db`.
- `src/accounts.js` – Konten für die ganze Seite: Registrieren/Anmelden mit Benutzername + Passwort (keine E-Mail), Rollen `member`/`setter`/`admin`, Passwort-Reset nur per Admin-Link, Konto löschen (Einträge bleiben ohne Namen). Einladungslinks für Setter funktionieren weiter.
- `src/push.js` – Push-Nachrichten des Friction Forecast. Läuft stündlich über den Cron in `wrangler.jsonc` (`triggers`). Der VAPID-Schlüssel liegt in der Tabelle `kv` – **nicht löschen**, sonst funktionieren alle bestehenden Abos nicht mehr. Im Browser: `public/assets/account.js` (Profil-Fenster oben rechts) und `public/sw.js`.
- `src/ograder.js` – neue Ondra-Begehungen von climbing-history.org, unter `/api/ograder/latest` und `/ograder/latest.json` (die alte Adresse fragt Jacks Kopie auf jackvermaak.com noch ab).
- `wrangler.jsonc` – sagt Cloudflare, wie das alles ausgeliefert wird.

## Wichtig: Jeder Push auf `main` ist sofort live

Cloudflare baut und veröffentlicht automatisch bei jedem Push auf `main`. Es gibt keine Testphase.

- Größere Änderungen auf einem eigenen Branch machen und als Pull Request stellen, Max schaut drüber.
- Kleine, sichere Änderungen (Texte, CSS) dürfen direkt auf `main`.

## Vor jeder Änderung

- **Immer zuerst den aktuellen Stand aus dem Repo holen** und die Datei frisch lesen, bevor man sie ändert. Es arbeiten mehrere Leute (und mehrere Claude-Sitzungen) am Repo. Wer eine Datei aus einem alten Stand komplett hochlädt, überschreibt die Änderungen der anderen.
- Nicht gleichzeitig mit jemand anderem an derselben Datei arbeiten. Kurz absprechen, wer gerade dran ist.

## `wrangler.jsonc` – nur ändern, wenn es wirklich nötig ist

Hier hängt alles dran. Insbesondere:

- `"name": "jackingtothemax"` – **nicht ändern.** Ein anderer Name erzeugt einen neuen Worker ohne Domain und ohne die gespeicherten Geheimnisse.
- `d1_databases` mit `database_id` – **nicht ändern.** Sonst zeigt die Seite eine leere oder falsche Datenbank (die Daten sind dann nicht weg, aber unsichtbar).
- `run_worker_first` – **`"/api/*"` muss in dieser Liste bleiben.** Sobald die Liste existiert, gehen alle Adressen, die nicht darauf stehen, nur noch an die statischen Dateien; wenn es keine passende Datei gibt, kommt die 404-Seite und der Worker wird nie gefragt. Genau das ist am 5. Dez. 2026 passiert: `/api/*` fehlte, die Bibliothek war leer, obwohl alle Daten noch da waren.
  - Wer hier eine neue Adresse ergänzt, muss danach prüfen, dass `/api/entries` noch funktioniert.
- Routen (Domains) stehen **nicht** in dieser Datei, sondern im Cloudflare-Dashboard.

## Geheimnisse

`STREAM_API_TOKEN` und `ADMIN_KEY` stehen nur im Cloudflare-Dashboard (Worker → Settings → Variables and Secrets). **Niemals in eine Datei im Repo schreiben**, auch nicht in Kommentare oder Beispiele.

## O-Grader und robots.txt

- `/ograder` und `/robots.txt` gehören seit Dez. 2026 zu diesem Repo. Jacks alter Worker `ograder` hat keine Routen für jackingtothemax.com mehr und darf auch keine mehr bekommen – sonst gewinnt seine Route und unsere Seiten sind unsichtbar. Den Worker selbst nicht löschen.

## Datenbank

- Tabellen: `users`, `sessions`, `entries`. Neue Spalten nur per `ALTER TABLE ... ADD COLUMN` in `ensureSchema()` ergänzen (wie bei `inspiration`), niemals Tabellen löschen oder neu anlegen.
- Keine Befehle ausführen, die Daten löschen oder die Datenbank zurücksetzen, ohne dass Max das ausdrücklich will.

## Nach jedem Push prüfen (dauert eine Minute)

Etwa 1–2 Minuten nach dem Push, damit der Deploy durch ist:

1. Startseite lädt.
2. `/boulder/` zeigt die Einträge (nicht leer).
3. `/api/entries` zeigt Text, der mit `{"entries":[` beginnt – **keine 404-Seite**.
4. Einloggen unter `/boulder/admin` klappt.
5. `/ograder/` zeigt den O-Grader mit Ergebnis, `/frictionforecast/` zeigt Gebiete mit Bewertung.

Wenn etwas davon kaputt ist: sofort den letzten Commit rückgängig machen (revert) und Max Bescheid geben.

## Sprache und Stil

- Website-Texte auf Englisch, mit deutscher Übersetzung über `data-i18n` bzw. `PAGE_T`.
- Kommentare im Code auf Deutsch, kurz und verständlich.
