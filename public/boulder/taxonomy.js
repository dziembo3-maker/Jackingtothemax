// =========================================================
// Boulder-Datenbank: feste Listen (Styles, Wandneigung, Grade)
// Wird von den Seiten UND vom Server benutzt.
// Neue Styles einfach in die passende Gruppe eintragen.
// Schlüssel (links) nie mehr umbenennen, wenn schon Einträge existieren –
// nur die Anzeigenamen (de/en) dürfen sich ändern.
// =========================================================

export const STYLE_GROUPS = [
  { key: "dyno", de: "Dyno", en: "Dyno", tags: [
    ["klassisch", "Klassischer Dyno", "Classic dyno"],
    ["schwinger", "Schwinger", "Swing"],
    ["paddle", "Paddle", "Paddle"],
    ["pogo", "Pogo", "Pogo"],
    ["360press", "360 to Press", "360 to press"],
    ["runner", "Runner / Parkour", "Run & jump"],
    ["toehookcatch", "Toehook-Catch", "Toe hook catch"],
    ["doppeldyno", "Doppeldyno", "Double dyno"],
    ["lache", "Lache / Sprung zum Henkel", "Lunge to jug"],
    ["aufsteher", "Aufsteher", "Stand-up dyno"],
    ["stuetzer", "Stützer", "Human flag"],
    ["turbinator", "Tobinator", "Tobinator"] // interne Kennung bleibt "turbinator", damit bestehende Einträge passen
  ]},
  { key: "griff", de: "Griffarten", en: "Hold types", tags: [
    ["crimp", "Crimp / Leiste", "Crimp"],
    ["jug", "Jug / Henkel", "Jug"],
    ["pinch", "Pinch / Zange", "Pinch"],
    ["sloper", "Sloper", "Sloper"],
    ["makro", "Makros", "Macros"],
    ["volumen", "Volumen (-lastig)", "Volumes"],
    ["pocket", "Pocket / Loch", "Pocket"],
    ["struktur", "Struktur / Wand pur", "Features / wall only"],
    ["crack", "Crack / Riss", "Crack"]
  ]},
  { key: "greif", de: "Greifarten", en: "Grip positions", tags: [
    ["jam", "Jam (Rissklettern)", "Jam"],
    ["gaston", "Gaston", "Gaston"],
    ["undercling", "Undercling / Untergriff", "Undercling"],
    ["palm", "Palm / Press", "Palm / press"],
    ["sidepull", "Sidepull / Seitgriff", "Sidepull"],
    ["kompression", "Kompression", "Compression"],
    ["daumenpress", "Daumenpress", "Thumb press"]
  ]},
  { key: "fuss", de: "Fußtechnik", en: "Footwork", tags: [
    ["heelhook", "Heelhook", "Heel hook"],
    ["toehook", "Toehook", "Toe hook"],
    ["bicycle", "Bicycle", "Bicycle"],
    ["kneebar", "Kneebar", "Kneebar"],
    ["dropknee", "Dropknee", "Drop knee"],
    ["frog", "Frog", "Frog"],
    ["aegypter", "Ägypter", "Egyptian"],
    ["smearing", "Smearing / Reibung", "Smearing"],
    ["edging", "Edging / Antreten", "Edging"],
    ["flagging", "Flagging", "Flagging"],
    ["handfuss", "Hand-Fuß-Match", "Hand-foot match"],
    ["feetfirst", "Feet First", "Feet first"]
  ]},
  { key: "bewegung", de: "Körper & Bewegung", en: "Body & movement", tags: [
    ["mantle", "Mantle", "Mantle"],
    ["houdini", "Houdini Match", "Houdini match"],
    ["layback", "Layback / Kante", "Layback / arete"],
    ["stemmen", "Stemmen / Spreizen", "Stemming"],
    ["campus", "Campus", "Campus"],
    ["dach", "Dachausstieg / Lip", "Lip / topout"],
    ["uebergabe", "Übergabe (Hand)", "Hand transfer"],
    ["nohands", "No Hands", "No hands"],
    ["nohandstop", "No-Hands-Top", "No-hands top"],
    ["weit", "Weite Züge", "Big moves / reachy"],
    ["facecrowd", "Face the Crowd (Rücken zur Wand)", "Face the crowd"],
    ["barndoor", "Barndoor / Offene Tür", "Barndoor"]
  ]},
  { key: "charakter", de: "Charakter", en: "Character", tags: [
    ["statisch", "Statisch", "Static"],
    ["dynamisch", "Dynamisch", "Dynamic"],
    ["deadpoint", "Deadpoint", "Deadpoint"],
    ["vorsichtig", "Vorsichtig", "Delicate"],
    ["kraftvoll", "Kraftvoll", "Powerful"],
    ["powerendurance", "Power Endurance", "Power endurance"],
    ["balance", "Balance", "Balance"],
    ["abenteuer", "Abenteuer", "Adventure"],
    ["3d", "3D", "3D"],
    ["straight", "Straight", "Straight"],
    ["komplex", "Komplex", "Complex"],
    ["kopf", "Kopfsache / hoch", "Heady / highball"],
    ["raetsel", "Rätsel", "Puzzle"],
    ["outdoor", "Outdoor", "Outdoor feel"],
    ["partner", "Partnerboulder (zu zweit)", "Partner boulder"],
    ["funny", "Funny", "Funny"]
  ]}
];

export const ANGLES = [
  ["platte", "Platte", "Slab"],
  ["senkrecht", "Senkrecht", "Vertical"],
  ["leicht", "Leicht überhängend", "Slight overhang"],
  ["stark", "Stark überhängend", "Steep overhang"],
  ["dach", "Dach", "Roof"],
  ["kante", "Kante", "Arete"],
  ["verschneidung", "Verschneidung", "Dihedral / corner"]
];

// Drei Gradsysteme: Fontainebleau (Fb), die Hallengrade vom Monkeyspot (MS 1–9) und V-Grade.
// MS-Grade werden intern als "MS1" … "MS9" gespeichert, V-Grade als "VB", "V0" … "V15".
export const GRADE_SYSTEMS = {
  fb: ["3", "4", "5", "5+", "6A", "6A+", "6B", "6B+", "6C", "6C+",
       "7A", "7A+", "7B", "7B+", "7C", "7C+", "8A", "8A+", "8B", "8B+", "8C"],
  ms: ["MS1", "MS2", "MS3", "MS4", "MS5", "MS6", "MS7", "MS8", "MS9"],
  v: ["VB", "V0", "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10", "V11", "V12", "V13", "V14", "V15"]
};
export const GRADES = [...GRADE_SYSTEMS.fb, ...GRADE_SYSTEMS.ms, ...GRADE_SYSTEMS.v];
export const gradeSystem = g => (String(g).startsWith("MS") ? "ms" : /^V[B0-9]/.test(String(g)) ? "v" : "fb");
export const gradeLabel = g => (String(g).startsWith("MS") ? "MS " + g.slice(2) : g || "");

// ---------- Umrechnung ----------
// Jeder Grad wird auf einen Bereich der Fb-Skala abgebildet. Zwei Grade "passen zueinander",
// wenn sich ihre Bereiche überschneiden.
// MS nach Max: jede Stufe reicht von ihrem Startgrad bis einschließlich zum Startgrad der nächsten.
// 1 und 2 sind Leitern und landen unten bei 3.
const FB = GRADE_SYSTEMS.fb;
const fi = g => FB.indexOf(g);
const MS_RANGE = {
  MS1: ["3", "3"], MS2: ["3", "3"], MS3: ["3", "4"], MS4: ["4", "5"], MS5: ["5", "6A"],
  MS6: ["6A", "6B"], MS7: ["6B", "6C"], MS8: ["6C", "7A+"], MS9: ["7A+", "8C"]
};
// V-Skala nach der üblichen Umrechnungstabelle
const V_RANGE = {
  VB: ["3", "3"], V0: ["4", "4"], V1: ["5", "5"], V2: ["5+", "5+"], V3: ["6A", "6A+"], V4: ["6B", "6B+"],
  V5: ["6C", "6C+"], V6: ["7A", "7A"], V7: ["7A+", "7A+"], V8: ["7B", "7B+"], V9: ["7C", "7C"],
  V10: ["7C+", "7C+"], V11: ["8A", "8A"], V12: ["8A+", "8A+"], V13: ["8B", "8B"], V14: ["8B+", "8B+"], V15: ["8C", "8C"]
};
// Bereich als [von, bis] (Positionen in der Fb-Liste). slab = Platte: Hallen-Platten sind
// draußen oft leichter, deshalb reicht eine MS-Platte bis zum Bereich der Stufe darunter (MS 8 Platte ab 6B).
export function fbRange(g, slab = false) {
  if (FB.includes(g)) return [fi(g), fi(g)];
  if (V_RANGE[g]) return V_RANGE[g].map(fi);
  if (MS_RANGE[g]) {
    const r = MS_RANGE[g].map(fi);
    const n = Number(g.slice(2));
    if (slab && n > 3) r[0] = fi(MS_RANGE["MS" + (n - 1)][0]);
    return r;
  }
  return null;
}
// Passt ein Eintrag zu einem gewählten Bereich (von–bis, beide im selben System; leer = offen)?
// Gleiches System: genau nach der Liste. Anderes System: über die Fb-Bereiche.
export function gradeInRange(entryGrade, min, max, slab = false) {
  const sys = gradeSystem(min || max);
  if (gradeSystem(entryGrade) === sys) {
    const list = GRADE_SYSTEMS[sys], i = list.indexOf(entryGrade);
    if (i < 0) return false;
    return (!min || i >= list.indexOf(min)) && (!max || i <= list.indexOf(max));
  }
  const e = fbRange(entryGrade, slab);
  if (!e) return false;
  const lo = min ? fbRange(min)[0] : 0;
  const hi = max ? fbRange(max)[1] : FB.length - 1;
  return e[0] <= hi && e[1] >= lo;
}
// MS-Stufe zu einer Fb-Position: die höchste Stufe, die dort oder darunter beginnt
function msLevelAt(i) {
  let n = 3;
  for (let k = 3; k <= 9; k++) if (fi(MS_RANGE["MS" + k][0]) <= i) n = k;
  return n;
}
// MS-Stufe eines beliebigen Grads (für den Zufallsgenerator)
export function msLevel(g) {
  if (gradeSystem(g) === "ms") return Number(g.slice(2));
  const r = fbRange(g);
  return r ? msLevelAt(r[0]) : 6;
}
// Ungefähre Entsprechung in einem anderen System, z. B. MS 8 in Fb: "6C–7A+"
export function gradeIn(g, sys, slab = false) {
  if (!g || gradeSystem(g) === sys) return "";
  const r = fbRange(g, slab);
  if (!r) return "";
  const hits = GRADE_SYSTEMS[sys].filter(x => { const q = fbRange(x); return q[0] <= r[1] && q[1] >= r[0]; });
  if (!hits.length) return "";
  // MS-Bereiche überlappen am Rand; für die Anzeige zählt die Stufe, in der der Grad beginnt
  const show = sys === "ms" ? ["MS" + msLevelAt(r[0]), "MS" + msLevelAt(r[1])] : hits;
  const a = gradeLabel(show[0]), b = gradeLabel(show[show.length - 1]);
  // nach oben offen (MS 9): "≥ 7A+" statt "7A+–8C"
  if (r[1] === FB.length - 1 && a !== b) return "≥ " + a;
  return a === b ? a : a + "–" + b;
}

// Alle Style-Schlüssel als "gruppe.tag", z. B. "dyno.pogo"
export const ALL_TAGS = STYLE_GROUPS.flatMap(g => g.tags.map(t => g.key + "." + t[0]));
export const ANGLE_KEYS = ANGLES.map(a => a[0]);

export function tagLabel(full, lang) {
  const [gk, tk] = full.split(".");
  const g = STYLE_GROUPS.find(x => x.key === gk);
  const t = g && g.tags.find(x => x[0] === tk);
  return t ? (lang === "de" ? t[1] : t[2]) : full;
}
export function groupLabel(gk, lang) {
  const g = STYLE_GROUPS.find(x => x.key === gk);
  return g ? g[lang === "de" ? "de" : "en"] : gk;
}
export function angleLabel(key, lang) {
  const a = ANGLES.find(x => x[0] === key);
  return a ? (lang === "de" ? a[1] : a[2]) : "";
}

// ---------- Suchbegriffe: weitere Wörter, unter denen ein Style gefunden wird ----------
// (Groß-/Kleinschreibung, Umlaute und kleine Tippfehler werden sowieso ignoriert)
export const ALIASES = {
  "dyno.klassisch": "dyno sprung jump springen",
  "dyno.schwinger": "swinger swing schwingeling schwingen schwung lache cutloose",
  "dyno.paddle": "paddeln tappen tap",
  "dyno.pogo": "kick beinschwung pogo",
  "dyno.360press": "360 dreher drehung spin",
  "dyno.runner": "run jump parkour anlauf laufsprung koordination coordination comp",
  "dyno.toehookcatch": "toe catch zehenhaken",
  "dyno.doppeldyno": "double doppel beidhaendig",
  "dyno.lache": "lache schwinger swing sprung henkel",
  "griff.crimp": "leiste leistchen crimpy crimps",
  "griff.jug": "henkel bucket",
  "griff.pinch": "zange kneifer",
  "griff.sloper": "aufleger schaufel rund",
  "griff.makro": "macro makros gross",
  "griff.volumen": "volume volumes vol volumenlastig",
  "griff.pocket": "loch loecher mono finger",
  "griff.crack": "riss risse crack spalt",
  "griff.struktur": "wand features griffe",
  "greif.jam": "riss crack klemmen klemmer",
  "greif.gaston": "schulterzug aussen",
  "greif.undercling": "untergriff unterhand",
  "greif.palm": "handballen press stuetzen aufstuetzen",
  "greif.sidepull": "seitgriff seitzug",
  "greif.kompression": "compression squeeze druecken zusammendruecken",
  "fuss.heelhook": "ferse heel fersenhaken hook",
  "fuss.toehook": "zehe toe zehenhaken hook",
  "fuss.bicycle": "fahrrad bike",
  "fuss.kneebar": "knie knee kniebar",
  "fuss.dropknee": "eindrehen knie drop",
  "fuss.frog": "frosch froggy",
  "fuss.aegypter": "egyptian eindrehen",
  "fuss.smearing": "reibung smear",
  "fuss.edging": "antreten kante praezise",
  "fuss.flagging": "flag ausgleichen",
  "fuss.handfuss": "hand fuss match",
  "bewegung.mantle": "aufstuetzen mantel mantlen ausstieg",
  "bewegung.houdini": "umgreifen durchsteigen",
  "bewegung.layback": "piaz piazen schuppe arete kante",
  "bewegung.stemmen": "spreizen verschneidung stemming bridging",
  "bewegung.campus": "footless campusen ohne fuesse",
  "bewegung.dach": "lip ausstieg topout dachkante",
  "charakter.statisch": "static kontrolliert langsam",
  "charakter.dynamisch": "dynamic dyno sprung schwung",
  "charakter.deadpoint": "toter punkt dead point",
  "charakter.vorsichtig": "delicate fein gefuehl",
  "charakter.kraftvoll": "power kraft",
  "charakter.powerendurance": "ausdauer pe",
  "charakter.balance": "gleichgewicht",
  "charakter.abenteuer": "adventure spass fun",
  "charakter.3d": "dreidimensional",
  "charakter.straight": "gerade linear",
  "charakter.komplex": "tricky raetsel beta",
  "charakter.kopf": "highball hoch mental",
  "dyno.aufsteher": "aufstehdyno aufstehen stand up standup",
  "greif.daumenpress": "daumen thumb",
  "bewegung.uebergabe": "handuebergabe uebergeben weitergeben pass transfer",
  "bewegung.nohands": "ohne haende freihaendig hands free",
  "bewegung.barndoor": "barndoor barn door offene tuer tuer aufschwingen aufklappen",
  "bewegung.facecrowd": "face the crowd ruecken zur wand umdrehen back to wall",
  "charakter.partner": "partner zu zweit team tandem duo",
  "bewegung.nohandstop": "ohne haende top ausstieg freihaendig",
  "charakter.raetsel": "puzzle knobeln tricky beta",
  "charakter.outdoor": "fels draussen natur rock",
  "charakter.funny": "funny lustig witzig spass fun",
  "dyno.stuetzer": "stuetzen human flag humanflag flag",
  "dyno.turbinator": "tobinator turbinator turbo turbine",
  "fuss.feetfirst": "fuesse zuerst fuss zuerst feet first",
  "bewegung.weit": "weit weiter zug reach reachy lang gross spannweite"
};

// ---------- Automatisch mit angeklickte Styles beim Anlegen ----------
// Wer links auswählt, bekommt rechts dazu (lässt sich wieder abwählen).
export const IMPLIES = {
  "dyno.klassisch": ["charakter.dynamisch"],
  "dyno.schwinger": ["charakter.dynamisch"],
  "dyno.paddle": ["charakter.dynamisch"],
  "dyno.pogo": ["charakter.dynamisch"],
  "dyno.360press": ["charakter.dynamisch"],
  "dyno.runner": ["charakter.dynamisch"],
  "dyno.toehookcatch": ["fuss.toehook", "charakter.dynamisch"],
  "dyno.doppeldyno": ["charakter.dynamisch"],
  "dyno.lache": ["charakter.dynamisch"],
  "dyno.aufsteher": ["charakter.dynamisch"],
  "dyno.stuetzer": ["charakter.dynamisch"],
  "dyno.turbinator": ["charakter.dynamisch"],
  "bewegung.nohands": ["charakter.balance"],
  "bewegung.nohandstop": ["charakter.balance"],
  "charakter.deadpoint": ["charakter.dynamisch"],
  "fuss.bicycle": ["fuss.toehook"],
  "bewegung.campus": ["charakter.kraftvoll"],
  "greif.palm": [],
  "bewegung.mantle": ["greif.palm"]
};
