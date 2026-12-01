## General
* TypeScript strict. No `any` unless commented why.
* Validate every API input and every Gemini output with zod before using it.
* Handle every error path: network, file too large, extraction failed, expired/invalid code.

## UI & Component Standards
* **shadcn/ui Pattern:** React Native Reusables. Primitives live in `components/ui/`.
* **Code Ownership:** copy components into the project, do not add heavy UI dependencies.
* **Styling:** NativeWind (Tailwind classes) only. Avoid `StyleSheet.create` unless necessary.
* **Localization:** all user-facing text goes through i18next keys (`locales/ar.json`, `locales/fr.json`). No hardcoded strings in components.
* **RTL:** use logical classes (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) instead of left/right.

## Data & Dates
* Times are stored as "HH:MM" strings, days as a fixed enum (Sunday-first week for Algeria).
* Use date-fns with the active locale for every formatted date.

## Secrets
* Never put API keys in the mobile app. Only `EXPO_PUBLIC_*` values that are safe to expose (Clerk publishable key, API base URL).
