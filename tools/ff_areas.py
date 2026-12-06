# Erzeugt areas.js für den Friction Forecast aus einer Tabelle (EN + DE in einem Eintrag).
# Felder: id, name, place(en,de), country, lat, lon, tz, rock, type (boulder|rope|both),
# season (Monate), seasonText(en,de), optional: hours, sun, exposure, dry, night ('no'), note(en,de)
import json

M = lambda *m: list(m)
ALL = M(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)
AUT_SPR = M(9, 10, 11, 12, 1, 2, 3, 4, 5)
WINTER = M(10, 11, 12, 1, 2, 3, 4)
SUMMER = M(6, 7, 8, 9)
HIGH = M(7, 8, 9)
SPR_AUT = M(3, 4, 5, 6, 9, 10, 11)
WARM = M(4, 5, 6, 7, 8, 9, 10)

T_AS = ('autumn to spring', 'Herbst bis Frühling')
T_SUM = ('summer', 'Sommer')
T_SA = ('spring and autumn', 'Frühling und Herbst')
T_WIN = ('autumn to spring, the cool months', 'Herbst bis Frühling, die kühlen Monate')
T_WARM = ('spring to autumn', 'Frühling bis Herbst')
T_YEAR = ('year-round', 'ganzjährig')

A = []
def add(id, name, place, country, lat, lon, tz, rock, type, season, st, **kw):
    e = dict(id=id, name=name, place=place[0], country=country, lat=lat, lon=lon, tz=tz, rock=rock,
             type=type, season=season, seasonText=st[0])
    de = dict(place=place[1], seasonText=st[1])
    if 'note' in kw:
        n = kw.pop('note'); e['note'] = n[0]; de['note'] = n[1]
    if 'access' in kw:
        n = kw.pop('access'); e['access'] = n[0]; de['access'] = n[1]
    e.update(kw)
    A.append((e, de))

BER, ZUR, VIE, PAR, ROM, MAD, LON, OSL, ATH, JNB = ('Europe/Berlin', 'Europe/Zurich', 'Europe/Vienna', 'Europe/Paris',
    'Europe/Rome', 'Europe/Madrid', 'Europe/London', 'Europe/Oslo', 'Europe/Athens', 'Africa/Johannesburg')
LA, DEN, CHI, NY, VAN = 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'America/Vancouver'

BIRDS = ('Some crags close in spring and summer for nesting birds. Check the local closures before you go.',
         'Manche Felsen sind im Frühjahr und Sommer wegen brütender Vögel gesperrt. Vorher die Sperrungen vor Ort prüfen.')

# ---------------- Deutschland ----------------
G = 'Germany'
add('avalonia', 'Avalonia', ('Herdecke, Ruhr', 'Herdecke, Ruhrgebiet'), G, 51.404, 7.398, BER, 'sandstone', 'boulder',
    AUT_SPR, T_AS, sun='mixed', exposure='sheltered',
    note=('Sandstone with siltstone and claystone, so it gets the sandstone wet stop.',
          'Sandstein mit Schluff- und Tonstein, deshalb gilt der Nass-Stopp für Sandstein.'))
add('glees', 'Glees', ('Eifel', 'Eifel'), G, 50.4433, 7.2656, BER, 'basalt', 'boulder',
    ALL, ('year-round, best when cool', 'ganzjährig, am besten wenn es kühl ist'), sun='mixed',
    access=('Only stay in the area between 09:00 and 19:00 at the latest: regular hunting takes place outside these hours.',
            'Nur zwischen 9 und spätestens 19 Uhr im Gebiet aufhalten: Außerhalb dieser Zeiten wird regelmäßig gejagt.'))
add('goettinger-wald', 'Göttinger Wald', ('Wiesental, Thalwenden', 'Wiesental, Thalwenden'), G, 51.364, 9.995, BER,
    'sandstone', 'boulder', AUT_SPR, T_AS, sun='mixed', exposure='sheltered',
    note=('Bouldering is only allowed in some zones; the point sits at the Wiesental boulders.',
          'Bouldern ist nur in einigen Zonen erlaubt; der Punkt liegt an den Blöcken im Wiesental.'))
add('frankenjura', 'Frankenjura', ('Pottenstein, Franconian Switzerland', 'Pottenstein, Fränkische Schweiz'), G,
    49.772, 11.41, BER, 'limestone', 'both', WARM, T_WARM, sun='mixed', exposure='sheltered', note=BIRDS)
add('elbsandstein', 'Elbsandstein', ('Schrammsteine, Saxon Switzerland', 'Schrammsteine, Sächsische Schweiz'), G,
    50.915, 14.215, BER, 'sandstone', 'rope', WARM, T_WARM, sun='mixed', exposure='sheltered',
    note=('Strict local rules: no climbing on wet rock, no chalk, own protection ethic. Read the Saxon climbing rules first.',
          'Strenge Regeln vor Ort: kein Klettern bei nassem Fels, kein Magnesia, eigene Sicherungsethik. Vorher die sächsischen Kletterregeln lesen.'))
add('pfalz', 'Pfalz', ('Dahner Felsenland', 'Dahner Felsenland'), G, 49.15, 7.78, BER, 'sandstone', 'both',
    M(3, 4, 5, 6, 7, 8, 9, 10), T_WARM, sun='mixed', exposure='sheltered',
    note=('Sandstone that breaks when wet, plus spring closures for nesting birds. Bouldering is only allowed at some rocks.',
          'Sandstein, der nass bricht, dazu Sperrungen im Frühjahr wegen brütender Vögel. Bouldern ist nur an manchen Felsen erlaubt.'))
add('donautal', 'Donautal', ('Beuron, Upper Danube', 'Beuron, Obere Donau'), G, 48.05, 9.02, BER, 'limestone', 'rope',
    WARM, T_WARM, sun='mixed', note=BIRDS)
add('ith', 'Ith', ('Weser Uplands', 'Weserbergland'), G, 51.965, 9.565, BER, 'limestone', 'both',
    M(3, 4, 5, 6, 7, 8, 9, 10), T_WARM, sun='mixed', exposure='sheltered')
add('murgtal', 'Murgtal', ('Forbach, Black Forest', 'Forbach, Schwarzwald'), G, 48.683, 8.356, BER, 'granite', 'boulder',
    AUT_SPR, T_AS, sun='mixed', exposure='sheltered')
add('fichtelgebirge', 'Fichtelgebirge', ('Epprechtstein, Upper Franconia', 'Epprechtstein, Oberfranken'), G,
    50.145, 11.93, BER, 'granite', 'boulder', M(3, 4, 5, 6, 7, 8, 9, 10, 11), T_WARM, sun='mixed', exposure='sheltered')
add('harz', 'Harz', ('Okertal', 'Okertal'), G, 51.86, 10.45, BER, 'granite', 'both', WARM, T_WARM, sun='mixed',
    exposure='sheltered')

# ---------------- Schweiz ----------------
S = 'Switzerland'
add('magic-wood', 'Magic Wood', ('Ausserferrera, Graubünden', 'Ausserferrera, Graubünden'), S, 46.5632, 9.4368, ZUR,
    'gneiss', 'boulder', SUMMER, T_SUM, sun='shady', exposure='sheltered',
    note=('A forested ravine around 1,290 m, likely damper and cooler than the forecast grid.',
          'Eine bewaldete Schlucht auf etwa 1.290 m, vermutlich feuchter und kühler als das Raster der Vorhersage.'))
add('cresciano', 'Cresciano', ('Riviera, Ticino', 'Riviera, Tessin'), S, 46.2896, 9.0055, ZUR, 'gneiss', 'boulder',
    WINTER, T_AS, sun='mixed')
add('chironico', 'Chironico', ('Leventina, Ticino', 'Leventina, Tessin'), S, 46.4266, 8.8473, ZUR, 'gneiss', 'boulder',
    WINTER, T_AS, sun='shady', exposure='sheltered',
    note=('Mostly in shady forest, so it stays damp longer than the forecast grid suggests.',
          'Meist im schattigen Wald, bleibt also länger feucht, als das Raster vermuten lässt.'))
add('brione', 'Brione', ('Val Verzasca, Ticino', 'Val Verzasca, Tessin'), S, 46.2902, 8.7936, ZUR, 'gneiss', 'boulder',
    WINTER, T_AS, sun='mixed')
add('val-bavona', 'Val Bavona', ('Vallemaggia, Ticino', 'Vallemaggia, Tessin'), S, 46.3949, 8.5386, ZUR, 'gneiss',
    'boulder', M(3, 4, 5, 9, 10, 11), T_SA, sun='mixed')
add('sustenpass', 'Sustenpass', ('Sustenbrüggli, Uri', 'Sustenbrüggli, Uri'), S, 46.7482, 8.4652, ZUR, 'granite',
    'boulder', HIGH, T_SUM, sun='sunny', exposure='exposed',
    note=('High alpine granite. The pass road is closed in winter, usually until June.',
          'Hochalpiner Granit. Die Passstraße ist im Winter gesperrt, meist bis Juni.'))
add('gotthard', 'Gottardo', ('Gotthard Pass, Ticino', 'Gotthardpass, Tessin'), S, 46.556, 8.565, ZUR, 'granite',
    'boulder', HIGH, T_SUM, sun='sunny', exposure='exposed',
    note=('Open, windswept boulders around 2,100 m that dry very fast. The pass road is closed in winter.',
          'Freie, windige Blöcke auf etwa 2.100 m, die sehr schnell trocknen. Die Passstraße ist im Winter gesperrt.'))
add('grimsel', 'Grimsel', ('Grimsel Pass, Bernese Oberland', 'Grimselpass, Berner Oberland'), S, 46.59, 8.318, ZUR,
    'granite', 'both', HIGH, T_SUM, sun='sunny', exposure='exposed',
    note=('High alpine granite slabs and boulders. The pass road is closed in winter.',
          'Hochalpine Granitplatten und Blöcke. Die Passstraße ist im Winter gesperrt.'))
add('fionnay', 'Fionnay', ('Val de Bagnes, Valais', 'Val de Bagnes, Wallis'), S, 46.032, 7.307, ZUR, 'gneiss', 'boulder',
    M(6, 7, 8, 9, 10), T_SUM, sun='mixed', exposure='sheltered')
add('branson', 'Branson', ('Fully, Valais', 'Fully, Wallis'), S, 46.13, 7.1, ZUR, 'gneiss', 'boulder', WINTER,
    ('autumn to spring, a sunny winter spot', 'Herbst bis Frühling, ein sonniger Winterspot'), sun='sunny')
add('ponte-brolla', 'Ponte Brolla', ('Locarno, Ticino', 'Locarno, Tessin'), S, 46.187, 8.75, ZUR, 'gneiss', 'rope',
    WINTER, T_AS, sun='sunny')
add('gimmelwald', 'Gimmelwald', ('Lauterbrunnen Valley, Bernese Oberland', 'Lauterbrunnental, Berner Oberland'), S,
    46.548, 7.89, ZUR, 'limestone', 'rope', M(6, 7, 8, 9, 10), T_SUM, sun='mixed')
add('raetikon', 'Rätikon', ('Kirchlispitzen, Prättigau', 'Kirchlispitzen, Prättigau'), S, 47.022, 9.776, ZUR,
    'limestone', 'rope', M(6, 7, 8, 9), T_SUM, sun='sunny', exposure='exposed',
    note=('Long multi-pitch routes on south faces. Weather turns fast up here.',
          'Lange Mehrseillängen an Südwänden. Das Wetter schlägt hier oben schnell um.'))

# ---------------- Österreich ----------------
O = 'Austria'
add('zillertal', 'Zillertal', ('near Mayrhofen, Tyrol', 'bei Mayrhofen, Tirol'), O, 47.1626, 11.8586, VIE, 'gneiss',
    'boulder', M(4, 5, 6, 9, 10), T_SA, sun='mixed', exposure='sheltered')
add('maltatal', 'Maltatal', ('Malta, Carinthia', 'Malta, Kärnten'), O, 46.98, 13.45, VIE, 'gneiss', 'boulder',
    SPR_AUT, T_SA, sun='mixed', exposure='sheltered')
add('silvretta', 'Silvretta', ('Bielerhöhe, Vorarlberg', 'Bielerhöhe, Vorarlberg'), O, 46.92, 10.09, VIE, 'gneiss',
    'boulder', HIGH, T_SUM, sun='sunny', exposure='exposed',
    note=('Alpine boulders at about 2,000 m. The Silvretta road is closed in winter.',
          'Alpine Blöcke auf etwa 2.000 m. Die Silvretta-Hochalpenstraße ist im Winter gesperrt.'))
add('schleierwasserfall', 'Schleierwasserfall', ('Going, Wilder Kaiser', 'Going, Wilder Kaiser'), O, 47.553, 12.368, VIE,
    'limestone', 'rope', M(5, 6, 7, 8, 9, 10), T_WARM, sun='sunny', dry=True,
    note=('Steep limestone behind a waterfall: the main wall stays dry in light rain.',
          'Steiler Kalk hinter einem Wasserfall: Die Hauptwand bleibt bei leichtem Regen trocken.'))
add('oetztal', 'Ötztal', ('Oetz, Tyrol', 'Oetz, Tirol'), O, 47.2, 10.9, VIE, 'gneiss', 'both', WARM, T_WARM, sun='mixed')

# ---------------- Frankreich ----------------
F = 'France'
add('font', 'Fontainebleau', ('Bas Cuvier', 'Bas Cuvier'), F, 48.446, 2.638, PAR, 'sandstone', 'boulder', AUT_SPR, T_AS,
    night='no', sun='mixed', exposure='sheltered')
add('font-franchard', 'Fontainebleau', ('Franchard', 'Franchard'), F, 48.413, 2.611, PAR, 'sandstone', 'boulder',
    AUT_SPR, T_AS, night='no', sun='mixed', exposure='sheltered')
add('font-pignons', 'Fontainebleau', ('Trois Pignons', 'Trois Pignons'), F, 48.37, 2.54, PAR, 'sandstone', 'boulder',
    AUT_SPR, T_AS, night='no', sun='mixed')
add('ceuse', 'Céüse', ('Sigoyer, Hautes-Alpes', 'Sigoyer, Hautes-Alpes'), F, 44.507, 5.93, PAR, 'limestone', 'rope',
    M(6, 7, 8, 9, 10), T_SUM, sun='sunny', exposure='exposed',
    note=('A long band of south-facing cliff high above the valley: hot in the afternoon sun, cold when the wind blows.',
          'Ein langes Südwand-Band hoch über dem Tal: in der Nachmittagssonne heiß, bei Wind kalt.'))
add('verdon', 'Verdon', ('La Palud-sur-Verdon', 'La Palud-sur-Verdon'), F, 43.783, 6.34, PAR, 'limestone', 'rope',
    SPR_AUT, T_SA, sun='mixed', exposure='exposed',
    note=('Big walls you mostly reach by abseil from the rim. Check the weather for the whole day.',
          'Große Wände, die man meist von oben abseilend erreicht. Wetter für den ganzen Tag prüfen.'))
add('gorges-du-tarn', 'Gorges du Tarn', ('Les Vignes, Lozère', 'Les Vignes, Lozère'), F, 44.29, 3.24, PAR, 'limestone',
    'rope', SPR_AUT, T_SA, sun='mixed')
add('buoux', 'Buoux', ('Luberon', 'Luberon'), F, 43.835, 5.38, PAR, 'limestone', 'rope', M(3, 4, 5, 9, 10, 11), T_SA,
    sun='sunny', note=('Pocketed molasse, a limestone-rich sandstone. Bird closures apply on some sectors.',
                       'Löchrige Molasse, ein kalkreicher Sandstein. An manchen Sektoren gelten Vogelschutz-Sperrungen.'))
add('annot', 'Annot', ('Alpes-de-Haute-Provence', 'Alpes-de-Haute-Provence'), F, 43.965, 6.67, PAR, 'sandstone',
    'boulder', SPR_AUT, T_SA, sun='mixed', exposure='sheltered')
add('targassonne', 'Targassonne', ('Cerdagne, Pyrenees', 'Cerdagne, Pyrenäen'), F, 42.5, 2.0, PAR, 'granite', 'boulder',
    M(3, 4, 5, 6, 9, 10, 11), T_SA, sun='sunny', exposure='exposed')

# ---------------- Italien ----------------
I = 'Italy'
add('val-masino', 'Val Masino', ('San Martino, Lombardy', 'San Martino, Lombardei'), I, 46.2337, 9.6353, ROM, 'granite',
    'boulder', M(4, 5, 6, 9, 10), T_SA, sun='mixed', exposure='sheltered',
    note=('The boulders around San Martino, at the mouth of Val di Mello.',
          'Die Blöcke um San Martino, am Eingang zum Val di Mello.'))
add('arco', 'Arco', ('Lake Garda, Trentino', 'Gardasee, Trentino'), I, 45.92, 10.88, ROM, 'limestone', 'rope',
    WINTER, T_AS, sun='sunny')
add('finale', 'Finale Ligure', ('Liguria', 'Ligurien'), I, 44.17, 8.33, ROM, 'limestone', 'rope', WINTER, T_AS,
    sun='mixed')
add('valle-orco', 'Valle dell\'Orco', ('Noasca, Piedmont', 'Noasca, Piemont'), I, 45.45, 7.27, ROM, 'granite', 'both',
    WARM, T_WARM, sun='mixed')
add('val-daone', 'Val Daone', ('Trentino', 'Trentino'), I, 46.0, 10.57, ROM, 'granite', 'boulder', M(5, 6, 7, 8, 9, 10),
    T_SUM, sun='mixed', exposure='sheltered')
add('cala-gonone', 'Cala Gonone', ('Dorgali, Sardinia', 'Dorgali, Sardinien'), I, 40.28, 9.63, ROM, 'limestone', 'rope',
    WINTER, T_WIN, sun='mixed')
add('san-vito', 'San Vito lo Capo', ('Trapani, Sicily', 'Trapani, Sizilien'), I, 38.16, 12.76, ROM, 'limestone', 'rope',
    WINTER, T_WIN, sun='sunny')

# ---------------- Spanien ----------------
E = 'Spain'
add('albarracin', 'Albarracín', ('Pinares de Rodeno, Teruel', 'Pinares de Rodeno, Teruel'), E, 40.3881, -1.4081, MAD,
    'sandstone', 'boulder', M(10, 11, 12, 1, 2, 3, 4, 5), T_AS, sun='mixed',
    note=('A protected landscape: check the current access rules and closures before visiting.',
          'Geschützte Landschaft: Vor dem Besuch die aktuellen Zugangsregeln und Sperrzeiten prüfen.'))
add('siurana', 'Siurana', ('Priorat, Catalonia', 'Priorat, Katalonien'), E, 41.258, 0.932, MAD, 'limestone', 'rope',
    WINTER, T_WIN, sun='mixed', exposure='exposed')
add('margalef', 'Margalef', ('Montsant, Catalonia', 'Montsant, Katalonien'), E, 41.29, 0.75, MAD, 'conglomerate', 'rope',
    WINTER, T_WIN, sun='mixed')
add('rodellar', 'Rodellar', ('Sierra de Guara, Aragon', 'Sierra de Guara, Aragonien'), E, 42.28, -0.08, MAD, 'limestone',
    'rope', M(4, 5, 6, 7, 8, 9, 10), T_WARM, sun='shady', dry=True,
    note=('Steep caves in a canyon: much of it stays dry in rain, but seeps after long wet spells.',
          'Steile Höhlen in einer Schlucht: Vieles bleibt bei Regen trocken, nach langen Regenphasen sickert es aber.'))
add('oliana', 'Oliana', ('Lleida, Catalonia', 'Lleida, Katalonien'), E, 42.07, 1.31, MAD, 'limestone', 'rope', WINTER,
    T_WIN, sun='mixed')
add('chulilla', 'Chulilla', ('Valencia', 'Valencia'), E, 39.66, -0.89, MAD, 'limestone', 'rope', WINTER, T_WIN,
    sun='mixed')
add('el-chorro', 'El Chorro', ('Málaga, Andalusia', 'Málaga, Andalusien'), E, 36.91, -4.76, MAD, 'limestone', 'rope',
    WINTER, T_WIN, sun='sunny')
add('montserrat', 'Montserrat', ('Barcelona, Catalonia', 'Barcelona, Katalonien'), E, 41.6, 1.81, MAD, 'conglomerate',
    'rope', WINTER, T_WIN, sun='mixed', exposure='exposed')
add('la-pedriza', 'La Pedriza', ('Manzanares el Real, Madrid', 'Manzanares el Real, Madrid'), E, 40.75, -3.89, MAD,
    'granite', 'both', M(10, 11, 12, 1, 2, 3, 4, 5), T_AS, sun='sunny', exposure='exposed')
add('cavallers', 'Cavallers', ('Vall de Boí, Pyrenees', 'Vall de Boí, Pyrenäen'), E, 42.585, 0.858, MAD, 'granite',
    'boulder', M(5, 6, 9, 10), T_SA, sun='mixed',
    note=('Inside Aigüestortes National Park: access is sensitive, park only where marked.',
          'Im Nationalpark Aigüestortes: Der Zugang ist heikel, nur auf markierten Plätzen parken.'))

# ---------------- Großbritannien ----------------
U = 'United Kingdom'
add('stanage', 'Stanage', ('Peak District', 'Peak District'), U, 53.355, -1.633, LON, 'grit', 'both',
    M(10, 11, 12, 1, 2, 3, 4), ('autumn to spring, the grit season', 'Herbst bis Frühling, die Grit-Saison'),
    sun='mixed', exposure='exposed')
add('burbage', 'Burbage Valley', ('Peak District', 'Peak District'), U, 53.335, -1.605, LON, 'grit', 'both',
    M(10, 11, 12, 1, 2, 3, 4), ('autumn to spring, the grit season', 'Herbst bis Frühling, die Grit-Saison'),
    sun='mixed', exposure='exposed')
add('raven-tor', 'Raven Tor', ('Millers Dale, Peak District', 'Millers Dale, Peak District'), U, 53.253, -1.787, LON,
    'limestone', 'both', M(3, 4, 5, 6, 7, 8, 9, 10), T_WARM, sun='mixed', exposure='sheltered', dry=True,
    note=('Very steep, so it often stays climbable in light rain; it seeps in winter.',
          'Sehr steil, bleibt bei leichtem Regen oft kletterbar; im Winter sickert es.'))
add('malham', 'Malham Cove', ('Yorkshire Dales', 'Yorkshire Dales'), U, 54.072, -2.158, LON, 'limestone', 'rope',
    M(4, 5, 6, 7, 8, 9), T_WARM, sun='sunny',
    note=('Seeps after wet weather, so the season is summer. Nesting birds can close parts of the cove.',
          'Sickert nach nassem Wetter, die Saison ist deshalb der Sommer. Brütende Vögel können Teile sperren.'))
add('portland', 'Portland', ('Dorset', 'Dorset'), U, 50.54, -2.44, LON, 'limestone', 'rope', ALL, T_YEAR, sun='mixed',
    exposure='exposed', note=('Sea cliffs: some sectors close for nesting birds.',
                              'Klippen am Meer: Manche Sektoren sind wegen brütender Vögel gesperrt.'))
add('northumberland', 'Northumberland', ('Bowden Doors', 'Bowden Doors'), U, 55.598, -1.877, LON, 'sandstone',
    'boulder', M(3, 4, 5, 6, 7, 8, 9, 10), T_WARM, sun='mixed', exposure='exposed',
    note=('Soft fell sandstone: let it dry properly after rain.',
          'Weicher Fell-Sandstein: nach Regen richtig trocknen lassen.'))
add('fair-head', 'Fair Head', ('County Antrim, Northern Ireland', 'County Antrim, Nordirland'), U, 55.22, -6.15, LON,
    'dolerite', 'both', M(4, 5, 6, 7, 8, 9), T_WARM, sun='mixed', exposure='exposed')

# ---------------- Norwegen ----------------
N = 'Norway'
add('flatanger', 'Flatanger', ('Hanshelleren cave, Trøndelag', 'Hanshelleren-Höhle, Trøndelag'), N, 64.497, 10.8, OSL,
    'granite', 'rope', M(5, 6, 7, 8, 9), T_SUM, sun='shady', dry=True,
    note=('A huge granite cave: the steep routes stay dry in rain, only seepage stops them.',
          'Eine riesige Granithöhle: Die steilen Routen bleiben bei Regen trocken, nur Sickerwasser bremst.'))
add('lofoten', 'Lofoten', ('Henningsvær', 'Henningsvær'), N, 68.15, 14.2, OSL, 'granite', 'both', M(6, 7, 8), T_SUM,
    sun='mixed', exposure='exposed',
    note=('Far north of the Arctic Circle: midnight sun in summer, no daylight at all in midwinter.',
          'Weit nördlich des Polarkreises: im Sommer Mitternachtssonne, im tiefen Winter gar kein Tageslicht.'))

# ---------------- Griechenland ----------------
GR = 'Greece'
add('kalymnos', 'Kalymnos', ('Masouri', 'Masouri'), GR, 36.99, 26.96, ATH, 'limestone', 'rope', M(10, 11, 12, 3, 4, 5),
    T_WIN, sun='mixed')
add('leonidio', 'Leonidio', ('Arcadia, Peloponnese', 'Arkadien, Peloponnes'), GR, 37.17, 22.86, ATH, 'limestone', 'rope',
    WINTER, T_WIN, sun='mixed')

# ---------------- Südafrika ----------------
ZA = 'South Africa'
add('rocklands', 'Rocklands', ('The Pass, Cederberg', 'The Pass, Cederberg'), ZA, -32.1497, 19.0295, JNB, 'sandstone',
    'boulder', M(3, 4, 5, 6, 7, 8, 9, 10, 11), T_AS, sun='sunny', exposure='exposed',
    note=('A Rocklands permit is required for all bouldering areas.', 'Für alle Bouldergebiete in Rocklands braucht man eine Genehmigung (Permit).'),
    access=('On CapeNature land (e.g. The Pass) climbing is only allowed 10:00–17:00, and you must be out by 18:00. Private land like de Pakhuys or Travellers Rest has its own rules.',
            'Auf CapeNature-Gelände (z. B. The Pass) ist Klettern nur von 10 bis 17 Uhr erlaubt, um 18 Uhr muss man draußen sein. Privatgelände wie de Pakhuys oder Travellers Rest hat eigene Regeln.'))
add('topside', 'Topside', ('Kalk Bay mountains, Cape Town', 'Berge über Kalk Bay, Kapstadt'), ZA, -34.1073, 18.4394, JNB,
    'sandstone', 'boulder', M(3, 4, 5, 9, 10, 11),
    ('autumn and spring, between the winter rain and the summer heat', 'Herbst und Frühling, zwischen Winterregen und Sommerhitze'),
    sun='mixed', exposure='exposed',
    note=('Table Mountain National Park land, spread over several sectors with long walk-ins. The point sits above Echo Valley.',
          'Gelände des Table-Mountain-Nationalparks, mehrere Sektoren mit langen Zustiegen. Der Punkt liegt über dem Echo Valley.'))

# ---------------- USA ----------------
US = 'United States'
add('buttermilks', 'Bishop', ('Buttermilks, California', 'Buttermilks, Kalifornien'), US, 37.33, -118.58, LA, 'granite',
    'boulder', M(10, 11, 12, 1, 2, 3), T_WIN, sun='sunny', exposure='exposed')
add('happy-boulders', 'Bishop', ('Happy and Sad Boulders, California', 'Happy und Sad Boulders, Kalifornien'), US,
    37.415, -118.44, LA, 'tuff', 'boulder', M(10, 11, 12, 1, 2, 3), T_WIN, sun='mixed',
    note=('Volcanic tuff: let it dry after rain, wet holds snap.', 'Vulkanischer Tuff: nach Regen trocknen lassen, nasse Griffe brechen.'))
add('joshua-tree', 'Joshua Tree', ('Hidden Valley, California', 'Hidden Valley, Kalifornien'), US, 34.02, -116.16, LA,
    'granite', 'both', M(10, 11, 12, 1, 2, 3, 4), T_WIN, sun='sunny', exposure='exposed')
add('hueco', 'Hueco Tanks', ('El Paso, Texas', 'El Paso, Texas'), US, 31.92, -106.04, DEN, 'syenite', 'boulder',
    M(11, 12, 1, 2, 3), T_WIN, sun='sunny',
    note=('A state park with reservations and guided tours for some areas. It closes for climbing after rain.',
          'Ein State Park mit Reservierung, für manche Bereiche nur mit Führung. Nach Regen wird das Klettern gesperrt.'),
    access=('Fixed park opening hours: October to April 08:00–18:00, in summer partly 07:00–19:00.',
            'Feste Öffnungszeiten des Parks: Oktober bis April 8–18 Uhr, im Sommer teils 7–19 Uhr.'))
add('red-rocks', 'Red Rocks', ('Las Vegas, Nevada', 'Las Vegas, Nevada'), US, 36.14, -115.43, LA, 'sandstone', 'both',
    M(10, 11, 12, 1, 2, 3, 4), T_WIN, night='no', sun='mixed',
    note=('The sandstone is easily damaged when wet. The Scenic Drive is day use only; a late exit pass is meant for multi-pitch routes.',
          'Der Sandstein wird nass leicht beschädigt. Der Scenic Drive ist nur tagsüber offen; die Late-Exit-Erlaubnis ist für Mehrseillängen gedacht.'))
add('yosemite', 'Yosemite', ('Yosemite Valley, California', 'Yosemite Valley, Kalifornien'), US, 37.725, -119.63, LA,
    'granite', 'both', M(4, 5, 6, 9, 10), T_SA, sun='mixed')
add('rmnp', 'Rocky Mountain NP', ('Chaos Canyon, Colorado', 'Chaos Canyon, Colorado'), US, 40.31, -105.66, DEN,
    'granite', 'boulder', HIGH, T_SUM, sun='sunny', exposure='exposed',
    note=('Alpine boulders around 3,200 m: afternoon thunderstorms are common in summer.',
          'Alpine Blöcke auf etwa 3.200 m: Im Sommer gibt es oft Gewitter am Nachmittag.'))
add('joes-valley', 'Joe\'s Valley', ('Orangeville, Utah', 'Orangeville, Utah'), US, 39.3, -111.18, DEN, 'sandstone',
    'boulder', M(3, 4, 5, 9, 10, 11), T_SA, sun='mixed')
add('horse-pens', 'Horse Pens 40', ('Steele, Alabama', 'Steele, Alabama'), US, 33.92, -86.31, CHI, 'sandstone', 'boulder',
    M(10, 11, 12, 1, 2, 3), T_WIN, sun='mixed', exposure='sheltered',
    note=('Private land with an entry fee.', 'Privatgelände mit Eintritt.'))
add('rrg', 'Red River Gorge', ('Kentucky', 'Kentucky'), US, 37.72, -83.66, NY, 'hardsandstone', 'rope',
    M(3, 4, 5, 9, 10, 11), T_SA, sun='mixed', exposure='sheltered', dry=True,
    note=('Steep, hard sandstone: many overhangs stay dry in rain. Much of the climbing is on private land like Muir Valley.',
          'Steiler, harter Sandstein: Viele Überhänge bleiben bei Regen trocken. Vieles liegt auf Privatgelände wie dem Muir Valley.'))
add('rifle', 'Rifle', ('Rifle Mountain Park, Colorado', 'Rifle Mountain Park, Colorado'), US, 39.71, -107.69, DEN,
    'limestone', 'rope', M(5, 6, 7, 8, 9, 10), T_WARM, sun='shady', exposure='sheltered', dry=True,
    note=('A narrow, shady canyon with steep walls that often stay dry in rain.',
          'Eine enge, schattige Schlucht mit steilen Wänden, die bei Regen oft trocken bleiben.'))
add('smith-rock', 'Smith Rock', ('Terrebonne, Oregon', 'Terrebonne, Oregon'), US, 44.367, -121.14, LA, 'tuff', 'rope',
    M(3, 4, 5, 9, 10, 11), T_SA, sun='sunny',
    note=('Welded tuff: let it dry after rain, wet holds can break.', 'Verschweißter Tuff: nach Regen trocknen lassen, nasse Griffe können brechen.'))
add('indian-creek', 'Indian Creek', ('Moab, Utah', 'Moab, Utah'), US, 38.05, -109.56, DEN, 'sandstone', 'rope',
    M(3, 4, 5, 9, 10, 11), T_SA, sun='mixed',
    note=('Splitter cracks in soft sandstone: never climb it wet.', 'Perfekte Risse in weichem Sandstein: niemals nass klettern.'))

# ---------------- Kanada ----------------
CA = 'Canada'
add('squamish', 'Squamish', ('British Columbia', 'British Columbia'), CA, 49.68, -123.155, VAN, 'granite', 'both',
    M(5, 6, 7, 8, 9), T_SUM, sun='mixed', exposure='sheltered',
    note=('Granite in the coastal forest: boulders under the trees stay damp longer than the walls.',
          'Granit im Küstenwald: Blöcke unter den Bäumen bleiben länger feucht als die Wände.'))

# ---------------- Ausgabe ----------------
ids = [e['id'] for e, _ in A]
assert len(ids) == len(set(ids)), 'doppelte id'
order = ['id', 'name', 'place', 'country', 'lat', 'lon', 'tz', 'rock', 'type', 'hours', 'sun', 'exposure', 'dry', 'night',
         'season', 'seasonText', 'note', 'access']
def js(v):
    return json.dumps(v, ensure_ascii=False)
lines = []
country = None
for e, _ in A:
    if e['country'] != country:
        country = e['country']; lines.append(f'\n  // {country}')
    parts = [f'{k}: {js(e[k])}' for k in order if k in e]
    lines.append('  { ' + ', '.join(parts) + ' },')
de_lines = [f'  {js(e["id"])}: {js(d)},' for e, d in A]

out = '''// Gebiete des Friction Forecast. Erzeugt aus einer Tabelle (EN + DE zusammen gepflegt).
// Ursprünglich 15 Gebiete von Jack; im Dez. 2026 auf Wunsch von Max erweitert.
// Felder:
//   rock: sandstone | hardsandstone | grit | limestone | conglomerate | gneiss | granite | basalt | dolerite | syenite | tuff
//   type: boulder | rope | both (Bouldern, Seilklettern, beides)
//   hours: wird nicht mehr gesetzt (überall 8–22 Uhr); zeitliche Zugangsregeln stehen in access (roter Hinweis)
//   sun: sunny | mixed | shady   exposure: exposed | sheltered   dry: steiler Fels bleibt bei Regen trocken
//   night: 'no' wo Klettern im Dunkeln ausdrücklich nicht erwünscht oder nicht möglich ist
//   season: Monate (1–12), in denen das Gebiet meist beklettert wird
// Länder erscheinen in der Reihenfolge, in der sie hier zum ersten Mal vorkommen.
export const AREAS = [''' + '\n'.join(lines) + '''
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
''' + '\n'.join(de_lines) + '''
};
'''
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'public', 'frictionforecast', 'areas.js'), 'w').write(out)
print(len(A), 'Gebiete')
