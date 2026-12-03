#!/bin/sh
# dist/gaia_training_customer01.html 을 안드로이드 앱(APK)으로 감싼다 (Capacitor, 디버그 서명 = 바로 설치 가능)
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$ROOT/apk" && mkdir -p "$ROOT/apk/www" && cd "$ROOT/apk"
cp "$ROOT/dist/gaia_training_customer01.html" www/index.html
cat > package.json <<'J'
{"name":"gaia-discipline","version":"1.0.0","private":true}
J
npm i --no-audit --no-fund @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6 @capacitor/app@6
cat > capacitor.config.json <<'J'
{"appId":"com.gaia.discipline","appName":"가이아 웰니스","webDir":"www","android":{"allowMixedContent":true}}
J
npx cap add android
npx cap sync android
M=android/app/src/main/AndroidManifest.xml
sed -i 's#<activity#<activity android:screenOrientation="portrait"#' "$M"
R=android/app/src/main/res
for d in "$ROOT"/res/android/mipmap-*; do cp "$d"/*.png "$R/$(basename $d)/"; done
cat > $R/values/ic_launcher_background.xml <<B
<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">$(cat "$ROOT/res/android/bg.txt")</color></resources>
B
cp "$ROOT/res/gaia.keystore" android/app/gaia.keystore
sed -i 's#^android {#android {\n    signingConfigs {\n        debug {\n            storeFile file("gaia.keystore")\n            storePassword "android"\n            keyAlias "androiddebugkey"\n            keyPassword "android"\n        }\n    }#' android/app/build.gradle
cd android && ./gradlew --no-daemon assembleDebug
cp app/build/outputs/apk/debug/app-debug.apk "$ROOT/dist/gaia_training.apk"
echo "APK 완료: dist/gaia_training.apk"
