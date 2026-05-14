# NovaCalc — Sci-Fi Calculator PWA

A production-ready, installable Progressive Web App calculator with a cinematic cyberpunk / holographic interface. Built with React, Vite, TypeScript, Tailwind CSS, and Framer Motion.

![NovaCalc](public/favicon.svg)

## Features

### Calculator
- Standard operations: `+`, `−`, `×`, `÷`, `%`, decimals, brackets
- Scientific functions: `sin`, `cos`, `tan`, `log`, `ln`, `√`, powers (`^`), factorial (`!`), constants (`π`, `e`)
- Expression parser with error handling
- Calculation history with persistence
- Memory functions: `MC`, `MR`, `M+`, `M−`
- Copy result to clipboard
- Full keyboard support
- Smart number formatting

### Sci-Fi UI
- Neon blue / purple holographic theme
- Glassmorphism panels with animated neon borders
- Animated grid background and floating particles
- Scan-line overlay and energy pulse effects
- Futuristic startup animation
- AI-style status panel with live clock
- Dark / light theme toggle
- Sound effects and mobile haptic feedback

### PWA
- Offline support via Service Worker (Workbox)
- Installable on desktop and mobile
- Web App Manifest with splash screen support
- App icons (192×192, 512×512, Apple touch icon)
- Auto-update service worker registration

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + Vite 8 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| PWA | vite-plugin-pwa + Workbox |
| Persistence | localStorage + IndexedDB backup |

## Project Structure

```
src/
├── components/     # UI components (Display, Keypad, effects)
├── hooks/          # useCalculator, useSettings, useClock, etc.
├── pages/          # CalculatorPage
├── services/       # storage, sound, haptics, indexedDb
├── styles/         # Global CSS + Tailwind theme
└── utils/          # expression parser, formatting, types
public/
├── favicon.svg
└── pwa/            # manifest, icons, mask-icon
scripts/
└── generate-icons.mjs
```

## Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

The `dist/` folder contains the production build with generated service worker.

### Lint

```bash
npm run lint
```

## PWA Installation

### Desktop (Chrome / Edge)
1. Open the app in the browser
2. Click the install icon in the address bar, or use the in-app **INSTALL** banner
3. The app launches in standalone mode with offline support

### Mobile (iOS Safari)
1. Open the app in Safari
2. Tap **Share** → **Add to Home Screen**
3. The Apple touch icon and splash screen are configured automatically

### Mobile (Android Chrome)
1. Open the app in Chrome
2. Tap **Install** from the banner or browser menu
3. App appears on the home screen with full offline capability

### Offline Verification
1. Run `npm run build && npm run preview`
2. Load the app once while online
3. Disable network in DevTools → Application → Service Workers
4. Reload — the app works fully offline

## App Icons Setup Guide

Icons are generated from `public/favicon.svg`.

### Regenerate icons

```bash
npm run generate-icons
```

This creates:
- `public/pwa/icon-192.png` — PWA manifest icon
- `public/pwa/icon-512.png` — PWA manifest + maskable icon
- `public/pwa/apple-touch-icon.png` — iOS home screen icon

### Customizing icons
1. Edit `public/favicon.svg` with your design
2. Run `npm run generate-icons`
3. Rebuild the app: `npm run build`

### Manifest
PWA manifest is configured in `vite.config.ts` (vite-plugin-pwa) and mirrored in `public/pwa/manifest.json`.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `0–9`, `.` | Input digits / decimal |
| `+`, `-`, `*`, `/`, `%` | Operators |
| `(`, `)` | Brackets |
| `^`, `!` | Power, factorial |
| `Enter` / `=` | Evaluate |
| `Backspace` | Delete last character |
| `Delete` / `Escape` | All clear |

## Lighthouse PWA Checklist

- Web app manifest with name, icons, theme color
- Service worker with precaching
- HTTPS (required in production)
- Responsive viewport meta tag
- `theme-color` meta tag
- Apple mobile web app meta tags
- Offline fallback via Workbox `globPatterns`

## License

MIT
