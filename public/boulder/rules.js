// =========================================================
// Regeln für den Zufall – was passt zu welchem Grad und welcher Wand?
//
// Gedacht in Hallen-Stufen 1–9 (MS). Fb-Grade werden grob auf diese Stufen umgerechnet.
// Pro Style:
//   min      – ab welcher Stufe der Style normal vorkommt (Zahl oder pro Wand {platte: 2, _: 4})
//   max      – bis zu welcher Stufe er Sinn ergibt (z. B. Henkelplatte nicht in 8)
//   walls    – an welchen Wänden er überhaupt geht (fehlt = überall)
//   w        – Gewicht (wie oft er gezogen wird), optional als Funktion (stufe, wand) => Zahl
//   heavy    – "anstrengendes Thema": bis Stufe 8 höchstens eins davon gleichzeitig
//   strict   – nie als Challenge unter dem min (z. B. Mikroleisten im Dach)
// Ein Style darf als "Challenge" auch 1 Stufe unter seinem min auftauchen (selten).
// =========================================================
import { STYLE_GROUPS, msLevel } from "./taxonomy.js";

const OVER = ["leicht", "stark", "dach"];
const steep = a => OVER.includes(a);

export const RULES = {
  // Dyno
  "dyno.klassisch":    { min: 5, walls: ["senkrecht", "leicht", "stark", "dach"], heavy: true },
  "dyno.schwinger":    { min: 5, walls: ["senkrecht", "leicht", "stark", "dach"], heavy: true, strict: true, w: l => l === 5 ? 0.4 : 1 },
  "dyno.lache":        { min: 5, walls: ["senkrecht", "leicht", "stark", "dach"], heavy: true, strict: true, w: 0.6 },
  "dyno.paddle":       { min: { platte: 8, _: 7 }, walls: ["platte", "senkrecht", "leicht", "stark"], heavy: true, w: l => l >= 7 ? 1.2 : 1 },
  "dyno.pogo":         { min: 6, walls: ["senkrecht", "leicht", "stark"], heavy: true },
  "dyno.360press":     { min: 8, walls: ["platte", "senkrecht", "leicht"], heavy: true, w: 0.7 },
  "dyno.runner":       { min: 6, walls: ["platte", "senkrecht", "leicht"], heavy: true },
  "dyno.toehookcatch": { min: 7, walls: ["leicht", "stark", "dach"], heavy: true },
  "dyno.doppeldyno":   { min: 7, walls: ["senkrecht", "leicht", "stark"], heavy: true },
  "dyno.stuetzer":     { min: 6, walls: ["senkrecht", "leicht", "stark"], heavy: true, w: 0.8 },
  "dyno.turbinator":   { min: 8, walls: ["senkrecht", "leicht", "stark"], heavy: true, w: 0.6 },
  "dyno.aufsteher":    { min: 3, max: 6, walls: ["platte", "senkrecht"], heavy: true, w: l => l <= 5 ? 1.5 : 0.6 },
  // Griffarten
  "griff.crimp":   { min: { platte: 3, senkrecht: 3, leicht: 5, _: 6 }, strict: true },
  "griff.jug":     { min: 2, max: { platte: 4, senkrecht: 6, _: 8 }, w: l => l <= 3 ? 2.5 : 1 },
  "griff.pinch":   { min: 4 },
  "griff.sloper":  { min: 4 },
  "griff.makro":   { min: 3, max: { platte: 6, _: 9 } },
  "griff.volumen": { min: 2, max: { platte: 7, _: 9 }, w: (l, a) => steep(a) && l <= 6 ? 3 : 1 },
  "griff.pocket":  { min: 4 },
  "griff.crack":   { min: 4, walls: ["senkrecht", "leicht", "stark", "dach"], w: 0.5 },
  "griff.struktur":{ min: 5, walls: ["platte", "senkrecht"] },
  // Greifarten
  "greif.jam":         { min: 5, w: 0.5 },
  "greif.gaston":      { min: 4 },
  "greif.undercling":  { min: { platte: 2, senkrecht: 2, _: 4 } },
  "greif.palm":        { min: { platte: 3, _: 5 } },
  "greif.sidepull":    { min: 3 },
  "greif.kompression": { min: 5, walls: ["senkrecht", "leicht", "stark", "dach"] },
  "greif.daumenpress": { min: { platte: 2, senkrecht: 3, _: 5 }, w: l => l <= 3 ? 0.6 : 1 },
  // Fußtechnik
  "fuss.heelhook":  { min: 4, w: (l, a) => steep(a) && l <= 5 ? 0.3 : 1 },
  "fuss.toehook":   { min: 4, w: (l, a) => steep(a) && l <= 5 ? 0.3 : 1 },
  "fuss.bicycle":   { min: 6, walls: ["leicht", "stark", "dach"] },
  "fuss.kneebar":   { min: 6, walls: ["leicht", "stark", "dach"] },
  "fuss.dropknee":  { min: 5, walls: ["senkrecht", "leicht", "stark"] },
  "fuss.frog":      { min: 5, walls: ["platte", "senkrecht", "leicht"] },
  "fuss.aegypter":  { min: 5, walls: ["senkrecht", "leicht", "stark"] },
  "fuss.smearing":  { min: 3, walls: ["platte", "senkrecht"] },
  "fuss.edging":    { min: 3, walls: ["platte", "senkrecht"] },
  "fuss.flagging":  { min: 4 },
  "fuss.handfuss":  { min: 5 },
  "fuss.feetfirst": { min: 5, walls: ["senkrecht", "leicht", "stark", "dach"], w: 0.8 },
  // Körper & Bewegung
  "bewegung.mantle":     { min: 3, walls: ["platte", "senkrecht", "leicht"] },
  "bewegung.houdini":    { min: 6 },
  "bewegung.layback":    { min: 4, walls: ["platte", "senkrecht", "leicht"] },
  "bewegung.stemmen":    { min: 3, walls: ["platte", "senkrecht"] },
  "bewegung.campus":     { min: 7, walls: ["leicht", "stark", "dach"], heavy: true },
  "bewegung.dach":       { min: 4, walls: ["stark", "dach"] },
  "bewegung.uebergabe":  { min: { platte: 2, senkrecht: 2, _: 3 } },
  "bewegung.nohands":    { min: 3, walls: ["platte"], w: l => l >= 8 ? 1.5 : 1 },
  "bewegung.nohandstop": { min: 3, walls: ["platte", "senkrecht"] },
  "bewegung.barndoor":   { min: 4, walls: ["senkrecht", "leicht", "stark"], w: 0.6 },
  "bewegung.facecrowd":  { min: 4, walls: ["platte", "senkrecht", "leicht"], w: 0.5 },
  "bewegung.weit":       { min: 3 },
  // Charakter (etwas seltener, damit es nicht nur Adjektive hagelt)
  "charakter.statisch":       { min: 2, w: 0.5 },
  "charakter.dynamisch":      { min: 4, w: 0.5 },
  "charakter.deadpoint":      { min: 5, w: 0.6 },
  "charakter.vorsichtig":     { min: 3, walls: ["platte", "senkrecht"], w: 0.6 },
  "charakter.kraftvoll":      { min: 5, walls: ["leicht", "stark", "dach"], w: 0.5, heavy: true },
  "charakter.powerendurance": { min: 6, walls: ["leicht", "stark", "dach"], heavy: true },
  "charakter.balance":        { min: 2, walls: ["platte", "senkrecht"], w: 0.6 },
  "charakter.abenteuer":      { min: 2, max: 5, w: l => l <= 4 ? 3 : 1 },
  "charakter.partner":        { min: 2, w: 0.3 }, // selten ziehen: braucht eine zweite Person
  "charakter.3d":             { min: 2, w: (l, a) => steep(a) && l <= 6 ? 3 : 0.8 },
  "charakter.straight":       { min: 2, max: 6, w: l => l <= 3 ? 2 : 0.6 },
  "charakter.komplex":        { min: 5, w: 0.7 },
  "charakter.kopf":           { min: 3, w: 0.4 },
  "charakter.raetsel":        { min: 4, w: 0.7 },
  "charakter.outdoor":        { min: 4, w: 0.5 },
  "charakter.funny":          { min: 1, w: 0.5 }
};

// In Stufe 2 im Überhang nur das hier (Leiter mit Pfiff)
const LOW_OVERHANG = ["charakter.straight", "griff.jug", "charakter.3d", "griff.volumen", "charakter.abenteuer"];

// Fb grob auf Hallenstufen umrechnen (Annahme – bitte bei Bedarf anpassen)
// Stufe eines Grads: MS direkt, Fb und V über die gemeinsame Umrechnung (Tabelle von Max, Dez. 2026)
export const levelOf = g => msLevel(g);

const pick = a => a[Math.floor(Math.random() * a.length)];
const val = (x, wall, dflt) => x == null ? dflt : typeof x === "number" ? x : (x[wall] ?? x._ ?? dflt);
const groupOf = t => t.split(".")[0];
const ruleFor = t => RULES[t] || { min: 5 };

function minFor(t, wall) { return val(ruleFor(t).min, wall, 5); }
function fits(t, level, wall, stretch = 0) {
  const r = ruleFor(t);
  if (r.walls && !r.walls.includes(wall)) return false;
  if (level > val(r.max, wall, 9)) return false;
  if (level === 2 && steep(wall) && !LOW_OVERHANG.includes(t)) return false;
  return level + stretch >= minFor(t, wall);
}
function weight(t, level, wall) {
  const w = ruleFor(t).w;
  return typeof w === "function" ? w(level, wall) : w ?? 1;
}
function weightedPick(list, level, wall) {
  const ws = list.map(t => weight(t, level, wall));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((r -= ws[i]) <= 0) return list[i];
  return list[list.length - 1];
}
const ALL = STYLE_GROUPS.flatMap(g => g.tags.map(t => g.key + "." + t[0]));

// Wie viele Styles pro Stufe
function countFor(level) {
  if (level <= 2) return 1 + (Math.random() < 0.5 ? 1 : 0);
  if (level <= 5) return 2;
  if (level <= 7) return 2 + (Math.random() < 0.5 ? 1 : 0);
  return 3;
}

/**
 * Würfelt Styles für Stufe + Wand.
 * fixed: schon festgelegte Styles (bleiben immer drin, auch wenn sie "nicht passen")
 * Ergebnis: { styles: [...], challenge: "gruppe.tag" | null }
 */
// Kante und Verschneidung gelten für die Regeln wie eine senkrechte Wand
const WALL_AS = { kante: "senkrecht", verschneidung: "senkrecht" };
export function rollStyles(level, wall, fixed = []) {
  wall = WALL_AS[wall] || wall;
  const chosen = fixed.filter(x => x.includes("."));
  const n = Math.max(countFor(level), chosen.length);
  const heavyMax = level >= 9 ? 9 : 1; // ab 9 darf verrückt gemischt werden
  const heavyCount = () => chosen.filter(t => ruleFor(t).heavy).length;
  const usedGroups = () => new Set(chosen.map(groupOf));

  // Gruppen-Vorgaben ("alle Dyno") durch einen passenden Style ersetzen
  for (const g of fixed.filter(x => !x.includes("."))) {
    const opts = ALL.filter(t => groupOf(t) === g && fits(t, level, wall, 1));
    if (opts.length) chosen.push(weightedPick(opts, level, wall));
  }

  // Challenge: ab und zu ein Style, der knapp über der Stufe liegt
  let challenge = null;
  if (level <= 8 && chosen.length < n && Math.random() < 0.3) {
    const opts = ALL.filter(t => !chosen.includes(t) && !ruleFor(t).strict && !fits(t, level, wall) && fits(t, level, wall, 1)
      && (!ruleFor(t).heavy || heavyCount() < heavyMax));
    if (opts.length) { challenge = weightedPick(opts, level, wall); chosen.push(challenge); }
  }

  let guard = 0;
  while (chosen.length < n && guard++ < 50) {
    const groups = usedGroups();
    let opts = ALL.filter(t => !chosen.includes(t) && fits(t, level, wall)
      && (!ruleFor(t).heavy || heavyCount() < heavyMax));
    // möglichst aus verschiedenen Themen mischen (unten nicht so streng, da gibt es wenig Auswahl)
    const fresh = opts.filter(t => !groups.has(groupOf(t)));
    if (fresh.length && (level >= 4 || Math.random() < 0.7)) opts = fresh;
    if (!opts.length) break;
    chosen.push(weightedPick(opts, level, wall));
  }
  return { styles: chosen, challenge };
}

// Wand würfeln, die zur Stufe (und zu festgelegten Styles) passt
export function rollWall(level, fixedStyles = []) {
  const walls = ["platte", "senkrecht", "leicht", "stark", "dach"];
  const ok = walls.filter(w => fixedStyles.filter(x => x.includes(".")).every(t => !ruleFor(t).walls || ruleFor(t).walls.includes(w)));
  return pick(ok.length ? ok : walls);
}
