// hooks/useSessionMemory.ts

import { useState } from "react";
import type { ConversationTurn } from "@/types/conversation";

// Allow ConversationTurn[] as valid MemoryData
export type MemoryData = ConversationTurn[] | string | any;

export const useSessionMemory = <T extends MemoryData>(key: string, initialValue: T) => {
  const [data, setData] = useState<T>(initialValue);

  const storeMemory = async (newData: T) => {
    // Logic to store memory
    setData(newData);

    try {
      // Simulate saving to sessionStorage or some other persistent layer
      window.localStorage.setItem(key, JSON.stringify(newData));
    } catch (error) {
      console.error("Failed to store session memory", error);
    }
  };

  const forgetMemory = async () => {
    setData(initialValue);

    try {
      // Simulate clearing memory from sessionStorage
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error("Failed to clear session memory", error);
    }
  };

  return {
    data,
    // Backwards-compatible alias so consumers can use `memory`
    memory: data,
    storeMemory,
    forgetMemory,
  };
};
