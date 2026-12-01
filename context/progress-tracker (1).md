# Progress Tracker: Timetable Scanner

Update this file after every completed feature. Any AI agent reading this should immediately know what is done, in progress, and next.

## Current Status
**Phase:** 0 - Design
**Last completed:** Mobbin references collected (design-references.md), palette chosen (warm orange), ui-tokens.md filled
**Next:** Sketch the 10 screens (Today and Review first), then Phase 1 scaffold

## Progress
### Phase 0 - Design
- [x] Mobbin references per screen (see design-references.md; Empty state and Session details still missing)
- [x] Palette chosen (warm orange), `ui-tokens.md` filled
- [ ] 10 screens sketched

### Phase 1 - Foundation
- [ ] Expo scaffold + NativeWind + Reusables
- [ ] i18n (ar/fr) + RTL + font
- [ ] Clerk auth

### Phase 2 - Backend
- [ ] Drizzle schema + Neon
- [ ] /api/extract (Gemini, image + PDF)
- [ ] timetables + join routes

### Phase 3 - Import Flow
- [ ] Picker + upload + loading
- [ ] Review & Edit
- [ ] Save + code + QR

### Phase 4 - Today & Week
- [ ] Group selection + cache
- [ ] Today / Week / details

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
