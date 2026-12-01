# Architecture

## Stack
| Layer | Tool | Purpose |
| --- | --- | --- |
| Mobile framework | Expo (React Native) | Core mobile app |
| Navigation | Expo Router | File-based routing |
| Styling | NativeWind v4 | Tailwind CSS for React Native |
| UI Components | React Native Reusables | shadcn/ui port for React Native |
| Auth | Clerk (`@clerk/clerk-expo`) | Sign in on mobile, token sent to the API |
| State | Zustand | Local UI and import-flow state |
| Local cache | AsyncStorage (JSON) | Offline copy of the joined timetable |
| i18n | i18next + react-i18next + expo-localization | Arabic and French, RTL |
| Dates | date-fns (`fr`, `ar-DZ` locales) | Day/week logic, countdowns |
| Files | expo-image-picker, expo-document-picker | Image and PDF import |
| QR | react-native-qrcode-svg, expo-camera | Generate and scan QR |
| Notifications | expo-notifications | Local reminders before sessions |
| API | Next.js route handlers on Vercel | Extraction, timetables, join |
| Database | Neon PostgreSQL + Drizzle ORM | Timetables, sessions, memberships |
| Extraction | Gemini API (`@google/genai`) | Vision extraction from image or PDF |
| Language | TypeScript strict | Throughout |

## Two Projects
- `mobile/` Expo app (this folder's rules apply)
- `api/` Next.js app (API routes only, plus a tiny `/t/[code]` fallback web page for deep links)

## System Boundaries
- The Gemini key lives only on the server (`GEMINI_API_KEY`). Never put it in the mobile app.
- The mobile app never talks to Neon or Gemini directly. Only to `api/`.
- RTL: configured once at app entry; switching language needs an app reload.
- Components: UI primitives in `components/ui/`, owned locally via React Native Reusables.

## Database (Drizzle)
- `timetables`: id, code (unique, 6-8 chars, random), title, owner_id, source_file_url (nullable), created_at
- `sessions`: id, timetable_id, day, group, start, end, module, type, teacher, room
- `memberships`: user_id, timetable_id, group, joined_at

## API Routes
- `POST /api/extract` image or PDF in, `{ sessions: [...] }` out (not saved yet)
- `POST /api/timetables` save reviewed sessions, returns `{ id, code }`
- `GET  /api/timetables/[code]` timetable + sessions
- `POST /api/timetables/[code]/join` create membership with chosen group
- All except the public preview require a Clerk token (Authorization: Bearer).

## Data Flow
Pick file -> compress/validate -> `/api/extract` -> Review screen (editable) -> `/api/timetables` -> code + QR.
Join: scan QR or type code -> `GET /api/timetables/[code]` -> choose group -> `join` -> cache sessions locally -> schedule notifications.
App open: render from local cache first, refresh from API in the background.

## Security Notes
- Short codes must be random and rate limited.
- Only the owner can edit or delete a timetable; members are read-only.
- Limit upload size and file types on the server.
- Do not store anything about teachers beyond the name printed on the timetable.
