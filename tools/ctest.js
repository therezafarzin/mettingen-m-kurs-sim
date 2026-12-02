#!/usr/bin/env node
// C-Test-Generator (Standardverfahren nach Klein-Braley/Raatz): erster Satz bleibt intakt;
// danach wird bei jedem zweiten Wort die zweite Worthälfte getilgt (bei ungerader Buchstabenzahl
// wird die kleinere Hälfte getilgt, d.h. floor(n/2) Buchstaben). Einbuchstabige Wörter werden gezählt, aber nicht beschädigt.
// Nutzung: node tools/ctest.js "Text ..." [Anzahl Lücken=40]   → gibt den Text in [Klammer]-Notation aus.
function ctest(text, gaps = 40) {
  const m = text.match(/^(.*?[.!?])\s+(.*)$/s); if (!m) throw new Error('kein zweiter Satz');
  const words = m[2].split(/\s+/); let n = 0;
  const out = words.map((w, k) => {
    if (k % 2 !== 1 || n >= gaps) return w;
    const mm = w.match(/^([„“"]*)([A-Za-zÄÖÜäöüß]+)([.,;:!?„“"]*)$/); if (!mm) return w;
    const L = mm[2]; if (L.length < 2) return w;
    const del = Math.floor(L.length / 2), keep = L.length - del; n++;
    return mm[1] + L.slice(0, keep) + '[' + L.slice(keep) + ']' + mm[3];
  });
  return { text: m[1] + ' ' + out.join(' '), gaps: n, wordsAfterFirst: words.length };
}
module.exports = { ctest };
if (require.main === module) { const r = ctest(process.argv[2], +process.argv[3] || 40); console.error('gaps:', r.gaps); console.log(r.text); }
