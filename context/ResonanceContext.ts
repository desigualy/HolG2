'use client';

import { createContext } from "react";
import type {
  ResonanceState,
  ResonanceLevel,
  CMatrixState,
  ResonanceEvent,
} from "@/types/resonance";

/**
 * Local structural types so this file compiles
 * without depending on extra exports.
 * You can tighten these later if needed.
 */
export interface CalibrationParameters {
  sensitivity?: number;
  baseline?: ResonanceLevel;
  smoothingWindowMs?: number;
  maxJitter?: number;
}

export type ProjectionTarget =
  | "ui"
  | "voice"
  | "haptics"
  | "agent"
  | string;

/**
 * Opaque defaults – we don't assume the internal
 * shape of ResonanceState / CMatrixState here.
 */
const DEFAULT_RESONANCE_STATE = {} as ResonanceState;
const DEFAULT_CMATRIX_STATE = {} as CMatrixState;

export interface ResonanceContextValue {
  state: ResonanceState;
  dispatchEvent: (event: ResonanceEvent) => void;
  calibrate: (params: CalibrationParameters) => void;
  project: (target: ProjectionTarget, intensity: number) => void;
  shiftLevel: (target: ResonanceLevel) => boolean;
  getCMatrixConfig: () => CMatrixState;
}

export const ResonanceContext = createContext<ResonanceContextValue>({
  state: DEFAULT_RESONANCE_STATE,
  dispatchEvent: () => {},
  calibrate: () => {},
  project: () => {},
  shiftLevel: () => false,
  getCMatrixConfig: () => DEFAULT_CMATRIX_STATE,
});
