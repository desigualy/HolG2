# HolidayGo2.com – Pantheon Ecosystem (Section 1)

HolidayGo2.com is the **travel front-end** of the wider Pantheon ecosystem:  
a voice-first, emotionally aware travel companion designed to support:

- Neurodiverse users  
- Emotionally fatigued travellers  
- People who prefer **guided**, low-friction booking over fiddling with forms  

The app runs on **Next.js App Router** with an **Edge-first runtime**, and is wired for
agentic behaviour (Ch@, Ms Trav-Elle, CARTA, Cart-Elle, Oracle, Troll, etc.) and
emotion-aware UX (soulprint, resonance, neurodiverse overlays).

---

## Philosophy

HolidayGo2.com is built around a few core principles:

1. **Emotionally attuned UX**  
   - Interfaces adapt to resonance, fatigue and neurodiverse preferences.  
   - Voice, text and low-stimulus modes must all be first-class.

2. **Agentic assistance, not just search boxes**  
   - Users interact with agents (Ch@, Ms Trav-Elle, etc.) that remember context,
     guide decisions, and keep the experience conversational.

3. **Production-grade from the start**  
   - No mock data or throwaway stubs in the final system.  
   - All components, hooks and services are built to be deployable.

4. **Respect for cognitive load**  
   - Layouts, copy and flows are designed to minimise overwhelm and decision fatigue.

---

## Key Features (Section 1 Scope)

- **Voice-first search & navigation**  
  - Voice input hooks, status indicators and fallbacks for typed interaction.

- **Neurodiverse accessibility layer**  
  - Dyslexia-friendly typography and spacing  
  - Reduced motion, adjustable font scaling  
  - Hooks to capture and respect user preferences

- **Emotional / soulprint layer**  
  - Soulprint & resonance hooks to track “how the user is doing” over time  
  - Context that can be used to soften copy, simplify choices or change pacing

- **Travel primitives**  
  - Trips, itineraries, journeys and offers as first-class concepts  
  - Components structured to support future booking engine integration

- **Agentic overlays**  
  - Components and services wired for agents such as Ch@, Ms Trav-Elle,
    CARTA, Cart-Elle, Oracle and Troll (per Pantheon canon).

---

## Tech Stack

- **Framework:** Next.js (App Router, `app/` directory)
- **Language:** TypeScript
- **Runtime:** Edge-first where possible
- **Styling:** Tailwind CSS + utility classes
- **State / Hooks:** React hooks + custom domain hooks (`/hooks`)
- **Services:** Typed service layer under `/services`
- **Agents:** React-based agent shells under `/agents`
- **Tooling:** ESLint, TypeScript, modern bundler pipeline

Any server-side or database dependencies (e.g. Supabase, external APIs) are kept behind
clear service boundaries in `/lib` and `/services`.

---

## Getting Started

### 1. Install dependencies

```bash
npm install
# or
pnpm install
# or
yarn
2. Run the development server
npm run dev


Then open:

http://localhost:3000 – main HolidayGo2.com front end

3. Build for production
npm run build
npm run start


The build is optimised for the Next.js App Router and Edge runtime.

Project Structure (High-Level)
app/                     # Route segments (Next.js App Router)
  Home/                  # Root landing + hero
  Profile/               # User profile and rewards
  search/                # Search & results
  ...                    # Additional feature routes

agents/                  # Agent shells (Ch@, Ms Trav-Elle, CARTA, etc.)
components/              # Shared UI components
hooks/                   # Domain and UX hooks
  accessibility/         # Dyslexia, font scaling, reduced motion, etc.
  cognitive/             # Cognitive load & fatigue helpers
  soulprint/             # Soulprint / resonance tracking
  voice/                 # Voice input & navigation helpers

lib/                     # Domain libraries, soulprint engine, resonance, etc.
services/                # Service layer (API calls, orchestration)
styles/                  # Global styles and Tailwind config
types/                   # Shared type definitions

Accessibility & Neurodiversity

The accessibility hooks under hooks/accessibility expose helpers such as:

useDyslexiaFont – toggles dyslexia-friendly font styles

useNeurodiversityProfile – central profile for neurodiverse settings

useResizeObserver, useScrollPosition – structural helpers for layout-aware UI

useVoiceNav – glue between voice commands and navigation

These hooks are re-exported through hooks/accessibility/index.ts as the public surface
for the accessibility layer.

Cognitive & Emotional Load

The cognitive hooks under hooks/cognitive and soulprint hooks under
hooks/soulprint help the UI respond to:

User fatigue

Overload / over-choice

Emotional resonance and stability

This allows screens to progressively simplify, slow down or summarise as needed instead
of pushing the user through rigid, one-speed flows.

Contributing

Keep all new code production-grade — no mock data or half-finished stubs.

Follow the existing folder structure and agent naming conventions (Pantheon canon).

Prefer small, well-typed hooks and services over God components.

When in doubt, optimise for clarity and emotional safety for the user.

Status

Section 1 (HolidayGo2.com) is under active development as the public travel surface of
PantheonOS. The goal is a deployable, emotionally aware travel platform with
voice-first interaction and deep accessibility baked in from day one.


---

### `hooks/accessibility/index.ts`

```ts
'use client';

// Central export hub for accessibility-related hooks.
// This replaces the previous placeholder implementation and
// re-exports the concrete, typed hooks used across the app.

export { useAccessibilityFlags } from './useAccessibilityFlags';
export { useDyslexiaFont } from './useDyslexiaFont';
export { useFontScaler } from './useFontScaler';
export { useNeurodiversityProfile } from './useNeurodiversityProfile';
export { useReducedMotion } from './useReducedMotion';
export { useResizeObserver } from './useResizeObserver';
export { useScrollPosition } from './useScrollPosition';
export { useVoiceControl } from './useVoiceControl';
export { useVoiceNav } from './useVoiceNav';

// Backwards-compatible alias for any callers that expect `useVoiceNavigation`.
// The implementation lives in `useVoiceNav`, but we re-export it under a
// more descriptive name as well.
export { useVoiceNav as useVoiceNavigation } from './useVoiceNav';