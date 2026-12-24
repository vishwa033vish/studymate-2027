# StudyMate 2027 — Google Play store kit

This folder has the files and answers to prepare the Play Store listing. The
Android app itself lives in `android/`.

## App identity

- **App name:** StudyMate 2027
- **Android package name:** `com.vishwa033vish.studymate`
- **Version:** 1.0.0 (version code 1)
- **Minimum Android version:** Android 8.0 (API 26)
- **Target Android version:** Android 17 (API 37); meets the current Play requirement of Android 16 (API 36) or higher
- **Category:** Education
- **Price:** Free, no ads, no in-app purchases
- **Privacy policy URL:** https://vishwa033vish.github.io/studymate-2027/privacy.html

Do not change the package name after the first release. Google Play uses it to
identify the app forever.

## Store listing copy

**Short description (80 characters max):**

> Plan tasks, focus with a timer, and count down to exams.

**Full description (4000 characters max):**

> StudyMate 2027 is a calm study planner for busy students. Keep your tasks,
> focus sessions, and exam dates in one simple place, with no account and no
> noise.
>
> WHAT YOU CAN DO
>
> • Plan your day: Add tasks with a subject, due date, and priority. Filter by
>   All, Today, or Done. Overdue work is easy to spot.
> • Protect your focus: Use a 25-minute focus timer with 5-minute short breaks
>   and 15-minute long breaks. Each finished focus session is added to your
>   history.
> • See your rhythm: The seven-day chart shows your focus minutes and tracks a
>   300-minute weekly goal.
> • Count down to exams: Add exam dates and deadlines, then see the days left
>   at a glance.
> • Work offline: StudyMate works without internet after you install it.
>
> PRIVATE BY DESIGN
>
> StudyMate 2027 keeps your tasks, exams, and focus history only on your
> device. There is no account, no sign-up, no advertising, no analytics, and no
> tracking. The Android app does not ask for internet permission, so your study
> data never leaves your phone.
>
> SMALL STEPS, BIG YEAR
>
> StudyMate 2027 is made for students who want a simple plan, less distraction,
> and a clear view of what comes next.

## Graphics (all in this folder)

- `icon-512.png` — 512 × 512 PNG with transparency (store icon)
- `feature-graphic-1024x500.png` — 1024 × 500 PNG, no transparency
- `screenshots/phone-01-plan.png`
- `screenshots/phone-02-tasks.png`
- `screenshots/phone-03-timer.png`
- `screenshots/phone-04-focus-chart.png`

All screenshots are 1080 × 1920 PNG files and show only the app. The sample
tasks and focus history in the screenshots are demo data.

## App content answers for Play Console

- **Ads:** No, the app does not contain ads.
- **App access:** All features are available without login. No test account is needed.
- **Target audience:** 13 and older. Do not select an age group under 13.
- **Content rating:** Everyone / PEGI 3. The app has no violence, sexual content,
  gambling, drugs, profanity, or user-generated content.
- **Data safety:** No data collected. No data shared. No data types selected.
  Data is stored only on the device. The app has no internet permission.
- **Health:** Not a health app.
- **Financial features:** None.
- **Government app:** No.
- **News app:** No.
- **Privacy policy:** Use the URL above. The same link is in the app footer.

## Release steps

1. **Create a Google Play Console account.** Go to
   https://play.google.com/console and choose **Personal** or **Organization**.
   Pay the one-time US$25 fee and complete identity verification.
2. **Create the app in Play Console.** Use the name, package name, category, and
   declarations from this guide.
3. **Upload the signed AAB.** The GitHub Actions workflow named **Build Android
   app** creates `studymate-2027-release.aab` after the signing secrets are added.
4. **Fill in the store listing.** Paste the description, upload the icon, feature
   graphic, and screenshots, and add the privacy policy URL.
5. **Complete App content.** Answer the Data safety, ads, content rating, target
   audience, and app access forms as shown above.
6. **Start closed testing.** A personal account created after November 13, 2023
   must run a closed test with at least 12 testers for 14 days in a row before
   it can apply for production access. Add 12 tester email addresses in Play
   Console, share the opt-in link, and ask them to accept the invite and install
   the app. Keep all 12 opted in for the full 14 days.
7. **Apply for production.** After the 14-day test, apply for production access
   in Play Console, answer the review questions, and release to production.

## Upload key (needed to sign the Play Store bundle)

Google Play needs every release signed with your private upload key. Keep the
keystore file and its passwords private. Do not commit them to GitHub or send
them in chat.

If you have Java installed on a computer, create the key with Android Studio
(**Build → Generate Signed App Bundle / APK → Create new keystore**) or with
`keytool`:

```bash
keytool -genkeypair -v -keystore upload-keystore.jks -alias studymate \
  -keyalg RSA -keysize 2048 -validity 10000
```

Then add these four repository secrets in GitHub:
**Settings → Secrets and variables → Actions → New repository secret**

| Secret name | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 text of `upload-keystore.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Password for the keystore file |
| `ANDROID_KEY_ALIAS` | Key alias, for example `studymate` |
| `ANDROID_KEY_PASSWORD` | Password for the key (often the same as the keystore password) |

To make the base64 text on macOS or Linux:

```bash
base64 < upload-keystore.jks | tr -d '\n'
```

On PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload-keystore.jks")) | Set-Clipboard
```

After adding the secrets, open **Actions → Build Android app → Run workflow**.
The new run will build a signed `studymate-2027-release.aab` and a
`studymate-2027-debug.apk`.

Keep a backup of the keystore and passwords in a safe place. If you lose the
upload key, you must ask Google Play support to reset it.

## What the developer still needs to do

The repository, Android project, icons, store graphics, privacy policy, build
workflow, and listing text are ready. Publishing itself needs the account owner:

- Google Play Console account and US$25 fee
- Identity verification
- Upload key and GitHub secrets
- Play Console listing, declarations, and review submissions
- 12 testers for 14 days if the account is a new personal account

No one else can accept the Play Console agreements or publish the app on the
owner's behalf.
