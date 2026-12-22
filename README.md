# MINDCRAFT

A daily intellectual training app for Android, iPhone and the web, built with Expo SDK 59 (React Native). Each session takes 30 to 40 minutes and has six exercises:

| | Exercise | Time |
|---|---|---|
| A | Critical reasoning | 7 min |
| B | Human nature & social intelligence | 5 min |
| C | Philosophical thinking | 5 min |
| D | Speaking & articulation | 7 min |
| E | Strategic & organizational intelligence | 5 min |
| F | Intellectual reflection | 3 min |

## How an exercise works

1. Read the scenario and tasks, then write your answer. The timer starts when you start typing. For speaking (D), use your keyboard's microphone to dictate in one pass.
2. **Check your answer.** The key points are revealed only after you submit. Tick the ones your answer actually made (60% of the score), and rate yourself 1–10 on each rubric dimension (40%).
3. **Coach's questions.** Three Socratic follow-ups, one at a time. Answer or skip.
4. **Result.** Your score, rubric, which key points you missed, and the coach's analysis.

There is no AI in the app: all content is static JSON, and the app works fully offline.

## Progression

- **Levels:** 1 Foundation, 2 Intermediate, 3 Advanced, 4 Expert. You move up after three sessions in a row at your level averaging 7.5+ with no exercise below 6, and step back after two sessions in a row averaging below 4.5. You can also change the level by hand on the Progress tab.
- **Spaced repetition:** an exercise scored below 6 comes back for review after 3 days, then 7, then 15, until you score 8 or more.
- **No repeats:** new sessions pick exercises you haven't done yet, at your level first, then neighbouring levels.
- **Watch list:** your lowest self-rated dimensions across recent exercises.
- Progress is stored on the device (AsyncStorage; localStorage on the web).

## Content

`src/content/` holds 272 exercises and 142 concept cards. The original set is `level1.json` to `level4.json` (four exercises of each type A–E per level) and `reflection.json`. Further tracks, such as logic, philosophy, English and office dynamics, are in `tracks/`, and the lesson cards are in `concepts/`. Each exercise has:

```json
{
  "id": "A-1-2", "type": "A", "level": 1,
  "title": "…", "focus": "…",
  "scenario": "…", "tasks": ["…"],
  "keyPoints": ["…"], "followups": ["…"], "analysis": "…"
}
```

To add content, append objects with a new unique `id` to the right file. Sessions pick them up automatically.

## Run it

```bash
cd mindcraft-app
npm install
npx expo start          # scan the QR code with Expo Go (Android) or the Camera app (iPhone)
npx expo start --web    # run in a browser
```

## Build an Android APK

`eas.json` has a `preview` profile that builds an installable APK in the cloud (no Android Studio needed):

```bash
npx eas-cli@latest build --platform android --profile preview
```

The first run asks you to sign in to your Expo account and links the project.

## Checks

```bash
npm run typecheck
npm run lint
```

## App icon

The brain logo is drawn in `scripts/make-icons.js`. To change it, edit the shapes there and regenerate every icon size:

```bash
npm run icons
```
