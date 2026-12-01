# Library Docs

Project-specific usage patterns for the third party libraries in this project. Covers only how we use each library here. Read the relevant section before implementing a feature that touches it.

## Before Using Any Library
1. Check `AGENTS.md` at the project root for installed skills.
2. Check whether an MCP server is configured (Expo, Clerk, etc.) and use it first.
3. Read this file for project-specific rules.

Order of authority: MCP server -> Skills (AGENTS.md) -> This file -> General training knowledge.
Library APIs change often. Verify signatures against current docs before relying on the snippets below.

---

## Clerk (mobile + API)

Mobile (`mobile/app/_layout.tsx`):
```tsx
import { ClerkProvider } from "@clerk/clerk-expo";
import { tokenCache } from "@clerk/clerk-expo/token-cache";

<ClerkProvider
  publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
  tokenCache={tokenCache}
>
  {children}
</ClerkProvider>
```
Calling the API:
```ts
const { getToken } = useAuth();
const token = await getToken();
await fetch(`${API_URL}/api/timetables`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});
```
API route:
```ts
import { auth } from "@clerk/nextjs/server";
const { userId } = await auth();
if (!userId) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
```
Rules: every write route checks `userId`. Never trust a `user_id` sent by the client.

---

## Drizzle + Neon (`api/`)
```ts
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
export const db = drizzle(neon(process.env.DATABASE_URL!));
```
Rules:
- Schema in `db/schema.ts`: `timetables`, `sessions`, `memberships` (see architecture.md).
- Scope owner-only actions by `owner_id = userId`.
- Generate the short code with a crypto-random generator and retry on unique collision.
- Save sessions in one transaction/batch with the timetable.

---

## Gemini extraction (`api/app/api/extract/route.ts`)
- SDK: `@google/genai`. Model name from `GEMINI_MODEL` env var, key from `GEMINI_API_KEY`.
- Send the file as `inlineData` (image/* or application/pdf) plus the prompt. `responseMimeType: "application/json"`, `temperature: 0`.
- Always parse with `JSON.parse` inside try/catch, then validate with zod (day enum, "HH:MM", type enum). Reject or clean invalid items.
- Limit upload size (6 MB) and allowed MIME types on the server.
- Never trust the output: the Review screen is mandatory before saving.
- Free tier has rate limits: return a clear 429-style error to the app and let the user retry.

---

## Importing files (mobile)
```ts
import * as ImagePicker from "expo-image-picker";
const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });

import * as DocumentPicker from "expo-document-picker";
const d = await DocumentPicker.getDocumentAsync({
  type: ["application/pdf", "image/*"],
  copyToCacheDirectory: true,
});
```
Upload with `FormData` (`{ uri, name, type }`). Never use `localhost` as the API URL on a device; use the deployed URL or the computer's LAN IP in dev.

---

## i18next + RTL
- Files: `locales/ar.json`, `locales/fr.json`. Default from `expo-localization`, user can override in Settings.
- RTL:
```ts
import { I18nManager } from "react-native";
import * as Updates from "expo-updates";
const isAr = lang === "ar";
if (I18nManager.isRTL !== isAr) {
  I18nManager.allowRTL(isAr);
  I18nManager.forceRTL(isAr);
  await Updates.reloadAsync(); // the change needs a reload
}
```
- Use logical Tailwind classes (`ms-`, `me-`, `text-start`).
- Timetable content (module/teacher names) is shown exactly as extracted, never translated.

---

## date-fns
- Locales: `import { fr, arDZ } from "date-fns/locale"`. Pass `{ locale }` to `format`.
- Week starts on Sunday for this app: `{ weekStartsOn: 0 }`.
- Session times are "HH:MM" strings. Build a Date for "next session" comparisons only at runtime.

---

## expo-notifications (local reminders)
- Ask permission once, in context (when the user enables reminders). On Android create a notification channel.
- Schedule one weekly notification per session of the user's group:
```ts
await Notifications.scheduleNotificationAsync({
  content: { title: `${module} (${type})`, body: `${start} - ${room ?? ""}` },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
    weekday, // 1 = Sunday ... 7 = Saturday
    hour, minute,
  },
});
```
- When the cache changes: `cancelAllScheduledNotificationsAsync()` then reschedule.
- Reminder offset (default 30 min) is a setting; subtract it before computing hour/minute.

---

## QR (generate + scan)
```tsx
import QRCode from "react-native-qrcode-svg";
<QRCode value={`https://<api-domain>/t/${code}`} size={220} />
```
```tsx
import { CameraView } from "expo-camera";
<CameraView
  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
  onBarcodeScanned={handled ? undefined : onScan}
/>
```
Rules: set a `handled` flag after the first scan to avoid repeated triggers. Accept both a full link and a bare code. Handle camera permission denied with a manual code entry fallback.

---

## Local cache
- Store the joined timetable (sessions for the chosen group + metadata) as one JSON value (AsyncStorage). Render from cache first, refresh from API in the background.
- Switch to expo-sqlite only if the data or queries outgrow a single JSON value (see Open Decisions in progress-tracker.md).
