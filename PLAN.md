# Plan

Ein Kind sitzt auf der Rückbank und stellt sich draußen Tob vor, ein Strichmännchen, das Parkour macht. Das Spiel ist diese Reise. Endziel ist die leere Kassette: eigenen Song einlegen, die KI baut daraus eine Fahrt. Sie ist das Finale, nicht das Aushängeschild.

## Reihenfolge
1. **Spielgefühl** (unten im Detail)
2. **Look finden:** ein einziger Moment des Spiels, fertig in Endqualität, in zwei bis drei Stilrichtungen zur Auswahl
3. **Fundament:** sauberes Projekt, Level als reine Daten, die später auch ein Generator schreiben kann
4. **Eine perfekte Fahrt:** Landstraße am Abend im gewählten Look mit eigenem Song. Danach interner Test der Song-Erkennung
5. **Story-Modus:** jede Fahrt ist eine Kassette mit neuer Stimmung und neuen Mechaniken
6. **Editor:** erst Werkzeug für die Story, dann für Spieler
7. **Leere Kassette:** Song rein, Takt, Melodie und Drops erkennen, Fahrt bauen, daran weiterschrauben
8. **Veröffentlichung,** später Level teilen

# Punkt 1: Spielgefühl

## 1.1 Plattform (entschieden: Handy, Tablet, PC)
Der Weg von Geometry Dash. Handy und Tablet zuerst, dazu PC. Ein Spiel, überall dieselben Level.

| Weg | Dafür | Dagegen |
|---|---|---|
| **Handy, Tablet, PC** (gewählt) | Ein Code für alle, sofort per Link testbar, eigene Songs möglich | Steuerung muss auf einen Daumen passen |
| Nur PC | Viele Tasten, meiste Grafikleistung | Verliert Handy und Tablet, wo Tippen und Wischen am natürlichsten sind |
| Roblox | Großes junges Publikum, Mehrspieler eingebaut | Komplett neu bauen. Spieler können nicht einfach eigene Songdateien einlegen, damit fällt das Endziel weg |
| Konsole | Wohnzimmer | Anderes Fundament nötig, etwa Unity oder Godot. Müsste vor Punkt 3 feststehen |

## 1.2 Eine Steuerung für alle Geräte
Das Spiel kennt keine Tasten, nur Aktionen. Jedes Gerät übersetzt sie.

| Aktion | Touch | PC | Controller |
|---|---|---|---|
| Schlag | Tippen | Leertaste | A |
| Halten, Loslassen | Finger | Leertaste | A |
| Richtung im Takt | Wischen | Pfeile | Stick |
| Trick in der Luft | Wischen | Pfeile | Stick |

Regel: Was ein Daumen nicht kann, kommt nicht ins Spiel. Keine Extra-Taste wie „E“.

## 1.3 Tiefe durch Dinge statt durch Tasten
Vermutung, warum es sich noch nicht richtig anfühlt: Jedes Ding spielt sich gleich. Deshalb bekommt dieselbe Eingabe je nach Ding eine andere Bedeutung. Fünf Mechaniken als Versuch:
- **Trampolin** (Planwagen): halten lädt auf, im Takt loslassen schießt hoch
- **Schwingen** (Ampelmast, Seil): halten zum Festhalten, im richtigen Schwung loslassen
- **Wandlauf** (LKW, Lärmschutzwand): Tippen im schnellen Takt, dann abspringen
- **Abprallen** (Hauswand): in die Gegenrichtung wischen
- **Mitfahren** (überholendes Auto): ein Ziel, das sich bewegt

Jede wird einzeln gespielt und bekommt ein Ja oder Nein. Was keinen Spaß macht, fliegt raus.

## 1.4 Reaktion auf jede Eingabe
- [x] Figur friert nicht mehr ein und springt nicht mehr, wenn man ungenau tippt
- [x] Zu frühe Eingaben werden vorgemerkt statt bestraft
- [ ] Wischen auf dem iPad prüfen: Schwelle, Verzögerung, falsch erkannte Richtungen
- [ ] Landung, Absprung und Perfekt müssen sich in Bild und Ton klar unterscheiden
- [ ] Sicht: Kein Holm und keine Kopfstütze darf ein Ziel im entscheidenden Moment verdecken

## 1.5 Risiko und Belohnung
- [x] Drei Herzen, beim dritten Sturz Ragdoll-Tod
- [x] Drei Tricks ohne Sturz bringen ein verlorenes Herz zurück
- [ ] Prüfen, ob das zu leicht oder zu schwer ist

## Fertig, wenn
- mindestens drei der fünf neuen Mechaniken ein Ja haben
- jemand, der das Spiel nicht kennt, die Steuerung ohne Erklärung in einer Fahrt versteht
- man nach einem Tod von selbst auf „Nochmal“ drückt
- Touch und Tastatur dieselbe Strecke fehlerfrei schaffen
