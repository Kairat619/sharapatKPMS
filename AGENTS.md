# Sharapat KPMS — Agent Guide

## Build / Lint / Test Commands

```bash
npm run dev      # Start dev server (tsx server.ts) — Express + Vite on port 3000
npm run build    # Build frontend (vite build) + bundle server (esbuild) → dist/
npm run start    # Run production server from dist/server.cjs
npm run lint     # Type-check only: tsc --noEmit (no linter configured)
npm run clean    # rm -rf dist server.js
```

- **No test framework** is configured. There are no test files in the project.
- **No linter** (ESLint, Biome, etc.) is configured. `lint` runs `tsc --noEmit`.

## Environment

- `.env` files are gitignored. See `.env.example` for required vars:
  - `GEMINI_API_KEY` — for Gemini AI API calls (injected by AI Studio)
  - `APP_URL` — hosting URL (injected by AI Studio)
- Local mock mode: No env vars needed. The app runs with in-memory data at `http://localhost:3000`.
- Production mode: Set `NODE_ENV=production` to serve static `dist/` assets.

## Project Structure

```
src/
  main.tsx            Entry point (React 19, StrictMode)
  App.tsx             Root component — page routing via switch
  types.ts            Shared TS types (UserRole, KPIRecord, DailyReportRecord, etc.)
  index.css           Tailwind v4 import + CSS custom properties (dark/light theme)
  pages/              Page components (Dashboard, DailyReports, Employees, etc.)
  layouts/            DashboardLayout — sidebar nav, theme/language/user switcher
  contexts/           SettingsContext — language, theme, user, translations, gasUrl
  services/           api.ts — KPMSApiService class (GET/POST abstraction)
  utils/              translations.ts — bilingual (KK/EN) string map
  backend/            apps-script-code.ts — GAS deployment code (embedded TS string)
server.ts             Express server — in-memory DB + REST endpoints + Vite middleware
```

## Code Style Guidelines

### License Header
Every source file starts with:
```ts
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
```

### Imports
Order: React → context/hooks → services → types → icons (lucide-react) → chart libs (recharts)
```ts
import React, { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { KPMSApiService } from '../services/api';
import { DailyReportRecord } from '../types';
import { Save, Copy, CheckCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis } from 'recharts';
```

### Exports
- Components: `export const ComponentName: React.FC<Props> = ...` (named export)
- App root: `export default function App()` (default export)
- Types: `export interface` / `export type`
- Constants: `export const CONSTANT_NAME = ...`

### Formatting
- Double quotes `"` for all strings
- Semicolons required
- Trailing commas in multiline objects/arrays
- 2-space indentation
- No Prettier/ESLint config — be consistent with existing code

### TypeScript
- `React.FC<Props>` for component types
- `useState<Type>(initialValue)` with explicit generics
- `Record<K, V>` for dictionaries
- `any` is used widely (legacy) — prefer proper types for new code
- Path alias: `@/*` maps to `./*` (configured in tsconfig.json and vite.config.ts)

### Naming Conventions
- **Components**: PascalCase (`Dashboard`, `DashboardLayout`)
- **Files**: PascalCase for components (`Dashboard.tsx`), camelCase for utilities (`translations.ts`)
- **Variables/functions**: camelCase
- **Constants/Enums**: UPPER_SNAKE_CASE (`EXCELLENT_THRESHOLD`, `WEIGHTS`)
- **Types/Interfaces**: PascalCase (`KPIRecord`, `UserRole`, `DailyReportRecord`)
- **CSS classes**: Tailwind utility classes; no custom CSS modules

### React Patterns
- Functional components with hooks (no class components)
- Named state: `const [loading, setLoading] = useState<boolean>(true)`
- Error state: `const [error, setError] = useState<string | null>(null)`
- Async data fetching in `useEffect` with try/catch/finally
- Context: `SettingsContext` provides `t()`, `theme`, `language`, `currentUser`, `gasUrl`
- Translation: `t('key')` or `t('key', { name: value })` with `{placeholder}` syntax

### Error Handling
- `try { ... } catch (err: any) { setError(err.message || 'fallback message') } finally { setLoading(false) }`
- API calls check `res.success` before using data
- Errors displayed in styled notification banners (rose-500/10 bg, rose-300 text)
- Network errors wrapped with descriptive message

### Styling
- **Tailwind CSS v4** via `@import "tailwindcss"` in `index.css`
- Custom theme colors use `--color-theme-*` CSS variables:
  - `bg-theme-main`, `bg-theme-panel`, `bg-theme-card`, `bg-theme-hover`
  - `border-theme-border`, `border-theme-border-sub`
  - `text-theme-text`, `text-theme-muted`, `text-theme-dim`
- Dark/light mode: toggle `light` class on `<html>`, variables in `:root` / `:root.light`
- Emerald accent palette (emerald-500/600) for active states
- Responsive: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`
- Animations: `animate-pulse` for loading skeletons, `transition-all duration-150` for interactions
