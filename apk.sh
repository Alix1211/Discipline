#!/bin/sh
# dist/gaia_training_customer01.html 을 안드로이드 앱(APK)으로 감싼다 (Capacitor, 디버그 서명 = 바로 설치 가능)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$ROOT/apk" && mkdir -p "$ROOT/apk/www" && cd "$ROOT/apk"
cp "$ROOT/dist/gaia_training_customer01.html" www/index.html
cat > package.json <<'J'
{"name":"gaia-discipline","version":"1.0.0","private":true}
J
npm i --no-audit --no-fund @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6
cat > capacitor.config.json <<'J'
{"appId":"com.gaia.discipline","appName":"조교","webDir":"www","android":{"allowMixedContent":true}}
J
npx cap add android
npx cap sync android
M=android/app/src/main/AndroidManifest.xml
sed -i 's#<activity#<activity android:screenOrientation="portrait"#' "$M"
cd android && ./gradlew --no-daemon assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk "$ROOT/dist/gaia_training.apk"
echo "APK 완료: dist/gaia_training.apk"
