# NovaCalc — Technical Documentation

**Live app:** [https://novacalc.onrender.com](https://novacalc.onrender.com)

This document explains what NovaCalc is, how it is structured, and how each major part of the application works.

---

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [How the App Boots](#how-the-app-boots)
4. [Calculator Engine](#calculator-engine)
5. [State Management](#state-management)
6. [UI Layer](#ui-layer)
7. [Persistence](#persistence)
8. [PWA & Offline Support](#pwa--offline-support)
9. [Sound & Haptics](#sound--haptics)
10. [Deployment](#deployment)
11. [File Reference](#file-reference)

---

## Overview

NovaCalc is a single-page React application packaged as a Progressive Web App (PWA). It presents a futuristic calculator interface inspired by holographic / cyberpunk operating systems.

The app runs entirely in the browser. There is no backend server. All calculations, settings, and history are handled client-side.

### Core capabilities

| Feature | Implementation |
|---------|----------------|
| Math evaluation | Custom TypeScript expression parser |
| UI | React components + Framer Motion |
| Styling | Tailwind CSS v4 with custom sci-fi theme |
| Settings & history | `localStorage` |
| History backup | IndexedDB (optional durability layer) |
| Offline mode | Service Worker via `vite-plugin-pwa` / Workbox |
| Hosting | Render Static Site |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CalculatorPage                     │
│  (orchestrates hooks, layout, panels, effects)       │
└──────────┬──────────────────────────┬───────────────┘
           │                          │
    ┌──────▼──────┐            ┌──────▼──────┐
    │    Hooks    │            │  Components │
    │ useCalculator│            │ Display     │
    │ useSettings  │            │ Keypad      │
    │ useClock     │            │ StatusPanel │
    │ useInstall.. │            │ Effects...  │
    └──────┬──────┘            └─────────────┘
           │
    ┌──────▼──────────────────────────────┐
    │            Services & Utils          │
    │  expressionParser · storage · sound  │
    │  haptics · indexedDb · formatNumber  │
    └─────────────────────────────────────┘
```

Data flows in one direction:

1. User taps a button or presses a key.
2. `useCalculator` dispatches an action to the reducer.
3. The reducer updates expression/display state and optionally calls services.
4. On evaluate, the expression parser computes the result.
5. React re-renders the display and related UI.

---

## How the App Boots

### Entry point: `src/main.tsx`

```tsx
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CalculatorPage />
  </StrictMode>
)
```

### Startup sequence

1. **HTML loads** — fonts, meta tags, and PWA manifest are read from `index.html`.
2. **React mounts** `CalculatorPage`.
3. **Startup animation** plays once per browser session (`sessionStorage` flag).
4. **Service worker registers** automatically via `vite-plugin-pwa` (production builds only).
5. **Settings hydrate** from `localStorage` (theme, sound, haptics, scientific mode).
6. **Calculator state hydrates** — saved expression, memory value, and history are restored.

---

## Calculator Engine

### Location: `src/utils/expressionParser.ts`

NovaCalc does not use `eval()`. Instead it uses a safe, custom parser built in two stages.

### Stage 1 — Tokenizer

The input string is scanned character by character and converted into tokens:

| Input | Token type |
|-------|------------|
| `42`, `3.14` | `number` |
| `+`, `-`, `*`, `/`, `^` | `operator` |
| `(`, `)` | `lparen`, `rparen` |
| `sin`, `cos`, `log`, etc. | `function` |
| `π`, `e` | `constant` |
| `!` | `factorial` |
| `%` | `percent` |

Unary minus is detected automatically (e.g. `-5` or `(-3)`).

### Stage 2 — Recursive descent parser

Operator precedence (lowest to highest):

1. Addition / subtraction (`+`, `-`)
2. Multiplication / division (`*`, `/`)
3. Exponentiation (`^`)
4. Unary minus
5. Postfix factorial (`!`) and percent (`%`)
6. Primary values (numbers, constants, functions, parentheses)

### Scientific functions

| Function | Behaviour |
|----------|-----------|
| `sin`, `cos`, `tan` | Trigonometry in **degrees** |
| `log` | Base-10 logarithm |
| `ln` | Natural logarithm |
| `sqrt` | Square root |
| `n!` | Factorial (integers only, max 170) |
| `π`, `e` | Math constants |

### Error handling

The parser throws `ExpressionError` for invalid input:

- Division by zero
- Invalid factorial (negative or non-integer)
- Missing parentheses
- Unknown identifiers
- Log/sqrt of negative numbers

Errors are caught by the calculator reducer and shown on the display in red.

### Number formatting: `src/utils/formatNumber.ts`

Results are formatted for the display:

- Very large or very small numbers use scientific notation.
- Precision is capped at 16 significant digits.
- `Infinity` and `NaN` show as `Error`.

---

## State Management

### `useCalculator` hook (`src/hooks/useCalculator.ts`)

Uses React `useReducer` for predictable calculator state.

#### State shape

```ts
{
  expression: string      // raw input being built
  display: string         // what the user sees
  lastResult: string|null
  error: string|null
  memory: number
  historyOpen: boolean
  history: HistoryEntry[]
}
```

#### Key actions

| Action | Effect |
|--------|--------|
| `INPUT` | Appends a character to the expression |
| `CLEAR` | Resets expression and display |
| `CLEAR_ENTRY` | Clears current entry only |
| `BACKSPACE` | Removes last character |
| `EVALUATE` | Runs parser, saves to history, shows result |
| `MEMORY_ADD` / `MEMORY_SUBTRACT` | Adds/subtracts current value from memory |
| `MEMORY_RECALL` | Loads memory into display |
| `MEMORY_CLEAR` | Sets memory to 0 |

#### Keyboard support

A global `keydown` listener maps physical keys to the same actions as the on-screen keypad. Input fields are excluded so typing elsewhere is unaffected.

### `useSettings` hook (`src/hooks/useSettings.ts`)

Manages user preferences persisted to `localStorage`:

- `theme` — `dark` or `light`
- `soundEnabled` — UI click/error/success sounds
- `hapticsEnabled` — mobile vibration feedback
- `scientificMode` — show/hide scientific keypad row

Theme is applied via `data-theme` attribute on `<html>`.

---

## UI Layer

### Page layout: `src/pages/CalculatorPage.tsx`

The page composes all visual layers:

| Layer | Component | Purpose |
|-------|-----------|---------|
| Background | `GridBackground` | Animated neon grid + gradient glow |
| Ambient | `Particles` | Canvas-based floating particles |
| Overlay | `.scanlines` CSS | CRT-style scan-line effect |
| Intro | `StartupAnimation` | Boot sequence on first visit |
| Header | inline | App title and subtitle |
| Status | `StatusPanel` | Clock, system messages, toggles |
| Core | `Display` + `Keypad` | Calculator interface |
| Side panel | `HistoryPanel` | Slide-in calculation log |
| Footer | inline | "built by @Adrian" credit link |
| PWA | `InstallBanner` | Prompt to install the app |

### Display (`src/components/Display.tsx`)

Shows two lines:

1. **Expression line** — the formula being typed (truncated if long).
2. **Result line** — current value or error, animated on change.

A `COPY` button writes the current display value to the clipboard. A memory indicator (`M`) appears when memory is non-zero.

### Keypad (`src/components/Keypad.tsx`)

Three button groups:

1. **Memory row** — MC, MR, M+, M−
2. **Scientific row** — sin, cos, tan, log, ln, √, x^y, n!, π, e (toggleable)
3. **Main row** — digits, operators, brackets, AC, CE, backspace, equals

Each button uses `CalcButton` with Framer Motion tap/hover animations.

### Visual effects

| Effect | Technique |
|--------|-----------|
| Glass panels | `backdrop-filter: blur` + semi-transparent background |
| Neon borders | CSS gradient mask pseudo-element |
| Energy pulse | CSS `@keyframes energy-pulse` on display panel |
| Grid drift | Framer Motion `backgroundPosition` animation |
| Particles | HTML Canvas `requestAnimationFrame` loop |
| Button press | Framer Motion `whileTap={{ scale: 0.92 }}` |

### Fonts

- **Orbitron** — display headings, buttons, clock (sci-fi feel)
- **Rajdhani** — body text, labels, history entries

Loaded from Google Fonts in `index.html` and cached offline by the service worker.

---

## Persistence

### Primary storage: `localStorage` (`src/services/storage.ts`)

| Key | Data |
|-----|------|
| `novacalc-settings` | Theme, sound, haptics, scientific mode |
| `novacalc-history` | Array of calculation history entries |
| `novacalc-memory` | Memory register value |
| `novacalc-expression` | In-progress expression (survives refresh) |

### Secondary storage: IndexedDB (`src/services/indexedDb.ts`)

History entries are also backed up to IndexedDB after each calculation. This is a durability enhancement — if `localStorage` is cleared, IndexedDB may still hold a backup. The app treats `localStorage` as the primary source on load.

### History entry shape

```ts
{
  id: string
  expression: string
  result: string
  timestamp: number
}
```

Maximum 50 entries are kept (newest first).

---

## PWA & Offline Support

### Configuration: `vite.config.ts`

`vite-plugin-pwa` generates:

- `manifest.webmanifest` — app name, icons, theme colors, display mode
- `sw.js` — service worker with Workbox precaching
- `registerSW.js` — auto-registers the service worker on load

### What gets cached

On first visit, Workbox precaches all built assets:

- `index.html`
- JavaScript bundles
- CSS
- Icons and SVGs
- `favicon.svg`

Google Fonts are cached at runtime with a **CacheFirst** strategy (1-year expiry).

### Install prompt: `useInstallPrompt` hook

Listens for the browser `beforeinstallprompt` event and shows the in-app install banner. Dismissal is remembered in `localStorage`.

### SPA routing on Render

`public/_redirects` contains:

```
/*    /index.html   200
```

This ensures all routes serve `index.html`, which is required for single-page apps on static hosts.

### Offline behaviour

After the first online visit:

1. All app shell assets are cached.
2. The app loads without network.
3. Calculations, history, and settings continue to work (all client-side).
4. Google Fonts may fall back to system fonts if never cached.

---

## Sound & Haptics

### Sound (`src/services/sound.ts`)

Uses the Web Audio API (no audio files needed):

| Event | Sound |
|-------|-------|
| Button press | Short descending sine tone |
| Error | Low square wave buzz |
| Success (evaluate) | Three-note ascending chime |

Sounds respect the `soundEnabled` setting.

### Haptics (`src/services/haptics.ts`)

On supported mobile devices, `navigator.vibrate()` provides tactile feedback:

- Light pulse on button press
- Medium pulse on error

Respects the `hapticsEnabled` setting.

---

## Deployment

### Render Static Site

| Setting | Value |
|---------|--------|
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `dist` |
| **Start Command** | Not required |
| **Node version** | 20+ (set in `package.json` engines) |

### Build output

```
dist/
├── index.html
├── manifest.webmanifest
├── sw.js
├── registerSW.js
├── assets/
│   ├── index-*.js
│   └── index-*.css
├── favicon.svg
└── pwa/
    ├── icon-192.png
    ├── icon-512.png
    └── apple-touch-icon.png
```

### Blueprint

`render.yaml` in the repo root defines the Render service configuration for one-click blueprint deploys.

---

## File Reference

```
src/
├── main.tsx                    App entry point
├── pages/
│   └── CalculatorPage.tsx      Root page layout
├── components/
│   ├── CalcButton.tsx          Animated keypad button
│   ├── Display.tsx             Expression + result display
│   ├── Keypad.tsx              Button grid + handlers
│   ├── StatusPanel.tsx         Clock, toggles, system status
│   ├── HistoryPanel.tsx        Slide-in history drawer
│   ├── GridBackground.tsx      Animated grid backdrop
│   ├── Particles.tsx           Canvas particle system
│   ├── StartupAnimation.tsx    Boot sequence overlay
│   └── InstallBanner.tsx       PWA install prompt
├── hooks/
│   ├── useCalculator.ts        Calculator state + keyboard
│   ├── useSettings.ts          Theme and preference toggles
│   ├── useClock.ts             Live clock for status panel
│   ├── useInstallPrompt.ts     PWA install event handling
│   └── useStartupAnimation.ts  First-visit boot animation
├── services/
│   ├── storage.ts              localStorage read/write
│   ├── indexedDb.ts            IndexedDB history backup
│   ├── sound.ts                Web Audio API sounds
│   └── haptics.ts              Vibration API feedback
├── utils/
│   ├── expressionParser.ts     Tokenizer + math evaluator
│   ├── formatNumber.ts         Display number formatting
│   ├── constants.ts            Shared constants and storage keys
│   └── types.ts                TypeScript type definitions
└── styles/
    └── index.css               Tailwind theme + sci-fi CSS

public/
├── favicon.svg
├── _redirects                  SPA fallback for Render
└── pwa/
    ├── manifest.json
    ├── icon-192.png
    ├── icon-512.png
    ├── apple-touch-icon.png
    └── mask-icon.svg

render.yaml                     Render deployment blueprint
scripts/generate-icons.mjs      Regenerate PNG icons from SVG
```

---

## Author

Built by [@Adrian](https://instagram.com/adrianjamesash)

**Repository:** [github.com/nhussainwlv/NovaCalc](https://github.com/nhussainwlv/NovaCalc)  
**Live demo:** [novacalc.onrender.com](https://novacalc.onrender.com)
