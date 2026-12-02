#!/bin/bash
# Signs the built app with this Mac's own Bandwagon certificate (scripts/make-signing.sh makes it), the way JOB SYSTEM
# does: so macOS knows every new build as the same app and keeps what it allowed. Ad hoc when there is no certificate.
#   scripts/sign-app.sh "<path to Bandwagon.app>"
set -euo pipefail
APP="$1"
SIGNING="$HOME/Library/Application Support/Bandwagon Signing"
KEYCHAIN="$SIGNING/signing.keychain-db"
NAME="Bandwagon Local Signing"
if [ ! -f "$KEYCHAIN" ] || [ ! -f "$SIGNING/password" ]; then
  codesign --force --deep --sign - "$APP" 2>/dev/null
  echo "signed: ad hoc"
  exit 0
fi
# codesign only finds a certificate in the keychains the Mac searches: add this one for the moment, then put the list back.
BEFORE=()
while IFS= read -r line; do BEFORE+=("$line"); done < <(security list-keychains -d user | sed -E 's/^ *"//; s/"$//')
trap 'security list-keychains -d user -s "${BEFORE[@]}"' EXIT
security unlock-keychain -p "$(cat "$SIGNING/password")" "$KEYCHAIN"
security list-keychains -d user -s "${BEFORE[@]}" "$KEYCHAIN"
if ! codesign --force --deep --keychain "$KEYCHAIN" --sign "$NAME" "$APP" 2>/dev/null; then
  codesign --force --deep --sign - "$APP" 2>/dev/null
  echo "signed: ad hoc (the certificate could not be used)"
  exit 0
fi
echo "signed: $NAME"
