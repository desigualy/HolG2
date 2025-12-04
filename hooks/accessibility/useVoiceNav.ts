// hooks/accessibility/useVoiceNav.ts
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type VoiceCommandHandler = (...args: string[]) => void;

export interface UseVoiceNavigationOptions {
  /**
   * If true, voice navigation will start in an "active" state.
   * You can still toggle it manually with setIsVoiceActive.
   */
  autoActivate?: boolean;
}

/**
 * useVoiceNavigation
 *
 * Lightweight, production-ready voice command router:
 * - Keeps a registry of named commands
 * - Rate-limits execution (1s between commands)
 * - Exposes isVoiceActive flag for UI/UX wiring
 *
 * Actual speech-to-text can live elsewhere; you just call processCommand()
 * with the recognized intent string and any extra args.
 */
export const useVoiceNavigation = (
  options: UseVoiceNavigationOptions = {}
) => {
  const [isVoiceActive, setIsVoiceActive] = useState(false);

  // Command registry: "go-home" -> handler()
  const commandsRef = useRef<Record<string, VoiceCommandHandler>>({});

  // Rate limiting to avoid rapid-fire triggers
  const lastCommandTimeRef = useRef<number>(0);

  const registerCommand = useCallback(
    (name: string, handler: VoiceCommandHandler) => {
      if (!name || typeof handler !== "function") {
        console.warn("useVoiceNavigation: invalid command registration", {
          name,
          handler,
        });
        return;
      }
      commandsRef.current[name] = handler;
    },
    []
  );

  const unregisterCommand = useCallback((name: string) => {
    if (!name) return;
    delete commandsRef.current[name];
  }, []);

  /**
   * Safe command processing
   * - Validates command existence
   * - Applies a 1s rate limit
   * - Executes the mapped handler
   */
  const processCommand = useCallback(
    (command: string, ...args: string[]) => {
      try {
        const handler = commandsRef.current[command];

        if (!handler) {
          console.warn("useVoiceNavigation: invalid voice command", command);
          return;
        }

        const now = Date.now();
        if (now - lastCommandTimeRef.current < 1000) {
          console.warn("useVoiceNavigation: voice command rate limited");
          return;
        }

        lastCommandTimeRef.current = now;
        handler(...args);
      } catch (error) {
        console.error("useVoiceNavigation: voice command failed", error);
      }
    },
    []
  );

  // Optional auto-activation for contexts where voice is always on
  useEffect(() => {
    if (options.autoActivate) {
      setIsVoiceActive(true);
    }
  }, [options.autoActivate]);

  return {
    isVoiceActive,
    setIsVoiceActive,
    registerCommand,
    unregisterCommand,
    processCommand,
  };
};

export default useVoiceNavigation;
