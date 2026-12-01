# Progress Tracker: Timetable Scanner

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, in progress, and next.

## Current Status
**Phase:** All Phases Completed (100%)
**Last completed:** Full integration of offline persistence, RFC 5545 iCalendar (.ics) export, camera barcode scanner, Wise-style short code modal, dynamic web landing `/t/[code]`, and Next.js workspace root configuration. Both API and mobile builds verified with 0 errors.
**Next:** User testing and production deployment.

## Progress
### Phase 0 - Design
- [x] Mobbin references per screen (design-references.md complete with Empty state & Session details)
- [x] Palette chosen (warm orange), `ui-tokens.md` filled
- [x] 10 screens sketched & interactive mock screens built (Today & Review)

### Phase 1 - Foundation
- [x] Expo scaffold + NativeWind + Reusables (Button, Card, Badge, Input, EmptyState, BottomSheet, SessionCard, EditableSessionItem, AddMenu)
- [x] i18n (ar/fr) + RTL support + language switch in Settings + RTL reload
- [x] Settings screen (`settings-jomo.png`)
- [x] Add source '+' FAB menu (`add-menu-jobber.png`)
- [x] Clerk auth (`@clerk/expo`, `expo-secure-store`, Luma sign-in sheet with Email OTP, password handling, and Google OAuth SSO via `expo-web-browser`)
- [x] Onboarding welcome screen (`onboarding-luma.png`) on first launch with 3D clay asset & guest bypass

### Phase 2 - Backend
- [x] Drizzle schema + Neon
- [x] /api/extract (Gemini, image + PDF)
- [x] timetables + join routes

### Phase 3 - Import Flow (100% Completed)
- [x] Picker + upload + loading
- [x] Review & Edit screen (Shopify-style form list, editable sessions, low confidence warnings)
- [x] Save + code + QR

### Phase 4 - Today & Week (100% Completed)
- [x] Group selection + store (Zustand)
- [x] Today screen redesign matching mockup direction (`today.png`): EmploiDz wordmark header, student avatar button, greeting line, huge title "Aujourd'hui", standalone group chips (G1/G2/Tous) with icons & mini avatar
- [x] Hero card ("Prochaine séance") with dynamic countdown chip ("dans 25 min") computed with date-fns + devNowOverride support
- [x] Vertical timeline: done check node (teal), concentric glowing orange active node, upcoming hollow ring, and dashed connector
- [x] Session cards with type color accent bar (TP/Cours/TD), title, time on right, room & teacher line
- [x] Floating bottom tab bar (Aujourd'hui, Semaine, Réglages) with active orange pill and semi-transparent surface (no expo-blur)
- [x] Session details (Gentler Streak / Wise bottom sheet)
- [x] Empty state (Headspace / Amie / Rise Science zero-data component)
- [x] Week view (`week.tsx`, Timepage + Monarch day strip & colored cards)

### Phase 5 - Sharing & Deep Linking (100% Completed)
- [x] QR code display (`react-native-qrcode-svg`) with share link
- [x] Live camera barcode scanner with `expo-camera` (~57.0.6)
- [x] Wise-style 6-box short code entry with auto-focus & validation (`join-timetable-modal.tsx`)
- [x] Universal deep linking listener in `_layout.tsx` handling `timetable://join/[code]` and web preview redirects
- [x] Next.js dynamic web preview landing page (`/t/[code]`) with mobile deep link button

### Phase 6 - Notifications, Export & Persistence (100% Completed)
- [x] RFC 5545 iCalendar (`.ics`) generation with 30-min alarm triggers & native export via `expo-sharing`
- [x] Offline persistence with Zustand `persist` middleware backed by `@react-native-async-storage/async-storage`
- [x] Resilient AI extraction pipeline with automatic multi-model fallback (`gemini-3.1-flash-lite` -> `gemini-2.5-flash` -> `gemini-2.0-flash`) against 503 traffic spikes
- [x] Android standalone APK configuration (`app.json` package `dz.univ.timetablescanner` + `eas.json` preview profile)
- [x] Dynamic password step handling in `sign-in-sheet.tsx` for Clerk registrations
- [x] Monarch-style Getting Started setup checklist card on Today screen (`setup-checklist-card.tsx`)
- [x] Instant Tap-to-Copy Room chip with clipboard feedback in `session-detail-sheet.tsx`
- [x] Header quick QR sharing and jump-to-today calendar action in `index.tsx`

### Phase 7 - Premium Motion Layer
- [x] **Motion Phase 1: Foundation (Completed)**
  - Centralized motion tokens in `src/lib/motion.ts` (durations, snappy & soft springs, easings, RTL mirroring, scale tokens).
  - UI-thread interactive press component `src/components/ui/pressable-scale.tsx` with Reanimated and reduced motion detection.
  - Safe 3-level haptics wrapper `src/lib/haptics.ts` (selection, success, error) with Web no-op and graceful fallback.
  - Replaced plain `Pressable`/`TouchableOpacity` across app (Button, FloatingTabBar, SessionCard, NextSessionHeroCard, group chips, session items, modal options, action buttons).
- [x] **Motion Phase 2: Today screen and tab bar (Completed)**
  - Staggered enter slide-up + fade on session cards on initial mount (40ms stagger, max 8 items).
  - Continuous vertical line fills down with `bg-cours` up to current session.
  - Soft pulsing halo ring on current session dot with `PulseConfig`.
  - Done checkmark pop-in with `SpringConfig.pop`.
  - Hero card countdown text cross-fade on time changes.
  - Animated group chips with `interpolateColor` background & dual-layer cross-fade text/icons.
  - Session list cross-fade layout transition on group change (`FadeIn` / `FadeOut`).
  - Sliding active orange pill in bottom tab bar with `SpringConfig.snappy` and native `onLayout` auto RTL mirroring.
  - Tactile icon scale pop on tab selection (1.18 -> 1.12).
- [x] **Motion Phase 3: Week and navigation (Completed)**
  - Animated Day Strip with sliding orange pill (`SpringConfig.snappy`) and cross-fading text & session dots.
  - Directional sliding session list on day switch with RTL flip awareness (`MotionOffset.slideHorizontal` + `SpringConfig.soft`).
  - Screen transitions with Expo Router (`animation: 'shift'` in tabs) & root `GestureHandlerRootView`.
  - Spring-powered Bottom Sheet (`src/components/ui/bottom-sheet.tsx`) with dimmed backdrop fade and native Pan Gesture swipe-down to dismiss (>120px / velocity > 600).
  - Floating Action Button (FAB) "+" rotating +45deg into "×" with `SpringConfig.snappy`.
  - Action items staggering in from bottom up (`reverseIndex * 40ms`) with subtle slide-up and fade.
- [ ] **Motion Phase 4: Import and sharing flow**
- [ ] **Motion Phase 5: Polish & performance audit**
- [x] Verified zero TypeScript errors (`npx tsc --noEmit`) and clean Next.js build (`npm run build`)

## Open Decisions
- Local cache: Resolved with AsyncStorage + Zustand persist middleware
- Calendar Export: Resolved with RFC 5545 iCalendar (`.ics`) via `expo-sharing`
- App Scheme: Standardized to `timetable://`

## Decisions Made
- Visual direction: warm orange primary (#CC4A0E), warm off-white background (#FAF7F2), Headspace-style timeline for Today, Shopify-style form for Review & Edit
- Online app (shared timetables via QR/code), with local cache for offline use
- Arabic + French, dates with date-fns, image + PDF import
- Extraction with Gemini 3.1 Flash-Lite through a server route

