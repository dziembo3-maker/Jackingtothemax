// Gebiete des Friction Forecast. Erzeugt aus einer Tabelle (EN + DE zusammen gepflegt).
// Ursprünglich 15 Gebiete von Jack; im Dez. 2026 auf Wunsch von Max erweitert.
// Felder:
//   rock: sandstone | hardsandstone | grit | limestone | conglomerate | gneiss | granite | basalt | dolerite | syenite | tuff
//   type: boulder | rope | both (Bouldern, Seilklettern, beides)
//   hours: wird nicht mehr gesetzt (überall 8–22 Uhr); zeitliche Zugangsregeln stehen in access (roter Hinweis)
//   sun: sunny | mixed | shady   exposure: exposed | sheltered   dry: steiler Fels bleibt bei Regen trocken
//   night: 'no' wo Klettern im Dunkeln ausdrücklich nicht erwünscht oder nicht möglich ist
//   season: Monate (1–12), in denen das Gebiet meist beklettert wird
// Länder erscheinen in der Reihenfolge, in der sie hier zum ersten Mal vorkommen.
export const AREAS = [
  // Germany
  { id: "avalonia", name: "Avalonia", place: "Herdecke, Ruhr", country: "Germany", lat: 51.404, lon: 7.398, tz: "Europe/Berlin", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring", note: "Sandstone with siltstone and claystone, so it gets the sandstone wet stop." },
  { id: "glees", name: "Glees", place: "Eifel", country: "Germany", lat: 50.4433, lon: 7.2656, tz: "Europe/Berlin", rock: "basalt", type: "boulder", sun: "mixed", season: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], seasonText: "year-round, best when cool", access: "Only stay in the area between 09:00 and 19:00 at the latest: regular hunting takes place outside these hours." },
  { id: "goettinger-wald", name: "Göttinger Wald", place: "Wiesental, Thalwenden", country: "Germany", lat: 51.364, lon: 9.995, tz: "Europe/Berlin", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring", note: "Bouldering is only allowed in some zones; the point sits at the Wiesental boulders." },
  { id: "frankenjura", name: "Frankenjura", place: "Pottenstein, Franconian Switzerland", country: "Germany", lat: 49.772, lon: 11.41, tz: "Europe/Berlin", rock: "limestone", type: "both", sun: "mixed", exposure: "sheltered", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Some crags close in spring and summer for nesting birds. Check the local closures before you go." },
  { id: "elbsandstein", name: "Elbsandstein", place: "Schrammsteine, Saxon Switzerland", country: "Germany", lat: 50.915, lon: 14.215, tz: "Europe/Berlin", rock: "sandstone", type: "rope", sun: "mixed", exposure: "sheltered", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Strict local rules: no climbing on wet rock, no chalk, own protection ethic. Read the Saxon climbing rules first." },
  { id: "pfalz", name: "Pfalz", place: "Dahner Felsenland", country: "Germany", lat: 49.15, lon: 7.78, tz: "Europe/Berlin", rock: "sandstone", type: "both", sun: "mixed", exposure: "sheltered", season: [3, 4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Sandstone that breaks when wet, plus spring closures for nesting birds. Bouldering is only allowed at some rocks." },
  { id: "donautal", name: "Donautal", place: "Beuron, Upper Danube", country: "Germany", lat: 48.05, lon: 9.02, tz: "Europe/Berlin", rock: "limestone", type: "rope", sun: "mixed", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Some crags close in spring and summer for nesting birds. Check the local closures before you go." },
  { id: "ith", name: "Ith", place: "Weser Uplands", country: "Germany", lat: 51.965, lon: 9.565, tz: "Europe/Berlin", rock: "limestone", type: "both", sun: "mixed", exposure: "sheltered", season: [3, 4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn" },
  { id: "murgtal", name: "Murgtal", place: "Forbach, Black Forest", country: "Germany", lat: 48.683, lon: 8.356, tz: "Europe/Berlin", rock: "granite", type: "boulder", sun: "mixed", exposure: "sheltered", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring" },
  { id: "fichtelgebirge", name: "Fichtelgebirge", place: "Epprechtstein, Upper Franconia", country: "Germany", lat: 50.145, lon: 11.93, tz: "Europe/Berlin", rock: "granite", type: "boulder", sun: "mixed", exposure: "sheltered", season: [3, 4, 5, 6, 7, 8, 9, 10, 11], seasonText: "spring to autumn" },
  { id: "harz", name: "Harz", place: "Okertal", country: "Germany", lat: 51.86, lon: 10.45, tz: "Europe/Berlin", rock: "granite", type: "both", sun: "mixed", exposure: "sheltered", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn" },

  // Switzerland
  { id: "magic-wood", name: "Magic Wood", place: "Ausserferrera, Graubünden", country: "Switzerland", lat: 46.5632, lon: 9.4368, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "shady", exposure: "sheltered", season: [6, 7, 8, 9], seasonText: "summer", note: "A forested ravine around 1,290 m, likely damper and cooler than the forecast grid." },
  { id: "cresciano", name: "Cresciano", place: "Riviera, Ticino", country: "Switzerland", lat: 46.2896, lon: 9.0055, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring" },
  { id: "chironico", name: "Chironico", place: "Leventina, Ticino", country: "Switzerland", lat: 46.4266, lon: 8.8473, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "shady", exposure: "sheltered", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring", note: "Mostly in shady forest, so it stays damp longer than the forecast grid suggests." },
  { id: "brione", name: "Brione", place: "Val Verzasca, Ticino", country: "Switzerland", lat: 46.2902, lon: 8.7936, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring" },
  { id: "val-bavona", name: "Val Bavona", place: "Vallemaggia, Ticino", country: "Switzerland", lat: 46.3949, lon: 8.5386, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "mixed", season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn" },
  { id: "sustenpass", name: "Sustenpass", place: "Sustenbrüggli, Uri", country: "Switzerland", lat: 46.7482, lon: 8.4652, tz: "Europe/Zurich", rock: "granite", type: "boulder", sun: "sunny", exposure: "exposed", season: [7, 8, 9], seasonText: "summer", note: "High alpine granite. The pass road is closed in winter, usually until June." },
  { id: "gotthard", name: "Gottardo", place: "Gotthard Pass, Ticino", country: "Switzerland", lat: 46.556, lon: 8.565, tz: "Europe/Zurich", rock: "granite", type: "boulder", sun: "sunny", exposure: "exposed", season: [7, 8, 9], seasonText: "summer", note: "Open, windswept boulders around 2,100 m that dry very fast. The pass road is closed in winter." },
  { id: "grimsel", name: "Grimsel", place: "Grimsel Pass, Bernese Oberland", country: "Switzerland", lat: 46.59, lon: 8.318, tz: "Europe/Zurich", rock: "granite", type: "both", sun: "sunny", exposure: "exposed", season: [7, 8, 9], seasonText: "summer", note: "High alpine granite slabs and boulders. The pass road is closed in winter." },
  { id: "fionnay", name: "Fionnay", place: "Val de Bagnes, Valais", country: "Switzerland", lat: 46.032, lon: 7.307, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "mixed", exposure: "sheltered", season: [6, 7, 8, 9, 10], seasonText: "summer" },
  { id: "branson", name: "Branson", place: "Fully, Valais", country: "Switzerland", lat: 46.13, lon: 7.1, tz: "Europe/Zurich", rock: "gneiss", type: "boulder", sun: "sunny", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, a sunny winter spot" },
  { id: "ponte-brolla", name: "Ponte Brolla", place: "Locarno, Ticino", country: "Switzerland", lat: 46.187, lon: 8.75, tz: "Europe/Zurich", rock: "gneiss", type: "rope", sun: "sunny", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring" },
  { id: "gimmelwald", name: "Gimmelwald", place: "Lauterbrunnen Valley, Bernese Oberland", country: "Switzerland", lat: 46.548, lon: 7.89, tz: "Europe/Zurich", rock: "limestone", type: "rope", sun: "mixed", season: [6, 7, 8, 9, 10], seasonText: "summer" },
  { id: "raetikon", name: "Rätikon", place: "Kirchlispitzen, Prättigau", country: "Switzerland", lat: 47.022, lon: 9.776, tz: "Europe/Zurich", rock: "limestone", type: "rope", sun: "sunny", exposure: "exposed", season: [6, 7, 8, 9], seasonText: "summer", note: "Long multi-pitch routes on south faces. Weather turns fast up here." },

  // Austria
  { id: "zillertal", name: "Zillertal", place: "near Mayrhofen, Tyrol", country: "Austria", lat: 47.1626, lon: 11.8586, tz: "Europe/Vienna", rock: "gneiss", type: "boulder", sun: "mixed", exposure: "sheltered", season: [4, 5, 6, 9, 10], seasonText: "spring and autumn" },
  { id: "maltatal", name: "Maltatal", place: "Malta, Carinthia", country: "Austria", lat: 46.98, lon: 13.45, tz: "Europe/Vienna", rock: "gneiss", type: "boulder", sun: "mixed", exposure: "sheltered", season: [3, 4, 5, 6, 9, 10, 11], seasonText: "spring and autumn" },
  { id: "silvretta", name: "Silvretta", place: "Bielerhöhe, Vorarlberg", country: "Austria", lat: 46.92, lon: 10.09, tz: "Europe/Vienna", rock: "gneiss", type: "boulder", sun: "sunny", exposure: "exposed", season: [7, 8, 9], seasonText: "summer", note: "Alpine boulders at about 2,000 m. The Silvretta road is closed in winter." },
  { id: "schleierwasserfall", name: "Schleierwasserfall", place: "Going, Wilder Kaiser", country: "Austria", lat: 47.553, lon: 12.368, tz: "Europe/Vienna", rock: "limestone", type: "rope", sun: "sunny", dry: true, season: [5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Steep limestone behind a waterfall: the main wall stays dry in light rain." },
  { id: "oetztal", name: "Ötztal", place: "Oetz, Tyrol", country: "Austria", lat: 47.2, lon: 10.9, tz: "Europe/Vienna", rock: "gneiss", type: "both", sun: "mixed", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn" },

  // France
  { id: "font", name: "Fontainebleau", place: "Bas Cuvier", country: "France", lat: 48.446, lon: 2.638, tz: "Europe/Paris", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", night: "no", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring" },
  { id: "font-franchard", name: "Fontainebleau", place: "Franchard", country: "France", lat: 48.413, lon: 2.611, tz: "Europe/Paris", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", night: "no", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring" },
  { id: "font-pignons", name: "Fontainebleau", place: "Trois Pignons", country: "France", lat: 48.37, lon: 2.54, tz: "Europe/Paris", rock: "sandstone", type: "boulder", sun: "mixed", night: "no", season: [9, 10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring" },
  { id: "ceuse", name: "Céüse", place: "Sigoyer, Hautes-Alpes", country: "France", lat: 44.507, lon: 5.93, tz: "Europe/Paris", rock: "limestone", type: "rope", sun: "sunny", exposure: "exposed", season: [6, 7, 8, 9, 10], seasonText: "summer", note: "A long band of south-facing cliff high above the valley: hot in the afternoon sun, cold when the wind blows." },
  { id: "verdon", name: "Verdon", place: "La Palud-sur-Verdon", country: "France", lat: 43.783, lon: 6.34, tz: "Europe/Paris", rock: "limestone", type: "rope", sun: "mixed", exposure: "exposed", season: [3, 4, 5, 6, 9, 10, 11], seasonText: "spring and autumn", note: "Big walls you mostly reach by abseil from the rim. Check the weather for the whole day." },
  { id: "gorges-du-tarn", name: "Gorges du Tarn", place: "Les Vignes, Lozère", country: "France", lat: 44.29, lon: 3.24, tz: "Europe/Paris", rock: "limestone", type: "rope", sun: "mixed", season: [3, 4, 5, 6, 9, 10, 11], seasonText: "spring and autumn" },
  { id: "buoux", name: "Buoux", place: "Luberon", country: "France", lat: 43.835, lon: 5.38, tz: "Europe/Paris", rock: "limestone", type: "rope", sun: "sunny", season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn", note: "Pocketed molasse, a limestone-rich sandstone. Bird closures apply on some sectors." },
  { id: "annot", name: "Annot", place: "Alpes-de-Haute-Provence", country: "France", lat: 43.965, lon: 6.67, tz: "Europe/Paris", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", season: [3, 4, 5, 6, 9, 10, 11], seasonText: "spring and autumn" },
  { id: "targassonne", name: "Targassonne", place: "Cerdagne, Pyrenees", country: "France", lat: 42.5, lon: 2.0, tz: "Europe/Paris", rock: "granite", type: "boulder", sun: "sunny", exposure: "exposed", season: [3, 4, 5, 6, 9, 10, 11], seasonText: "spring and autumn" },

  // Italy
  { id: "val-masino", name: "Val Masino", place: "San Martino, Lombardy", country: "Italy", lat: 46.2337, lon: 9.6353, tz: "Europe/Rome", rock: "granite", type: "boulder", sun: "mixed", exposure: "sheltered", season: [4, 5, 6, 9, 10], seasonText: "spring and autumn", note: "The boulders around San Martino, at the mouth of Val di Mello." },
  { id: "arco", name: "Arco", place: "Lake Garda, Trentino", country: "Italy", lat: 45.92, lon: 10.88, tz: "Europe/Rome", rock: "limestone", type: "rope", sun: "sunny", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring" },
  { id: "finale", name: "Finale Ligure", place: "Liguria", country: "Italy", lat: 44.17, lon: 8.33, tz: "Europe/Rome", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring" },
  { id: "valle-orco", name: "Valle dell'Orco", place: "Noasca, Piedmont", country: "Italy", lat: 45.45, lon: 7.27, tz: "Europe/Rome", rock: "granite", type: "both", sun: "mixed", season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn" },
  { id: "val-daone", name: "Val Daone", place: "Trentino", country: "Italy", lat: 46.0, lon: 10.57, tz: "Europe/Rome", rock: "granite", type: "boulder", sun: "mixed", exposure: "sheltered", season: [5, 6, 7, 8, 9, 10], seasonText: "summer" },
  { id: "cala-gonone", name: "Cala Gonone", place: "Dorgali, Sardinia", country: "Italy", lat: 40.28, lon: 9.63, tz: "Europe/Rome", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "san-vito", name: "San Vito lo Capo", place: "Trapani, Sicily", country: "Italy", lat: 38.16, lon: 12.76, tz: "Europe/Rome", rock: "limestone", type: "rope", sun: "sunny", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },

  // Spain
  { id: "albarracin", name: "Albarracín", place: "Pinares de Rodeno, Teruel", country: "Spain", lat: 40.3881, lon: -1.4081, tz: "Europe/Madrid", rock: "sandstone", type: "boulder", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring", note: "A protected landscape: check the current access rules and closures before visiting." },
  { id: "siurana", name: "Siurana", place: "Priorat, Catalonia", country: "Spain", lat: 41.258, lon: 0.932, tz: "Europe/Madrid", rock: "limestone", type: "rope", sun: "mixed", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "margalef", name: "Margalef", place: "Montsant, Catalonia", country: "Spain", lat: 41.29, lon: 0.75, tz: "Europe/Madrid", rock: "conglomerate", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "rodellar", name: "Rodellar", place: "Sierra de Guara, Aragon", country: "Spain", lat: 42.28, lon: -0.08, tz: "Europe/Madrid", rock: "limestone", type: "rope", sun: "shady", dry: true, season: [4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Steep caves in a canyon: much of it stays dry in rain, but seeps after long wet spells." },
  { id: "oliana", name: "Oliana", place: "Lleida, Catalonia", country: "Spain", lat: 42.07, lon: 1.31, tz: "Europe/Madrid", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "chulilla", name: "Chulilla", place: "Valencia", country: "Spain", lat: 39.66, lon: -0.89, tz: "Europe/Madrid", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "el-chorro", name: "El Chorro", place: "Málaga, Andalusia", country: "Spain", lat: 36.91, lon: -4.76, tz: "Europe/Madrid", rock: "limestone", type: "rope", sun: "sunny", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "montserrat", name: "Montserrat", place: "Barcelona, Catalonia", country: "Spain", lat: 41.6, lon: 1.81, tz: "Europe/Madrid", rock: "conglomerate", type: "rope", sun: "mixed", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "la-pedriza", name: "La Pedriza", place: "Manzanares el Real, Madrid", country: "Spain", lat: 40.75, lon: -3.89, tz: "Europe/Madrid", rock: "granite", type: "both", sun: "sunny", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4, 5], seasonText: "autumn to spring" },
  { id: "cavallers", name: "Cavallers", place: "Vall de Boí, Pyrenees", country: "Spain", lat: 42.585, lon: 0.858, tz: "Europe/Madrid", rock: "granite", type: "boulder", sun: "mixed", season: [5, 6, 9, 10], seasonText: "spring and autumn", note: "Inside Aigüestortes National Park: access is sensitive, park only where marked." },

  // United Kingdom
  { id: "stanage", name: "Stanage", place: "Peak District", country: "United Kingdom", lat: 53.355, lon: -1.633, tz: "Europe/London", rock: "grit", type: "both", sun: "mixed", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the grit season" },
  { id: "burbage", name: "Burbage Valley", place: "Peak District", country: "United Kingdom", lat: 53.335, lon: -1.605, tz: "Europe/London", rock: "grit", type: "both", sun: "mixed", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the grit season" },
  { id: "raven-tor", name: "Raven Tor", place: "Millers Dale, Peak District", country: "United Kingdom", lat: 53.253, lon: -1.787, tz: "Europe/London", rock: "limestone", type: "both", sun: "mixed", exposure: "sheltered", dry: true, season: [3, 4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Very steep, so it often stays climbable in light rain; it seeps in winter." },
  { id: "malham", name: "Malham Cove", place: "Yorkshire Dales", country: "United Kingdom", lat: 54.072, lon: -2.158, tz: "Europe/London", rock: "limestone", type: "rope", sun: "sunny", season: [4, 5, 6, 7, 8, 9], seasonText: "spring to autumn", note: "Seeps after wet weather, so the season is summer. Nesting birds can close parts of the cove." },
  { id: "portland", name: "Portland", place: "Dorset", country: "United Kingdom", lat: 50.54, lon: -2.44, tz: "Europe/London", rock: "limestone", type: "rope", sun: "mixed", exposure: "exposed", season: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], seasonText: "year-round", note: "Sea cliffs: some sectors close for nesting birds." },
  { id: "northumberland", name: "Northumberland", place: "Bowden Doors", country: "United Kingdom", lat: 55.598, lon: -1.877, tz: "Europe/London", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "exposed", season: [3, 4, 5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "Soft fell sandstone: let it dry properly after rain." },
  { id: "fair-head", name: "Fair Head", place: "County Antrim, Northern Ireland", country: "United Kingdom", lat: 55.22, lon: -6.15, tz: "Europe/London", rock: "dolerite", type: "both", sun: "mixed", exposure: "exposed", season: [4, 5, 6, 7, 8, 9], seasonText: "spring to autumn" },

  // Norway
  { id: "flatanger", name: "Flatanger", place: "Hanshelleren cave, Trøndelag", country: "Norway", lat: 64.497, lon: 10.8, tz: "Europe/Oslo", rock: "granite", type: "rope", sun: "shady", dry: true, season: [5, 6, 7, 8, 9], seasonText: "summer", note: "A huge granite cave: the steep routes stay dry in rain, only seepage stops them." },
  { id: "lofoten", name: "Lofoten", place: "Henningsvær", country: "Norway", lat: 68.15, lon: 14.2, tz: "Europe/Oslo", rock: "granite", type: "both", sun: "mixed", exposure: "exposed", season: [6, 7, 8], seasonText: "summer", note: "Far north of the Arctic Circle: midnight sun in summer, no daylight at all in midwinter." },

  // Greece
  { id: "kalymnos", name: "Kalymnos", place: "Masouri", country: "Greece", lat: 36.99, lon: 26.96, tz: "Europe/Athens", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 3, 4, 5], seasonText: "autumn to spring, the cool months" },
  { id: "leonidio", name: "Leonidio", place: "Arcadia, Peloponnese", country: "Greece", lat: 37.17, lon: 22.86, tz: "Europe/Athens", rock: "limestone", type: "rope", sun: "mixed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },

  // South Africa
  { id: "rocklands", name: "Rocklands", place: "The Pass, Cederberg", country: "South Africa", lat: -32.1497, lon: 19.0295, tz: "Africa/Johannesburg", rock: "sandstone", type: "boulder", sun: "sunny", exposure: "exposed", season: [3, 4, 5, 6, 7, 8, 9, 10, 11], seasonText: "autumn to spring", note: "A Rocklands permit is required for all bouldering areas.", access: "On CapeNature land (e.g. The Pass) climbing is only allowed 10:00–17:00, and you must be out by 18:00. Private land like de Pakhuys or Travellers Rest has its own rules." },
  { id: "topside", name: "Topside", place: "Kalk Bay mountains, Cape Town", country: "South Africa", lat: -34.1073, lon: 18.4394, tz: "Africa/Johannesburg", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "exposed", season: [3, 4, 5, 9, 10, 11], seasonText: "autumn and spring, between the winter rain and the summer heat", note: "Table Mountain National Park land, spread over several sectors with long walk-ins. The point sits above Echo Valley." },

  // United States
  { id: "buttermilks", name: "Bishop", place: "Buttermilks, California", country: "United States", lat: 37.33, lon: -118.58, tz: "America/Los_Angeles", rock: "granite", type: "boulder", sun: "sunny", exposure: "exposed", season: [10, 11, 12, 1, 2, 3], seasonText: "autumn to spring, the cool months" },
  { id: "happy-boulders", name: "Bishop", place: "Happy and Sad Boulders, California", country: "United States", lat: 37.415, lon: -118.44, tz: "America/Los_Angeles", rock: "tuff", type: "boulder", sun: "mixed", season: [10, 11, 12, 1, 2, 3], seasonText: "autumn to spring, the cool months", note: "Volcanic tuff: let it dry after rain, wet holds snap." },
  { id: "joshua-tree", name: "Joshua Tree", place: "Hidden Valley, California", country: "United States", lat: 34.02, lon: -116.16, tz: "America/Los_Angeles", rock: "granite", type: "both", sun: "sunny", exposure: "exposed", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months" },
  { id: "hueco", name: "Hueco Tanks", place: "El Paso, Texas", country: "United States", lat: 31.92, lon: -106.04, tz: "America/Denver", rock: "syenite", type: "boulder", sun: "sunny", season: [11, 12, 1, 2, 3], seasonText: "autumn to spring, the cool months", note: "A state park with reservations and guided tours for some areas. It closes for climbing after rain.", access: "Fixed park opening hours: October to April 08:00–18:00, in summer partly 07:00–19:00." },
  { id: "red-rocks", name: "Red Rocks", place: "Las Vegas, Nevada", country: "United States", lat: 36.14, lon: -115.43, tz: "America/Los_Angeles", rock: "sandstone", type: "both", sun: "mixed", night: "no", season: [10, 11, 12, 1, 2, 3, 4], seasonText: "autumn to spring, the cool months", note: "The sandstone is easily damaged when wet. The Scenic Drive is day use only; a late exit pass is meant for multi-pitch routes." },
  { id: "yosemite", name: "Yosemite", place: "Yosemite Valley, California", country: "United States", lat: 37.725, lon: -119.63, tz: "America/Los_Angeles", rock: "granite", type: "both", sun: "mixed", season: [4, 5, 6, 9, 10], seasonText: "spring and autumn" },
  { id: "rmnp", name: "Rocky Mountain NP", place: "Chaos Canyon, Colorado", country: "United States", lat: 40.31, lon: -105.66, tz: "America/Denver", rock: "granite", type: "boulder", sun: "sunny", exposure: "exposed", season: [7, 8, 9], seasonText: "summer", note: "Alpine boulders around 3,200 m: afternoon thunderstorms are common in summer." },
  { id: "joes-valley", name: "Joe's Valley", place: "Orangeville, Utah", country: "United States", lat: 39.3, lon: -111.18, tz: "America/Denver", rock: "sandstone", type: "boulder", sun: "mixed", season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn" },
  { id: "horse-pens", name: "Horse Pens 40", place: "Steele, Alabama", country: "United States", lat: 33.92, lon: -86.31, tz: "America/Chicago", rock: "sandstone", type: "boulder", sun: "mixed", exposure: "sheltered", season: [10, 11, 12, 1, 2, 3], seasonText: "autumn to spring, the cool months", note: "Private land with an entry fee." },
  { id: "rrg", name: "Red River Gorge", place: "Kentucky", country: "United States", lat: 37.72, lon: -83.66, tz: "America/New_York", rock: "hardsandstone", type: "rope", sun: "mixed", exposure: "sheltered", dry: true, season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn", note: "Steep, hard sandstone: many overhangs stay dry in rain. Much of the climbing is on private land like Muir Valley." },
  { id: "rifle", name: "Rifle", place: "Rifle Mountain Park, Colorado", country: "United States", lat: 39.71, lon: -107.69, tz: "America/Denver", rock: "limestone", type: "rope", sun: "shady", exposure: "sheltered", dry: true, season: [5, 6, 7, 8, 9, 10], seasonText: "spring to autumn", note: "A narrow, shady canyon with steep walls that often stay dry in rain." },
  { id: "smith-rock", name: "Smith Rock", place: "Terrebonne, Oregon", country: "United States", lat: 44.367, lon: -121.14, tz: "America/Los_Angeles", rock: "tuff", type: "rope", sun: "sunny", season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn", note: "Welded tuff: let it dry after rain, wet holds can break." },
  { id: "indian-creek", name: "Indian Creek", place: "Moab, Utah", country: "United States", lat: 38.05, lon: -109.56, tz: "America/Denver", rock: "sandstone", type: "rope", sun: "mixed", season: [3, 4, 5, 9, 10, 11], seasonText: "spring and autumn", note: "Splitter cracks in soft sandstone: never climb it wet." },

  // Canada
  { id: "squamish", name: "Squamish", place: "British Columbia", country: "Canada", lat: 49.68, lon: -123.155, tz: "America/Vancouver", rock: "granite", type: "both", sun: "mixed", exposure: "sheltered", season: [5, 6, 7, 8, 9], seasonText: "summer", note: "Granite in the coastal forest: boulders under the trees stay damp longer than the walls." },
];

export function inSeason(area, date = new Date()) {
  return !!area.season && area.season.includes(date.getMonth() + 1);
}

export const countryKey = (name) => name.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-');

export const COUNTRIES = [...new Set(AREAS.map((a) => a.country))]
  .map((name) => ({ name, key: countryKey(name), count: AREAS.filter((a) => a.country === name).length }));

export const COUNTRY_DE = {
  Germany: 'Deutschland', Switzerland: 'Schweiz', Austria: 'Österreich', France: 'Frankreich', Italy: 'Italien',
  Spain: 'Spanien', 'United Kingdom': 'Großbritannien', Norway: 'Norwegen', Greece: 'Griechenland',
  'South Africa': 'Südafrika', 'United States': 'USA', Canada: 'Kanada',
};

// Deutsche Texte zu den Gebieten (Ort, Saison, Hinweis)
export const AREAS_DE = {
  "avalonia": {"place": "Herdecke, Ruhrgebiet", "seasonText": "Herbst bis Frühling", "note": "Sandstein mit Schluff- und Tonstein, deshalb gilt der Nass-Stopp für Sandstein."},
  "glees": {"place": "Eifel", "seasonText": "ganzjährig, am besten wenn es kühl ist", "access": "Nur zwischen 9 und spätestens 19 Uhr im Gebiet aufhalten: Außerhalb dieser Zeiten wird regelmäßig gejagt."},
  "goettinger-wald": {"place": "Wiesental, Thalwenden", "seasonText": "Herbst bis Frühling", "note": "Bouldern ist nur in einigen Zonen erlaubt; der Punkt liegt an den Blöcken im Wiesental."},
  "frankenjura": {"place": "Pottenstein, Fränkische Schweiz", "seasonText": "Frühling bis Herbst", "note": "Manche Felsen sind im Frühjahr und Sommer wegen brütender Vögel gesperrt. Vorher die Sperrungen vor Ort prüfen."},
  "elbsandstein": {"place": "Schrammsteine, Sächsische Schweiz", "seasonText": "Frühling bis Herbst", "note": "Strenge Regeln vor Ort: kein Klettern bei nassem Fels, kein Magnesia, eigene Sicherungsethik. Vorher die sächsischen Kletterregeln lesen."},
  "pfalz": {"place": "Dahner Felsenland", "seasonText": "Frühling bis Herbst", "note": "Sandstein, der nass bricht, dazu Sperrungen im Frühjahr wegen brütender Vögel. Bouldern ist nur an manchen Felsen erlaubt."},
  "donautal": {"place": "Beuron, Obere Donau", "seasonText": "Frühling bis Herbst", "note": "Manche Felsen sind im Frühjahr und Sommer wegen brütender Vögel gesperrt. Vorher die Sperrungen vor Ort prüfen."},
  "ith": {"place": "Weserbergland", "seasonText": "Frühling bis Herbst"},
  "murgtal": {"place": "Forbach, Schwarzwald", "seasonText": "Herbst bis Frühling"},
  "fichtelgebirge": {"place": "Epprechtstein, Oberfranken", "seasonText": "Frühling bis Herbst"},
  "harz": {"place": "Okertal", "seasonText": "Frühling bis Herbst"},
  "magic-wood": {"place": "Ausserferrera, Graubünden", "seasonText": "Sommer", "note": "Eine bewaldete Schlucht auf etwa 1.290 m, vermutlich feuchter und kühler als das Raster der Vorhersage."},
  "cresciano": {"place": "Riviera, Tessin", "seasonText": "Herbst bis Frühling"},
  "chironico": {"place": "Leventina, Tessin", "seasonText": "Herbst bis Frühling", "note": "Meist im schattigen Wald, bleibt also länger feucht, als das Raster vermuten lässt."},
  "brione": {"place": "Val Verzasca, Tessin", "seasonText": "Herbst bis Frühling"},
  "val-bavona": {"place": "Vallemaggia, Tessin", "seasonText": "Frühling und Herbst"},
  "sustenpass": {"place": "Sustenbrüggli, Uri", "seasonText": "Sommer", "note": "Hochalpiner Granit. Die Passstraße ist im Winter gesperrt, meist bis Juni."},
  "gotthard": {"place": "Gotthardpass, Tessin", "seasonText": "Sommer", "note": "Freie, windige Blöcke auf etwa 2.100 m, die sehr schnell trocknen. Die Passstraße ist im Winter gesperrt."},
  "grimsel": {"place": "Grimselpass, Berner Oberland", "seasonText": "Sommer", "note": "Hochalpine Granitplatten und Blöcke. Die Passstraße ist im Winter gesperrt."},
  "fionnay": {"place": "Val de Bagnes, Wallis", "seasonText": "Sommer"},
  "branson": {"place": "Fully, Wallis", "seasonText": "Herbst bis Frühling, ein sonniger Winterspot"},
  "ponte-brolla": {"place": "Locarno, Tessin", "seasonText": "Herbst bis Frühling"},
  "gimmelwald": {"place": "Lauterbrunnental, Berner Oberland", "seasonText": "Sommer"},
  "raetikon": {"place": "Kirchlispitzen, Prättigau", "seasonText": "Sommer", "note": "Lange Mehrseillängen an Südwänden. Das Wetter schlägt hier oben schnell um."},
  "zillertal": {"place": "bei Mayrhofen, Tirol", "seasonText": "Frühling und Herbst"},
  "maltatal": {"place": "Malta, Kärnten", "seasonText": "Frühling und Herbst"},
  "silvretta": {"place": "Bielerhöhe, Vorarlberg", "seasonText": "Sommer", "note": "Alpine Blöcke auf etwa 2.000 m. Die Silvretta-Hochalpenstraße ist im Winter gesperrt."},
  "schleierwasserfall": {"place": "Going, Wilder Kaiser", "seasonText": "Frühling bis Herbst", "note": "Steiler Kalk hinter einem Wasserfall: Die Hauptwand bleibt bei leichtem Regen trocken."},
  "oetztal": {"place": "Oetz, Tirol", "seasonText": "Frühling bis Herbst"},
  "font": {"place": "Bas Cuvier", "seasonText": "Herbst bis Frühling"},
  "font-franchard": {"place": "Franchard", "seasonText": "Herbst bis Frühling"},
  "font-pignons": {"place": "Trois Pignons", "seasonText": "Herbst bis Frühling"},
  "ceuse": {"place": "Sigoyer, Hautes-Alpes", "seasonText": "Sommer", "note": "Ein langes Südwand-Band hoch über dem Tal: in der Nachmittagssonne heiß, bei Wind kalt."},
  "verdon": {"place": "La Palud-sur-Verdon", "seasonText": "Frühling und Herbst", "note": "Große Wände, die man meist von oben abseilend erreicht. Wetter für den ganzen Tag prüfen."},
  "gorges-du-tarn": {"place": "Les Vignes, Lozère", "seasonText": "Frühling und Herbst"},
  "buoux": {"place": "Luberon", "seasonText": "Frühling und Herbst", "note": "Löchrige Molasse, ein kalkreicher Sandstein. An manchen Sektoren gelten Vogelschutz-Sperrungen."},
  "annot": {"place": "Alpes-de-Haute-Provence", "seasonText": "Frühling und Herbst"},
  "targassonne": {"place": "Cerdagne, Pyrenäen", "seasonText": "Frühling und Herbst"},
  "val-masino": {"place": "San Martino, Lombardei", "seasonText": "Frühling und Herbst", "note": "Die Blöcke um San Martino, am Eingang zum Val di Mello."},
  "arco": {"place": "Gardasee, Trentino", "seasonText": "Herbst bis Frühling"},
  "finale": {"place": "Ligurien", "seasonText": "Herbst bis Frühling"},
  "valle-orco": {"place": "Noasca, Piemont", "seasonText": "Frühling bis Herbst"},
  "val-daone": {"place": "Trentino", "seasonText": "Sommer"},
  "cala-gonone": {"place": "Dorgali, Sardinien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "san-vito": {"place": "Trapani, Sizilien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "albarracin": {"place": "Pinares de Rodeno, Teruel", "seasonText": "Herbst bis Frühling", "note": "Geschützte Landschaft: Vor dem Besuch die aktuellen Zugangsregeln und Sperrzeiten prüfen."},
  "siurana": {"place": "Priorat, Katalonien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "margalef": {"place": "Montsant, Katalonien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "rodellar": {"place": "Sierra de Guara, Aragonien", "seasonText": "Frühling bis Herbst", "note": "Steile Höhlen in einer Schlucht: Vieles bleibt bei Regen trocken, nach langen Regenphasen sickert es aber."},
  "oliana": {"place": "Lleida, Katalonien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "chulilla": {"place": "Valencia", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "el-chorro": {"place": "Málaga, Andalusien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "montserrat": {"place": "Barcelona, Katalonien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "la-pedriza": {"place": "Manzanares el Real, Madrid", "seasonText": "Herbst bis Frühling"},
  "cavallers": {"place": "Vall de Boí, Pyrenäen", "seasonText": "Frühling und Herbst", "note": "Im Nationalpark Aigüestortes: Der Zugang ist heikel, nur auf markierten Plätzen parken."},
  "stanage": {"place": "Peak District", "seasonText": "Herbst bis Frühling, die Grit-Saison"},
  "burbage": {"place": "Peak District", "seasonText": "Herbst bis Frühling, die Grit-Saison"},
  "raven-tor": {"place": "Millers Dale, Peak District", "seasonText": "Frühling bis Herbst", "note": "Sehr steil, bleibt bei leichtem Regen oft kletterbar; im Winter sickert es."},
  "malham": {"place": "Yorkshire Dales", "seasonText": "Frühling bis Herbst", "note": "Sickert nach nassem Wetter, die Saison ist deshalb der Sommer. Brütende Vögel können Teile sperren."},
  "portland": {"place": "Dorset", "seasonText": "ganzjährig", "note": "Klippen am Meer: Manche Sektoren sind wegen brütender Vögel gesperrt."},
  "northumberland": {"place": "Bowden Doors", "seasonText": "Frühling bis Herbst", "note": "Weicher Fell-Sandstein: nach Regen richtig trocknen lassen."},
  "fair-head": {"place": "County Antrim, Nordirland", "seasonText": "Frühling bis Herbst"},
  "flatanger": {"place": "Hanshelleren-Höhle, Trøndelag", "seasonText": "Sommer", "note": "Eine riesige Granithöhle: Die steilen Routen bleiben bei Regen trocken, nur Sickerwasser bremst."},
  "lofoten": {"place": "Henningsvær", "seasonText": "Sommer", "note": "Weit nördlich des Polarkreises: im Sommer Mitternachtssonne, im tiefen Winter gar kein Tageslicht."},
  "kalymnos": {"place": "Masouri", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "leonidio": {"place": "Arkadien, Peloponnes", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "rocklands": {"place": "The Pass, Cederberg", "seasonText": "Herbst bis Frühling", "note": "Für alle Bouldergebiete in Rocklands braucht man eine Genehmigung (Permit).", "access": "Auf CapeNature-Gelände (z. B. The Pass) ist Klettern nur von 10 bis 17 Uhr erlaubt, um 18 Uhr muss man draußen sein. Privatgelände wie de Pakhuys oder Travellers Rest hat eigene Regeln."},
  "topside": {"place": "Berge über Kalk Bay, Kapstadt", "seasonText": "Herbst und Frühling, zwischen Winterregen und Sommerhitze", "note": "Gelände des Table-Mountain-Nationalparks, mehrere Sektoren mit langen Zustiegen. Der Punkt liegt über dem Echo Valley."},
  "buttermilks": {"place": "Buttermilks, Kalifornien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "happy-boulders": {"place": "Happy und Sad Boulders, Kalifornien", "seasonText": "Herbst bis Frühling, die kühlen Monate", "note": "Vulkanischer Tuff: nach Regen trocknen lassen, nasse Griffe brechen."},
  "joshua-tree": {"place": "Hidden Valley, Kalifornien", "seasonText": "Herbst bis Frühling, die kühlen Monate"},
  "hueco": {"place": "El Paso, Texas", "seasonText": "Herbst bis Frühling, die kühlen Monate", "note": "Ein State Park mit Reservierung, für manche Bereiche nur mit Führung. Nach Regen wird das Klettern gesperrt.", "access": "Feste Öffnungszeiten des Parks: Oktober bis April 8–18 Uhr, im Sommer teils 7–19 Uhr."},
  "red-rocks": {"place": "Las Vegas, Nevada", "seasonText": "Herbst bis Frühling, die kühlen Monate", "note": "Der Sandstein wird nass leicht beschädigt. Der Scenic Drive ist nur tagsüber offen; die Late-Exit-Erlaubnis ist für Mehrseillängen gedacht."},
  "yosemite": {"place": "Yosemite Valley, Kalifornien", "seasonText": "Frühling und Herbst"},
  "rmnp": {"place": "Chaos Canyon, Colorado", "seasonText": "Sommer", "note": "Alpine Blöcke auf etwa 3.200 m: Im Sommer gibt es oft Gewitter am Nachmittag."},
  "joes-valley": {"place": "Orangeville, Utah", "seasonText": "Frühling und Herbst"},
  "horse-pens": {"place": "Steele, Alabama", "seasonText": "Herbst bis Frühling, die kühlen Monate", "note": "Privatgelände mit Eintritt."},
  "rrg": {"place": "Kentucky", "seasonText": "Frühling und Herbst", "note": "Steiler, harter Sandstein: Viele Überhänge bleiben bei Regen trocken. Vieles liegt auf Privatgelände wie dem Muir Valley."},
  "rifle": {"place": "Rifle Mountain Park, Colorado", "seasonText": "Frühling bis Herbst", "note": "Eine enge, schattige Schlucht mit steilen Wänden, die bei Regen oft trocken bleiben."},
  "smith-rock": {"place": "Terrebonne, Oregon", "seasonText": "Frühling und Herbst", "note": "Verschweißter Tuff: nach Regen trocknen lassen, nasse Griffe können brechen."},
  "indian-creek": {"place": "Moab, Utah", "seasonText": "Frühling und Herbst", "note": "Perfekte Risse in weichem Sandstein: niemals nass klettern."},
  "squamish": {"place": "British Columbia", "seasonText": "Sommer", "note": "Granit im Küstenwald: Blöcke unter den Bäumen bleiben länger feucht als die Wände."},
};
