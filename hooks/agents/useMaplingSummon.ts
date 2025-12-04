// hooks/agents/useMaplingSummon.ts
"use client";

type MaplingSummonPayload = {
  purpose: "mood-scaling";
  reason: string;
  location: [number, number];
};

export interface MaplingSummonResult {
  success: boolean;
  requestId?: string;
  error?: string;
}

/**
 * useMaplingSummon
 *
 * Lightweight hook to summon Maplings via a real API call.
 * No dependency on AgentEngineContext – avoids ServerContext type clashes.
 */
export const useMaplingSummon = () => {
  const summonMaplings = async (
    reason: string,
    coordinates: [number, number]
  ): Promise<MaplingSummonResult> => {
    const payload: MaplingSummonPayload = {
      purpose: "mood-scaling",
      reason,
      location: coordinates,
    };

    try {
      const response = await fetch("/api/agents/maplings/summon", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        console.error("Maplings summon failed:", response.status, text);
        return {
          success: false,
          error: `Maplings summon failed with status ${response.status}`,
        };
      }

      const data = (await response.json().catch(() => ({}))) as {
        requestId?: string;
        success?: boolean;
        error?: string;
      };

      return {
        success: data.success ?? true,
        requestId: data.requestId,
        error: data.error,
      };
    } catch (error: any) {
      console.error("Maplings summon threw:", error);
      return {
        success: false,
        error: error?.message ?? "Unknown Maplings summon error",
      };
    }
  };

  return { summonMaplings };
};

export default useMaplingSummon;
