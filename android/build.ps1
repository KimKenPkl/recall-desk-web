param(
  [Parameter(Mandatory)][string]$AndroidJar,
  [Parameter(Mandatory)][string]$BuildTools,
  [Parameter(Mandatory)][string]$Java,
  [string]$CompilerJar,
  [Parameter(Mandatory)][string]$Output
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
if (!$env:RECALL_KEYSTORE -or !$env:RECALL_KEY_PASSWORD) { throw 'Set RECALL_KEYSTORE and RECALL_KEY_PASSWORD.' }
$AndroidJar = (Resolve-Path $AndroidJar).Path
$BuildTools = (Resolve-Path $BuildTools).Path
if ($CompilerJar) { $CompilerJar = (Resolve-Path $CompilerJar).Path }
$Output = [IO.Path]::GetFullPath($Output)
$work = Join-Path ([IO.Path]::GetTempPath()) ("recall-apk-" + [guid]::NewGuid().ToString('N'))
Push-Location "$PSScriptRoot/.."
try {
  New-Item -ItemType Directory -Path "$work/assets/web/vendor","$work/res/drawable-nodpi","$work/classes","$work/dex" | Out-Null
  Copy-Item icon-192.png "$work/res/drawable-nodpi/muc.png"
  foreach ($file in (git ls-files)) {
    if ($file -match '^vendor/[^/]+$|^[^/]+\.(js|css|svg|png|webp|html|xlsx|csv|webmanifest)$|^NAWL-NOTICE\.txt$') {
      Copy-Item -LiteralPath $file -Destination "$work/assets/web/$file"
    }
  }
  foreach ($file in 'anki-worker.js','vendor/fzstd-0.1.1.js','vendor/fflate.js','vendor/sql-wasm.js','vendor/sql-wasm.wasm') {
    if (!(Test-Path -LiteralPath "$work/assets/web/$file")) {
      throw "Anki import asset is missing from the bundle: $file. Stage this file before building."
    }
  }
  & "$BuildTools/aapt2.exe" compile --dir "$work/res" -o "$work/res.zip"
  & "$BuildTools/aapt2.exe" link -I $AndroidJar --manifest android/AndroidManifest.xml -A "$work/assets" "$work/res.zip" -o "$work/base.apk"
  if ($CompilerJar) {
    & $Java -jar $CompilerJar -8 -proc:none -encoding UTF-8 -classpath $AndroidJar -d "$work/classes" android/MainActivity.java
  } else {
    $javacName = if ($IsWindows) { 'javac.exe' } else { 'javac' }
    $javac = Join-Path (Split-Path (Get-Command $Java).Source) $javacName
    & $javac --release 8 -encoding UTF-8 -proc:none -classpath $AndroidJar -d "$work/classes" android/MainActivity.java
  }
  python -c "import shutil,sys; shutil.make_archive(sys.argv[1], 'zip', sys.argv[2])" "$work/classes" "$work/classes"
  Move-Item "$work/classes.zip" "$work/classes.jar"
  & $Java -cp "$BuildTools/lib/d8.jar" com.android.tools.r8.D8 --lib $AndroidJar --min-api 26 --output "$work/dex" "$work/classes.jar"
  python -c "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1], 'a'); z.write(sys.argv[2], 'classes.dex', zipfile.ZIP_DEFLATED); z.close()" "$work/base.apk" "$work/dex/classes.dex"
  & "$BuildTools/zipalign.exe" -f 4 "$work/base.apk" "$work/aligned.apk"
  & $Java -jar "$BuildTools/lib/apksigner.jar" sign --ks $env:RECALL_KEYSTORE --ks-key-alias recall --ks-pass env:RECALL_KEY_PASSWORD --out $Output "$work/aligned.apk"
  & $Java -jar "$BuildTools/lib/apksigner.jar" verify --verbose $Output
  & "$BuildTools/aapt2.exe" dump badging $Output | Select-String '^(package|sdkVersion|targetSdkVersion|launchable-activity):'
} finally {
  Pop-Location
  if (Test-Path $work) { Remove-Item -LiteralPath $work -Recurse -Force }
}
