// =========================================================
// Friction Forecast – Seite mit Liste, Suche und Detailansicht.
// Rechenmodell (score.js), Gebiete (areas.js) und Wetterabfrage (openmeteo.js)
// stammen aus Jacks Friction Forecast und sind unverändert.
// Neu hier: Suche nach beliebigen Orten weltweit (Open-Meteo Geocoding),
// eigene Orte mit gewählter Gesteinsart, Deutsch/Englisch, Design der Seite.
// =========================================================
import { AREAS, COUNTRIES, countryKey, inSeason, AREAS_DE, COUNTRY_DE } from './areas.js?v=12';
import { fetchForecast, PAST_DAYS } from './openmeteo.js?v=12';
import { buildForecast, ROCK, WINDOW_HOURS } from './score.js?v=12';

// Unbekanntes Gestein: neutrales Modell (Standardwerte, mittleres Trocknen, kein Nass-Stopp)
ROCK.unknown = { dryRate: 0.2, soakHours: 6, wetStops: false, profile: {} };

const CACHE_KEY = 'ff:v1';
const PLACES_KEY = 'ff:places';
const COUNTRY_KEY = 'ff:country';
const FRESH_MS = 60 * 60 * 1000;      // Vorhersage eine Stunde wiederverwenden
const STALE_MS = 12 * 60 * 60 * 1000; // ab 12 Stunden als veraltet markieren
// Auswahl für eigene Orte (die übrigen Gesteinsarten gibt es nur bei festen Gebieten)
const ROCKS = ['sandstone', 'limestone', 'gneiss', 'granite', 'basalt', 'conglomerate', 'grit', 'unknown'];
const DISC_KEY = 'ff:disc';
// Kleine Symbole (Linien, Farbe vom Text)
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  rain: svg('<path d="M7 15a4 4 0 0 1 .6-8A5.5 5.5 0 0 1 18 8.5a3.5 3.5 0 0 1-.5 6.5"/><path d="M8 18l-1 2M12 17l-1 3M16 18l-1 2"/>'),
  wet: svg('<path d="M12 3c3 4 5 6.5 5 9a5 5 0 0 1-10 0c0-2.5 2-5 5-9z"/><path d="M3 21h18"/>'),
  dew: svg('<path d="M4 9h16M3 13h18M5 17h14"/>'),
  hot: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  cold: svg('<path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/><path d="M12 10v7"/>'),
  humid: svg('<path d="M8 4c2 3 3.5 4.8 3.5 6.5a3.5 3.5 0 0 1-7 0C4.5 8.8 6 7 8 4z"/><path d="M16 10c2 3 3.5 4.8 3.5 6.5a3.5 3.5 0 0 1-7 0c0-1.7 1.5-3.5 3.5-6.5z"/>'),
  wind: svg('<path d="M3 8h10a3 3 0 1 0-3-3"/><path d="M3 12h15a3 3 0 1 1-3 3"/><path d="M3 16h7"/>'),
  // Schneeflocke: drei Achsen, an jedem Armende eine kleine Gabel
  snow: svg('<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>'
    + '<path d="M9.6 3.6L12 6l2.4-2.4M9.6 20.4L12 18l2.4 2.4"/>'
    + '<path d="M3.9 10.1l3.3-.9-.9-3.3M20.1 13.9l-3.3.9.9 3.3"/>'
    + '<path d="M6.3 17.6l.9-3.2-3.3-.9M17.7 6.4l-.9 3.2 3.3.9"/>'),
  ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  moon: svg('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
};

const T = {
  en: {
    rating: { good: 'Good', okay: 'Okay', bad: 'Bad', wet: 'Wet' },
    rock: { sandstone: 'sandstone', hardsandstone: 'hard sandstone', grit: 'gritstone', limestone: 'limestone', conglomerate: 'conglomerate',
      gneiss: 'gneiss', granite: 'granite', basalt: 'basalt', dolerite: 'dolerite', syenite: 'syenite', tuff: 'tuff', unknown: 'rock unknown' },
    rockBtn: { sandstone: 'Sandstone', limestone: 'Limestone', gneiss: 'Gneiss', granite: 'Granite', basalt: 'Basalt', conglomerate: 'Conglomerate', grit: 'Gritstone', unknown: 'Not sure' },
    disc: { all: 'All', boulder: 'Bouldering', rope: 'Rope climbing' }, discLabel: 'Climbing',
    typeShort: { boulder: 'Bouldering', rope: 'Rope', both: 'Bouldering + rope' },
    reason: { ok: 'Good', rain: 'Rain', wet: 'Wet rock', dew: 'Greasy', hot: 'Too warm', cold: 'Too cold', humid: 'Humid', wind: 'Windy', snow: 'Snow' },
    feat: { sunny: 'Sunny', shady: 'Shady', mixed: '', exposed: 'Open and windy', sheltered: 'Sheltered, in the forest', dry: 'Stays dry in rain' },
    darkKey: 'Dark: after sunset or before sunrise. Shown, but not counted in the day rating.',
    nightNo: 'Please do not climb here in the dark.',
    nightCheck: 'Please check locally beforehand whether climbing in the dark is allowed in this area. Rules can change!',
    snowCell: 'snow',
    today: 'Today', mine: 'My places', all: 'All',
    updated: (a) => `Updated ${a}`, refresh: 'Refresh', loading: 'Loading the forecast…', refreshing: 'Refreshing…',
    offline: 'Offline: showing the last forecast', stale: 'This forecast is out of date',
    none: 'No forecast available.',
    noneLong: 'Could not reach the weather service, and there is no saved forecast on this device yet. Try again with signal.',
    ago: (m) => (m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`),
    world: 'Anywhere else', worldHint: 'Not in the list? Pick any place and tell us the rock.',
    searching: 'Searching…', noHits: 'No place found with that name.', geoFail: 'The place search is not reachable right now.',
    whichRock: 'Which rock is it?', unknownHint: 'Rock type unknown: this uses a neutral model, so the forecast is less accurate.',
    noMatch: 'No area matches your search.',
    back: '← All areas', localTime: (t) => `local time ${t}`,
    inSeason: 'In season', offSeason: 'Off season', usually: (s) => `Usually climbed ${s}`,
    best: (d, w, s) => `Best this week: <strong>${d}</strong>, ${w} (top score: ${s})`,
    sortBy: 'Sort by', sort: { default: 'Default', near: 'Closest', best: 'Best conditions' },
    weightAria: 'Balance between distance and conditions',
    onlyNear: 'Only distance counts.', onlyBest: 'Only conditions count.',
    worth: (km) => `10 points better conditions are worth about ${km} km more driving to you.`,
    country: 'Country', favs: 'Favourites', others: 'Other areas', allAreas: 'All areas',
    locating: 'Finding your location…', noPos: 'Location not available. Allow it in your browser to sort by distance.',
    km: (d) => (d < 10 ? `${d.toFixed(1)} km` : `${Math.round(d).toLocaleString('en-GB')} km`),
    star: 'Favourite', unstar: 'Remove from favourites',
    wetWeek: 'Wet all week. Sandstone is weaker when wet.', noWindow: 'No good window this week.',
    dayWet: (d) => `${d}: wet`, dayNone: (d) => `${d}: no window`,
    dayHead: (d, r, w, s) => `${d}: ${r}, best window ${w} (score ${s})`,
    whyWet: 'Sandstone is weaker when wet. Give it time to dry: rain soaks in and the rock stays fragile for about a day after the surface looks dry.',
    whyRain: 'Rain through the scored hours.', whyZero: 'Nothing scores above zero.',
    whyWin: (t, rt, h, w) => `In the window: about ${t} °C air (rock ${rt} °C in the sun), ${h} % humidity, wind ${w} km/h.`,
    wetSkip: ' Some hours count as wet; the window skips them.', damp: ' The rock may be damp in some hours, which cuts their score.',
    gusts: 'Gusts of 50 km/h or more in some hours: weigh down your pads.',
    lab: { time: 'Time', score: 'Rating', air: 'Air', rock: 'Rock', rh: 'Humidity', wind: 'Wind', rain: 'Rain' },
    labShort: { time: 'Time', score: 'Score', air: 'Air', rock: 'Rock', rh: 'Hum.', wind: 'Wind', rain: 'Rain' },
    weekH: 'This week', weekSub: 'Tap a day to see it hour by hour.',
    hoursH: 'Hour by hour', winKey: 'Best 3-hour window', gustsAbbr: 'gusts',
    hoursAria: (a, b) => `Hourly scores from ${a}:00 to ${b}:00`,
    customNote: 'Your own place: shown 08:00–22:00 local time, only daylight hours count. There is no season for it.',
    changeRock: 'Rock', remove: 'Remove place',
    next7: (n) => `${n}, next 7 days`,
    locale: 'en-GB',
  },
  de: {
    rating: { good: 'Gut', okay: 'Okay', bad: 'Schlecht', wet: 'Nass' },
    rock: { sandstone: 'Sandstein', hardsandstone: 'harter Sandstein', grit: 'Gritstone', limestone: 'Kalk', conglomerate: 'Konglomerat',
      gneiss: 'Gneis', granite: 'Granit', basalt: 'Basalt', dolerite: 'Dolerit', syenite: 'Syenit', tuff: 'Tuff', unknown: 'Gestein unbekannt' },
    rockBtn: { sandstone: 'Sandstein', limestone: 'Kalk', gneiss: 'Gneis', granite: 'Granit', basalt: 'Basalt', conglomerate: 'Konglomerat', grit: 'Gritstone', unknown: 'Weiß nicht' },
    disc: { all: 'Alles', boulder: 'Bouldern', rope: 'Seilklettern' }, discLabel: 'Klettern',
    typeShort: { boulder: 'Bouldern', rope: 'Seil', both: 'Bouldern + Seil' },
    reason: { ok: 'Gut', rain: 'Regen', wet: 'Fels nass', dew: 'Schmierig', hot: 'Zu warm', cold: 'Zu kalt', humid: 'Feucht', wind: 'Windig', snow: 'Schnee' },
    feat: { sunny: 'Sonnig', shady: 'Schattig', mixed: '', exposed: 'Frei und windig', sheltered: 'Geschützt, im Wald', dry: 'Bleibt bei Regen trocken' },
    darkKey: 'Dunkel: nach Sonnenuntergang oder vor Sonnenaufgang. Wird angezeigt, zählt aber nicht für die Tagesbewertung.',
    nightNo: 'Hier bitte nicht im Dunkeln klettern.',
    nightCheck: 'Bitte vorher vor Ort informieren, ob Klettern in diesem Gebiet im Dunkeln erlaubt ist. Regeln können sich ändern!',
    snowCell: 'Schnee',
    today: 'Heute', mine: 'Meine Orte', all: 'Alle',
    updated: (a) => `Aktualisiert ${a}`, refresh: 'Neu laden', loading: 'Vorhersage wird geladen…', refreshing: 'Wird neu geladen…',
    offline: 'Offline: letzte gespeicherte Vorhersage', stale: 'Diese Vorhersage ist veraltet',
    none: 'Keine Vorhersage verfügbar.',
    noneLong: 'Der Wetterdienst ist nicht erreichbar, und auf diesem Gerät ist noch keine Vorhersage gespeichert. Versuch es mit Empfang nochmal.',
    ago: (m) => (m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : m < 2880 ? `vor ${Math.round(m / 60)} Std.` : `vor ${Math.round(m / 1440)} Tagen`),
    world: 'Woanders', worldHint: 'Nicht in der Liste? Wähl irgendeinen Ort und sag uns, welches Gestein es ist.',
    searching: 'Suche läuft…', noHits: 'Kein Ort mit diesem Namen gefunden.', geoFail: 'Die Ortssuche ist gerade nicht erreichbar.',
    whichRock: 'Welches Gestein ist es?', unknownHint: 'Gestein unbekannt: Hier rechnet ein neutrales Modell, die Vorhersage ist also ungenauer.',
    noMatch: 'Kein Gebiet passt zu deiner Suche.',
    back: '← Alle Gebiete', localTime: (t) => `Ortszeit ${t}`,
    inSeason: 'Saison', offSeason: 'Keine Saison', usually: (s) => `Meist geklettert: ${s}`,
    best: (d, w, s) => `Beste Zeit diese Woche: <strong>${d}</strong>, ${w} (Topwert: ${s})`,
    sortBy: 'Sortieren', sort: { default: 'Standard', near: 'Am nächsten', best: 'Beste Bedingungen' },
    weightAria: 'Gewichtung zwischen Entfernung und Bedingungen',
    onlyNear: 'Nur die Entfernung zählt.', onlyBest: 'Nur die Bedingungen zählen.',
    worth: (km) => `10 Punkte bessere Bedingungen sind dir etwa ${km} km mehr Weg wert.`,
    country: 'Land', favs: 'Favoriten', others: 'Weitere Gebiete', allAreas: 'Alle Gebiete',
    locating: 'Standort wird ermittelt…', noPos: 'Standort nicht verfügbar. Gib ihn im Browser frei, um nach Entfernung zu sortieren.',
    km: (d) => (d < 10 ? `${d.toFixed(1).replace('.', ',')} km` : `${Math.round(d).toLocaleString('de-DE')} km`),
    star: 'Als Favorit merken', unstar: 'Aus Favoriten entfernen',
    wetWeek: 'Die ganze Woche nass. Nasser Sandstein ist weicher.', noWindow: 'Diese Woche kein gutes Fenster.',
    dayWet: (d) => `${d}: nass`, dayNone: (d) => `${d}: kein Fenster`,
    dayHead: (d, r, w, s) => `${d}: ${r}, bestes Fenster ${w} (Wert ${s})`,
    whyWet: 'Nasser Sandstein ist weicher. Gib ihm Zeit zum Trocknen: Regen zieht ein, und der Fels bleibt noch etwa einen Tag brüchig, nachdem die Oberfläche trocken aussieht.',
    whyRain: 'Regen in den bewerteten Stunden.', whyZero: 'Keine Stunde kommt über null.',
    whyWin: (t, rt, h, w) => `Im Fenster: etwa ${t} °C Luft (Fels ${rt} °C in der Sonne), ${h} % Luftfeuchte, Wind ${w} km/h.`,
    wetSkip: ' Einige Stunden gelten als nass, das Fenster lässt sie aus.', damp: ' Der Fels kann in manchen Stunden feucht sein, das senkt ihren Wert.',
    gusts: 'Böen von 50 km/h oder mehr in manchen Stunden: Crashpads beschweren.',
    lab: { time: 'Uhrzeit', score: 'Bewertung', air: 'Luft', rock: 'Fels', rh: 'Feuchte', wind: 'Wind', rain: 'Regen' },
    labShort: { time: 'Zeit', score: 'Wert', air: 'Luft', rock: 'Fels', rh: 'Feuchte', wind: 'Wind', rain: 'Regen' },
    weekH: 'Diese Woche', weekSub: 'Tipp auf einen Tag, um ihn Stunde für Stunde zu sehen.',
    hoursH: 'Stunde für Stunde', winKey: 'Bestes 3-Stunden-Fenster', gustsAbbr: 'Böen',
    hoursAria: (a, b) => `Werte pro Stunde von ${a} bis ${b} Uhr`,
    customNote: 'Dein eigener Ort: angezeigt von 8 bis 22 Uhr Ortszeit, für die Bewertung zählen nur helle Stunden. Eine Saison gibt es dafür nicht.',
    changeRock: 'Gestein', remove: 'Ort entfernen',
    next7: (n) => `${n}, nächste 7 Tage`,
    locale: 'de-DE',
  },
};
const lang = () => (window.JTTM && T[window.JTTM.lang] ? window.JTTM.lang : 'en');
const X = () => T[lang()];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ---------- Texte je Sprache ----------
const countryName = (c) => (lang() === 'de' ? COUNTRY_DE[c] || c : c);
function areaText(a, k) {
  if (lang() === 'de' && AREAS_DE[a.id] && AREAS_DE[a.id][k] !== undefined) return AREAS_DE[a.id][k];
  return a[k];
}
function weekday(date, i) {
  if (i === 0) return X().today;
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(X().locale, { weekday: 'short', timeZone: 'UTC' });
}
function longDay(date, i) {
  const d = new Date(`${date}T12:00:00Z`).toLocaleDateString(X().locale, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
  return i === 0 ? `${X().today}, ${d}` : d;
}
function localTime(tz) {
  try { return new Date().toLocaleTimeString(X().locale, { timeZone: tz, hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
}
const hasWindow = (day) => day.rating !== 'wet' && day.score > 0;

// ---------- Speicher ----------
function readJSON(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat oder voll */ } }

let places = (readJSON(PLACES_KEY) || []).filter((p) => p && p.id && ROCKS.includes(p.rock));
// Alte eigene Orte hatten feste 8–20 Uhr; jetzt gelten die Standardzeiten
places.forEach((p) => { delete p.hours; });
let disc = ['all', 'boulder', 'rope'].includes(readJSON(DISC_KEY)) ? readJSON(DISC_KEY) : 'all';
const savePlaces = () => writeJSON(PLACES_KEY, places);
const placeCacheKey = (p) => `ff:pc:${p.id}`;

// Gebiete aus Jacks Liste: ein Abruf für alle, eine Stunde gültig
async function loadCurated(force) {
  const c = readJSON(CACHE_KEY);
  const cached = c && Array.isArray(c.raw) && c.raw.length === AREAS.length ? c : null;
  if (!force && cached && Date.now() - cached.fetchedAt < FRESH_MS) return { ...cached, offline: false };
  try {
    const raw = await fetchForecast(AREAS);
    const fresh = { raw, fetchedAt: Date.now() };
    writeJSON(CACHE_KEY, fresh);
    return { ...fresh, offline: false };
  } catch (err) {
    console.warn('Forecast fetch failed', err);
    return cached ? { ...cached, offline: true } : null;
  }
}
// Eigene Orte: je Ort ein Abruf, ebenfalls eine Stunde gültig
async function loadPlace(p, force) {
  const c = readJSON(placeCacheKey(p));
  const cached = c && Array.isArray(c.raw) && c.raw.length === 1 ? c : null;
  if (!force && cached && Date.now() - cached.fetchedAt < FRESH_MS) return { ...cached, offline: false };
  try {
    const raw = await fetchForecast([p]);
    const fresh = { raw, fetchedAt: Date.now() };
    writeJSON(placeCacheKey(p), fresh);
    return { ...fresh, offline: false };
  } catch (err) {
    console.warn('Forecast fetch failed', err);
    return cached ? { ...cached, offline: true } : null;
  }
}

// ---------- Zustand ----------
let curated = null;      // { forecast, info }
const own = new Map();   // id -> { area, info }
let query = '';
let country = 'all';
// Sortierung: 'default' (Jacks Reihenfolge) oder 'mix' mit Regler
// weight 0 = nur Entfernung, 100 = nur Bedingungen, dazwischen gewichtet
let sortMode = 'default';
let weight = 50;
{
  const old = readJSON('ff:sort');
  const w = readJSON('ff:weight');
  if (old === 'mix' && typeof w === 'number') { sortMode = 'mix'; weight = Math.max(0, Math.min(100, w)); }
  else if (old === 'near') { sortMode = 'mix'; weight = 0; }          // alte Einstellungen übernehmen
  else if (old === 'best') { sortMode = 'mix'; weight = 100; }
  else if (old === 'both') { sortMode = 'mix'; weight = 50; }
}
const needsPos = () => sortMode === 'mix' && weight < 100;
// Punkte Abzug pro 100 km: links riesig (Nähe entscheidet), rechts null (nur Bedingungen).
// Logarithmisch, damit der Regler in der Mitte fein genug ist: 25 % ≈ 177, 50 % ≈ 31, 75 % ≈ 5,6
const penalty = (w) => 1000 * 10 ** (-3 * w / 100) - 1;
// "10 Punkte sind dir X km wert" für die Anzeige unter dem Regler
function worthKm(w) {
  const km = 1000 / penalty(w);
  if (km < 10) return Math.max(1, Math.round(km));
  if (km < 100) return Math.round(km / 5) * 5;
  if (km < 1000) return Math.round(km / 25) * 25;
  return Math.round(km / 250) * 250;
}
let favs = new Set(readJSON('ff:favs') || []);
let pos = readJSON('ff:pos');      // { lat, lon } zuletzt bekannter Standort, nur auf diesem Gerät
let posState = '';                 // '', 'locating', 'fail'

// Entfernung Luftlinie in km
function distKm(a) {
  if (!pos) return null;
  const r = Math.PI / 180;
  const dLat = (a.lat - pos.lat) * r;
  const dLon = (a.lon - pos.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(pos.lat * r) * Math.cos(a.lat * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
// Wert von heute zum Sortieren: nass ganz hinten, noch nicht geladen dahinter
function todayValue(a) {
  const d = a.days && a.days[0];
  if (!d) return -2;
  return d.rating === 'wet' ? -1 : d.score;
}
function sortRows(rows) {
  if (sortMode === 'default') return rows;
  const key = (a) => {
    const d = distKm(a);
    if (weight >= 100 || d === null) return -todayValue(a);
    if (weight <= 0) return d;
    return -(todayValue(a) - penalty(weight) * d / 100);
  };
  return rows.map((a, i) => [key(a), i, a]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((t) => t[2]);
}
function locate() {
  if (!navigator.geolocation) { posState = 'fail'; renderFilters(); return; }
  posState = 'locating';
  renderFilters();
  navigator.geolocation.getCurrentPosition((g) => {
    pos = { lat: +g.coords.latitude.toFixed(2), lon: +g.coords.longitude.toFixed(2) };
    writeJSON('ff:pos', pos);
    posState = '';
    renderFilters();
    renderList();
  }, () => {
    posState = 'fail';
    renderFilters();
    renderList();
  }, { maximumAge: 15 * 60 * 1000, timeout: 15000 });
}
function saveSort() { writeJSON('ff:sort', sortMode); writeJSON('ff:weight', weight); }
function setSort(m) {
  if (m === 'default') sortMode = 'default';
  else { sortMode = 'mix'; weight = m === 'near' ? 0 : 100; }
  saveSort();
  if (needsPos() && !pos) locate(); else if (!needsPos()) posState = '';
  renderFilters();
  renderList();
}
// Regler bewegt: nur Hinweis, Knöpfe und Liste neu, der Regler selbst bleibt (sonst bricht das Ziehen ab)
function setWeight(w) {
  const wasPos = needsPos();
  sortMode = 'mix';
  weight = w;
  saveSort();
  if (needsPos() && !pos && !wasPos && posState !== 'locating') locate();
  updateSorter();
  renderList();
}
function toggleFav(id) {
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  writeJSON('ff:favs', [...favs]);
  if (acct) acct.api('/me/favs', { method: 'PUT', body: { favs: [...favs] } }).catch(() => {});
}

// Mit Konto: Favoriten werden im Konto gespeichert und auf allen Geräten gleich.
// Beim ersten Anmelden auf einem Gerät werden die Favoriten dieses Geräts dazugenommen.
let acct = null;
(window.JTTMAccount ? Promise.resolve(window.JTTMAccount)
  : new Promise((r) => document.addEventListener('accountready', () => r(window.JTTMAccount), { once: true })))
  .then(async (A) => {
    const u = await A.me();
    if (!u) return;
    const srv = (await A.api('/me/favs')).favs;
    let next = new Set(srv);
    if (readJSON('ff:favsSynced') !== u.id) {
      next = new Set([...srv, ...favs]);
      if (next.size !== srv.length) await A.api('/me/favs', { method: 'PUT', body: { favs: [...next] } });
      writeJSON('ff:favsSynced', u.id);
    }
    acct = A;
    favs = next;
    writeJSON('ff:favs', [...favs]);
    rerender();
  }).catch(() => {});

function allAreas() {
  const list = [];
  places.forEach((p) => { const o = own.get(p.id); list.push(o ? o.area : { ...p, days: null }); });
  (curated ? curated.forecast.areas : AREAS.map((a) => ({ ...a, days: null }))).forEach((a) => list.push(a));
  return list;
}
const findArea = (id) => allAreas().find((a) => a.id === id);

// ---------- Kleine Bausteine ----------
function ratingTag(day, big) {
  if (!day) return `<span class="ff-tag loading${big ? ' big' : ''}">…</span>`;
  return `<span class="ff-tag ${day.rating}${big ? ' big' : ''}"><b>${X().rating[day.rating]}</b><span>${day.score}</span></span>`;
}
function rockLabel(a) { return X().rock[a.rock] || a.rock; }
function subLine(a) {
  const parts = [areaText(a, 'place'), countryName(a.country)].filter(Boolean);
  const type = a.type ? ` · ${esc(X().typeShort[a.type])}` : '';
  return `${esc(parts.join(', '))} · ${esc(rockLabel(a))}${type}`;
}
// Bouldern / Seil / alles; eigene Orte haben keine Disziplin und erscheinen immer
const inDisc = (a) => disc === 'all' || !a.type || a.type === 'both' || a.type === disc;

// ---------- Liste ----------
function matches(a) {
  if (!query) return true;
  const q = norm(query);
  return [a.name, a.place, areaText(a, 'place'), a.country, countryName(a.country)].some((s) => norm(s).includes(q));
}
function row(a) {
  const today = a.days ? a.days[0] : null;
  const d = needsPos() ? distKm(a) : null;
  const star = favs.has(a.id) ? '<span class="ff-star-mini" aria-hidden="true">★</span>' : '';
  return `<a class="ff-row" href="#${esc(a.id)}">
    <span class="ff-name"><b>${star}${esc(a.name)}</b><small>${subLine(a)}${d !== null ? ` · ${esc(X().km(d))}` : ''}</small></span>
    ${ratingTag(today)}
  </a>`;
}
// Länderfilter; eigene Orte können den Ländernamen auch auf Deutsch haben
function inCountry(a) {
  if (country === 'all' || query) return true;
  const c = COUNTRIES.find((k) => k.key === country);
  return !!c && (a.country === c.name || a.country === COUNTRY_DE[c.name]);
}
function renderList() {
  const x = X();
  const shown = allAreas().filter((a) => matches(a) && inCountry(a) && inDisc(a));
  const fav = shown.filter((a) => favs.has(a.id));
  const rest = shown.filter((a) => !favs.has(a.id));
  const groups = [];
  // Favoriten immer zuerst, die Sortierung gilt erst unter ihnen, dann für den Rest
  if (fav.length) groups.push({ title: x.favs, rows: sortRows(fav) });
  if (sortMode !== 'default') {
    if (rest.length) groups.push({ title: fav.length ? x.others : x.allAreas, rows: sortRows(rest) });
  } else {
    const mine = rest.filter((a) => a.custom);
    if (mine.length) groups.push({ title: x.mine, rows: mine });
    COUNTRIES.forEach((c) => {
      const rows = rest.filter((a) => !a.custom && a.country === c.name);
      if (rows.length) groups.push({ title: countryName(c.name), rows });
    });
  }
  $('#list').innerHTML = groups.length
    ? groups.map((g) => `<section class="ff-group"><h2>${esc(g.title)}</h2>${g.rows.map(row).join('')}</section>`).join('')
    : `<p class="ff-empty">${esc(x.noMatch)}</p>`;
}

function renderFilters() {
  const x = X();
  const chip = (key, name, n) =>
    `<button type="button" class="ff-chip" data-country="${key}" aria-pressed="${key === country}">${esc(name)}<span>${n}</span></button>`;
  $('#sorter').innerHTML = `<span class="ff-label">${esc(x.sortBy)}</span>
    <div class="ff-seg ff-mix" role="group" aria-label="${esc(x.sortBy)}">
      <button type="button" class="ff-seg-btn" data-sort="default">${esc(x.sort.default)}</button>
      <span class="ff-mixbox">
        <button type="button" class="ff-seg-btn" data-sort="near">${esc(x.sort.near)}</button>
        <input type="range" id="weight" min="0" max="100" step="1" aria-label="${esc(x.weightAria)}">
        <button type="button" class="ff-seg-btn" data-sort="best">${esc(x.sort.best)}</button>
      </span>
    </div>
    <p class="ff-sorthint" id="sorthint"></p>`;
  updateSorter();
  // Länder zählen nur, was zur gewählten Disziplin passt; leere Länder fallen weg
  const n = (c) => AREAS.filter((a) => a.country === c.name && inDisc(a)).length;
  $('#filters').innerHTML = `<span class="ff-label">${esc(x.country)}</span>` + chip('all', x.all, AREAS.filter(inDisc).length)
    + COUNTRIES.filter((c) => n(c) || c.key === country).map((c) => chip(c.key, countryName(c.name), n(c))).join('');
  $('#disc').innerHTML = `<span class="ff-label">${esc(x.discLabel)}</span><div class="ff-seg" role="group" aria-label="${esc(x.discLabel)}">${
    ['all', 'boulder', 'rope'].map((k) => `<button type="button" class="ff-seg-btn" data-disc="${k}" aria-pressed="${k === disc}">${esc(x.disc[k])}</button>`).join('')}</div>`;
}
// Zustand von Knöpfen, Regler und Hinweis setzen, ohne neu zu zeichnen
function updateSorter() {
  const x = X();
  const set = (k, on) => { const b = document.querySelector(`[data-sort="${k}"]`); if (b) b.setAttribute('aria-pressed', on); };
  set('default', sortMode === 'default');
  set('near', sortMode === 'mix' && weight <= 0);
  set('best', sortMode === 'mix' && weight >= 100);
  const r = $('#weight');
  if (r) {
    if (+r.value !== weight) r.value = weight;
    r.classList.toggle('off', sortMode === 'default');
    r.style.setProperty('--w', `${weight}%`);
  }
  let hint = '';
  if (sortMode === 'mix') {
    if (needsPos() && posState === 'locating') hint = x.locating;
    else if (needsPos() && !pos && posState === 'fail') hint = x.noPos;
    else hint = weight <= 0 ? x.onlyNear : weight >= 100 ? x.onlyBest : x.worth(worthKm(weight).toLocaleString(x.locale));
  }
  const h = $('#sorthint');
  if (h) { h.textContent = hint; h.hidden = !hint; }
}
function initialCountry() {
  const known = (k) => k && COUNTRIES.some((c) => c.key === k);
  const fromUrl = new URLSearchParams(location.search).get('country');
  if (known(fromUrl)) return fromUrl;
  const saved = readJSON(COUNTRY_KEY);
  return known(saved) ? saved : 'all';
}
function setCountry(key) {
  country = key;
  const url = new URL(location.href);
  if (key === 'all') url.searchParams.delete('country'); else url.searchParams.set('country', key);
  history.replaceState(null, '', url);
  writeJSON(COUNTRY_KEY, key);
  renderFilters();
  renderList();
}

function renderStatus() {
  const x = X();
  if (!curated) return;
  const info = curated.info;
  const age = Date.now() - info.fetchedAt;
  const parts = [esc(x.updated(x.ago(Math.round(age / 60000))))];
  if (info.offline) parts.push(`<span class="warn">${esc(x.offline)}</span>`);
  if (age > STALE_MS) parts.push(`<span class="warn">${esc(x.stale)}</span>`);
  parts.push(`<button type="button" id="refresh">${esc(x.refresh)}</button>`);
  $('#status').innerHTML = parts.join(' · ');
}

// ---------- Suche weltweit (Open-Meteo Geocoding) ----------
let geoTimer = 0;
let geoSeq = 0;
let geoHits = [];
let geoPicked = -1;
function renderGeo(state) {
  const x = X();
  const box = $('#world');
  if (query.trim().length < 3) { box.hidden = true; return; }
  box.hidden = false;
  let body = '';
  if (state === 'loading') body = `<p class="ff-hint">${esc(x.searching)}</p>`;
  else if (state === 'fail') body = `<p class="ff-hint">${esc(x.geoFail)}</p>`;
  else if (!geoHits.length) body = `<p class="ff-hint">${esc(x.noHits)}</p>`;
  else {
    body = geoHits.map((g, i) => {
      const sub = [g.admin1, g.country].filter(Boolean).join(', ');
      const picker = i === geoPicked
        ? `<div class="ff-rocks"><p>${esc(x.whichRock)}</p>${ROCKS.map((r) => `<button type="button" class="ff-chip" data-rock="${r}" data-i="${i}">${esc(x.rockBtn[r])}</button>`).join('')}</div>`
        : '';
      return `<div class="ff-geo${i === geoPicked ? ' open' : ''}"><button type="button" class="ff-row" data-geo="${i}">
        <span class="ff-name"><b>${esc(g.name)}</b><small>${esc(sub)}</small></span><span class="ff-plus">+</span></button>${picker}</div>`;
    }).join('');
  }
  box.innerHTML = `<h2>${esc(x.world)}</h2><p class="ff-hint">${esc(x.worldHint)}</p>${body}`;
}
function searchWorld() {
  clearTimeout(geoTimer);
  geoPicked = -1;
  if (query.trim().length < 3) { geoHits = []; renderGeo(); return; }
  renderGeo('loading');
  const seq = ++geoSeq;
  geoTimer = setTimeout(async () => {
    try {
      const q = new URLSearchParams({ name: query.trim(), count: '6', language: lang(), format: 'json' });
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${q}`);
      if (!res.ok) throw new Error(res.status);
      const j = await res.json();
      if (seq !== geoSeq) return;
      geoHits = (j.results || []).filter((g) => g.timezone);
      renderGeo();
    } catch {
      if (seq === geoSeq) renderGeo('fail');
    }
  }, 350);
}
function addPlace(g, rock) {
  const id = `p-${g.latitude.toFixed(3)}_${g.longitude.toFixed(3)}`.replace(/\./g, '-');
  const p = {
    id, custom: true, name: g.name, place: g.admin1 || '', country: g.country || '',
    lat: +g.latitude.toFixed(4), lon: +g.longitude.toFixed(4), tz: g.timezone, rock,
  };
  places = places.filter((q) => q.id !== id);
  places.unshift(p);
  savePlaces();
  query = '';
  $('#q').value = '';
  geoHits = [];
  renderGeo();
  location.hash = id;
  refreshPlace(p);
}

// ---------- Detailansicht ----------
let detailDay = 0;
function bestDay(area) {
  let best = null;
  area.days.forEach((d, i) => { if (hasWindow(d) && (!best || d.score > best.d.score)) best = { d, i }; });
  return best;
}
function dayDetail(area, i) {
  const x = X();
  const day = area.days[i];
  const hrs = day.hours;
  const winStart = hasWindow(day) ? Number(day.window.slice(0, 2)) : -1;
  const inWin = (h) => h.hour >= winStart && h.hour < winStart + WINDOW_HOURS;
  const cls = (h) => (h.wet && area.rock === 'sandstone' ? 'wet' : h.score >= 70 ? 'good' : h.score >= 45 ? 'okay' : 'bad');
  let head;
  let why;
  if (day.rating === 'wet') {
    head = x.dayWet(longDay(day.date, i));
    why = x.whyWet;
  } else if (!hasWindow(day)) {
    head = x.dayNone(longDay(day.date, i));
    why = hrs.some((h) => h.rain) ? x.whyRain : x.whyZero;
  } else {
    head = x.dayHead(longDay(day.date, i), x.rating[day.rating].toLowerCase(), day.window, day.score);
    const w = hrs.filter(inWin);
    const avg = (k) => Math.round(w.reduce((s, h) => s + h[k], 0) / w.length);
    why = x.whyWin(avg('temp'), avg('rockTemp'), avg('humidity'), avg('wind'));
    if (area.rock === 'sandstone' && hrs.some((h) => h.wet)) why += x.wetSkip;
    else if (hrs.some((h) => h.wet)) why += x.damp;
  }
  const dec = (n) => (lang() === 'de' ? n.toFixed(1).replace('.', ',') : n.toFixed(1));
  const rain = (h) => {
    const mm = `${dec(h.precip)}<span class="u"> mm</span>`;
    return h.precipProb === null || h.precipProb === undefined ? mm : `${mm}<small>${h.precipProb} %</small>`;
  };
  // Eine Zeile pro Stunde, abwechselnd hinterlegt; das beste Fenster grün markiert
  const rows = hrs.map((h) => {
    const c = cls(h);
    return `<tr class="${inWin(h) ? 'win' : ''}${h.dark ? ' dark' : ''}">
      <td class="t">${String(h.hour).padStart(2, '0')}:00${h.dark ? `<span class="moon">${ICON.moon}</span>` : ''}</td>
      <td class="sc"><span class="scw"><span class="bar"><i class="${c}" style="width:${Math.max(h.score, 3)}%"></i></span><b class="${c}">${h.score}</b></span></td>
      <td>${h.temp}<span class="u"> °C</span></td>
      <td class="rk">${h.rockTemp} °C</td>
      <td>${h.humidity}<span class="u"> %</span></td>
      <td>${h.wind}<span class="u"> km/h</span>${h.gusts >= 50 ? `<small class="gust">${esc(x.gustsAbbr)} ${h.gusts}</small>` : ''}</td>
      <td class="${h.rain || h.snow ? 'rain' : 'dry'}">${h.snow ? `${esc(x.snowCell)}<small>${dec(h.precip)} mm</small>` : rain(h)}</td>
    </tr>`;
  }).join('');
  const gusty = hrs.some((h) => h.gusts >= 50);
  return `<p class="ff-dayhead">${esc(head)}</p><p class="why">${esc(why)}</p>
    ${winStart >= 0 ? `<p class="ff-winkey"><i></i>${esc(x.winKey)}</p>` : ''}
    <div class="ff-tablewrap"><table class="ff-hours">
      <thead><tr>${[['time', ''], ['score', ''], ['air', '°C'], ['rock', '', 'rk'], ['rh', '%'], ['wind', 'km/h'], ['rain', 'mm']].map(([k, u, c]) =>
        `<th${c ? ` class="${c}"` : ''}><span class="lg">${x.lab[k]}</span><span class="sh">${x.labShort[k]}${u ? ` <i>${u}</i>` : ''}</span></th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    ${gusty ? `<p class="ff-hint">${esc(x.gusts)}</p>` : ''}
    ${areaText(area, 'access') ? `<p class="ff-night no">${esc(areaText(area, 'access'))}</p>` : ''}
    <p class="ff-night${area.night === 'no' ? ' no' : ''}">${esc(area.night === 'no' ? x.nightNo : x.nightCheck)}</p>`;
}
function featChips(a) {
  const f = X().feat;
  const list = [a.sun && f[a.sun], a.exposure && f[a.exposure], a.dry && f.dry].filter(Boolean);
  return list.length ? `<p class="ff-feats">${list.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : '';
}
function shortDate(date) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(X().locale, { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
}
function renderDetail(id) {
  const x = X();
  const a = findArea(id);
  if (!a) { location.hash = ''; return; }
  const box = $('#detail');
  const season = a.custom ? null : inSeason(a);
  const badge = a.custom ? ''
    : `<span class="ff-season${season ? ' on' : ''}" title="${esc(x.usually(areaText(a, 'seasonText')))}">${season ? x.inSeason : x.offSeason}</span>`;
  let body;
  if (!a.days) body = `<div class="ff-card"><p class="ff-hint">${esc(x.loading)}</p></div>`;
  else {
    if (detailDay >= a.days.length) detailDay = 0;
    const best = bestDay(a);
    const bestLine = best && best.d.score >= 45
      ? x.best(esc(longDay(best.d.date, best.i)), best.d.window, best.d.score)
      : a.days.every((d) => d.rating === 'wet') ? esc(x.wetWeek) : esc(x.noWindow);
    const pill = (d, i) => `<button type="button" class="ff-day ${d.rating}${i >= 4 ? ' later' : ''}" data-i="${i}" aria-pressed="${i === detailDay}"
      aria-label="${esc(longDay(d.date, i))}: ${x.rating[d.rating]}, ${d.score}${d.reason ? `, ${x.reason[d.reason]}` : ''}">
      <span class="wd">${weekday(d.date, i)}</span><span class="dt">${shortDate(d.date)}</span><span class="n">${d.score}</span><strong>${x.rating[d.rating]}</strong>
      <span class="why-ic" title="${esc(x.reason[d.reason || 'ok'])}">${ICON[d.reason || 'ok']}${d.reason ? `<em>${esc(x.reason[d.reason])}</em>` : ''}</span></button>`;
    body = `<section class="ff-card">
        <h3 class="ff-h">${esc(x.weekH)}</h3>
        <p class="ff-best">${bestLine}</p>
        <div class="ff-strip" role="group" aria-label="${esc(x.next7(a.name))}">${a.days.map(pill).join('')}</div>
        <p class="ff-hint">${esc(x.weekSub)}</p>
      </section>
      <section class="ff-card">
        <h3 class="ff-h">${esc(x.hoursH)}</h3>
        <div class="ff-daydetail" aria-live="polite">${dayDetail(a, detailDay)}</div>
      </section>`;
  }
  const note = a.custom ? x.customNote : areaText(a, 'note');
  const tools = a.custom
    ? `<div class="ff-tools"><label>${esc(x.changeRock)} <select id="rocksel">${ROCKS.map((r) => `<option value="${r}"${r === a.rock ? ' selected' : ''}>${esc(x.rockBtn[r])}</option>`).join('')}</select></label>
       <button type="button" class="ff-chip" id="remove">${esc(x.remove)}</button></div>` : '';
  box.innerHTML = `<p><a class="ff-back" href="#">${esc(x.back)}</a></p>
    <div class="ff-card">
      <div class="ff-head">
        <div><h2><button type="button" class="ff-fav" id="fav" aria-pressed="${favs.has(a.id)}" title="${esc(favs.has(a.id) ? x.unstar : x.star)}" aria-label="${esc(favs.has(a.id) ? x.unstar : x.star)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg></button>${esc(a.name)}</h2><p class="ff-meta">${subLine(a)} · <span class="ff-clock" data-tz="${esc(a.tz)}">${esc(x.localTime(localTime(a.tz)))}</span></p></div>
        ${badge}
      </div>
      ${featChips(a)}
      ${a.rock === 'unknown' ? `<p class="ff-warn">${esc(x.unknownHint)}</p>` : ''}
      ${note ? `<p class="ff-hint">${esc(note)}</p>` : ''}
      ${tools}
    </div>
    ${body}`;
}
// Ortszeit laufend aktualisieren, sonst bleibt sie auf dem Stand beim Öffnen stehen
setInterval(() => {
  document.querySelectorAll('.ff-clock').forEach((el) => { el.textContent = X().localTime(localTime(el.dataset.tz)); });
}, 20000);

// ---------- Ansicht wechseln ----------
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  const detail = !!id && !!findArea(id);
  document.body.classList.toggle('ff-detail-open', detail);
  $('#detail').hidden = !detail;
  $('#overview').hidden = detail;
  if (detail) { renderDetail(id); window.scrollTo(0, 0); } else { renderList(); }
}
function rerender() {
  renderStatus();
  renderFilters();
  renderGeo();
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && findArea(id)) renderDetail(id); else renderList();
}

// ---------- Laden ----------
async function refreshPlace(p, force = false) {
  const info = await loadPlace(p, force);
  if (info) {
    try {
      const f = buildForecast(info.raw, [p], PAST_DAYS);
      own.set(p.id, { area: f.areas[0], info });
    } catch (err) { console.error(err); localStorage.removeItem(placeCacheKey(p)); }
  }
  rerender();
}
async function start(force = false) {
  const x = X();
  $('#status').textContent = force ? x.refreshing : x.loading;
  const info = await loadCurated(force);
  if (!info) {
    $('#status').textContent = x.none;
    $('#list').insertAdjacentHTML('afterbegin', `<p class="ff-empty">${esc(x.noneLong)}</p>`);
  } else {
    try {
      curated = { forecast: buildForecast(info.raw, AREAS, PAST_DAYS), info };
    } catch (err) {
      console.error(err);
      $('#status').textContent = x.none;
      try { localStorage.removeItem(CACHE_KEY); } catch { /* egal */ }
    }
  }
  rerender();
  places.forEach((p) => refreshPlace(p, force));
}

// ---------- Ereignisse ----------
$('#q').addEventListener('input', (e) => { query = e.target.value; renderList(); searchWorld(); });
$('#filters').addEventListener('click', (e) => { const b = e.target.closest('.ff-chip'); if (b) setCountry(b.dataset.country); });
$('#disc').addEventListener('click', (e) => {
  const b = e.target.closest('[data-disc]');
  if (!b) return;
  disc = b.dataset.disc;
  writeJSON(DISC_KEY, disc);
  renderFilters();
  renderList();
});
$('#sorter').addEventListener('click', (e) => { const b = e.target.closest('[data-sort]'); if (b) setSort(b.dataset.sort); });
$('#sorter').addEventListener('input', (e) => { if (e.target.id === 'weight') setWeight(+e.target.value); });
$('#status').addEventListener('click', (e) => { if (e.target.id === 'refresh') start(true); });
$('#world').addEventListener('click', (e) => {
  const r = e.target.closest('[data-rock]');
  if (r) { addPlace(geoHits[+r.dataset.i], r.dataset.rock); return; }
  const g = e.target.closest('[data-geo]');
  if (g) { const i = +g.dataset.geo; geoPicked = geoPicked === i ? -1 : i; renderGeo(); }
});
$('#detail').addEventListener('click', (e) => {
  const d = e.target.closest('.ff-day');
  if (d) { detailDay = +d.dataset.i; renderDetail(decodeURIComponent(location.hash.slice(1))); return; }
  if (e.target.closest('#fav')) {
    toggleFav(decodeURIComponent(location.hash.slice(1)));
    renderDetail(decodeURIComponent(location.hash.slice(1)));
    return;
  }
  if (e.target.id === 'remove') {
    const id = decodeURIComponent(location.hash.slice(1));
    places = places.filter((p) => p.id !== id);
    if (favs.has(id)) toggleFav(id);
    own.delete(id);
    try { localStorage.removeItem(`ff:pc:${id}`); } catch { /* egal */ }
    savePlaces();
    location.hash = '';
  }
});
$('#detail').addEventListener('change', (e) => {
  if (e.target.id !== 'rocksel') return;
  const id = decodeURIComponent(location.hash.slice(1));
  const p = places.find((q) => q.id === id);
  if (!p) return;
  p.rock = e.target.value;
  savePlaces();
  const o = own.get(id);
  // Neue Gesteinsart: gespeicherte Wetterdaten neu bewerten, kein neuer Abruf nötig
  if (o) {
    const f = buildForecast(o.info.raw, [p], PAST_DAYS);
    own.set(id, { area: f.areas[0], info: o.info });
  }
  renderDetail(id);
});
window.addEventListener('hashchange', () => { detailDay = 0; route(); });
document.addEventListener('langchange', rerender);

country = initialCountry();
if (needsPos()) locate();
renderFilters();
route();
start();
