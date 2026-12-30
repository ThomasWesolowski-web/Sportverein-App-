# Drillwerk Training

Eigenständige Fitness-App (Calisthenics, Statik, Military Fitness) mit Trainingsplan von Anfänger bis Profi, Timer und 56 animierten 3D- Übungen. Sie nutzt nur diesen Ordner und ist von der Sportverein-App unabhängig.

## Auf dem iPhone installieren

1. https://thomaswesolowski-web.github.io/Sportverein-App-/drillwerk/ in **Safari** öffnen.
2. **Teilen** → **Zum Home-Bildschirm** → **Hinzufügen**.
3. Die App einmal mit Internet über das neue Symbol starten. Danach läuft sie offline.

## Daten

Trainings und Einstellungen liegen nur auf dem Gerät. Unter *Fortschritt → Sicherung* lassen sie sich als Datei speichern und wieder laden.

## 3D-Figur

Ordner `3d/`: `posen.js` enthält alle Bewegungen als Schlüsselbilder in Metern, `figur.js` zeichnet sie, `bilder/` sind daraus erzeugte Vorschauen. Der Körper (`fig.bin`, `haut.webp`, `relief.webp`) stammt aus der Microsoft Rocketbox Avatar Library (MIT, siehe `3d/LICENSE-rocketbox.txt`, https://github.com/microsoft/Microsoft-Rocketbox): Sports_Male_01 mit den Schuhen von Sports_Male_04, Shorts neu eingefärbt, an das eigene Skelett angepasst. Die Muskelbereiche gehen auf MakeHuman-Daten zurück (CC0). Darstellung mit three.js (MIT, siehe `3d/LICENSE-three.txt`).

## Ändern

Die ganze App steckt in `index.html`. Nach jeder Änderung in `sw.js` die `VERSION` um eins erhöhen, damit das iPhone die neue Fassung lädt.

Schrift: Saira (SIL Open Font License, siehe `fonts/LICENSE-Saira.txt`).
