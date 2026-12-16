// Provera skripte na lažnom android/ folderu (kao posle `npx cap add android`): node scripts/android.test.mjs
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import assert from "node:assert";
import { execFileSync } from "node:child_process";
const t = fs.mkdtempSync(path.join(os.tmpdir(), "glas-"));
const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(t, f)), { recursive: true }); fs.writeFileSync(path.join(t, f), s); };
const here = path.dirname(new URL(import.meta.url).pathname);
fs.cpSync(path.join(here, "../res"), path.join(t, "res"), { recursive: true });
w("google-services.json", JSON.stringify({ client: [{ client_info: { android_client_info: { package_name: "rs.glas.app" } } }] }));
w("android/app/build.gradle", 'android {\n  defaultConfig {\n    versionCode 1\n    versionName "1.0"\n  }\n}\n');
w("android/app/src/main/AndroidManifest.xml", '<manifest>\n  <application>\n  </application>\n  <uses-permission android:name="android.permission.INTERNET" />\n</manifest>\n');
w("android/app/src/main/res/drawable/splash.png", "x"); w("android/app/src/main/res/drawable-port-hdpi/splash.png", "x");
w("android/app/src/main/res/values/styles.xml", '<resources>\n<style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">\n</style>\n<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">\n<item name="android:background">@drawable/splash</item>\n</style>\n</resources>\n');
const run = () => execFileSync("node", [path.join(here, "android.mjs"), t], { stdio: "pipe", env: { ...process.env, BUILD_NUMBER: "7" } });
run(); run(); // dvaput: ne sme ništa da duplira
const r = (f) => fs.readFileSync(path.join(t, "android/app", f), "utf8");
const m = r("src/main/AndroidManifest.xml"), g = r("build.gradle"), st = r("src/main/res/values/styles.xml");
assert.equal(m.match(/default_notification_icon/g).length, 1); assert.equal(m.match(/POST_NOTIFICATIONS/g).length, 1);
assert.match(m, /VIBRATE" \/>/); assert.equal(m.match(/VIBRATE/g).length, 1);
assert.equal(m.match(/permission\.CAMERA/g).length, 1); assert.match(m, /hardware\.camera" android:required="false" \/>/);
assert.equal(m.match(/RECORD_AUDIO/g).length, 1); assert.equal(m.match(/MODIFY_AUDIO_SETTINGS/g).length, 1);
assert.match(g, /versionCode 7\b/); assert.match(g, /versionName "1\.0\.7"/);
assert.equal(st.match(/statusBarColor/g).length, 1); assert.equal(st.match(/windowSplashScreenBackground/g).length, 1);
assert.ok(!fs.existsSync(path.join(t, "android/app/src/main/res/drawable/splash.png")));
assert.ok(!fs.existsSync(path.join(t, "android/app/src/main/res/drawable-port-hdpi/splash.png")));
assert.ok(fs.existsSync(path.join(t, "android/app/src/main/res/drawable/splash.xml")));
assert.ok(fs.existsSync(path.join(t, "android/app/google-services.json")));
// pogrešan paket mora da prekine pravljenje
w("google-services.json", JSON.stringify({ client: [{ client_info: { android_client_info: { package_name: "com.x" } } }] }));
assert.throws(run);
console.log("android.mjs OK");
