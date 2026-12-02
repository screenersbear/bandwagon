#!/bin/bash
# STKRS (first called Bandwagon): puts the engine and the screens in place, makes sure the notes folder is a private copy of his
# bandwagon-scraps repo, and builds the app into Applications. Double-click this file, or let App Hub run it (it does,
# by itself, whenever a change is merged). Run it again any time: it only changes what changed. Nothing is paid for, and
# his notes never go anywhere but his own private repo.
set -e
cd "$(dirname "$0")"
REPO="$(pwd)"
APP="/Applications/STKRS.app"
OLD_APP="/Applications/Bandwagon.app" # the name before STKRS (2026-12-02): taken away once STKRS.app is in place
SUPPORT="$HOME/Library/Application Support/bandwagon"
NOTES="$HOME/Documents/Bandwagon" # the notes keep their folder and repo names; only what he sees is called STKRS
NOTES_REPO="screenersbear/bandwagon-scraps"
export PATH="$HOME/.local/node/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
# Stops STKRS for its update: the app (it only quits from its menu bar otherwise), its old name, and its engine.
stop_app() { pkill -x STKRS 2>/dev/null || true; pkill -x Bandwagon 2>/dev/null || true; pkill -f "bandwagon/app/bin/bandwagon-engine.mjs" 2>/dev/null || true; sleep 2; }
say() { printf "\n\033[1m%s\033[0m\n" "$1"; }

say "[1 of 4] Checking the tools"
command -v swiftc >/dev/null || { echo "Apple's Command Line Tools are missing. Run: xcode-select --install"; exit 1; }
command -v node >/dev/null || { echo "Node is missing. Install it with: brew install node"; exit 1; }
node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' || { echo "Node 22 or newer is needed. Nothing was changed."; exit 1; }
command -v git >/dev/null || { echo "git is missing. Run: xcode-select --install"; exit 1; }

say "[2 of 4] The notes folder ($NOTES)"
# git signs in to GitHub through gh, so the private notes repo needs no password here.
if command -v gh >/dev/null && gh auth status >/dev/null 2>&1; then gh auth setup-git >/dev/null 2>&1 || true; fi
URL="https://github.com/$NOTES_REPO.git"
if [ -d "$NOTES/.git" ]; then
  echo "Already a private copy of $NOTES_REPO."
elif [ -d "$NOTES" ]; then
  # Scraps written before sync was set up: keep every one, and join them to the repo (they go up on the next beat).
  echo "Joining the scraps already here to $NOTES_REPO."
  git -C "$NOTES" init -q -b main
  git -C "$NOTES" remote add origin "$URL"
  if git -C "$NOTES" fetch -q origin main; then git -C "$NOTES" reset -q origin/main; else echo "Could not reach GitHub: scraps stay here and sync once Setup runs again online."; fi
else
  git clone -q "$URL" "$NOTES" || { mkdir -p "$NOTES/scraps"; echo "Could not reach $NOTES_REPO: scraps stay on this Mac until Setup runs again online."; }
fi
mkdir -p "$NOTES/scraps"

say "[3 of 4] Updating the engine and the screens"
# They live outside the app, so updating them never changes the app itself and macOS keeps what it allowed it.
mkdir -p "$SUPPORT/app"
for part in bin engine ui; do rsync -a --delete "$REPO/$part/" "$SUPPORT/app/$part/"; done
cp "$REPO/package.json" "$SUPPORT/app/package.json"

say "[4 of 4] Checking the app itself"
STAMP="$(cat "$REPO"/mac/*.swift "$REPO/mac/Info.plist" | shasum -a 256 | cut -d' ' -f1)"
WAS_OPEN=0
pgrep -f "$APP/Contents/MacOS/STKRS" >/dev/null && WAS_OPEN=1
pgrep -f "$OLD_APP/Contents/MacOS/Bandwagon" >/dev/null && WAS_OPEN=1
SIGNING="$HOME/Library/Application Support/Bandwagon Signing"
bash "$REPO/scripts/make-signing.sh" >/dev/null 2>&1 || true
SIGN="-"
if [ -f "$SIGNING/signing.keychain-db" ] && [ -f "$SIGNING/password" ]; then
  security unlock-keychain -p "$(cat "$SIGNING/password")" "$SIGNING/signing.keychain-db" 2>/dev/null \
    && security find-identity -p codesigning "$SIGNING/signing.keychain-db" | grep -q '"Bandwagon Local Signing"' && SIGN="Bandwagon Local Signing"
fi
ADHOC=0
[ "$SIGN" != "-" ] && codesign -dv "$APP" 2>&1 | grep -q "Signature=adhoc" && ADHOC=1
if [ "$ADHOC" = 0 ] && [ "$(cat "$APP/Contents/Resources/shell-stamp" 2>/dev/null)" = "$STAMP" ]; then
  echo "The app is up to date."
  # Only the engine or the screens changed: restart the app on them.
  if [ "$WAS_OPEN" = 1 ]; then stop_app; fi
else
  echo "Building the app."
  BUILD="$(mktemp -d)"
  NEW="$BUILD/STKRS.app"
  mkdir -p "$NEW/Contents/MacOS" "$NEW/Contents/Resources"
  swiftc -O -swift-version 5 "$REPO"/mac/*.swift -framework AppKit -framework WebKit -framework ServiceManagement -framework Carbon \
    -o "$NEW/Contents/MacOS/STKRS"
  "$NEW/Contents/MacOS/STKRS" --make-icon "$BUILD/STKRS.iconset"
  iconutil -c icns "$BUILD/STKRS.iconset" -o "$NEW/Contents/Resources/STKRS.icns"
  cp "$REPO/mac/Info.plist" "$NEW/Contents/Info.plist"
  echo "$STAMP" > "$NEW/Contents/Resources/shell-stamp"
  bash "$REPO/scripts/sign-app.sh" "$NEW"
  if [ "$WAS_OPEN" = 1 ]; then stop_app; fi
  rm -rf "$APP"
  mv "$NEW" "$APP"
  rm -rf "$BUILD"
fi
if [ -d "$OLD_APP" ]; then
  echo "Taking away the old Bandwagon app (it is STKRS now)."
  stop_app
  rm -rf "$OLD_APP"
fi

say "Done. Opening STKRS."
open -g "$APP"
