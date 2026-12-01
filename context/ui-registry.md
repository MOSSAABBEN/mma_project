# UI Registry

Living document. Updated after every component is built. Read this before building any new component and match existing patterns.

## How to Use
1. Check if a similar component already exists here.
2. If yes, match its exact classes.
3. If no, build it following ui-rules.md and ui-tokens.md, then add it here.

## Components

### PressableScale (`src/components/ui/pressable-scale.tsx`)
* **Path:** `src/components/ui/pressable-scale.tsx`
* **Purpose:** Universal interactive tactile feedback wrapper built with `react-native-reanimated` running on UI thread.
* **Features:**
  * Configurable spring scale (`scaleTo`: button `0.97`, card `0.98`, chip `0.96`, tab `0.95`).
  * Smooth micro opacity feedback (`opacityTo`: `0.90`).
  * `useReducedMotion()` support (disables scale animations and uses gentle opacity fade when system reduce-motion is enabled).
  * Safe multi-level haptics integration (`haptic`: `'selection' | 'success' | 'error' | 'none'`).
  * Works with NativeWind `className` and full `PressableProps`.

### Motion Design Tokens (`src/lib/motion.ts`)
* **Path:** `src/lib/motion.ts`
* **Purpose:** Single source of truth for motion timing, springs, and directional transformations.
* **Tokens:**
  * `MotionDuration`: micro (120ms, 150ms, 180ms), transition (220ms, 260ms, 320ms), stagger (30ms, 40ms, 60ms).
  * `SpringConfig`: snappy (`damping: 18, stiffness: 220, mass: 0.8`), soft (`damping: 24, stiffness: 140, mass: 1`).
  * `MotionEasing`: standard (Apple-style decelerate bezier), outCubic, linear.
  * `MotionScale`: button (0.97), card (0.98), chip (0.96), tab (0.95).
  * `getRTLDirection(isRTL, dir)`: RTL-aware animation mirroring.

### Haptic Feedback Wrapper (`src/lib/haptics.ts`)
* **Path:** `src/lib/haptics.ts`
* **Purpose:** Multi-level haptic engine (selection, success, error) with zero crash when `expo-haptics` is absent or on Web.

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
* **Classes:** `items-center justify-center p-8 bg-surface rounded-2xl border border-dashed border-border mx-4 my-6`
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
* **Mobbin Reference:** Timepage (`session-card-timepage.png`) + Headspace timeline
* **Classes:**
  * Card Container: `rounded-2xl bg-surface border border-border/80 overflow-hidden shadow-sm`
  * Timepage Accent Bar: `w-1.5 self-stretch` with type color (`bg-cours`, `bg-td`, `bg-tp`).
  * Continuous Dashed Timeline: `border-r-2 border-dashed border-border/80` behind nodes.
  * Timeline Nodes:
    * Completed: `w-6 h-6 rounded-full bg-success` with white checkmark.
    * Current / In-progress: `w-6 h-6 rounded-full bg-accent` with centered white dot.
    * Upcoming: `w-6 h-6 rounded-full border-2 border-border bg-surface`.
* **Colors & Tokens:** Cours (`#0F766E` / `#E6F4F2`), TD (`#6D28D9` / `#F0EAFB`), TP (`#C2410C` / `#FFF1E6`), `accent` (`#F97316`), `ink` (`#1F1B16`), `ink-soft` (`#6B6258`).
* **Features:** Timepage vertical accent strip, prominent module title with full breathing room, type badge pill, room & teacher metadata, tabular-nums time slot, `•••` action button with 48pt effective hitSlop, and dynamic RTL support.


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

### FloatingTabBar (`src/components/navigation/floating-tab-bar.tsx`)
* **Path:** `src/components/navigation/floating-tab-bar.tsx`
* **Mobbin Reference:** Custom floating bottom navigation direction (`context/design/mockups/today.png`)
* **Classes:**
  * Wrapper: `absolute left-0 right-0 z-40 items-center px-6` with safe-area bottom offset
  * Floating Capsule: `rounded-full bg-surface/95 border border-border/80 px-2 py-1.5 shadow-lg`
  * Active Tab Pill: `bg-primary px-4 py-2.5 rounded-full shadow-xs active:bg-primary-pressed`
  * Inactive Tab: `flex-col items-center justify-center px-4 py-1.5 rounded-full active:bg-muted`
* **Features:**
  * 3 primary tabs: Aujourd'hui (active orange pill with CalendarCheck2 icon + text), Semaine (CalendarDays), Réglages (Settings).
  * Smooth semi-transparent white surface without `expo-blur` dependency.
  * Auto-reversing layout for Arabic RTL.

### NextSessionHeroCard (`src/components/today/next-session-hero-card.tsx`)
* **Path:** `src/components/today/next-session-hero-card.tsx`
* **Mobbin Reference:** Mockup Hero Direction (`context/design/mockups/today.png`)
* **Classes:**
  * Container: `bg-primary-soft border border-primary/20 rounded-2xl p-4 mb-5`
  * Countdown Chip: `bg-primary px-3 py-1 rounded-full shadow-xs` (text `text-xs font-bold text-white tabular-nums`)
  * Type Pill: `px-2.5 py-0.5 rounded-full` (`bg-tp`, `bg-cours`, `bg-td`)
* **Features:**
  * Highlights next upcoming or in-progress session with date-fns countdown calculation.
  * Dev-only `devNowOverride` support (defaults to '09:15' to match screenshot countdown "dans 25 min").
  * Tap card opens session detail bottom sheet.
  * Reanimated countdown cross-fade badge on time change.

---

### Animated Group Chip (`src/components/today/animated-group-chip.tsx`)
* **Category:** Component / Navigation / Filter
* **Path:** `src/components/today/animated-group-chip.tsx`
* **Features:**
  * Smooth UI-thread background and border color interpolation (`interpolateColor`) on selection.
  * Dual-layer stacked icon and label cross-fade between ink-soft and white.
  * Integrated `PressableScale` tactile spring feedback with `haptic="selection"`.
  * Variants for primary orange and teal ("Repos" weekend chip).

---

### Animated Sliding Tab Bar (`src/components/navigation/floating-tab-bar.tsx`)
* **Category:** Navigation
* **Path:** `src/components/navigation/floating-tab-bar.tsx`
* **Features:**
  * Active orange pill glides between tabs using UI-thread `withSpring(target, SpringConfig.snappy)`.
  * Dynamic layout measurement via native `onLayout` with RTL auto-mirroring.
  * Tactile icon bounce (`SpringConfig.snappy` 1.18 -> 1.12) on tab selection.
  * Full accessibility, `useReducedMotion` fallback to linear fades.

---

### Animated Day Strip & Directional Week List (`src/app/week.tsx`)
* **Category:** Screen / Motion
* **Path:** `src/app/week.tsx`
* **Features:**
  * Active orange pill glides between days with snappy spring.
  * Sessions list below smoothly slides in the direction of the day change (automatically mirrors in RTL Arabic).
  * Dual-layer stacked text and session count indicator dots cross-fade to white.

---

### Spring Bottom Sheet with Pan Gesture (`src/components/ui/bottom-sheet.tsx`)
* **Category:** Component / Overlay
* **Path:** `src/components/ui/bottom-sheet.tsx`
* **Features:**
  * Soft spring slide-up (`SpringConfig.soft`) with dimmed backdrop fade.
  * Native Pan Gesture handler on drag handle for intuitive swipe-down to dismiss (>120px or velocity > 600).
  * Springs back smoothly if drag is aborted.

---

### Animated FAB "+" Menu (`src/components/add-menu.tsx`)
* **Category:** Component / Action
* **Path:** `src/components/add-menu.tsx`
* **Features:**
  * FAB "+" icon rotates +45deg into "×" with `SpringConfig.snappy`.
  * Action items stagger in from the bottom up (`reverseIndex * 40ms`) with subtle slide-up and fade.
  * Dimmed backdrop fade with tap-to-dismiss.





