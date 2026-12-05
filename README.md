# Glas – Android aplikacija

Prava Android aplikacija za Glas (Capacitor 8). Aplikacija učitava sajt **https://cevupfc.github.io/forum/** uživo,
pa se sve izmene na forumu odmah vide i u aplikaciji. Novi APK treba samo kad se menja nešto u ovom repo-u.

Šta aplikacija dodaje u odnosu na sajt:
- prava Android obaveštenja (stižu i kad je aplikacija ugašena)
- svoju ikonicu, početni ekran, bez adresne trake
- dugme Nazad zatvara prozorčiće i vraća na prethodnu stranu
- bez interneta pokazuje „Nema veze“ i dugme „Pokušaj ponovo“

APK pravi GitHub sam (`.github/workflows/apk.yml`), besplatno, posle svakog otpremanja u ovaj repo.
Gotov fajl je na stranici **Releases**, a stalni link za preuzimanje je:
https://github.com/CevuPFC/glas-app/releases/latest/download/Glas.apk

## Podešavanje (jednom)

1. **Repo.** Na GitHub-u napravi novi repo `glas-app`, obavezno **Public** (inače drugari ne mogu da preuzmu APK).
   Ovde nema ničeg tajnog: ključ za potpisivanje ide u tajna podešavanja (korak 3).
2. **Firebase.** Firebase konzola → ⚙️ Project settings → General → Your apps → **Add app** → ikonica Android.
   - Android package name: `rs.glas.app` (tačno ovako)
   - App nickname: `Glas Android`, SHA-1 preskoči
   - **Register app** → **Download google-services.json** → ostalo samo Next / Continue to console.
3. **Tajne.** U repo-u `glas-app`: Settings → Secrets and variables → Actions → **New repository secret**.
   Napravi 4 tajne iz fajla `glas-kljuc-TAJNO.txt`: `KEY_ALIAS`, `KEYSTORE_PASSWORD`, `KEY_PASSWORD`, `KEYSTORE_BASE64`.
4. **Otpremi** sve fajlove iz ovog foldera **i** `google-services.json` (Add file → Upload files).
   Posle proveri da se u repo-u vidi `.github/workflows/apk.yml`. Ako ga nema (neki računari sakriju foldere sa tačkom),
   napravi ga ručno: Add file → Create new file, ime `.github/workflows/apk.yml`, pa nalepi sadržaj.
5. **Sačekaj.** Kartica **Actions** → „Napravi APK“ radi 5 do 10 minuta. Zelena kvačica = gotovo,
   APK je u **Releases**. Crveni X = otvori ga, kopiraj crvenu grešku i pošalji je.

## Instaliranje na telefon

1. Ako imaš staru Glas aplikaciju (PWABuilder), **prvo je obriši**: nova je potpisana drugim ključem.
2. Na telefonu otvori link za preuzimanje (gore), pa otvori Glas.apk.
3. Kad pita, dozvoli instaliranje iz ovog izvora. Ako Play Protect upozori: „Više detalja“ → „Ipak instaliraj“.
4. Otvori Glas, prijavi se, 🔔 → **📱 Obaveštenja na telefonu** → **Uključi** → **Pošalji probno**.

Nova verzija (posle izmene u ovom repo-u) se instalira preko stare, bez brisanja i bez odjave.

## Ključ za potpisivanje

`glas-release.jks` i `glas-kljuc-TAJNO.txt` čuvaj van GitHub-a (npr. Google Drive). Ako se izgube,
sledeća verzija ne može da se instalira preko stare: svi bi morali da obrišu aplikaciju i instaliraju je ponovo.
Isti ključ treba i za Google Play, ako ga nekad objavite tamo (25 $ jednom).

## Fajlovi

| Fajl | Šta je |
|---|---|
| `capacitor.config.json` | ime, paket `rs.glas.app`, adresa sajta, boja statusne trake |
| `www/index.html` | strana „Nema veze“ (sam Glas se ne nalazi ovde) |
| `res/` | ikonice, početni ekran, mala ikonica za obaveštenja |
| `scripts/android.mjs` | doteruje Android projekat pri pravljenju (Firebase, ikonice, broj verzije) |
| `.github/workflows/apk.yml` | GitHub pravi i objavljuje APK |

Sajt prepoznaje da radi u aplikaciji preko `native.js` u forumu i tada koristi Android obaveštenja.
Push server (`glas-push`) telefonima sa aplikacijom šalje prava Android obaveštenja.
