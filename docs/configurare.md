# Readar: configurare și conturi

Notițe cu tot ce am configurat pentru aplicație, ca să nu le uit.
**Fără parole sau chei secrete aici.** Scrie doar unde se găsesc.

Ultima actualizare: 22 noiembrie 2026 (emailuri: Resend, șablon de confirmare, redirect după confirmare)

---

## Identificatorii aplicației

| Ce                  | Valoare                      | Unde e setat                                                                                 |
| ------------------- | ---------------------------- | -------------------------------------------------------------------------------------------- |
| Nume                | Readar (`readar-app`)        | `app.json` → `expo.name` / `expo.slug`                                                       |
| **iOS Bundle ID**   | `com.paolabogatu.readar-app` | `app.json` → `expo.ios.bundleIdentifier` (și în Xcode: target → General → Bundle Identifier) |
| **Android package** | `com.paolabogatu.readarapp`  | `app.json` → `expo.android.package`                                                          |
| Deep link scheme    | `readarapp://`               | `app.json` → `expo.scheme`                                                                   |
| Expo SDK            | 58 (React Native 0.88)       | `package.json`                                                                               |

Atenție: iOS are cratimă (`readar-app`), Android nu (`readarapp`). Sunt diferite intenționat, nu le amesteca.

---

## Conturi

| Serviciu        | Cont / proiect                                                | Link                                                        |
| --------------- | ------------------------------------------------------------- | ----------------------------------------------------------- |
| Expo / EAS      | `paolabogatu`                                                 | https://expo.dev/accounts/paolabogatu/projects/readar-app   |
| GitHub          | `paolaaabogatu` → `readar-app`, `readar-site`                 | https://github.com/paolaaabogatu                            |
| Supabase        | proiect `mpfqyugrwedorfpeuvjr`                                | https://supabase.com/dashboard/project/mpfqyugrwedorfpeuvjr |
| Google Cloud    | proiectul „Readar” (ID `readar-515420`, Google Auth Platform) | https://console.cloud.google.com/auth/clients               |
| Figma           | fișierul „Readar” (plan Starter)                              | https://www.figma.com/design/R036CQGQdbGPIKGS043nXS/Readar  |
| Apple Developer | **încă fără cont plătit** (fără Team ID)                      | https://developer.apple.com/account                         |

---

## Expo / EAS

- **Project ID:** `2197747d-98b0-4a68-850c-ca20aa893307` (în `app.json` → `expo.extra.eas.projectId`)
- **Owner:** `paolabogatu` (în `app.json` → `expo.owner`)
- Configurarea build-urilor: `eas.json`

| Profil        | Ce face                                           | Comandă                                              |
| ------------- | ------------------------------------------------- | ---------------------------------------------------- |
| `development` | APK de dezvoltare, cod live prin `npx expo start` | `eas build --profile development --platform android` |
| `preview`     | APK de test, merge singur, se trimite altora      | `eas build --profile preview --platform android`     |
| `production`  | pentru Google Play / App Store                    | `eas build --profile production --platform android`  |

### Cum am configurat EAS (o singură dată, deja făcut)

```
npm install -g eas-cli     # unealta EAS din terminal
eas login                  # contul paolabogatu
eas init                   # leagă proiectul de cont (a adăugat projectId în app.json)
```

În proiect am adăugat `expo-dev-client` (pentru build-ul de dezvoltare) și fișierul `eas.json`.

Întrebări din terminal și ce am răspuns:

| Întrebare                                                            | Răspuns                             |
| -------------------------------------------------------------------- | ----------------------------------- |
| `You are already logged in as paolabogatu. Do you want to continue?` | **Yes**                             |
| `Would you like to create a project for @paolabogatu/readar-app?`    | **Y** (proiect privat, gratuit)     |
| `Generate a new Android Keystore?` (la primul build)                 | **Yes** (cheia o păstrează Expo)    |
| Întrebări despre `applicationId` / package                           | acceptă `com.paolabogatu.readarapp` |

### Build și instalare pe Android

```
eas build --profile development --platform android   # 10–20 min, în cloud
```

1. La final apare un cod QR + link (le găsești oricând pe expo.dev → readar-app → **Builds** → **Install**).
2. Pe telefon: scanezi codul QR, descarci APK-ul, permiți „instalare din surse necunoscute”, instalezi.
3. Pe Mac: `npx expo start` (sau `--tunnel` din altă rețea).
4. Deschizi **Readar** pe telefon și scanezi codul QR din terminal.

Pe emulator: `eas build:run --platform android --latest`, apoi `a` în terminal.

Build nou e nevoie doar la pachete native noi; codul și ecranele se văd live.

### Alte detalii

- Numărul de build e ținut de Expo (`appVersionSource: remote`), nu se mărește de mână.
- **Cheia de semnare Android (keystore)** e generată și păstrată de EAS. **Nu o regenera:** cu ea se publică toate update-urile în Google Play. O vezi cu `eas credentials`.
- Build-urile și linkurile de instalare: expo.dev → readar-app → **Builds**.
- Expo Go cere **același cont** în terminal și în aplicație, deci nu merge pentru a arăta aplicația altcuiva; pentru asta: build `preview`.

---

## Chei de semnare Android (SHA-1)

Google cere amprenta **SHA-1** a cheii cu care e semnată aplicația (pentru clientul OAuth Android). Sunt două chei, cu amprente diferite:

### 1. Cheia de debug (build-uri locale: `npx expo run:android`)

Fișier: `android/app/debug.keystore`. E standard pentru toate proiectele Android și **nu e secretă**.

| Câmp           | Valoare                                                                                           |
| -------------- | ------------------------------------------------------------------------------------------------- |
| Store password | `android`                                                                                         |
| Alias          | `androiddebugkey`                                                                                 |
| Key password   | `android`                                                                                         |
| **SHA-1**      | `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`                                     |
| SHA-256        | `FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C` |

Comanda cu care se citește (din folderul `readar-app`):

```
keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Parolele sunt și în `android/app/build.gradle` → `signingConfigs → debug`.

### 2. Cheia EAS (APK-urile din cloud: development, preview, production)

O păstrează Expo, cu parola ei; nu ai nevoie de parolă. Amprenta:

```
eas credentials --platform android
```

Alegi profilul (de exemplu `development`) și cauți **SHA1 Fingerprint**. Dacă nu există încă: **Keystore → Set up a new keystore**.

- SHA-1 EAS: `……………………………………………………` (completează)

### 3. Google Play (mai târziu)

La publicare, Google re-semnează aplicația cu cheia lui. Amprenta aceea se ia din **Play Console → App integrity** și se adaugă și ea în Google Cloud.

**Un client OAuth Android are o singură SHA-1**, deci pentru login cu Google în toate variantele faci câte un client Android pentru fiecare amprentă (același package `com.paolabogatu.readarapp`).

---

## Supabase

- **Project ref:** `mpfqyugrwedorfpeuvjr`
- **URL:** `https://mpfqyugrwedorfpeuvjr.supabase.co`
- **Cheia publică** (`sb_publishable_…`): în `.env.local` (nu e în git). O găsești și în Supabase → **Project Settings → API Keys**.
- Șablon pentru alți developeri: `.env.example`
- Clientul din cod: `src/utils/supabase.ts` (sesiunea se păstrează pe telefon cu AsyncStorage)

Variabilele din `.env.local`:

```
EXPO_PUBLIC_SUPABASE_URL=…
EXPO_PUBLIC_SUPABASE_KEY=…
```

După orice schimbare în `.env.local`: `npx expo start -c`.

**Reguli importante:**

- Cheia `sb_publishable_…` poate sta în aplicație; e publică prin design.
- Cheia **secretă / `service_role` nu se pune niciodată în aplicație** (ocolește toate regulile de securitate).
- Activează **RLS** (Row Level Security) pe fiecare tabel și adaugă politici, ca fiecare utilizator să-și vadă doar datele lui.

### Callback URL (OAuth)

```
https://mpfqyugrwedorfpeuvjr.supabase.co/auth/v1/callback
```

Forma e aceeași la orice proiect Supabase: `https://<project-ref>.supabase.co/auth/v1/callback`, iar project ref-ul nostru e `mpfqyugrwedorfpeuvjr` (din URL-ul proiectului). Varianta oficială: Supabase → **Authentication → Sign In / Providers → Google** → câmpul **Callback URL (for OAuth)**. Aici trimite Google utilizatorul după login; se pune în Google Cloud, la clientul Web, la _Authorized redirect URIs_.

### URL Configuration (Authentication → URL Configuration)

| Câmp          | Valoare                    | De ce                                                  |
| ------------- | -------------------------- | ------------------------------------------------------ |
| Site URL      | `readarapp://`             | schema aplicației; aici revine utilizatorul după login |
| Redirect URLs | `readarapp://**`           | orice ecran din aplicație                              |
|               | `exp://**`                 | development (Expo)                                     |
|               | `http://localhost:8081/**` | versiunea web în development (de scos la producție)    |

### Providerul Google (Authentication → Sign In / Providers → Google)

| Câmp                       | Valoare                                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Enable Sign in with Google | pornit                                                                                                        |
| Client IDs                 | `WEB_CLIENT_ID,IOS_CLIENT_ID` (Web primul, virgulă, fără spațiu; Android se adaugă la final când există)      |
| Client Secret (for OAuth)  | secretul clientului **Web** (doar aici, nicăieri altundeva)                                                   |
| **Skip nonce checks**      | **pornit**, obligatoriu pe iOS (altfel: `Passed nonce and nonce in id_token should either both exist or not`) |

### Utilizatorii

- Îi vezi în **Authentication → Users**: email, provider (`email` / `google`), data creării, ultima logare, email confirmat.
- Click pe un utilizator → **Raw user meta data**: `name` și `genres` (salvate de aplicație), plus numele și poza de la Google.
- La teste: din meniul „⋯” al unui rând îl poți **șterge**, ca să refaci înregistrarea cu același email.
- Datele stau în `auth.users` (nu apar în Table Editor).

### Confirmarea emailului

Implicit Supabase cere confirmarea emailului la cont nou (aplicația spune „Ți-am trimis un email” și duce la „Bine ai revenit”). Pentru teste rapide se poate opri: **Authentication → Sign In / Providers → Email → Confirm email**. La lansare, repornește-o. **Cu ea oprită nu se trimite niciun email.**

- Contul nou se face cu `supabase.auth.signUp()` (docs: https://supabase.com/docs/guides/auth/passwords), în `src/context/auth-context.tsx` → `signUpWithEmail`.
- `options.data` → `{ name }` ajunge în `user_metadata`.
- `options.emailRedirectTo` = `readarapp://welcome-back` (din `Linking.createURL('/welcome-back')`): linkul din email deschide aplicația pe „Bine ai revenit”. Merge doar deschis pe telefon / simulator, nu pe laptop. Trebuie să fie acoperit de `readarapp://**` din Redirect URLs.
- **Email deja folosit** (de exemplu contul creat cu Google, același Gmail): Supabase nu dă eroare și nu trimite email; aplicația detectează asta și afișează „Există deja un cont cu acest email”. La teste: șterge utilizatorul din Authentication → Users sau folosește alt email.

### Trimiterea emailurilor (SMTP)

Serverul de email implicit al Supabase trimite **doar la emailurile din echipa proiectului** (restul primesc „Email address not authorized”) și are o limită foarte mică (câteva pe oră). Pentru utilizatori reali: SMTP propriu prin **Resend**.

| Pas | Unde                                                                        | Ce                                                                                                                                                 |
| --- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | resend.com → **Domains**                                                    | adaugi `readar.online`                                                                                                                             |
| 2   | Cloudflare → DNS pentru `readar.online`                                     | adaugi înregistrările date de Resend, până domeniul e **Verified**                                                                                 |
| 3   | resend.com → **API Keys → Create API Key**                                  | nume `Supabase Readar`, permisiune Sending access; cheia (`re_…`) se vede o singură dată                                                           |
| 4   | Supabase → **Authentication → Emails → SMTP Settings** → Enable custom SMTP | Host `smtp.resend.com` · Port `465` · Username `resend` · **Password = cheia API Resend** · Sender `no-reply@readar.online` · Sender name `Readar` |
| 5   | Supabase → **Authentication → Rate Limits**                                 | cu SMTP propriu limita urcă la ~30 emailuri/oră; se poate mări                                                                                     |

**Cheia API Resend e secretă:** doar în Supabase, nu în proiect și nu aici.

### Șablonul emailului de confirmare

- Fișier: `docs/email-templates/confirm-signup.html` (previzualizare locală: `docs/email-templates/preview/index.html`).
- Supabase → **Authentication → Emails → Templates → Confirm signup**:
  - Subject: `Confirmă-ți emailul pentru Readar`
  - Message body: conținutul fișierului → **Save**
- Pe planul gratuit, șabloanele se pot personaliza liber doar cu SMTP propriu (Resend).
- Logo: `https://readar.online/email/readar-icon.png` (fișierul e în `readar-site/public/email/`, publicat prin push pe `main`).
- Variabile: `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ if .Data.name }}Salut, {{ .Data.name }}!{{ else }}Salut!{{ end }}`. În editorul Supabase apar ca text; în emailul trimis se înlocuiesc.
- Preview-ul din editorul Supabase poate să nu arate imaginea; verificarea sigură e un email real (în Gmail: „Afișează imaginile”).

### Linkurile din emailuri

Linkurile de confirmare și resetare duc direct în aplicație (`readarapp://welcome-back`, `readarapp://reset-password`), deci **emailurile de la Readar se deschid de pe telefonul cu aplicația**. Deschise pe Mac, Safari arată „adresa nu e validă” (contul se confirmă totuși).

### Resetarea parolei

| Pas | Unde |
| --- | --- |
| „Am uitat parola” (din „Bine ai revenit”) → ecranul `/forgot-password` | `src/pages/auth/forgot-password-page.tsx` |
| `supabase.auth.resetPasswordForEmail(email, { redirectTo: readarapp://reset-password })` | `auth-context.tsx` → `forgotPassword` |
| Linkul din email deschide aplicația; `AuthProvider` citește tokenurile din link și creează sesiunea | `src/utils/auth-link.ts` (`createSessionFromUrl`) |
| Ecranul „Parolă nouă” (`/reset-password`, în afara rutelor protejate) → `supabase.auth.updateUser({ password })` → Home | `src/pages/auth/reset-password-page.tsx` |

- Același mecanism loghează automat și după **confirmarea contului** (linkul duce la `readarapp://welcome-back#access_token=…`, apoi rutele protejate te mută pe Home).
- Link expirat / folosit deja (`otp_expired`): ecranul arată „Linkul nu mai merge” cu butonul „Cere alt link”.
- Emailul: `docs/email-templates/reset-password.html` → Supabase → **Authentication → Emails → Templates → Reset Password** · Subject: `Parola ta nouă pentru Readar`.
- Linkul se deschide doar pe telefonul / simulatorul cu aplicația (nu pe laptop).

### Ștergerea contului

- Din aplicație: **Cont → Setări cont → Șterge contul** (cere confirmare). Apple o cere obligatoriu pentru App Store.
- Are nevoie de funcția SQL `delete_user` în Supabase: rulează o dată `docs/supabase/delete-user.sql` în **Supabase → SQL Editor**.
- Funcția șterge doar contul celui logat (`auth.uid()`); tabelele viitoare cu `user_id` trebuie să aibă `on delete cascade`.

### Dacă nu vine emailul

1. Terminalul Metro, după „Creează contul”:
   - `[auth] Cont nou creat { needsConfirmation: false }` → Confirm email e oprit
   - `{ needsConfirmation: true }` → s-a trimis; verifică Spam și Resend
   - `[auth] Cont nou: … already registered` → emailul are deja cont
   - `[auth] Cont nou: … sending confirmation email` → problemă SMTP
2. Supabase → **Logs → Auth**: dacă a plecat emailul sau ce eroare a dat.
3. Resend → **Domains** (`readar.online` Verified?) și **Emails** (Delivered / Bounced / Failed).
4. Sender-ul din Supabase trebuie să fie pe domeniul verificat (`…@readar.online`).

**De făcut:**

- [x] `AuthProvider` în aplicație + protecția rutelor
- [x] Legare ecrane: „Alege o parolă secretă” → `signUp`, „Bine ai revenit!” → `signInWithPassword`
- [x] Login cu Google pe iOS
- [ ] Login cu Google pe Android (client OAuth Android, vezi Google Cloud)
- [x] Șablon email de confirmare + SMTP Resend (de verificat cu un email real)
- [x] „Am uitat parola” + „Parolă nouă” (resetare prin email)
- [x] Login automat din linkul de confirmare
- [x] Pagini de cont (tab Cont + Setări cont), deconectare, schimbare nume și parolă
- [ ] Rulat `docs/supabase/delete-user.sql` în Supabase (pentru „Șterge contul”)
- [ ] Ecrane pentru Abonament, Limbă, Notificări, Contact, Întrebări, Termeni, Confidențialitate
- [ ] Tabel `profiles` (nume, genuri) + politici RLS, dacă vom avea nevoie de mai mult decât `user_metadata`

---

## Google Cloud (login cu Google)

Locație: Google Cloud → proiectul „Readar” (ID `readar-515420`) → **Google Auth Platform → Clients**. (Proiectul vechi „Technique” nu se mai folosește; clientul iOS creat acolo poate fi șters.)

**Branding și Audience** (Google Auth Platform):

- **Branding → App name:** `Readar` (asta vede utilizatorul în fereastra „Continuă cu Google”).
- **Audience:** External, în modul **Testing**. Doar emailurile de la **Test users** se pot loga cu Google (maximum 100). Pentru oricine altcineva: **Publish app** (mai târziu, la lansare).
- Fișierele descărcate la creare (`client_…plist`, `client_secret_….json`) **nu se pun în proiect**: JSON-ul conține Client Secret-ul.

| Client OAuth        | Ce trebuie completat                                                                                                                                      | Status                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| **iOS**             | Bundle ID: `com.paolabogatu.readar-app`; App Store ID și Team ID goale (le primești mai târziu)                                                           | creat                    |
| **Web application** | necesar pentru Supabase (Client ID + Client Secret); origin `http://localhost:8081`, redirect `https://mpfqyugrwedorfpeuvjr.supabase.co/auth/v1/callback` | creat, legat în Supabase |
| **Android**         | package `com.paolabogatu.readarapp` + amprenta **SHA-1** (vezi „Chei de semnare Android”: debug pentru local, EAS pentru APK-uri)                         | de făcut                 |

Client ID-uri (nu sunt secrete, le poți scrie aici):

- iOS: `1006655975730-8f3koe8eglc9g9ma1r83hd8pre4qni34.apps.googleusercontent.com`
  - Reversed (URL scheme pentru iOS): `com.googleusercontent.apps.1006655975730-8f3koe8eglc9g9ma1r83hd8pre4qni34`
- Web: `1006655975730-4d81mc1trqt64op6vo1q3s5c87vdj0t5.apps.googleusercontent.com`
- Android: `……………………….apps.googleusercontent.com` (de făcut, după SHA-1 de la EAS)

**Client Secret-ul de la clientul Web e secret:** nu-l scrie aici, îl pui doar în Supabase.

### Clientul Web (pentru Supabase): pas cu pas

1. Google Cloud → **Google Auth Platform → Clients → + Create client**
2. **Application type:** Web application · **Name:** „Readar Web (Supabase)”
3. **Authorized JavaScript origins** → **+ Add URI**:
   - `http://localhost:8081` (versiunea web Expo în development; de scos la producție)
   - `https://readar.online` (doar dacă va exista login și pe site)
4. **Authorized redirect URIs** → **+ Add URI**:
   - `https://mpfqyugrwedorfpeuvjr.supabase.co/auth/v1/callback` (Callback URL-ul Supabase, vezi secțiunea Supabase)
5. **Create** → copiază **Client ID** (îl poți scrie mai sus) și **Client Secret** (doar în Supabase, nu aici).

Pentru o aplicație mobilă, _JavaScript origins_ nu e obligatoriu; _redirect URI_ e obligatoriu.

**Legarea cu Supabase:** vezi „Supabase → Providerul Google” (Client IDs `WEB,IOS`, secretul Web, Skip nonce checks pornit).

---

## Autentificare în aplicație

- Pachet Google: `@react-native-google-signin/google-signin` (în `app.json`, plugin cu `iosUrlScheme` = Reversed Client ID-ul de iOS).
- `.env.local` are `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` și `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` (Client ID-uri, nu secrete).
- Supabase → Google: **Client IDs** = `WEB,IOS` (în ordinea asta), **Client Secret** = al clientului Web, **Skip nonce checks** pornit.
- Cât timp aplicația e în „Testing” în Google Auth Platform, doar emailurile de la **Audience → Test users** se pot loga cu Google.
- Detalii despre cod: README → „Autentificare (login)”.
- În terminalul Metro apar mesaje `[auth] …` la login-ul cu Google (pornire, anulare, eroare).

### Probleme întâlnite și rezolvarea

| Ce s-a întâmplat                                                        | Cauza                                                                     | Rezolvare                                                                                    |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| La „Cu Google” apare un cod QR de scanat (simulator)                    | contul Google are passkey; pe simulator Google cere scanarea cu telefonul | Cancel la QR → „Încearcă altă metodă” → parola. Pe iPhone real merge cu Face ID.             |
| „Nu se întâmplă nimic” după fereastra Google                            | fereastra s-a închis fără login (anulat)                                  | acum aplicația afișează „Login-ul cu Google a fost anulat”                                   |
| `Passed nonce and nonce in id_token should either both exist or not`    | pachetul gratuit nu trimite nonce-ul către Supabase                       | Supabase → Google → **Skip nonce checks** pornit                                             |
| „Access blocked” la Google                                              | emailul nu e la Test users                                                | Google Auth Platform → Audience → Test users                                                 |
| Login-ul Google nu merge în Expo Go                                     | pachetul e nativ                                                          | se folosește build-ul de dezvoltare (`npx expo run:ios`)                                     |
| Terminalul plin de `hapticpatternlibrary.plist` / `CVPixelBufferCreate` | zgomot nativ al simulatorului (nu are vibrații)                           | se ignoră; după build rulează doar `npx expo start` + `i`, ca să vezi doar log-urile din cod |

După instalarea pachetului Google s-a rulat o dată:

```
npm install
npx expo prebuild --clean
npx expo run:ios
```

## Scanare (recunoașterea cărții)

Fluxul (Figma → DEV, „Scan flow”): **Cameră / Galerie / Scrie un rând → Citesc pagina… → Rezultat → Favorite**.

- **În aplicație:** `src/pages/home/scan-page.tsx` (Flow 02, 03, 04), `src/pages/home/scan-result-page.tsx` (Flow 05), `src/pages/account/favorites-page.tsx`.
- **Pe server:** funcția Supabase `identify-book` (`supabase/functions/identify-book/`):
  1. poza → **Google Cloud Vision** (citește textul paginii);
  2. textul → câteva fraze exacte → **Google Books** (caută cartea care conține fraza);
  3. întoarce titlul, autorul, anul, coperta, fragmentul și potrivirea (%).
- **Cheile Google stau doar în Supabase (Secrets).** Nu se pun niciodată în aplicație, în `.env.local` sau în `EXPO_PUBLIC_*`.

### Ce trebuie făcut o singură dată

1. **Tabelele:** Supabase → SQL Editor → lipești `docs/supabase/scans-favorites.sql` → Run.
   Fac tabelele `scans` (pentru „Găsite recent” de pe Acasă) și `favorites`; fiecare cititor își vede doar rândurile lui.
2. **Google Cloud (proiectul Readar, `readar-515420`):**
   - APIs & Services → Library → pornește **Cloud Vision API** și **Books API**.
   - Vision cere **Billing** pornit pe proiect (primele 1.000 de poze pe lună sunt gratuite).
   - APIs & Services → Credentials → **Create credentials → API key**. La „API restrictions” alegi doar *Cloud Vision API* și *Books API*.
3. **Secretele în Supabase:** Edge Functions → **Secrets** → adaugi:
   - `GOOGLE_VISION_API_KEY` = cheia de mai sus;
   - `GOOGLE_BOOKS_API_KEY` = aceeași cheie (opțional, dar fără ea Google Books are limită mică pe zi).
4. **Publicarea funcției** (din folderul aplicației):
   ```bash
   npx supabase login
   npx supabase functions deploy identify-book --project-ref <ID-ul proiectului>
   ```
   ID-ul proiectului e partea din URL-ul Supabase: `https://<ID>.supabase.co`.
   Alternativ, fără terminal: Supabase → Edge Functions → **Deploy a new function → Via Editor**, cu numele `identify-book`;
   lipești `index.ts` și adaugi și fișierul `match.ts`.

### Dacă nu merge

| Mesaj în aplicație | Cauza probabilă |
| --- | --- |
| „Căutarea nu merge acum…” | funcția nu e publicată, lipsește `GOOGLE_VISION_API_KEY` sau Billing nu e pornit. Vezi Supabase → Edge Functions → identify-book → **Logs**. |
| „Nu văd text în poză…” | poza e neclară sau prea departe; Vision n-a găsit text. |
| „Nu am găsit cartea…” | Google Books nu are textul cărții (nu toate cărțile au text căutabil). Merge mai bine cu o pagină din mijlocul cărții sau cu un rând scris exact. |
| Favoritele nu se salvează | n-ai rulat `scans-favorites.sql`. |

Camera nu merge în simulatorul iOS (nu are cameră): acolo testezi cu **Galerie** (tragi o poză cu o pagină în simulator) sau cu **TEXT**.

## Apple

- Fără cont Apple Developer plătit (99 $/an), deci:
  - fără **Team ID** (se lasă gol în Google Cloud)
  - nu se poate instala aplicația pe iPhone-ul altcuiva și nici publica în App Store
  - „Sign in with Apple” cere cont plătit
- Aplicația merge oricând în **simulatorul iOS** de pe Mac.
- Pe un iPhone propriu, conectat cu cablu la Mac: merge și cu Apple ID gratuit (Xcode → Signing → Personal Team), dar instalarea expiră după 7 zile.

---

## Testare cu altcineva

Expo Go nu mai merge (avem pachetul nativ Google), deci se trimite un build.

**Android (cel mai simplu):**

1. `eas build --profile preview --platform android` → la final primești un link și un cod QR.
2. Trimiți linkul; persoana deschide pe telefon, descarcă APK-ul și îl instalează (permite „instalare din surse necunoscute”).
3. APK-ul `preview` merge singur, fără Mac-ul tău pornit.
4. Login cu email merge imediat. Login cu Google pe Android cere clientul OAuth Android cu SHA-1 de la EAS (vezi „Chei de semnare Android”).

**iPhone:** fără cont Apple Developer plătit nu se poate trimite (nici TestFlight, nici link EAS). Variante: telefonul conectat cu cablu la Mac-ul tău și `npx expo run:ios --device` (expiră după 7 zile), sau cont plătit (99 $/an) → TestFlight.

**Pentru login cu Google:** adaugă emailul persoanei la Google Auth Platform → **Audience → Test users**.

---

## Xcode și simulator

- Expo SDK 58 cere **Xcode 26.4 sau mai nou**.
- După fiecare update de Xcode:

```
sudo xcodebuild -license accept
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -runFirstLaunch
xcodebuild -downloadPlatform iOS
```

- După pachete native noi: `cd ios && pod install && cd ..`, apoi `npx expo run:ios`.
- Log-ul ultimului build: `.expo/xcodebuild.log`.

---

## Site-ul (readar-site)

- Astro, în `~/WebstormProjects/readar-site`
- `public/email/readar-icon.png`: logo-ul din emailuri (`https://readar.online/email/readar-icon.png`); `readar-mark.png` din același folder nu e folosit
- Publicat automat pe Cloudflare la push pe `main`
- Domeniu: **readar.online**

---

## Unde e ce în cod

| Ce                                           | Unde                                                 |
| -------------------------------------------- | ---------------------------------------------------- |
| Ecranele                                     | `src/pages/` (auth, onboarding, home, dev)           |
| Rutele                                       | `src/app/` (doar leagă paginile)                     |
| Componente                                   | `src/components/` (ui, brand, onboarding, auth, dev) |
| Datele din onboarding                        | `src/context/onboarding-context.tsx`                 |
| Login / sesiune (`AuthProvider`, `useAuth`)  | `src/context/auth-context.tsx`                       |
| Rute protejate (logat / nelogat)             | `src/app/_layout.tsx` (`Stack.Protected`)            |
| Mesaje de eroare la login                    | `src/utils/auth-errors.ts`                           |
| Variabile (URL, chei publice, Client ID-uri) | `.env.local` (șablon: `.env.example`)                |
| Supabase                                     | `src/utils/supabase.ts`                              |
| Culori, fonturi, mărimi                      | `tailwind.config.js`                                 |
| Fonturi încărcate                            | `src/app/_layout.tsx`                                |
| Iconul aplicației                            | `assets/images/icon.png` (+ variantele Android)      |
| Build-uri EAS                                | `eas.json`                                           |
| Ghid de pornire, comenzi                     | `README.md`                                          |
