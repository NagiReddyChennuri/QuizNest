# QuizNest

QuizNest converts study notes, `.txt` files, PDFs, and textbook photos into interactive multiple-choice quizzes with instant explanations, streak gamification, weak-topic drills, flashcards, and Cloud Firestore history.

## Features
- **Notes & Multimodal Input**: Paste study notes or upload `.txt`, `.pdf`, or images (`.png`, `.jpg`, `.webp`, `.gif`), or try prepared **Photosynthesis** and **Gyroscope** sample notes.
- **Gemini Flash Quiz Generation**: Server-side `@google/genai` Interactions API using structured JSON schemas (`response_format`), Zod validation, and automatic single-retry recovery.
- **Interactive Quiz Experience**: 3 hearts (with Practice Mode unlimited toggle), 30s Timed mode, streak flames, keyboard shortcuts (`1-4`, `Enter`, `Escape`), synthesized Web Audio sound effects, and animated **Quizzy** owl mascot.
- **Results & Weak-Topic Drills**: Circular score gauge, topic-wise accuracy breakdown, one-click weak-topic regeneration, expandable answer review, print export, and 3D flip Flashcards.
- **Firebase Auth & Cloud Firestore**: Google Sign-In and Anonymous Guest access, with user-scoped quiz and attempt persistence protected by hardened Firestore security rules.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (Light & Dark mode)
- Framer Motion + `canvas-confetti` + Lucide React
- Express server + Google GenAI SDK (`@google/genai`)
- Firebase Authentication + Cloud Firestore + Firebase Hosting

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and set your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   - `GEMINI_API_KEY`: Your Google Gemini API key (server-side only, never exposed to the browser).
   - `GEMINI_MODEL`: Defaults to `gemini-3.5-flash-lite`.

3. **Run development server**
   ```bash
   npm run dev
   ```
   The Express + Vite server runs on `http://localhost:3000`.

## Firebase Setup & Console Configuration

`firebase-applet-config.json` and `firestore.rules` are pre-configured for the provisioned Firebase project.

To enable **Anonymous Guest Sign-In** in addition to Google Sign-In:
1. Open the [Firebase Console](https://console.firebase.google.com/) for your project.
2. Go to **Authentication -> Sign-in method**.
3. Enable **Google** and **Anonymous** providers.
4. Under **Authentication -> Settings -> Authorized domains**, add your deployed or preview domain if needed.

## Build & Deploy to Firebase Hosting

1. Build the production frontend bundle:
   ```bash
   npm run build
   ```
2. Deploy Firestore rules and Hosting with Firebase CLI:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,hosting
   ```
   > Note: Because Gemini API requests run on the Express backend (`/api/generate-quiz`), deploy the Node server to **Cloud Run** (or configure Firebase Hosting rewrites to your Cloud Run service / Firebase Cloud Function) so `/api/generate-quiz` is served securely with `GEMINI_API_KEY` set as a server secret.

## GitHub Repository Checklist
- Never commit `.env` or API keys (`.gitignore` excludes `.env*` while keeping `.env.example`).
- Verify `npm run lint` and `npm run build` pass before pushing.

---
Built with Google AI Studio, Gemini API and Firebase.
