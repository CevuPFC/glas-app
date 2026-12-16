// Doteruje Android projekat koji napravi `npx cap add android` (folder android/ se ne čuva u repo-u).
// Pokreće ga GitHub (apk.yml). Ručno: node scripts/android.mjs
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] || ".";
const app = path.join(root, "android/app");
const res = path.join(app, "src/main/res");
const build = Number(process.env.BUILD_NUMBER) || 1;

function edit(file, fn) {
  const p = path.join(app, file);
  const before = fs.readFileSync(p, "utf8");
  const after = fn(before);
  if (after !== before) fs.writeFileSync(p, after);
}
const die = (msg) => { console.error("::error::" + msg); process.exit(1); };

if (!fs.existsSync(app)) die("Nema android/ foldera. Prvo: npx cap add android");

// 1. Firebase za obaveštenja
const gs = path.join(root, "google-services.json");
if (!fs.existsSync(gs)) die("Nedostaje google-services.json u repo-u (Firebase → Android aplikacija). Uputstvo: README.md, korak 2.");
if (JSON.parse(fs.readFileSync(gs, "utf8")).client?.every((c) => c.client_info?.android_client_info?.package_name !== "rs.glas.app"))
  die("google-services.json nije za paket rs.glas.app. Dodaj Android aplikaciju sa tim imenom u Firebase.");
fs.copyFileSync(gs, path.join(app, "google-services.json"));

// 2. Ikonice i početni ekran (podrazumevani Capacitor splash.png se briše, zamenjuje ga res/drawable/splash.xml)
for (const dir of fs.readdirSync(res)) {
  const f = path.join(res, dir, "splash.png");
  if (dir.startsWith("drawable") && fs.existsSync(f)) fs.rmSync(f);
}
fs.cpSync(path.join(root, "res"), res, { recursive: true, force: true });

// 3. Obaveštenja: dozvola (Android 13+), mala ikonica i kanal
edit("src/main/AndroidManifest.xml", (s) => {
  if (!s.includes("</application>")) die("AndroidManifest.xml nema </application>");
  if (!s.includes("android.permission.POST_NOTIFICATIONS"))
    s = s.replace("</manifest>", '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>');
  // vibracija na dodir (navigator.vibrate u WebView-u traži ovu dozvolu)
  if (!s.includes("android.permission.VIBRATE"))
    s = s.replace("</manifest>", '    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>');
  // kamera za dugme „Slikaj“ u četu (input sa capture traži ovu dozvolu); required=false da aplikacija radi i bez kamere
  if (!s.includes("android.permission.CAMERA"))
    s = s.replace("</manifest>", '    <uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
  // mikrofon za glasovne poruke u četu (getUserMedia u WebView-u traži ovu dozvolu)
  if (!s.includes("android.permission.RECORD_AUDIO"))
    s = s.replace("</manifest>", '    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n</manifest>');
  if (!s.includes("default_notification_icon"))
    s = s.replace("</application>", `        <meta-data android:name="com.google.firebase.messaging.default_notification_icon" android:resource="@drawable/ic_stat_glas" />
        <meta-data android:name="com.google.firebase.messaging.default_notification_channel_id" android:value="glas" />
    </application>`);
  return s;
});

// 4. Broj verzije raste sa svakim pravljenjem, da nova verzija može da se instalira preko stare
edit("build.gradle", (s) => {
  if (!/versionCode\s*=?\s*\d+/.test(s) || !/versionName\s*=?\s*"[^"]*"/.test(s)) die("build.gradle: nema versionCode/versionName");
  return s.replace(/versionCode(\s*=?\s*)\d+/, `versionCode$1${build}`).replace(/versionName(\s*=?\s*)"[^"]*"/, `versionName$1"1.0.${build}"`);
});

// 5. Tamna statusna traka na starijim Androidima (na 15+ sajt sam crta ispod nje)
edit("src/main/res/values/styles.xml", (s) => s
  .replace(/(<style name="AppTheme.NoActionBar"[^>]*>)/, (m) => s.includes("android:statusBarColor") ? m
    : `${m}\n        <item name="android:statusBarColor">#0c0e12</item>\n        <item name="android:navigationBarColor">#0c0e12</item>`)
  .replace(/(<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">)/, (m) => s.includes("windowSplashScreenBackground") ? m
    : `${m}\n        <item name="windowSplashScreenBackground">#0c0e12</item>`));

console.log(`Android projekat spreman (verzija 1.0.${build}).`);
