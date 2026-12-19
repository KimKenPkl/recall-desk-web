#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:?Set ANDROID_HOME}}"
tools="$sdk/build-tools/34.0.0"
jar="$sdk/platforms/android-34/android.jar"
output="${1:-/tmp/Recall-Desk.apk}"
: "${RECALL_KEYSTORE:?Set the path to the signing keystore}"
: "${RECALL_KEY_PASSWORD:?Set the signing password}"
work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work/assets/web/vendor" "$work/res/drawable-nodpi" "$work/classes" "$work/dex"
cp icon-192.png "$work/res/drawable-nodpi/muc.png"
# Include only tracked web assets, excluding development files and local data.
git ls-files -z | while IFS= read -r -d '' file; do
  case "$file" in
    vendor/*|*.js|*.css|*.svg|*.png|*.webp|*.html|*.xlsx|*.csv|NAWL-NOTICE.txt|manifest.webmanifest)
      case "$file" in */*) [[ "$file" == vendor/* ]] || continue;; esac
      cp "$file" "$work/assets/web/$file";;
  esac
done
for file in anki-worker.js vendor/fzstd-0.1.1.js vendor/fflate.js vendor/sql-wasm.js vendor/sql-wasm.wasm; do
  if [[ ! -f "$work/assets/web/$file" ]]; then
    echo "Anki import asset is missing from the bundle: $file. Stage this file before building." >&2
    exit 1
  fi
done
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml -A "$work/assets" "$work/res.zip" -o "$work/base.apk"
javac --release 8 -cp "$jar" -d "$work/classes" android/MainActivity.java
(cd "$work/classes"; jar cf "$work/classes.jar" .)
"$tools/d8" --lib "$jar" --min-api 26 --output "$work/dex" "$work/classes.jar"
(cd "$work/dex"; zip -q "$work/base.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
"$tools/apksigner" sign --ks "$RECALL_KEYSTORE" --ks-key-alias recall --ks-pass env:RECALL_KEY_PASSWORD --out "$output" "$work/aligned.apk"
"$tools/apksigner" verify --verbose "$output"
"$tools/aapt2" dump badging "$output" | grep -E '^(package|sdkVersion|targetSdkVersion|launchable-activity):'
