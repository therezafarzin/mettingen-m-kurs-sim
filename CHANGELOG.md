# Changelog (Version „final“, 03.12.2026)
## Behoben
- **Audio brach beim Beantworten ab:** jede Antwort löste `render()` aus und zerstörte das `<audio>`-Element. Jetzt bleibt das Element erhalten (Wiedergabe läuft beim Beantworten/Navigieren weiter, pausiert beim Verlassen des Hörabschnitts).
- **Lösungsschlüssel Prüfung 1, Aufgabe 12** (deren → die) und Kongruenzfehler in Aufgabe 17.
- **C-Tests 3–5** nach Standardverfahren neu erzeugt (`tools/ctest.js`); Prüfungen tragen `rev:2`, alter gespeicherter Fortschritt dieser Prüfungen wird verworfen (sonst passten Antworten nicht zu den neuen Lücken).
- „Prüfung abgeben“ zählte im Wiederholungsmodus unbeantwortete Fragen der *gesamten* Prüfung; verbrauchte Zeit wird bei Ablauf auf das Zeitlimit begrenzt.
- Zeit-Eingabe wird auf 5–240 min begrenzt.
## Verbessert
- Barrierefreiheit: Navigation/Markieren/„Clear“ sind echte Buttons (Tastatur, Screenreader-Labels, `aria-current`), sichtbarer Fokus, Escape/Button schließt die Grafik-Vergrößerung, Diagramm mit Textalternative, Timer mit `role="timer"`.
- Fehlerbehandlung Audio: unterscheidet „fehlt/nicht unterstützt“ und sonstige Ladefehler; Hinweis „synthetische Übungsaufnahme“.
- Speicher nicht verfügbar → sichtbare Warnung. Favicon, Meta-Description, `<noscript>`.
- Audio: 0,5 s Stille am Anfang, 1,2 s am Ende, −1,5 dB (Originale in `audio/original-backup/`).
- `pages.yml`: aktuelle Action-Versionen, Tests vor dem Deploy, nur Website-Dateien veröffentlicht.
- `publish.sh`: Trockenlauf als Standard, vollständige Vorab-Prüfungen, Bestätigung „JA“, nie `--force`.
- `gen_audio.sh`: Stille am Anfang/Ende, automatisches Backup.
## Neu
`tools/serve.py` (Range-fähig), `tools/ctest.js`, `docs/SOURCES.md`, erweiterte Tests (59 Browser-Prüfungen), `KNOWN_ISSUES.md`, `CHECKSUMS.sha256`.
