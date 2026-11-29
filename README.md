# Mission Tabellencheck Version 2

Eine vollständig eigenständige Einzelanwendung für Auszubildende im zweiten Ausbildungsjahr Lagerlogistik. Läuft auf GitHub Pages ohne Backend, Datenbank oder Anmeldung.

## Funktionen

- 44 Standardaufgaben auf drei Niveaus und 15 Tabellen bzw. Tabellenauszüge.
- Antippbarer Begriffshelfer, Tabellenleselineal und kostenlose Tippkarten.
- Schnellfeuer: vier Fragen mit je 45 Sekunden, +5 Punkte je richtiger Antwort.
- Schätzduell: zwei Fragen mit je 60 Sekunden, Tabelle erst nach Abgabe. Bis 10 Prozent Abweichung +10, bis 25 Prozent +5 Punkte.
- Booster: 0, 5, 10 oder 20 Punkte vor einer unbekannten Frage setzen, höchstens den vorhandenen Stand. 90 Sekunden Antwortzeit.
- Risikorunde: ohne Einsatz üben, die Hälfte oder alle bisherigen Punkte setzen. Richtige Antwort gewinnt den Einsatz, falsche oder verspätete verliert ihn. 90 Sekunden Antwortzeit.
- Persönliche große Punkteanzeige zum handschriftlichen Tafelvergleich.
- Zweitseitiges druckbares Notizbuch mit klaren Papieraufträgen.

Jeder normale gewertete Auftrag zählt einmal +10 Punkte. Start- und Abschlusscheck sind ungewertet. Jede Bonusrunde zählt einmal pro Spiel. Bei Punktverlust bleiben gelöste Fachaufträge erhalten. Während einer laufenden Bonusrunde sind andere Aufträge gesperrt. Nach Abgabe kann die Lösung gelesen und die nächste Frage selbst gestartet werden.

## Veröffentlichung auf GitHub Pages

1. ZIP entpacken, Ordner `tabellencheck-github` öffnen.
2. Auf GitHub ein öffentliches Repository namens `tabellencheck` erstellen.
3. Über **Add file → Upload files** den gesamten Inhalt des entpackten Ordners hochladen. Im Repository liegen `README.md`, `package.json`, `src` und `docs` direkt oben, ohne zusätzlichen äußeren Ordner.
4. **Commit changes** auf Branch `main`.
5. Unter **Settings → Pages** die Quelle **Deploy from a branch** wählen.
6. **main** und **/docs** auswählen, speichern und nach erfolgreicher Veröffentlichung **Visit site** öffnen.

Die fertigen Webdateien sind enthalten. Keine Installation und kein Build für diese Erstveröffentlichung notwendig. Wenn du Version 1 ersetzt, entferne die alten Ordner `backend` sowie alte `config.js`-Dateien aus dem Repository. Der neue Code verwendet kein Backend mehr. Veröffentliche den vollständigen neuen `docs`-Ordner.

## Verwendung im Unterricht

24 Lernende spielen einzeln am eigenen Handy, Tablet oder PC. Auf der Startseite Vorname oder Kürzel eingeben. Alle verwenden während der Stunde dasselbe Gerät und denselben Browser.

An der Tafel eine Tabelle vorbereiten:

| Kürzel | Nach Schnellfeuer | Nach Schätzduell | Nach Risiko | Endstand |
|---|---|---|---|---|
| ... | ... | ... | ... | ... |

Die Lernenden öffnen **Punkte** und übertragen den groß dargestellten Wert zu den vereinbarten Zeitpunkten selbst. Es gibt kein Online-Leaderboard. Verglichen werden spielerische Punktestände, keine Noten. Risiko und frei gewählte Aufgaben beeinflussen die Vergleichswerte.

Spielablauf: 8 Minuten Startcheck; 12 Minuten Tutorial/Arcade; 6 Minuten Schnellfeuer; 16 Minuten Detektive; 6 Minuten Schätzen; 18 Minuten Auftragsbörse mit Booster; 5 Minuten Risiko; 10 Minuten Fachfinale; 9 Minuten Abschlusscheck und Rückblick. Die Phasenwahl ist frei; die Lehrkraft sagt die Wechsel an.

Papierpflicht: vier Start- und vier Abschlussantworten, ein Suchweg, eine Fehleranalyse, die Versandentscheidung sowie Merksatz und Übungsziel. Während der Bonusrunden keine Mitschrift. Unter **Spielplan → Notizbuch drucken** pro Person ein Exemplar ausgeben.

## Speichern und Grenzen

Der Stand wird unter `tabellencheck-solo-v2` nur im lokalen Browser gespeichert. Kein Upload persönlicher Angaben, keine gemeinsame Datenbank, kein Wechsel zwischen Geräten. Beim Löschen der Browserdaten geht der Stand verloren. Im privaten Browsermodus kann das Speichern eingeschränkt sein; die Anwendung zeigt einen Schreibfehler an. Öffne nur einen Tab pro Person.

Timer nutzen gespeicherte Zeitpunkte; beim Neuladen oder Verlassen läuft die Zeit weiter. Unbestätigte Einsätze werden nach 30 Sekunden automatisch mit 0 Punkten gestartet. Eine beim Ablauf noch unbeantwortete Risikofrage gilt als falsch. Eine Runde lässt sich nicht durch einfaches Neuladen wiederholen.

Die Anwendung ist ein Lernspiel auf Vertrauensbasis. Browserdaten und Geräteuhr lassen sich technisch verändern; der Tafelstand ist kein manipulationssicherer Leistungsnachweis. Ein bewusst bestätigtes neues Spiel setzt den persönlichen Stand vollständig zurück. Beginnt für faire Vergleiche gemeinsam mit 0 Punkten.

## Quellcode ändern

Node.js 22.13 oder neuer installieren. Dann im Projektordner:

```bash
npm ci
npm run dev
```

Wichtige Dateien:
- `src/Game.tsx`: Einzelspiel, Rundenoberflächen, Score und Notizbuch.
- `src/engine.ts`: Punkte, Timerzustände, Einsätze und Einmalwertung.
- `src/game-data.ts`: Standardaufgaben und Tabellen.
- `src/round-data.ts`: Fragenpools für die Sonderrunden.
- `src/style.css`: Gestaltung, mobile Ansichten und Drucklayout.
- `tests/engine.test.ts`: automatisierte Prüfungen der Spielregeln.

Nach Änderungen:

```bash
npm test
npm run build
```

Der Build ersetzt `docs` durch die neue veröffentlichbare Fassung. Geänderten Quellcode und den vollständigen neuen `docs`-Ordner auf GitHub committen. Nur `src` hochzuladen aktualisiert die veröffentlichte Webseite nicht.

## Prüfung

13 automatisierte Tests prüfen unter anderem Einmalwertung, Schätzgrenzen, Booster, halben und vollen Einsatz, Verlust bei Zeitablauf, 0 Punkte, ungerade Punktestände und vier Schnellfeuerfragen. TypeScript und Produktionsbuild werden ebenfalls geprüft.

Historische bzw. exemplarische Unterrichtstarife, keine aktuellen Versandangebote. Alltagsdaten sind fiktive Übungsdaten.
