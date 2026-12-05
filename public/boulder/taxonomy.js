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
    ["turbinator", "Turbinator", "Turbinator"]
  ]},
  { key: "griff", de: "Griffarten", en: "Hold types", tags: [
    ["crimp", "Crimp / Leiste", "Crimp"],
    ["jug", "Jug / Henkel", "Jug"],
    ["pinch", "Pinch / Zange", "Pinch"],
    ["sloper", "Sloper", "Sloper"],
    ["makro", "Makros", "Macros"],
    ["volumen", "Volumen (-lastig)", "Volumes"],
    ["pocket", "Pocket / Loch", "Pocket"],
    ["struktur", "Struktur / Wand pur", "Features / wall only"]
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
    ["weit", "Weite Züge", "Big moves / reachy"]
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
    ["outdoor", "Outdoor", "Outdoor feel"]
  ]}
];

export const ANGLES = [
  ["platte", "Platte", "Slab"],
  ["senkrecht", "Senkrecht", "Vertical"],
  ["leicht", "Leicht überhängend", "Slight overhang"],
  ["stark", "Stark überhängend", "Steep overhang"],
  ["dach", "Dach", "Roof"]
];

// Zwei Gradsysteme: Fontainebleau (Fb) und die Hallengrade vom Monkeyspot (MS 1–9).
// MS-Grade werden intern als "MS1" … "MS9" gespeichert.
export const GRADE_SYSTEMS = {
  fb: ["3", "4", "5", "5+", "6A", "6A+", "6B", "6B+", "6C", "6C+",
       "7A", "7A+", "7B", "7B+", "7C", "7C+", "8A", "8A+", "8B", "8B+", "8C"],
  ms: ["MS1", "MS2", "MS3", "MS4", "MS5", "MS6", "MS7", "MS8", "MS9"]
};
export const GRADES = [...GRADE_SYSTEMS.fb, ...GRADE_SYSTEMS.ms];
export const gradeSystem = g => (String(g).startsWith("MS") ? "ms" : "fb");
export const gradeLabel = g => (String(g).startsWith("MS") ? "MS " + g.slice(2) : g || "");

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
  "bewegung.nohandstop": "ohne haende top ausstieg freihaendig",
  "charakter.raetsel": "puzzle knobeln tricky beta",
  "charakter.outdoor": "fels draussen natur rock",
  "dyno.stuetzer": "stuetzen human flag humanflag flag",
  "dyno.turbinator": "turbinator turbo turbine",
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
