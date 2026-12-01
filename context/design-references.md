# Design References (from Mobbin)

Read this before designing or building any screen. Each screen lists the reference app and the specific pattern to borrow. Copy the pattern, not the branding. Colors come from `ui-tokens.md`.

## Screen Map

| Screen | Reference | Pattern to borrow |
| --- | --- | --- |
| Onboarding | Luma | Soft gradient background, big headline, one large pill CTA at the bottom |
| Sign in | Luma | Bottom sheet with Email / Google buttons (Clerk handles auth) |
| Setup checklist (first launch) | Monarch | "Getting started" card with progress bar and 3 steps: import timetable, choose group, enable reminders |
| Today | Headspace | Vertical timeline with a dot per session (done = check, now = filled, next = empty ring) and one card per session |
| Week | Timepage + Monarch | Day strip at the top (Sun-Thu), session list below; Timepage-style thin colored bar per session |
| Session card | Timepage | Colored vertical bar by type (Cours / TD / TP), title, time, room |
| Import | Airbnb | Two large outlined cards: "Add photo/PDF" and "Take new photo"; progress bar + Back / Next at the bottom |
| Loading (extraction) | Monarch + Apple Store | Simple centered loader plus step labels (upload, read, organize) with a segmented progress bar |
| Review & Edit | Shopify (Edit order) | Cancel pill top-left, grouped sections, summary block, checkbox row, one dark full-width primary button |
| Time / day picker | Turo | Indigo selected circle, light range tint, start/end time controls |
| Add menu ("+") | Jobber | Expanding FAB with labeled actions: Import photo, Import PDF, Scan QR, Enter code |
| Group selection | Gentler Streak | Bottom sheet with radio cards (selected card tinted), full-width Done button |
| Share (QR) | HYPE | Sheet titled "QR Code", timetable name, large QR, code below |
| Scan QR | Telegram | Dark full-screen camera, corner brackets, flashlight button; add "Enter code" link below |
| Enter code | Wise | 6 separate boxes, focused box highlighted, "Join" action above the keyboard (use alphanumeric keyboard) |
| Settings | Jomo | Grouped rows with chevrons, Language row with current value |
| Error / retry | Wise | Bottom sheet with large icon, short message, one "Try again" button |
| Empty state | Headspace, Amie, Rise Science | 1. Headspace: warm friendly icon/illustration, empathetic headline ("No sessions today"), gentle subtitle, rounded pill CTA button ("Explore Week"). 2. Amie: clean minimalist dotted card outline, outline calendar badge, crisp single-line prompt with action link ("Import timetable"). 3. Rise Science: circular soft glowing status badge, warm supportive copy ("Free Day - No sessions"), subtle secondary jump button. |
| Session details (bottom sheet) | Gentler Streak, Wise, Headspace | 1. Gentler Streak: rounded bottom sheet (rounded-3xl) with drag handle, prominent type badge (Cours teal, TD purple, TP orange), bold module title, 2-column metadata cards (Room, Teacher, Group, Duration), and primary pill action. 2. Wise: clean modal sheet with drag bar, prominent headline, structured key-value list rows with subtle borders, contextual action chips (Copy room, Set reminder). 3. Headspace: color-coded header accent bar by session type, live countdown/status badge, teacher & room location pills, and full-width dismiss button. |

## Navigation
Bottom tab bar, 3 to 4 tabs: Today, Week, Import (or "+"), Settings. Headspace uses 3 tabs, Monarch uses 6; stay with 3 or 4.

## Not Used
* Klarna notifications list (reminders are local; only a settings screen is needed)
* Revolut category list (no categories in this app)

## RTL Notes
* References are LTR. Mirror layouts for Arabic: timeline dots, back arrows, chevrons, progress bars, FAB position.
* Day order starts on Sunday.
* OTP boxes (code entry) stay LTR even in Arabic.
