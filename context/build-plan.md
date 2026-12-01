# Build Plan

## Phase 0 - Design (current)
* Build a Mobbin collection per screen (see ui-rules.md for the screen list).
* Choose palette and fill `ui-tokens.md`.
* Sketch the 10 screens (Figma or paper) before writing UI code.

## Phase 1 - Foundation
* Scaffold Expo Router project, TypeScript strict, NativeWind v4, React Native Reusables.
* i18n (ar, fr), RTL handling, Arabic font, language switch.
* Clerk sign in/up screens and token handling.
* Base layout: tabs (Today, Week, Import, Settings).

## Phase 2 - Backend
* Next.js `api/` project, Neon, Drizzle schema + migrations.
* `/api/extract` with Gemini (image and PDF), strict JSON schema, zod validation.
* `/api/timetables`, `/api/timetables/[code]`, `/join` with Clerk auth.

## Phase 3 - Import Flow
* Pick image (image-picker) or PDF (document-picker), size check.
* Upload + loading screen + error/retry states.
* Review & Edit screen: editable session list, add/delete session, group filter.
* Save -> code + QR screen.

## Phase 4 - Today & Week
* Group selection, local cache, date-fns logic.
* Today screen (next session highlighted), Week screen, session details sheet.
* Empty states.

## Phase 5 - Sharing
* Show/share QR and code.
* Scan QR (expo-camera), enter code manually.
* Deep link `https://<api-domain>/t/<code>` opens the app or a web fallback.

## Phase 6 - Notifications & Polish
* Local reminders (default 30 min before) with room in the text.
* Timetable updated by owner -> refresh cache and reschedule.
* Accessibility pass, RTL pass, error handling pass, APK build with EAS.
