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
    ["lache", "Lache / Sprung zum Henkel", "Lunge to jug"]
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
    ["kompression", "Kompression", "Compression"]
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
    ["handfuss", "Hand-Fuß-Match", "Hand-foot match"]
  ]},
  { key: "bewegung", de: "Körper & Bewegung", en: "Body & movement", tags: [
    ["mantle", "Mantle", "Mantle"],
    ["houdini", "Houdini Match", "Houdini match"],
    ["layback", "Layback / Kante", "Layback / arete"],
    ["stemmen", "Stemmen / Spreizen", "Stemming"],
    ["campus", "Campus", "Campus"],
    ["dach", "Dachausstieg / Lip", "Lip / topout"]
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
    ["kopf", "Kopfsache / hoch", "Heady / highball"]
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
