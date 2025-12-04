// types/agents.d.ts
//
// Canonical agent-facing types for the Pantheon agent layer.
// This file is a thin facade over the runtime implementations
// in services/agents/oracleService so that there is ONE source
// of truth for Oracle-related types.

export type Season = import('@/services/agents/oracleService').Season;

export type ResonanceFactors =
  import('@/services/agents/oracleService').ResonanceFactors;

export type CmatrixPattern =
  import('@/services/agents/oracleService').CmatrixPattern;

export type ResonanceAnomaly =
  import('@/services/agents/oracleService').ResonanceAnomaly;

export type OracleState =
  import('@/services/agents/oracleService').OracleState;

// Shared Itinerary type – delegated directly to the
// canonical service implementation so components/hooks
// stay structurally aligned.
export type Itinerary =
  import('@/lib/services/itineraryService').Itinerary;
