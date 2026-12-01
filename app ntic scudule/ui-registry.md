# UI Registry

Living document. Updated after every component is built. Read this before building any new component and match existing patterns.

## How to Use
1. Check if a similar component already exists here.
2. If yes, match its exact classes.
3. If no, build it following ui-rules.md and ui-tokens.md, then add it here.

## Components

### Button (`src/components/ui/button.tsx`)
* **Path:** `src/components/ui/button.tsx`
* **Variants:**
  * `default`: `bg-primary active:bg-primary-pressed` (height 52px, pill `rounded-full`, text `text-surface font-bold`)
  * `secondary`: `bg-muted active:bg-border` (text `text-ink`)
  * `outline`: `border border-border bg-surface active:bg-muted`
  * `ghost`: `bg-transparent active:bg-muted`
  * `soft`: `bg-primary-soft` (text `text-primary`)
  * `danger`: `bg-danger active:opacity-80` (text `text-surface`)
* **Touch Target:** Minimum 44x44px. Full accessibility role button. Supports `loading` spinner and `label`.

### Card (`src/components/ui/card.tsx`)
* **Path:** `src/components/ui/card.tsx`
* **Subcomponents:** `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`
* **Classes:** `rounded-2xl border border-border bg-surface p-4`
* **Invariants:** Flat, surface background, 1px border, no heavy shadows.

### Badge (`src/components/ui/badge.tsx`)
* **Path:** `src/components/ui/badge.tsx`
* **Variants:**
  * `cours`: `bg-cours-soft text-cours border border-cours/20` (`#E6F4F2` / `#0F766E`)
  * `td`: `bg-td-soft text-td border border-td/20` (`#F0EAFB` / `#6D28D9`)
  * `tp`: `bg-tp-soft text-tp border border-tp/20` (`#FFF1E6` / `#C2410C`)
  * `warning`: `bg-warning/15 text-warning border border-warning/30`
  * `success`: `bg-success/15 text-success border border-success/30`
  * `default`: `bg-primary-soft text-primary`
  * `outline`: `border border-border bg-surface text-ink-soft`
* **Invariants:** Always pair color with the type label (Cours / TD / TP). Pill shape `rounded-full px-3 py-1`.

### Input (`src/components/ui/input.tsx`)
* **Path:** `src/components/ui/input.tsx`
* **Classes:** `h-12 min-h-[44px] px-4 rounded-xl border border-border bg-surface text-ink text-start text-base focus:border-primary`
* **Features:** Minimum 44px touch target, logical `text-start` for RTL/LTR, warning state (`border-warning bg-warning/5`) for low-confidence extracted timetable items, and error message state.

### EmptyState (`src/components/ui/empty-state.tsx`)
* **Path:** `src/components/ui/empty-state.tsx`
* **Mobbin Reference:** Headspace + Amie + Rise Science
* **Classes:** `items-center justify-center p-8 bg-surface rounded-3xl border border-dashed border-border mx-4 my-6`
* **Features:** Soft glowing primary-soft icon pill (`w-16 h-16 rounded-full bg-primary-soft`), bold title, supportive subtitle, and full-width primary pill action.

### BottomSheet (`src/components/ui/bottom-sheet.tsx`)
* **Path:** `src/components/ui/bottom-sheet.tsx`
* **Mobbin Reference:** Gentler Streak + Wise
* **Classes:** `bg-surface rounded-t-3xl border-t border-border px-6 pt-3 pb-8 max-h-[85%]`
* **Features:** Rounded top corners (`rounded-t-3xl`), centered drag handle (`w-12 h-1.5 rounded-full bg-border`), transparent dark backdrop (`bg-ink/40`), and top-end close button.

### SessionDetailSheet (`src/components/session-detail-sheet.tsx`)
* **Path:** `src/components/session-detail-sheet.tsx`
* **Mobbin Reference:** Gentler Streak + Wise + Headspace
* **Features:** Displays session type badge (Cours teal `#0F766E`, TD purple `#6D28D9`, TP orange `#C2410C`), time slot with Clock icon, full module name, 2-column metadata grid (`bg-muted/70 rounded-2xl p-3.5`) for Room, Group, and Teacher, and primary pill reminder toggle action + optional edit button.

### SessionCard (`src/components/session-card.tsx`)
* **Path:** `src/components/session-card.tsx`
* **Mobbin Reference:** Headspace (`today-headspace.png`)
* **Classes:**
  * Card Container: `rounded-3xl bg-surface border border-border/80 p-4 shadow-sm`
  * Two-Column Layout: Left column text/metadata + `•••` action button; Right column stylized graphic tile `w-[105px] h-[95px] rounded-2xl` matching session type colors.
  * Continuous Dashed Timeline: `border-r-2 border-dashed border-border/80` behind nodes.
  * Timeline Nodes:
    * Completed: `w-6 h-6 rounded-full bg-success` with white checkmark.
    * Current / In-progress: `w-6 h-6 rounded-full bg-accent` with centered white dot.
    * Upcoming: `w-6 h-6 rounded-full border-2 border-border bg-surface`.
* **Colors & Tokens:** Cours (`#0F766E` / `#E6F4F2`), TD (`#6D28D9` / `#F0EAFB`), TP (`#C2410C` / `#FFF1E6`), `accent` (`#F97316`), `ink` (`#1F1B16`), `ink-soft` (`#6B6258`).
* **Features:** Two-column Headspace card layout, multi-line bold title, type & room pills, tabular-nums time, teacher, `•••` more actions button, and dynamic RTL support.


### EditableSessionItem (`src/components/editable-session-item.tsx`)
* **Path:** `src/components/editable-session-item.tsx`
* **Mobbin Reference:** Shopify (Edit Order form list)
* **Classes:** `rounded-2xl border bg-surface mb-3 overflow-hidden`. Low-confidence warning: `border-warning/60 bg-warning/5`.
* **Features:** Collapsible header summary with quick badges and expand chevron; expanded section contains module text input, type pills (Cours/TD/TP), group chips (ALL/G1/G2), day pills, start/end time inputs, room/teacher inputs, and delete action.

### AddMenu (`src/components/add-menu.tsx`)
* **Path:** `src/components/add-menu.tsx`
* **Mobbin Reference:** Jobber (`add-menu-jobber.png`)
* **Classes:**
  * FAB Button: `w-14 h-14 rounded-full bg-primary shadow-lg items-center justify-center active:bg-primary-pressed elevation-6`
  * Close Button: `w-14 h-14 rounded-full bg-ink shadow-lg items-center justify-center active:bg-ink-soft elevation-6`
  * Action Pill: `bg-surface px-4 py-2 rounded-2xl shadow-sm border border-border`
  * Action Icon Button: `w-12 h-12 rounded-full bg-surface border border-border shadow-md items-center justify-center`
* **Features:**
  * Jobber-style expanding action stack over dimmed backdrop (`bg-ink/40`).
  * 4 action items: Import photo (`#CC4A0E`), Import PDF (`#0F766E`), Scan QR (`#6D28D9`), Enter code (`#C2410C`).
  * Smooth placeholder alerts with target Phase info.
  * In-place alignment: close button perfectly replaces open button position.
  * Bidirectional layout: Automatically flips to left in RTL (Arabic) and right in LTR (French).

### SettingsScreen (`src/app/settings.tsx`)
* **Path:** `src/app/settings.tsx`
* **Mobbin Reference:** Jomo (`settings-jomo.png`)
* **Classes:**
  * Card Container: `bg-surface rounded-3xl border border-border/80 p-5 mb-5 shadow-sm`
  * Row Item: `flex-row items-center justify-between p-4 border-b border-border/50 active:bg-muted/40`
  * Icon Pill: `w-9 h-9 rounded-full items-center justify-center me-3`
* **Features:**
  * Student profile card with user avatar, name, and study field.
  * Active timetable card with code badge and interactive group switch (`ALL` / `G1` / `G2`).
  * Grouped list rows: Language row (with active language and chevron), Reminders toggle with switch, Appearance light theme indicator, and App version info.
  * Interactive language selector bottom sheet supporting French (LTR) and Arabic (RTL) with asynchronous preference persistence and instant reload via `expo-updates`.

### SignInSheet (`src/components/auth/sign-in-sheet.tsx`)
* **Path:** `src/components/auth/sign-in-sheet.tsx`
* **Mobbin Reference:** Luma (`signin-luma.png`)
* **Classes:**
  * Header Badge: `w-12 h-12 rounded-full bg-primary-soft items-center justify-center mb-4`
  * Action Buttons: `w-full my-1` with primary pill styling and Google social icon button
  * Input: `text-center font-bold tracking-widest text-xl mb-3` for 6-digit verification code
* **Features:**
  * Luma-inspired modal bottom sheet for seamless authentication.
  * Direct integration with Clerk (`@clerk/expo/legacy` hooks: `useSignIn`, `useSignUp`).
  * Email passwordless code flow: automatically attempts sign-in or creates new student account and triggers email verification code.
  * 6-digit verification step with auto-finalize and session activation.
  * Hardware-backed token cache via `expo-secure-store`.
  * Multi-language support (French & Arabic) with clean error handling and success state.

### OnboardingView (`src/components/onboarding/onboarding-view.tsx`)
* **Path:** `src/components/onboarding/onboarding-view.tsx`
* **Mobbin Reference:** Luma (`onboarding-luma.png`)
* **Classes:**
  * Container: `flex-1 bg-background justify-between`
  * Hero Orbit Area: `flex-1 items-center justify-center relative my-2`
  * Primary Pill CTA: `w-full h-14 bg-primary active:bg-primary-pressed rounded-full flex-row items-center justify-center shadow-md shadow-primary/25`
  * Secondary Action: `w-full h-12 rounded-full items-center justify-center active:bg-muted/60`
* **Features:**
  * Luma-inspired initial launch welcome screen for first-time users.
  * Ambient background glows (`bg-primary-soft/40 blur-3xl`) and concentric orbit rings.
  * Custom 3D claymorphic student timetable hero illustration (`onboarding-hero.jpg`) with Reanimated breathing/floating micro-animation.
  * Header brand sparkle badge (`Emploi NTIC✦` / `جدول الحصص✦`).
  * Bold 2-tone display headline and empathetic subtitle.
  * "Commencer" / "ابدأ الآن" primary CTA directly triggers the `SignInSheet` (Clerk auth).
  * "Continuer sans compte" / "المتابعة بدون حساب" guest bypass saving `@has_onboarded` to `AsyncStorage`.
  * Fully mirrored for Arabic RTL and French LTR.
  * Replayable anytime from Settings.









