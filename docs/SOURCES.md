# Quellen, Belege und Annahmen (Stand: 03.12.2026)

Dieses Dokument trennt strikt: **(A) offiziell bestätigt**, **(B) Dritt-/Erfahrungsquellen**, **(C) Annahmen dieses Projekts**.
Es wurde **keine** offizielle Beschreibung von Dauer, Aufgabenzahl, Punkteverteilung oder Bestehensgrenze des Mettingen-Aufnahmetests gefunden.

## A. Offiziell (Studienkolleg Mettingen)
| Aussage | Beleg | Einschränkung |
|---|---|---|
| Wer das Studienkolleg Mettingen besuchen möchte, muss zuerst den **„AUFNAHMETEST DEUTSCH“** ablegen; er läuft **online über die Moodle-Seite** (Kurs „ONLINE – Aufnahmeprüfung Deutsch SoSe 2027“). | Suchergebnis-Auszug der offiziellen Seite `aufnahme.studienkolleg-mettingen.de` | Die Seite selbst war für das Recherche-Werkzeug **nicht abrufbar** (robots.txt/Zugriff). Nur der Auszug wurde gesehen. |
| **Nächster Termin: Samstag, 05.12.2026, 10:00 Uhr.** | derselbe Auszug | Bitte direkt auf der offiziellen Seite prüfen. |

## B. Dritt- und Erfahrungsquellen (nicht offiziell, teils veraltet)
- `studienkollegs-in.de/mettingen` (Seite nennt Termin 11.06.2022 → **veraltet**): sprachlicher Teil = Hörverständnis, Leseverstehen, Textproduktion. Passt **nicht** zu der hier simulierten Struktur (Grafik / Relativpronomen / C-Test / Hören) – ein Hinweis, dass sich das Format geändert haben kann oder die Quelle ungenau ist.
- StuWoLi-Sammlung (`stuwoli.de`): führt Mettingen als „G/M/T/W, Online German; possible subject tests“ – sekundär, ohne Details.
- Allgemein (andere Kollegs, **nicht** auf Mettingen übertragbar): C-Test und Satzbau/Grammatik, Hörverstehen und Leseverstehen sind übliche Bausteine; Dauern reichen von 25 min (Marburg) über 40 min (KIT onSET) und 50 min (München, Deutsch) bis 90 min (TU Freiberg, Beispieltest). Jedes Kolleg gestaltet seinen Test selbst.

## C. Annahmen dieses Projekts (NICHT offiziell)
1. **Struktur** „10 Grafik-Aussagen (wahr/falsch) + 10 Relativpronomen + 1 C-Test mit 40 Lücken + 10 Hörverstehen-Fragen = 31 Items“ stammt aus den vom Projektinhaber früher bereitgestellten, rekonstruierten Prüfungsbeispielen (Kandidatenberichte/Screenshots, **nicht im ZIP**). Von mir **nicht verifizierbar**.
2. **Zeit 90 Minuten** – Annahme, im Prüfungsmodus frei einstellbar (5–240 min).
3. **Punkte:** je Item 2 Punkte, C-Test 1 Punkt/Lücke (gesamt 100) – Annahme. Mehrfachauswahl: anteilig `max(0,(richtig−falsch)/Anzahl richtiger)·2` – Annahme. C-Test: exakte Übereinstimmung, Groß-/Kleinschreibung egal – Annahme.
4. **Bestehensgrenze:** keine; das Ergebnis ist Rohpunktzahl, keine Umrechnung.
5. **Inhalte:** Prüfung 1 und 2 sind aus Beispielen rekonstruiert (Prüfung 2: Diagramm teils nach Our-World-in-Data-Zahlen ergänzt); Prüfungen 3–5 sind **Eigenentwürfe mit fiktiven Daten** (in den Diagrammen so gekennzeichnet). Alle Hörtexte sind **eigene** Texte mit fiktiven Sprecher:innen.
6. **Audio:** synthetische Sprache (macOS-Stimme „Anna“), keine offizielle Prüfungsaufnahme.

## D. Konkrete fachliche Korrekturen in dieser Version
- Prüfung 1, Aufgabe 12 („Stürme, durch ____ Schäden entstehen …“): Lösungsschlüssel war *deren* – korrekt ist **die** (Präposition *durch* + Akkusativ Plural; *Schäden* ist Subjekt). Korrigiert.
- Prüfung 1, Aufgabe 17: „…bedroht **werden**“ → „bedroht **wird**“ (Kongruenz mit *Leben*).
- C-Tests 3–5 waren unregelmäßig gebaut (benachbarte Lücken, inkonsistente Wort-Hälften). Sie wurden mit `tools/ctest.js` nach dem Standardverfahren neu erzeugt (erster Satz intakt, jedes zweite Wort, die zweite Hälfte = ⌊n/2⌋ Buchstaben fehlt, 40 Lücken). C-Tests 1 und 2 (rekonstruiert) blieben unverändert; 3 bzw. 4 Lücken weichen dort von der Standardregel ab (siehe `node tests/validate.js`).
