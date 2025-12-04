# HolidayGo2.com Copilot Instructions

## Project Overview

**HolidayGo2.com** is an emotionally-aware, voice-first travel planning platform built on **Next.js App Router** with TypeScript. It's part of the broader Pantheon ecosystem designed to support neurodiverse users and emotionally fatigued travelers through agentic assistance and empathetic UX.

### Core Philosophy
1. **Emotionally attuned**: UX adapts to user resonance, fatigue, and neurodiverse preferences
2. **Agentic**: Users interact with AI agents (Ch@, Ms Trav-Elle, CARTA, Oracle, etc.) rather than form-filling
3. **Production-grade**: No mock data or stubs—all components are deployable from day one
4. **Cognitive minimalism**: Interfaces reduce decision fatigue and overwhelm

---

## Architecture & Data Flow

### Major Components

| Layer | Location | Purpose |
|-------|----------|---------|
| **Routes** | `app/` (Next.js App Router) | Page routes, layouts, server components |
| **Agents** | `agents/` | Agentic UI shells (Ch@.tsx, CARTA.tsx, etc.) |
| **Hooks** | `hooks/` | Domain logic: emotional state, accessibility, cognitive load, soulprint |
| **Services** | `services/` | API orchestration, data persistence, integrations |
| **Context** | `context/` | Shared state: Map, AgentEngine, Form |
| **Lib** | `lib/` | Low-level utilities: routing, caching, soulprint service |
| **Components** | `components/` | Reusable UI (buttons, forms, chat windows) |

### Emotional & Soulprint Architecture

**Soulprint** = user's persistent emotional-cognitive profile (stability, resonance patterns, baseline).

**Key hooks** (in `hooks/`):
- **`useSoulprintContinuity`** (`soulprint/useSoulprintContinuity.ts`): Tracks soulprint drift, resonance snapshots, and recovery patterns
- **`useEmotionalState`**, **`useEmotionalTone`**, **`useEmotionalDrift`** (`emotional/`): Real-time emotional state for UI adaptation
- **`useCognitiveLoad`** (`cognitive/`): Measures decision complexity; triggers simplification overlays

**Data flow example**:
1. User interacts with agent (Ch@)
2. `useSpeechInput` captures voice transcript
3. `routeLLM()` processes through agent routing
4. `useSoulprintContinuity` captures resonance snapshot
5. UI adapts copy/pacing via `useEmotionalTone`
6. Result logged to Supabase via service layer

### Agent Pattern

Agents are React Client Components that:
- Use `useAgentEngine()` to share state across multiple agents
- Integrate voice input via `useSpeechInput` hook
- Call `routeLLM()` for LLM routing logic
- Persist decisions/logs to Supabase
- Emit emotional metadata alongside responses

Example: `agents/Ch@.tsx` listens to voice, routes to LLM, updates agent state, logs to DB.

### Context Providers

**Key contexts**:
- **`MapContext`** (`context/MapContext.ts`): Viewport, markers, selected place, emotional signals
- **`AgentEngineContext`** (`context/AgentEngineContext.ts`): Shared agent state across all agents
- **`FormContext`** (`context/FormContext.tsx`): Multi-step form state with validation

Pattern: Always wrap child trees with `<MapProvider>`, etc. Access via hooks (`useMap()`, `useAgentEngine()`).

### Accessibility Layer

Centralized under `hooks/accessibility/index.ts`:
- **`useDyslexiaFont`**: Toggle dyslexia-friendly typeface
- **`useFontScaler`**: Adjustable font sizing
- **`useReducedMotion`**: Respect prefers-reduced-motion
- **`useVoiceNav`**: Voice-driven navigation commands
- **`useNeurodiversityProfile`**: Central profile for all neuro settings

All reexported from `hooks/accessibility/index.ts` for single-point access.

---

## Critical Developer Workflows

### Running the Application

```bash
# Development
npm run dev
# Server at http://localhost:3000

# Build & start production
npm run build
npm run start

# Linting (full codebase)
npm run lint:all
# Output saved to eslint-log.txt
npm run healthcheck
```

### Testing

```bash
# Run Vitest (jsdom environment)
npm run test

# Test file patterns
**/*.{test,spec}.ts
**/*.{test,spec}.tsx
```

**Config**: `vitest.config.ts` uses jsdom, includes/excludes per file patterns.

### Linting & Code Style

- **Tool**: ESLint 9 + TypeScript parser
- **Config**: `eslint.config.mjs` (flat config format)
- **Extends**: `eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`
- **Ignored**: `.next/`, `node_modules/`, `vitest.config.mts`, etc.

Run `npm run lint` to check; fix manually or use `npm run lint:all > eslint-log.txt`.

### Build Optimizations

**Next.js Config** (`next.config.js`):
- **Standalone output** for production (`isProd ? "standalone" : undefined`)
- **SWC minification** enabled
- **Image optimization**: AVIF, WebP formats; Cloudinary + Supabase remotes
- **Experimental**: CSS optimization, scroll restoration, instrumentation hooks, worker threads

**CSP Headers** tuned for emotional overlays, maps (OpenStreetMap tiles), and Supabase/Cloudinary integration.

---

## Project-Specific Patterns & Conventions

### Hook Naming & Structure

All custom hooks follow `use<DomainName>` pattern:
- **Domain-first organization**: Hooks grouped by concern (soulprint, emotional, cognitive, voice, accessibility)
- **Public exports** from folder `index.ts` files (`hooks/index.ts`, `hooks/soulprint/index.ts`, etc.)
- **Client components**: All hooks marked with `'use client'`

Example (proper pattern):
```typescript
// hooks/soulprint/useSoulprintContinuity.ts
'use client';
export function useSoulprintContinuity() { ... }

// hooks/soulprint/index.ts
export { useSoulprintContinuity, type Soulprint, type EmotionalState } from './useSoulprintContinuity';
export default useSoulprintContinuity;
```

### Service Layer & API Routes

Services in `services/` are **typed wrappers** around Supabase and external APIs:
- **`bookingService.ts`**: Hotel/flight booking orchestration
- **`emotionalDetection.ts`**: Emotional state inference
- **`resonanceService.ts`**: Soulprint & resonance persistence
- **`userService.ts`**: User profile & preferences

Pattern: Services return typed results (not raw fetch); error handling at service level.

### LLM Routing

**`lib/llmRouting.ts`** (exported as `routeLLM()`):
- Determines which agent or model handles a query
- Integrates soulprint context to personalize responses
- Returns typed response objects
- Used by all agent components

### Type Safety

- **`types/soulprint.ts`**: Core emotional/soulprint types
- **`tsconfig.json`**: Strict mode on (`noImplicitAny`, `noImplicitThis`, `noUncheckedIndexedAccess`)
- **Zod** for runtime validation of forms and API responses

### Styling & Theme

- **Tailwind CSS** (`tailwind.config.ts`) with custom utilities
- **`styles/globals.css`**: Global resets and custom properties
- **Theme switching** via `next-themes`
- **Emotion-aware** CSS variables for color/spacing based on resonance

---

## Dependencies & Integration Points

### Key External Libraries

| Package | Use | Notes |
|---------|-----|-------|
| `@supabase/supabase-js`, `@supabase/ssr` | DB, auth, real-time | Initialize in `lib/supabaseClient.ts` |
| `ai`, `openai` | LLM inference | Routed through `lib/llmRouting` |
| `next-themes` | Theme persistence | Respects system preference + user override |
| `@radix-ui/*` | Accessible UI primitives | Buttons, dialogs, selects, etc. |
| `react-hook-form`, `zod` | Form validation | Schema-first; integrates with HookForm |
| `framer-motion` | Animation library | Motion wrappers respect `useReducedMotion` |
| `react-hot-toast`, `sonner` | Toast notifications | Prefer `sonner` for new toasts |
| `stripe` | Payment processing | Configured in Checkout flow |

### Supabase Integration

- **Client**: `lib/supabaseClient.ts` (SSR-ready)
- **Usage**: Direct calls from services and hooks
- **Auth**: Managed via Next.js middleware + AuthSessionProvider
- **Tables**: `query_logs`, `user_profiles`, `soulprints`, `bookings`, etc.

---

## Common Tasks & Quick Reference

### Adding a New Hook

1. Create file in appropriate folder: `hooks/[domain]/use[Name].ts`
2. Mark with `'use client'`
3. Export from folder's `index.ts`
4. Add to main `hooks/index.ts` if it's widely used
5. Include JSDoc comments for behavior and emotional context

### Adding a New Agent

1. Create `agents/[AgentName].tsx` as Client Component
2. Import `useAgentEngine()`, `useSpeechInput`, `routeLLM`
3. Follow Ch@ pattern: listen → route → update state → log
4. Export from `agents/index.ts`
5. Add profile metadata to `AgentProfile.ts`

### Adding a New Service

1. Create `services/[domain]/[service].ts`
2. Export typed functions (not raw fetch)
3. Call `lib/supabaseClient.ts` for DB access
4. Use `cache.ts` for local caching where appropriate
5. Handle errors with meaningful messages

### Modifying Accessibility Features

1. Add hook to `hooks/accessibility/`
2. Export from `hooks/accessibility/index.ts`
3. Integrate into component via `'use client'` wrapper
4. Test with screen reader + keyboard nav
5. Respect `useReducedMotion` and `useDyslexiaFont` settings

---

## Testing & Validation Checklist

Before committing:
- ✅ **Type check**: No TypeScript errors (`npx tsc --noEmit`)
- ✅ **Linting**: `npm run lint:all` passes
- ✅ **Tests**: `npm run test` passes (or new tests added)
- ✅ **Build**: `npm run build` succeeds
- ✅ **Accessibility**: Screen reader works; keyboard nav complete
- ✅ **Emotional safety**: Copy/pacing respects soulprint context

---

## File Structure Quick Map

```
app/                    # Next.js routes (Home, Profile, search, etc.)
agents/                 # Agent shells (Ch@, CARTA, Oracle, etc.)
components/             # Reusable UI (ChatWindow, Buttons, Forms)
context/                # React Context (Map, AgentEngine, Form)
hooks/
  accessibility/        # Voice, dyslexia, motion, neuro profile
  cognitive/            # Cognitive load, decision complexity
  emotional/            # Tone, resonance, drift
  soulprint/            # Soulprint continuity & recovery
  auth/                 # Session management
  agents/               # Agent-specific hooks
  predictions/          # Price trends, demand forecasts
  [domain]/             # Other domain hooks
lib/
  soulprint/            # Soulprint service (capture, recovery)
  supabase/             # Supabase client + helpers
  llmRouting.ts         # Route queries to agents/models
  cache.ts              # Local caching with emotional vectors
services/
  [domain]/             # API wrappers (bookings, emotional, etc.)
types/                  # Shared TypeScript types
styles/                 # Tailwind config, globals
.github/
  copilot-instructions.md  # ← This file
```

---

## Notes for AI Agents

- **Emotional metadata is first-class**: Always include soulprint/resonance context in decisions
- **No mock data**: Everything persists or follows a clear async pattern
- **Accessibility is mandatory**: Every new feature must respect `useReducedMotion`, dyslexia font, and voice nav
- **Agent pattern is standard**: Use it for all multi-step UX; avoid God components
- **Service boundaries matter**: Keep API logic out of components; use services
- **Voice-first mindset**: Consider voice input/output as primary; text is fallback
