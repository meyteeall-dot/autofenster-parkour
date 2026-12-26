# Autofenster-Parkour

Rhythmusspiel: Tob, ein gezeichnetes Strichmännchen, macht Parkour neben dem fahrenden Auto.

- `prototype/index.html`: ursprünglicher Ein-Knopf-Prototyp. Referenz fürs Spielgefühl, nicht ändern.
- `steuerung/index.html`: Experiment mit drei Ebenen, Wischen und Tricks. Regeln und Strecke stehen im Block `<script id="rules">`, ohne Grafik und Ton.
- `gelato/index.html`: Kopie mit neuer Welt (Hafenstädtchen in der Dämmerung). Gleicher Regelblock wie `steuerung`, ein Test vergleicht beide. Grafikgrundsatz: Teures wird beim Laden in die Eckpunkte gebacken, pro Bild ein Shader, keine Schattenkarte, keine Nachbearbeitung über das ganze Bild. Ziel 60 Bilder pro Sekunde (mehr wird gedeckelt) bei 1080p: Die Auflösung sinkt nie, gespart wird in `STUFEN` nur an Effekten. Himmel und Auto sind während der Fahrt ein Standbild (`standbild`), das geht nur, weil die Kamera fest steht
- Vor jedem Update `./version.sh steuerung` oder `./version.sh gelato` ausführen: Versionsnummer und Uhrzeit unten rechts
- Tests: `node --test` (keine Installation nötig)

Reihenfolge und offene Entscheidungen stehen in `PLAN.md`.

## Muss erhalten bleiben
- Tippen = Sprung, Halten = Slide, Loslassen = Absprung. Neu dazu: hoch/runter wischen = Ebene wechseln, in der Luft wischen = Trick
- Zeitfenster: perfekt ±60 ms, okay ±150 ms, Loslassen bis ±180 ms. Es zählt das Aufsetzen des Fingers, nicht das Wischen. Bis 250 ms zu früh wird vorgemerkt und zählt als okay
- Bewegung hängt am Takt, nicht am Tippen: Die Figur darf nie stillstehen oder springen, dafür gibt es einen Test
- 130, 155, 180 BPM; Fahrt = 27 m/s * BPM / 155
- Nie Lob direkt vor einem Sturz: gewertet wird erst, wenn die Eingabe vollständig ist (gewischt oder wirklich gehalten)
- Jeder Sturz ist dieselbe durchgehende Bewegung: kippen, aufschlagen, abprallen, abrollen, weiterrennen. Fehlte ein Wischer, zeigt ein großer Pfeil die Richtung
- Unsaubere Treffer sieht man: zu früh = stolpern, zu spät = ausrutschen, danach fängt er sich. Perfekt bleibt sauber
- Kamera steht während der Fahrt fest: kein Zoom, kein Wackeln, kein Mitnicken. Nur beim Tod lehnt sie sich raus
- Sprungkurven, schrumpfender Ring, gepunktete Flugbahn, Salto bei perfekt
- Kein Highscore-Spiel: keine Punkte, keine Rekorde
- Drei Herzen. Drei Tricks ohne Sturz bringen ein verlorenes zurück. Sturz eins und zwei: aufrappeln, weiterrennen. Sturz drei: Ragdoll-Tod. Das Auto fährt weiter, er titscht über den Boden, bleibt liegen und fällt zurück. Der Fahrgast lehnt sich aus dem Fenster, schaut nach und setzt sich wieder
- Man ist das Kind auf der Rückbank hinter dem Fahrer und sitzt sichtbar am offenen Fenster. Das Auto darf nie ein Ziel verdecken
- Das Männchen ist klein: `MAN` = 0,38 der Prototypgröße
- Ohne Ton voll spielbar
- Audio-Uhr ist die einzige Zeitquelle, Timing-Ausgleich bleibt
- Autopilot schafft jeden Weg bei jedem Tempo
- Nur selbst erzeugte oder frei lizenzierte Inhalte, Quellen in CREDITS.md
