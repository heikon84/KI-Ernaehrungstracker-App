# NährwertLog

Eine schlanke Web-App (PWA) zum Tracken von Ernährung und Gewicht. Ohne Konto, ohne eigenes Backend.

## Screenshots

Mit Beispieldaten.

<p>
  <img src="screenshot-heute.png" width="260" alt="Tagesübersicht">
  <img src="screenshot-eintrag.png" width="260" alt="Eintrag prüfen">
</p>

## Funktionen

- Lebensmittel per Foto auswerten (KI-Modell deiner Wahl)
- Barcode aus einem Foto lesen oder Nummer eintippen (Open Food Facts)
- Manuelle Eingabe und gespeicherte Gerichte
- Heutige Einträge nachträglich ändern, Nährwerte zum Namen per KI neu schätzen
- Grund- und Gesamtumsatz nach Mifflin-St Jeor
- Zielbereiche für Kalorien, Eiweiß, Kohlenhydrate und Fett
- Gewichtsverlauf
- Einträge der letzten 14 Tage ansehen (schreibgeschützt, bearbeitbar ist nur der aktuelle Tag)
- Backup exportieren und laden

## Nährwerte eingeben

Nährwerte werden immer **je 100 g bzw. 100 ml** eingetragen, die Menge separat. Die App rechnet um. Beispiel: 42 kcal je 100 ml und 330 ml ergeben rund 139 kcal. Beim Barcode-Scan steht die Menge zunächst auf 100 und muss angepasst werden.

## Installation

1. Dateien über einen Webserver mit HTTPS bereitstellen, z. B. GitHub Pages (Settings → Pages → Deploy from a branch → `main`, `/ (root)`).
2. Adresse in Chrome auf dem Smartphone öffnen.
3. Im Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.

## Einrichtung

Unter **Profil** Alter, Gewicht, Größe, Geschlecht und Aktivität eintragen.

Für die Foto-Auswertung zusätzlich:

| Feld | Beispiel |
|---|---|
| Basis-URL | `https://openrouter.ai/api/v1` |
| API-Key | dein eigener Key |
| Modell | ein Modell, das Bilder verarbeiten kann |

Unterstützt werden Dienste mit OpenAI-kompatibler Schnittstelle, die Anfragen aus dem Browser (CORS) zulassen.

## Datenschutz

- Profil, Einträge und API-Key werden im `localStorage` des Browsers gespeichert.
- Bei der Foto-Auswertung geht das Bild an den eingestellten KI-Anbieter, bei „neu schätzen“ der Name des Lebensmittels.
- Bei der Barcode-Suche geht die Nummer an Open Food Facts.
- Das Backup enthält den API-Key nicht, aber persönliche Daten. Nicht ins Repository einchecken.

## Hinweise

Alle Werte sind Schätzungen, besonders bei der Foto-Auswertung. Die App ersetzt keine ärztliche oder ernährungsfachliche Beratung. Die Berechnung ist für Erwachsene ab 18 Jahren gedacht.

## Drittanbieter

- [ZXing](https://github.com/zxing-js/library) (`zxing.js`), Apache License 2.0, siehe `zxing-LICENSE.txt`
- Produktdaten: [Open Food Facts](https://world.openfoodfacts.org), Open Database License (ODbL)

## Lizenz

Siehe Datei `LICENSE`.
