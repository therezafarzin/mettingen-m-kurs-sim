#!/usr/bin/env bash
# Sicheres Veröffentlichen auf GitHub Pages (macOS).
#   ./publish.sh          → NUR PRÜFEN (Trockenlauf). Es wird nichts committet, gepusht oder angelegt.
#   ./publish.sh --push   → prüft, zeigt eine Zusammenfassung und fragt: nur nach Eingabe von  JA  wird committet und gepusht.
# Bei jedem Problem bricht das Skript ab (Exit-Code ≠ 0).  Es werden keine Zugangsdaten gespeichert oder verändert.
set -uo pipefail
cd "$(dirname "$0")"
BRANCH="${BRANCH:-main}"; REPO_NAME="${REPO_NAME:-mettingen-m-kurs-sim}"; PUSH=0
[ "${1:-}" = "--push" ] && PUSH=1
die(){ echo "❌ $*" >&2; exit 1; }; ok(){ echo "✅ $*"; }; info(){ echo "ℹ️  $*"; }
echo "== Mettingen-Sim: Veröffentlichungs-Check ($( [ $PUSH = 1 ] && echo 'PUSH-Modus' || echo 'Trockenlauf – es wird nichts veröffentlicht'))"

# 1) Werkzeuge
command -v git >/dev/null || die "git fehlt  →  xcode-select --install   (oder: brew install git)"
ok "git $(git --version | awk '{print $3}')"
HAVE_GH=0; command -v gh >/dev/null && HAVE_GH=1 || info "gh (GitHub CLI) nicht installiert – nur nötig, um ein neues Repo anzulegen (brew install gh)."

# 2) Pflichtdateien
for f in index.html exams/common.js exams/exam0{1,2,3,4,5}.js audio/exam0{1,2,3,4,5}.m4a .github/workflows/pages.yml; do [ -s "$f" ] || die "Pflichtdatei fehlt/leer: $f"; done
ok "Alle Pflichtdateien vorhanden (index.html, 5 Prüfungen, 5 Audiodateien, Workflow)"

# 3) Tests (falls Node vorhanden)
if command -v node >/dev/null; then node tests/validate.js >/dev/null && node tests/scoring.js >/dev/null || die "Tests fehlgeschlagen (node tests/validate.js / scoring.js)"; ok "Inhalts- und Scoring-Tests bestanden"; else info "node nicht gefunden – Tests übersprungen (brew install node)."; fi

# 4) Geheimnis-Scan (Textdateien, ohne Audio/.git)
if grep -rIEn --exclude-dir=.git --exclude-dir=node_modules --exclude=publish.sh '(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|gho_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(password|passwd|secret|api[_-]?key|token)[[:space:]]*[:=][[:space:]]*["'"'"'][^"'"'"']{8,})' . ; then die "Mögliches Geheimnis gefunden (siehe oben). Entfernen und erneut starten."; fi
ok "Kein Token/Passwort in den Dateien gefunden"
big="$(find . -path ./.git -prune -o -path ./audio/original-backup -prune -o -type f -size +25M -print)"; [ -z "$big" ] || die "Datei(en) über 25 MB: $big"

# 5) Git-Zustand
if [ -d .git ]; then
  cur="$(git symbolic-ref --short -q HEAD || true)"; [ -n "$cur" ] || die "Detached HEAD – bitte auf Branch '$BRANCH' wechseln."
  [ "$cur" = "$BRANCH" ] || die "Aktueller Branch ist '$cur', erwartet '$BRANCH' (Workflow läuft nur bei Push auf $BRANCH). Mit BRANCH=$cur ./publish.sh überschreiben, falls gewollt."
  ok "Git-Repo, Branch: $cur"
  [ -f .git/MERGE_HEAD ] || [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ] && die "Merge/Rebase läuft noch – zuerst abschließen."
  CHANGES="$(git status --porcelain | wc -l | tr -d ' ')"; echo "   Änderungen im Arbeitsverzeichnis: $CHANGES"; git status --short | head -20
else
  info "Noch kein Git-Repository (wird im PUSH-Modus nach Bestätigung mit 'git init -b $BRANCH' angelegt)."; CHANGES="neu"; cur="$BRANCH"
fi
REMOTE=""; if [ -d .git ] && git remote get-url origin >/dev/null 2>&1; then
  REMOTE="$(git remote get-url origin)"; ok "Remote origin: $REMOTE"
  case "$REMOTE" in *@*:*|https://*github.com*|git@github.com*) : ;; *) info "Remote ist nicht GitHub ($REMOTE).";; esac
  git ls-remote origin >/dev/null 2>&1 || die "Remote nicht erreichbar oder keine Rechte (Netzwerk/Login prüfen: gh auth status)."
  if git ls-remote --exit-code --heads origin "$BRANCH" >/dev/null 2>&1; then
    git fetch -q origin "$BRANCH" || die "git fetch fehlgeschlagen"
    if git rev-parse HEAD >/dev/null 2>&1; then
      behind="$(git rev-list --count HEAD..origin/$BRANCH)"; [ "$behind" = 0 ] || die "Remote hat $behind neue Commit(s). Erst 'git pull --rebase origin $BRANCH' ausführen."
    fi
    ok "Lokaler Stand ist nicht hinter origin/$BRANCH"
  else info "origin hat noch keinen Branch '$BRANCH' (erster Push)."; fi
else
  info "Kein Remote 'origin' konfiguriert."
  [ $PUSH = 1 ] || echo "   Zum Anlegen:  ./publish.sh --push  (benötigt gh: brew install gh && gh auth login)"
fi

if [ $PUSH = 0 ]; then echo; echo "== Trockenlauf beendet. Nichts wurde verändert. Zum Veröffentlichen:  ./publish.sh --push"; exit 0; fi

# ---- PUSH-Modus ----
if [ -z "$REMOTE" ]; then
  [ $HAVE_GH = 1 ] || die "Kein Remote und gh fehlt. Entweder 'brew install gh && gh auth login' oder manuell: git remote add origin https://github.com/DEIN-NAME/$REPO_NAME.git"
  gh auth status >/dev/null 2>&1 || die "Nicht bei GitHub angemeldet →  gh auth login"
fi
echo; echo "ZUSAMMENFASSUNG: Branch=$BRANCH  Remote=${REMOTE:-'NEU: öffentliches Repo "'"$REPO_NAME"'" unter deinem GitHub-Konto'}  Änderungen=$CHANGES"
echo "Achtung: GitHub Pages (kostenlos) macht den Inhalt öffentlich im Internet."
read -r -p "Zum Fortfahren exakt  JA  eingeben: " a; [ "$a" = "JA" ] || die "Abgebrochen – nichts wurde veröffentlicht."
[ -d .git ] || git init -q -b "$BRANCH" || die "git init fehlgeschlagen"
git rev-parse HEAD >/dev/null 2>&1 || git checkout -q -B "$BRANCH"
# Lokale Identität nur setzen, wenn keine existiert (keine globale Änderung)
git config user.name >/dev/null || git config --local user.name "${GIT_AUTHOR_NAME:-mettingen-sim}"
git config user.email >/dev/null || git config --local user.email "${GIT_AUTHOR_EMAIL:-mettingen-sim@users.noreply.github.com}"
git add -A
if git diff --cached --quiet; then info "Keine neuen Änderungen zu committen."; else git commit -q -m "Update $(date '+%Y-%m-%d %H:%M')" || die "Commit fehlgeschlagen"; ok "Commit erstellt"; fi
if [ -z "$REMOTE" ]; then gh repo create "$REPO_NAME" --public --source=. --remote=origin || die "Repo-Erstellung fehlgeschlagen"; fi
git push -u origin "$BRANCH" || die "Push fehlgeschlagen (nichts überschrieben, kein --force verwendet)."
ok "Push erfolgt"
if [ $HAVE_GH = 1 ]; then
  SLUG="$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/dev/null || true)"
  if [ -n "$SLUG" ]; then
    gh api -X POST "repos/$SLUG/pages" -f build_type=workflow >/dev/null 2>&1 || gh api -X PUT "repos/$SLUG/pages" -f build_type=workflow >/dev/null 2>&1 || info "Pages-Quelle bitte manuell setzen: Settings ▸ Pages ▸ Source = GitHub Actions"
    echo "🌐 https://${SLUG%%/*}.github.io/${SLUG##*/}/   (Workflow-Status: gh run list -L 1)"
  fi
else info "Pages aktivieren: Repo ▸ Settings ▸ Pages ▸ Source = GitHub Actions. URL: https://DEIN-NAME.github.io/$REPO_NAME/"; fi
