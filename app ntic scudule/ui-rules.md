## Component Rules
* Before building any custom UI element from scratch, check if a primitive exists in React Native Reusables (Button, Card, Dialog, Tabs, Sheet...).
* All components must be accessible and tap-friendly (minimum 44x44 touch targets).
* Stick strictly to the design tokens mapped in Tailwind; do not introduce arbitrary hex codes.
* Check `ui-registry.md` before building a component; match existing classes.

## Screens (design these first, 10)
1. Onboarding (language + sign in)
2. Group selection
3. Today
4. Week
5. Import (pick image / PDF)
6. Extraction loading
7. Review & Edit
8. Session details (bottom sheet)
9. Share (QR + code) and Join (scan / enter code)
10. Settings (language, reminders) and Empty states

## Session Card
* Color or tint by type: Cours (light), TD (medium), TP (strong).
* Shows: time, module, type chip, room, teacher.
