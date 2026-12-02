# Offene Punkte, nicht verifizierte Annahmen (Stand 03.12.2026)

## Nicht gelöst / nicht prüfbar
1. **Offizielles Format unbekannt.** Dauer, Aufgabenzahl, Punkteverteilung, Bestehensgrenze und Aufgabentypen des Mettingen-Tests konnten nicht aus einer abrufbaren offiziellen Quelle bestätigt werden (die Moodle-Seite war nicht abrufbar; nur Termin und „Aufnahmetest Deutsch online“ wurden im Suchauszug gesehen). Alle Zahlen sind Projektannahmen → `docs/SOURCES.md`.
2. **Herkunft der Inhalte.** Prüfungen 1–2 sind aus früher bereitgestellten Beispielen rekonstruiert (Originale nicht im ZIP, nicht prüfbar); 3–5 sind Eigenentwürfe mit fiktiven Daten.
3. **Audio ↔ Text nicht Wort für Wort geprüft.** In der Testumgebung gab es keine Spracherkennung. Geprüft wurden nur: fehlerfreie Dekodierung, Dauer im Verhältnis zum Skript (Faktor 1,02–1,14 bei 145 Wörtern/min plus Absatzpausen), Anzahl der Pausen = Absätze − 1, Pegel, Stille am Anfang/Ende. Ob jedes Wort richtig gesprochen wird und ob Tempo/Pausen angenehm sind, wurde **nicht abgehört** – bitte mindestens einmal selbst anhören.
4. **`gen_audio.sh` nicht ausgeführt** (nur macOS, nur `bash -n`). Die vorhandenen m4a wurden nicht neu synthetisiert, sondern nur mit ffmpeg gepolstert (Originale gesichert).
5. **Browser:** Getestet wurde nur mit Playwright-Chromium (Linux, headless). **Nicht getestet:** Safari, Firefox, echtes Chrome/Edge, echte iOS/Android-Geräte (Mobil = emulierter 390/320-px-Viewport), Touch-Bedienung, Apple CarPlay o. Ä.
6. **GitHub:** `publish.sh` wurde nur gegen ein lokales Bare-Repository getestet, **nicht** gegen github.com; die `gh`-Zweige (Repo anlegen, Pages aktivieren) und der Workflow `pages.yml` wurden **nie ausgeführt**. Es wurde nichts gepusht.
7. **Barrierefreiheit:** keine Prüfung mit Screenreader (VoiceOver/NVDA) und kein automatisiertes Audit (axe/Lighthouse); Kontraste nicht gemessen.
8. **Sprachliche Qualität:** Aufgaben/Schlüssel wurden von mir (KI) durchgesehen und ein Fehler korrigiert; eine Muttersprachler-/Lehrkraft-Prüfung steht aus.

## Bekannte Einschränkungen
- C-Test: nur eine akzeptierte Lösung pro Lücke (z. B. wären bei „kön[nen]“ auch andere Formen denkbar); Groß-/Kleinschreibung wird ignoriert, Umlaute müssen exakt stimmen.
- C-Tests 1 und 2 (rekonstruiert) weichen bei 3 bzw. 4 Lücken von der Standard-Halbierungsregel ab (absichtlich unverändert).
- Prüfung 2, Aufgabe 6: „fast ein Drittel“ bei 29 % ist Auslegungssache (bewusst nicht geändert).
- Oberfläche gemischt Deutsch/Englisch (Moodle-Look: „Question“, „Flag question“, „Select one“).
- Timer basiert auf der Systemuhr; Änderungen der Geräteuhr beeinflussen die Restzeit. Fortschritt ist pro Browser/Gerät gespeichert, nicht synchronisiert.
- Hörtext 1 greift Gedanken aus bekannten Klimareden auf (frei formuliert, fiktive Sprecherin); falls öffentlich genutzt, ggf. weiter umformulieren.
- Nicht automatisch geprüft: ob Relativpronomen-/Hörfragen eindeutig genau eine richtige Antwort haben (nur manuell durchgesehen).
