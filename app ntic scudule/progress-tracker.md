# Progress Tracker: Timetable Scanner

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, in progress, and next.

## Current Status
**Phase:** 5 - Sharing (In Progress)
**Last completed:** Completed Phase 4 (100%): built Week screen (`mobile/src/app/week.tsx`, Timepage + Monarch horizontal day strip Sun-Thu with colored type indicators, segmented group filter, colored vertical bar session cards, and added Week tab in `_layout.tsx`).
**Next:** Phase 5 Sharing (QR scan with camera + Wise-style 6-character code entry to join shared timetables).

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
- [x] Clerk auth (`@clerk/expo`, `expo-secure-store`, Luma sign-in sheet)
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
- [x] Today screen (Headspace-style vertical timeline, next session banner)
- [x] Session details (Gentler Streak / Wise bottom sheet)
- [x] Empty state (Headspace / Amie / Rise Science zero-data component)
- [x] Week view (`week.tsx`, Timepage + Monarch day strip & colored cards)

### Phase 5 - Sharing
- [ ] QR scan + code entry
- [ ] Deep link


### Phase 5 - Sharing
- [ ] QR scan + code entry
- [ ] Deep link

### Phase 6 - Notifications & Polish
- [ ] Local reminders
- [ ] RTL/a11y/error pass
- [ ] EAS APK

## Open Decisions
- Local cache: AsyncStorage JSON vs expo-sqlite
- Clerk accounts vs no-login with owner token
- TanStack Query vs plain fetch
- App name

## Decisions Made
- Visual direction: warm orange primary, warm off-white background, Headspace-style timeline for Today, Shopify-style form for Review & Edit
- Online app (shared timetables via QR/code), with local cache for offline use
- Arabic + French, dates with date-fns, image + PDF import
- Extraction with Gemini through a server route
