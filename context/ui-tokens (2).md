# UI Tokens

Design tokens for the Timetable Scanner. Direction: warm orange (Headspace / Gentler Streak feel), warm off-white surfaces, flat rounded cards. Contrast ratios were checked (WCAG AA for text).

## Colors
| Token | Value | Use |
| --- | --- | --- |
| `background` | `#FAF7F2` | Main app background |
| `surface` | `#FFFFFF` | Cards, sheets |
| `muted` | `#F1ECE5` | Inputs, inactive chips, pressed rows |
| `border` | `#E8E1D8` | Card and input borders |
| `primary` | `#CC4A0E` | Primary buttons, links, active tab (white text = 4.6:1) |
| `primary-pressed` | `#B0400C` | Pressed state |
| `primary-soft` | `#FFF1E6` | Selected card background, soft highlights |
| `accent` | `#F97316` | Timeline dots, progress bars, icons only (never text) |
| `text-primary` | `#1F1B16` | Titles and body |
| `text-secondary` | `#6B6258` | Subtitles, hints |
| `success` | `#15803D` | Done check, saved |
| `warning` | `#B45309` | Low-confidence extracted fields |
| `danger` | `#B91C1C` | Errors, delete |

## Session Type Colors
Always pair color with the type label (Cours / TD / TP). Never rely on color alone.
| Type | Main (bar, text) | Tint (chip/card bg) |
| --- | --- | --- |
| Cours | `#0F766E` | `#E6F4F2` |
| TD | `#6D28D9` | `#F0EAFB` |
| TP | `#C2410C` | `#FFF1E6` |

## Shape, Spacing, Type
* Radius: `rounded-2xl` (16px) cards, `rounded-3xl` (24px) bottom sheets, `rounded-full` buttons/chips.
* Primary button: full width, height 52, pill, white bold text.
* Cards: flat, `surface` background, 1px `border`, no heavy shadows.
* Touch targets: minimum 44x44.
* Fonts: Cairo (Arabic) and system or Inter (French). Headings `font-bold`, body regular.
* Tabular numbers for times (`tabular-nums`).

## Tailwind (NativeWind) mapping
```js
// tailwind.config.js -> theme.extend.colors
colors: {
  background: "#FAF7F2",
  surface: "#FFFFFF",
  muted: "#F1ECE5",
  border: "#E8E1D8",
  primary: { DEFAULT: "#CC4A0E", pressed: "#B0400C", soft: "#FFF1E6" },
  accent: "#F97316",
  ink: { DEFAULT: "#1F1B16", soft: "#6B6258" },
  success: "#15803D",
  warning: "#B45309",
  danger: "#B91C1C",
  cours: { DEFAULT: "#0F766E", soft: "#E6F4F2" },
  td: { DEFAULT: "#6D28D9", soft: "#F0EAFB" },
  tp: { DEFAULT: "#C2410C", soft: "#FFF1E6" },
}
```

## Invariants
* Never use raw hex codes in components; use the tokens above.
* Layouts must flow RTL in Arabic and LTR in French. Avoid `flex-row-reverse` hacks.
* `accent` is decorative only; text on or in orange uses `primary`, `primary-pressed` or white on `primary`.
* Dark mode is out of scope for the MVP.
