// Friction Forecast scoring. Pure functions, no DOM: the page, the tests and the backtest
// script all import this file, so they can never disagree about a score.
//
// Every number here is a starting guess to tune against real sessions, not a physical constant.

// Per rock type: drying rate, soak time after the surface dries, whether wet rock is a hard
// stop, and a profile that overrides the defaults below.
export const ROCK = {
  sandstone: { dryRate: 0.15, soakHours: 24, wetStops: true,
    profile: { rhGood: 35, rhBad: 80, weights: { temp: 0.3, humidity: 0.5, wind: 0.2 } } },
  gneiss: { dryRate: 0.20, soakHours: 6, wetStops: false, profile: {} },
  granite: { dryRate: 0.30, soakHours: 0, wetStops: false,
    profile: { rhGood: 45, rhBad: 90, weights: { temp: 0.45, humidity: 0.35, wind: 0.2 } } },
  basalt: { dryRate: 0.30, soakHours: 0, wetStops: false,
    profile: { rhGood: 45, rhBad: 90, weights: { temp: 0.45, humidity: 0.35, wind: 0.2 } } },
  // Kalk (ergänzt auf jackingtothemax.com, aus den anderen Werten abgeleitet):
  // dicht wie Granit, trocknet an der Oberfläche schnell, aber Löcher und Sinter sickern
  // nach Regen nach -> Trocknen zwischen Gneis und Granit, 3 Stunden Nachtrocknen.
  // Glatter, oft abgegriffener Kalk reagiert auf Feuchte wie Gneis -> Standardprofil.
  // Nasser Kalk bricht nicht wie Sandstein, deshalb kein harter Stopp.
  limestone: { dryRate: 0.25, soakHours: 3, wetStops: false, profile: {} },
  // Weitere Gesteine (Dez. 2026), aus den vorhandenen abgeleitet:
  // Gritstone: grober, harter Sandstein. Reibung reagiert auf Feuchte wie Sandstein,
  // trocknet aber schnell und bricht nass nicht -> kein harter Stopp.
  grit: { dryRate: 0.30, soakHours: 2, wetStops: false,
    profile: { rhGood: 35, rhBad: 80, weights: { temp: 0.3, humidity: 0.5, wind: 0.2 } } },
  // Tuff (vulkanisch, z. B. Smith Rock): weich und porös, nass brüchig -> wie Sandstein mit Stopp
  tuff: { dryRate: 0.15, soakHours: 24, wetStops: true, profile: {} },
  // Konglomerat: verhält sich wie Kalk
  conglomerate: { dryRate: 0.25, soakHours: 3, wetStops: false, profile: {} },
  // Harter Sandstein (z. B. Red River Gorge): Reibung wie Sandstein, bricht nass aber nicht
  hardsandstone: { dryRate: 0.20, soakHours: 6, wetStops: false,
    profile: { rhGood: 35, rhBad: 80, weights: { temp: 0.3, humidity: 0.5, wind: 0.2 } } },
};
// Gleiche Werte, eigener Name für die Anzeige
ROCK.dolerite = ROCK.basalt;
ROCK.syenite = ROCK.granite;

// Merkmale eines Gebiets (Dez. 2026), alle freiwillig:
//   sun: 'sunny' | 'mixed' | 'shady' – wie stark die Sonne den Fels aufheizt und trocknet
//   exposure: 'exposed' (frei, windig) | 'sheltered' (Wald, geschützt) – Wind und Trocknen
//   dry: true – steiler Fels, der bei Regen trocken bleibt (Höhlen, Überhänge)
const SUN = { sunny: 1, mixed: 0.6, shady: 0.25 };
const EXPOSURE = { exposed: { wind: 1.25, dry: 1.5 }, sheltered: { wind: 0.6, dry: 0.6 } };
export const sunFactor = (area) => SUN[area?.sun] ?? 1;
const expo = (area) => EXPOSURE[area?.exposure] || { wind: 1, dry: 1 };
// Standard-Uhrzeiten, wenn ein Gebiet keine Zugangszeiten hat
export const DEFAULT_HOURS = [8, 22];
// Ab dieser Schneehöhe (m) ist an Klettern nicht zu denken
export const SNOW_M = 0.01;

export const DEFAULT_PROFILE = {
  tempIdeal: [2, 12], tempLimits: [-6, 24], // °C, estimated rock temperature
  tempGate: [-16, 34],                      // °C: past the limits the whole score fades to 0 here
  rhGood: 40, rhBad: 85,                    // % relative humidity
  windIdeal: [8, 25], windMax: 50,          // km/h at 10 m
  sunWarming: 8,                            // °C added to the rock at 1,000 W/m² of sun
  weights: { temp: 0.4, humidity: 0.4, wind: 0.2 },
  thresholds: { good: 70, okay: 45 },
};

export const WINDOW_HOURS = 3;
export const WET_CAP_MM = 3;

// default <- rock type <- a visitor's own settings (a later extension). Each layer only
// overrides what it sets.
export function profileFor(rock, custom = {}) {
  const rp = rock.profile || {};
  return {
    ...DEFAULT_PROFILE, ...rp, ...custom,
    weights: { ...DEFAULT_PROFILE.weights, ...rp.weights, ...custom.weights },
    thresholds: { ...DEFAULT_PROFILE.thresholds, ...rp.thresholds, ...custom.thresholds },
  };
}

const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ramp = (x, a, b) => clamp01((x - a) / (b - a)); // 0 at a, 1 at b, straight line between
const pad = (n) => String(n).padStart(2, '0');
const num = (x) => (x == null || Number.isNaN(x) ? 0 : x); // Open-Meteo sends null for missing values

// 1 inside [lo, hi], falling in a straight line to 0 at min and max.
export function band(x, [lo, hi], [min, max]) {
  if (x < lo) return ramp(x, min, lo);
  if (x > hi) return 1 - ramp(x, hi, max);
  return 1;
}

// 0.6 when calm, 1 in the ideal range, sliding to a floor of 0.3 at windMax and above.
export function windScore(w, p) {
  const [lo, hi] = p.windIdeal;
  if (w < lo) return 0.6 + 0.4 * (w / lo);
  if (w <= hi) return 1;
  return 1 - 0.7 * ramp(w, hi, p.windMax);
}

export const rockTemp = (h, i, p, area) =>
  num(h.temperature_2m[i]) + (p.sunWarming * sunFactor(area) * num(h.shortwave_radiation[i])) / 1000;
// Wind am Fels: frei stehende Blöcke bekommen mehr ab, im Wald weniger
const windAt = (h, i, area) => num(h.wind_speed_10m[i]) * expo(area).wind;

// Hour-by-hour drying in mm, before the bucket.
export function dryingRate(h, i, rock, area) {
  return rock.dryRate * expo(area).dry
    * (1 + 0.04 * Math.max(num(h.temperature_2m[i]), 0))
    * (1 + windAt(h, i, area) / 20)
    * (1.2 - num(h.relative_humidity_2m[i]) / 100)
    * (1 + (sunFactor(area) * num(h.shortwave_radiation[i])) / 400);
}

// Wetness bucket: rain fills it up to 3 mm (the rest runs off), drying empties it.
// Returns one boolean per hour: true while there is water in the bucket, and for
// soakHours after it empties, for porous rock that stays weak inside.
export function wetness(h, rock, area) {
  let water = 0;
  let dryFor = Infinity;
  // Überhänge: nur ein kleiner Teil des Regens kommt an (Sickerwasser, Schräg-Regen)
  const share = area?.dry ? 0.15 : 1;
  return h.time.map((_, i) => {
    water = Math.min(WET_CAP_MM, Math.max(0, water + share * num(h.precipitation[i]) - dryingRate(h, i, rock, area)));
    dryFor = water > 0 ? 0 : dryFor + 1;
    return water > 0 || dryFor <= rock.soakHours;
  });
}

export const isRaining = (h, i) =>
  num(h.precipitation[i]) >= 0.2 || num(h.precipitation_probability?.[i]) >= 70;

// 0–100 for one hour: weighted comfort (rock temperature, humidity, wind) times the gates
// for extreme rock temperature, condensation, wet rock and rain.
//
// The temperature gate is not in the original plan. Without it the comfort sum lets dry air
// carry a scorching day: 35 °C rock at 25 % humidity scored 70, "good". With it, the score
// fades to 0 between tempLimits and tempGate.
// Gibt den Wert und den Hauptgrund zurück, warum eine Stunde nicht gut ist ("limit").
// Gründe: snow, rain, wet, dew (Kondenswasser), hot, cold, humid, wind
export function hourDetail(h, i, wet, rock, p, area) {
  if (num(h.snow_depth?.[i]) >= SNOW_M) return { score: 0, limit: 'snow' };
  // Unter Überhängen stört nur starker Regen (Wind treibt ihn rein), und auch der nur halb
  let rainGate = 1;
  if (area?.dry) { if (num(h.precipitation[i]) >= 3) rainGate = 0.5; }
  else if (isRaining(h, i)) return { score: 0, limit: 'rain' };
  const T = num(h.temperature_2m[i]);
  const rT = rockTemp(h, i, p, area);
  const w = p.weights;
  const tBand = band(rT, p.tempIdeal, p.tempLimits);
  const hum = 1 - ramp(num(h.relative_humidity_2m[i]), p.rhGood, p.rhBad);
  const ws = windScore(windAt(h, i, area), p);
  const comfort = w.temp * tBand + w.humidity * hum + w.wind * ws;
  const tempGate = band(rT, p.tempLimits, p.tempGate);
  const dew = ramp(T - num(h.dew_point_2m[i]), 1, 4);
  const wetGate = wet ? (rock.wetStops ? 0 : 0.4) : 1;
  const score = Math.round(100 * comfort * tempGate * dew * wetGate * rainGate);
  let limit = null;
  if (score < p.thresholds.good) {
    if (rainGate < 1) limit = 'rain';
    else if (wetGate < 1) limit = 'wet';
    else {
      // größter Verlust gewinnt
      const hotSide = rT > p.tempIdeal[1];
      const loss = {
        temp: w.temp * (1 - tBand) + (1 - tempGate),
        humid: w.humidity * (1 - hum),
        wind: w.wind * (1 - ws) + (num(h.wind_gusts_10m?.[i]) >= 60 ? 0.3 : 0),
        dew: 1 - dew,
      };
      const top = Object.entries(loss).sort((a, b) => b[1] - a[1])[0][0];
      limit = top === 'temp' ? (hotSide ? 'hot' : 'cold') : top;
    }
  }
  return { score, limit };
}
export function hourScore(h, i, wet, rock, p, area) {
  return hourDetail(h, i, wet, rock, p, area).score;
}

export function ratingFor(score, p) {
  return score >= p.thresholds.good ? 'good' : score >= p.thresholds.okay ? 'okay' : 'bad';
}

// Rates each local day by its best 3-hour window inside the area's scored hours.
// Seit Dez. 2026: nur helle Stunden zählen für Fenster und Tageswert (dunkle werden trotzdem
// angezeigt), und jeder Tag bekommt einen Hauptgrund ("reason"), wenn er nicht gut ist.
export function rateDays(h, area, custom = {}) {
  const rock = ROCK[area.rock];
  if (!rock) throw new Error(`Unknown rock type: ${area.rock}`);
  const p = profileFor(rock, custom);
  const wet = wetness(h, rock, area);
  const hours = area.hours || DEFAULT_HOURS;
  const days = new Map();
  h.time.forEach((t, i) => {
    const [date, clock] = t.split('T');
    const hour = Number(clock.slice(0, 2));
    if (hour < hours[0] || hour >= hours[1]) return;
    if (!days.has(date)) days.set(date, []);
    const d = hourDetail(h, i, wet[i], rock, p, area);
    days.get(date).push({
      hour,
      wet: wet[i],
      rain: isRaining(h, i),
      snow: num(h.snow_depth?.[i]) >= SNOW_M,
      dark: h.is_day ? h.is_day[i] === 0 : false,
      score: d.score,
      limit: d.limit,
      temp: Math.round(num(h.temperature_2m[i])),
      rockTemp: Math.round(rockTemp(h, i, p, area)),
      humidity: Math.round(num(h.relative_humidity_2m[i])),
      wind: Math.round(num(h.wind_speed_10m[i])),
      gusts: Math.round(num(h.wind_gusts_10m?.[i])),
      precip: num(h.precipitation[i]),
      // Regenwahrscheinlichkeit nur zur Anzeige (fehlt bei vergangenen Stunden)
      precipProb: h.precipitation_probability?.[i] ?? null,
    });
  });
  return [...days].map(([date, hrs]) => {
    // Helle Stunden; in der Polarnacht (keine einzige helle Stunde) zählen alle
    const light = hrs.filter((x) => !x.dark);
    const pool = light.length ? hrs.map((x) => !x.dark) : hrs.map(() => true);
    let best = { score: 0, start: (light[0] || hrs[0]).hour };
    for (let i = 0; i + WINDOW_HOURS <= hrs.length; i++) {
      let sum = 0;
      let ok = true;
      for (let k = 0; k < WINDOW_HOURS; k++) { sum += hrs[i + k].score; ok = ok && pool[i + k]; }
      if (!ok) continue;
      const avg = sum / WINDOW_HOURS;
      if (avg > best.score) best = { score: Math.round(avg), start: hrs[i].hour };
    }
    const counted = hrs.filter((_, k) => pool[k]);
    const rating = rock.wetStops && counted.every((x) => x.wet) ? 'wet' : ratingFor(best.score, p);
    const window = `${pad(best.start)}:00–${pad(best.start + WINDOW_HOURS)}:00`;
    // Hauptgrund des Tages: der häufigste Grund in den hellen Stunden (nur wenn nicht gut)
    let reason = null;
    if (rating === 'wet') reason = 'wet';
    else if (rating !== 'good') {
      const n = {};
      counted.forEach((x) => { if (x.limit) n[x.limit] = (n[x.limit] || 0) + 1; });
      reason = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    }
    return { date, rating, score: best.score, window, reason, hours: hrs };
  });
}

// The forecast the page renders: one entry per area, history days dropped.
export function buildForecast(raw, areas, pastDays = 0, custom = {}) {
  return {
    updatedAt: new Date().toISOString(),
    areas: areas.map((area, i) => ({
      ...area,
      days: rateDays(raw[i].hourly, area, custom).slice(pastDays),
    })),
  };
}
