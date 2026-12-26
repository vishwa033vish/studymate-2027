# StudyMate 2027

**Small steps. Big year.**

StudyMate 2027 is a calm study planner for busy students. Plan tasks, protect
your focus, and keep every exam date in view. It works offline and keeps your
study data on your device.

**Live app:** https://vishwa033vish.github.io/studymate-2027/  
**Privacy policy:** https://vishwa033vish.github.io/studymate-2027/privacy.html

## Demo

<p align="center">
  <img src="docs/demo.gif" alt="Short demo: add a task, start the focus timer, and view the focus chart" width="800">
</p>

*Demo: add a task, start the focus timer, and view the focus chart. The chart uses sample data.*

## Screenshots

<table>
  <tr>
    <td align="center"><img src="store/screenshots/phone-01-plan.png" alt="StudyMate 2027 dashboard with tasks, focus timer and exam countdown" width="300"><br><sub>Your study dashboard</sub></td>
    <td align="center"><img src="store/screenshots/phone-02-tasks.png" alt="Task list with subjects, due dates and priorities" width="300"><br><sub>Plan your tasks</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="store/screenshots/phone-03-timer.png" alt="Focus timer with 25 minute focus sessions" width="300"><br><sub>Protect your focus</sub></td>
    <td align="center"><img src="store/screenshots/phone-04-focus-chart.png" alt="Weekly focus chart with 300 minute goal" width="300"><br><sub>See your rhythm</sub></td>
  </tr>
</table>

The screenshots use demo data.

## Features

- **Plan your day:** Add tasks with a subject, due date and priority. Filter by
  All, Today or Done. Overdue tasks are easy to spot.
- **Protect your focus:** Use a 25-minute focus timer with 5-minute short breaks
  and 15-minute long breaks. Each finished focus session is saved on your device.
- **See your rhythm:** The seven-day chart shows your focus minutes and tracks a
  300-minute weekly goal.
- **Count down to exams:** Add exam dates and deadlines, then see the days left
  at a glance.
- **At a glance:** See tasks done, recent focus time and the next exam in one
  place.
- **Works offline:** Install the web app on your phone or computer. After the
  first load, the web app works without internet. An Android app is also
  included.
- **Private by design:** No account, no sign-up, no ads and no tracking. Your
  data stays in local storage on your device. The Android app does not ask for
  internet permission.
- **Calm design:** One simple page for phone and computer.

## Tech stack

| Area | Tools |
| --- | --- |
| Web app | Vanilla JavaScript (ES modules), HTML and CSS |
| Build tool | Vite 7 |
| Offline web app | Web app manifest and service worker (PWA) |
| Android app | Capacitor 9, Gradle and the Android SDK |
| Android details | Package `com.vishwa033vish.studymate`, version 1.0.0, minimum Android 8.0 (API 26), target API 37 |
| Automation | GitHub Actions and GitHub Pages |

## Run locally

### Web app

You need Node.js 24 (recommended) and npm.

```bash
npm ci
npm run dev
```

Open http://localhost:3000 in your browser.

To build and preview the production version:

```bash
npm run build
npm run preview
```

The production files go to `dist/`.

### Android app

You need JDK 21 and the Android SDK with API 37 installed. Run these commands
from the project root:

```bash
npm run android:sync
npm run android:debug
npm run android:bundle
```

- `android:sync` builds the web app and copies it into the Android project.
- `android:debug` builds a debug APK.
- `android:bundle` builds a release app bundle (AAB).

A release bundle is signed only when the upload key is set. The GitHub Actions
workflow signs the bundle when these four repository secrets exist:

| Secret name | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64 text of your keystore file |
| `ANDROID_KEYSTORE_PASSWORD` | Password for the keystore file |
| `ANDROID_KEY_ALIAS` | Key alias |
| `ANDROID_KEY_PASSWORD` | Password for the key |

Keep your keystore and passwords private. Do not commit them to GitHub. Read
[`store/PLAY_STORE_GUIDE.md`](store/PLAY_STORE_GUIDE.md) for the full signing
and release steps.

## GitHub Actions

- **Deploy web app to GitHub Pages** runs on pushes to `main` and publishes the
  web app. See `.github/workflows/deploy-pages.yml`.
- **Build Android app** runs from **Actions → Build Android app → Run workflow**.
  It builds a debug APK and a release AAB and uploads them as the
  `studymate-2027-android` artifact. See `.github/workflows/android-build.yml`.

## Google Play

Google Play publishing is not done yet. The Android project, icons, store
graphics, screenshots, privacy policy and listing text are ready. Publishing
needs a Play Console account, an upload key, the listing setup and a closed
test for new personal accounts. Read
[`store/PLAY_STORE_GUIDE.md`](store/PLAY_STORE_GUIDE.md) for the steps and store
copy.

## Project structure

```text
android/                 Capacitor Android project
assets/                  App icon and splash screen sources
docs/                    Demo GIF for the README
public/                  PWA files, icons and privacy page
src/                     Web app code and styles
store/                   Google Play listing kit and screenshots
.github/workflows/       GitHub Pages deploy and Android build workflows
```

## Privacy

StudyMate 2027 stores tasks, exams and focus history in local storage on your
device. It has no server, no account, no analytics and no ads. The Android app
has no internet permission. Read the
[privacy policy](https://vishwa033vish.github.io/studymate-2027/privacy.html)
for details.
