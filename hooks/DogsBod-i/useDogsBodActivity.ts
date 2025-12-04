// hooks/DogsBod-i/useDogsBodActivity.ts

import { useState, useEffect, useRef, useCallback } from "react";
import {
  startDogsBod,
  pauseDogsBod,
  resumeDogsBod,
  stopDogsBod,
  getDogsBodStatus,
} from "@/lib/dogsbod";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useVoiceProcessing } from "@/hooks/voice/useVoiceProcessing";

// Local types – don't rely on '@/types/dogsbod' value-exports
export type DogsBodStatus =
  | "dormant"
  | "idle"
  | "active"
  | "paused"
  | "processing"
  | "error";

export type DogsBodTaskStatus = "queued" | "running" | "completed" | "failed";

export type DogsBodTask = {
  id: string;
  createdAt: number;
  status: DogsBodTaskStatus;
  // make this optional so TS doesn't complain when we construct tasks generically
  description?: string;
  category?: string;
  error?: string;
  // allow extra fields from runtime
  [key: string]: any;
};

export type EmotionalState =
  | "calm"
  | "awakening"
  | "resting"
  | "processing"
  | "preparing"
  | "working"
  | "retrying"
  | "concerned"
  | "queuing"
  | "resuming"
  | "settling";

// Config
const STATUS_UPDATE_INTERVAL = 5000; // Gentle 5-second status checks
const PAUSE_THRESHOLD = 70; // Cognitive load percentage to pause
const VOICE_PRIORITY_THRESHOLD = 30; // Voice activity level to pause
const TASK_RETRY_LIMIT = 3; // Max retries per task
const RETRY_DELAYS = [2000, 5000, 10000]; // Calm retry pattern

export function useDogsBodActivity() {
  const [status, setStatus] = useState<DogsBodStatus>("dormant");
  const [activeTasks, setActiveTasks] = useState<DogsBodTask[]>([]);
  const [completedTasks, setCompletedTasks] = useState<DogsBodTask[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("calm");
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.3);

  const statusInterval = useRef<NodeJS.Timeout | null>(null);
  const taskQueue = useRef<DogsBodTask[]>([]);
  const retryCounters = useRef<Map<string, number>>(new Map());

  // Make emotional hook robust to type/shape changes
  const emotionalRaw = useEmotionalResonance() as any;

  const coerceToNumber = (value: unknown): number | null => {
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };

  const numericCurrent = coerceToNumber(emotionalRaw?.currentResonance);
  const numericLevel = coerceToNumber(emotionalRaw?.resonanceLevel);

  const currentResonance = {
    level: numericCurrent ?? numericLevel ?? 0.5,
  };

  // Cognitive load hook
  const { loadState, registerCognitiveEvent } = useCognitiveLoad() as {
    loadState: { percentage: number };
    registerCognitiveEvent: (event: {
      type: string;
      intensity: number;
      source?: string;
    }) => void;
  };

  // Voice processing hook – treat fields as optional
  const voice = useVoiceProcessing() as
    | {
        isVoiceActive?: boolean;
        voicePriorityLevel?: number;
      }
    | undefined;

  const isVoiceActive: boolean = !!voice?.isVoiceActive;
  const voicePriorityLevel: number = voice?.voicePriorityLevel ?? 0;

  // --- Core helpers ------------------------------------------------------

  // Initialize DogsBod on first use
  const initializeDogsBod = useCallback(async () => {
    try {
      setEmotionalState("awakening");
      setResonanceLevel(0.5);

      await startDogsBod({
        resonance: currentResonance.level,
        cognitiveLoad: loadState.percentage,
      });

      setStatus("idle");
      setEmotionalState("calm");
      setResonanceLevel(0.4);
    } catch (e) {
      const err = e as Error;
      setStatus("error");
      setError(
        "DogsBod-i couldn't wake gently. Try again later."
      );
      setEmotionalState("concerned");
      setResonanceLevel(0.1);
      console.error("initializeDogsBod error:", err);
    }
  }, [currentResonance.level, loadState.percentage]);

  // Safely fetch status + tasks from runtime
  const readDogsBodSnapshot = useCallback(async () => {
    const snapshot = (await getDogsBodStatus()) as any;

    // Support either `{ status, tasks }` or plain status
    const currentStatus: DogsBodStatus =
      snapshot?.status ?? snapshot ?? "idle";

    const tasks =
      snapshot?.tasks ?? { active: [], completed: [] };

    return {
      status: currentStatus,
      active: (tasks.active ?? []) as DogsBodTask[],
      completed: (tasks.completed ?? []) as DogsBodTask[],
    };
  }, []);

  // Monitor status and auto-manage based on conditions
  const monitorStatus = useCallback(async () => {
    try {
      const snapshot = await readDogsBodSnapshot();
      setStatus(snapshot.status);

      // Automatic pause/resume based on conditions
      if (snapshot.status === "active") {
        if (
          loadState.percentage > PAUSE_THRESHOLD ||
          voicePriorityLevel > VOICE_PRIORITY_THRESHOLD
        ) {
          await pauseDogsBod("auto-pause");
          setStatus("paused");
          setEmotionalState("resting");
          setResonanceLevel(0.3);
        }
      } else if (snapshot.status === "paused") {
        if (
          loadState.percentage <= PAUSE_THRESHOLD &&
          voicePriorityLevel <= VOICE_PRIORITY_THRESHOLD
        ) {
          await resumeDogsBod("auto-resume");
          setStatus("active");
          setEmotionalState("processing");
          setResonanceLevel(0.6);
        }
      }

      setActiveTasks(snapshot.active);
      setCompletedTasks(snapshot.completed);
    } catch (e) {
      const err = e as Error;
      setStatus("error");
      setError(
        "Lost connection to DogsBod-i. Reconnecting gently..."
      );
      setEmotionalState("concerned");
      setResonanceLevel(0.2);
      console.error("monitorStatus error:", err);

      // Attempt to reconnect
      setTimeout(() => {
        void initializeDogsBod();
      }, 5000);
    }
  }, [
    readDogsBodSnapshot,
    loadState.percentage,
    voicePriorityLevel,
    initializeDogsBod,
  ]);

  // Simulated task execution – local orchestration
  const dogsBodExecuteTask = useCallback(
    async (task: DogsBodTask) => {
      // Here we treat DogsBod as a local orchestrator; if you later
      // add a real execute function in '@/lib/dogsbod', wire it here.
      try {
        // Simple simulated processing delay
        await new Promise((resolve) =>
          setTimeout(resolve, 800 + Math.random() * 1200)
        );
      } catch (e) {
        const err = e as Error;
        if (currentResonance.level < 0.4) {
          throw new Error(
            `Task failed gently: ${err.message ?? "unknown error"}`
          );
        }
        throw err;
      }
    },
    [currentResonance.level]
  );

  // Add task to queue with emotional awareness
  const addTask = useCallback(
    async (
      task: Omit<DogsBodTask, "id" | "createdAt" | "status">
    ) => {
      const taskId = `task-${Date.now()}-${Math.floor(
        Math.random() * 1000
      )}`;
      const newTask: DogsBodTask = {
        ...task,
        id: taskId,
        createdAt: Date.now(),
        status: "queued",
      };

      taskQueue.current.push(newTask);
      setEmotionalState("queuing");
      setResonanceLevel(0.5);

      // Register cognitive event
      registerCognitiveEvent({
        type: "dogsbod-task",
        intensity: 5,
        source: "useDogsBodActivity",
      });

      // Process queue if idle
      if (status === "idle") {
        void processQueue();
      }

      return taskId;
    },
    [status, registerCognitiveEvent]
  );

  // Process task queue with resilience
  const processQueue = useCallback(async () => {
    if (status !== "idle" || taskQueue.current.length === 0) return;

    setStatus("processing");
    setEmotionalState("preparing");
    setResonanceLevel(0.6);

    while (taskQueue.current.length > 0) {
      const task = taskQueue.current.shift()!;

      try {
        setEmotionalState("working");
        setResonanceLevel(0.7);

        // Execute task
        await dogsBodExecuteTask(task);

        // Update completed tasks
        setCompletedTasks((prev) => [
          ...prev,
          { ...task, status: "completed" },
        ]);
      } catch (e) {
        const err = e as Error;
        const retryCount = retryCounters.current.get(task.id) ?? 0;

        if (retryCount < TASK_RETRY_LIMIT) {
          // Requeue with delay
          retryCounters.current.set(task.id, retryCount + 1);
          setTimeout(() => {
            taskQueue.current.push(task);
            void processQueue();
          }, RETRY_DELAYS[retryCount]);

          setEmotionalState("retrying");
          setResonanceLevel(0.4);
          console.warn("DogsBod task retry:", task.id, err);
          return;
        } else {
          // Final failure
          setCompletedTasks((prev) => [
            ...prev,
            {
              ...task,
              status: "failed",
              error: err.message ?? "unknown error",
            },
          ]);
          setEmotionalState("concerned");
          setResonanceLevel(0.2);
          console.error("DogsBod task failed:", task.id, err);
        }
      }
    }

    setStatus("idle");
    setEmotionalState("calm");
    setResonanceLevel(0.4);
  }, [status, dogsBodExecuteTask]);

  // Manual control methods
  const pauseProcessing = useCallback(async () => {
    setEmotionalState("resting");
    setResonanceLevel(0.3);
    await pauseDogsBod("user-request");
    setStatus("paused");
  }, []);

  const resumeProcessing = useCallback(async () => {
    if (loadState.percentage > PAUSE_THRESHOLD) {
      setError("Cognitive load too high. Waiting gently...");
      return;
    }

    setEmotionalState("resuming");
    setResonanceLevel(0.5);
    await resumeDogsBod("user-request");
    setStatus("active");

    // Process any queued tasks
    if (taskQueue.current.length > 0) {
      void processQueue();
    }
  }, [loadState.percentage, processQueue]);

  const gracefulStop = useCallback(async () => {
    setEmotionalState("settling");
    setResonanceLevel(0.4);
    await stopDogsBod("graceful");
    setStatus("dormant");
    setEmotionalState("calm");
    setResonanceLevel(0.3);
  }, []);

  // --- Effects -----------------------------------------------------------

  // Initialize and monitor
  useEffect(() => {
    void initializeDogsBod();

    // Set up status monitoring
    statusInterval.current = setInterval(
      () => void monitorStatus(),
      STATUS_UPDATE_INTERVAL
    );

    return () => {
      if (statusInterval.current) clearInterval(statusInterval.current);
      void gracefulStop();
    };
  }, [initializeDogsBod, monitorStatus, gracefulStop]);

  // Voice activity handling
  useEffect(() => {
    if (isVoiceActive && status === "active") {
      void pauseProcessing();
    } else if (!isVoiceActive && status === "paused") {
      void resumeProcessing();
    }
  }, [isVoiceActive, status, pauseProcessing, resumeProcessing]);

  // Cognitive load handling
  useEffect(() => {
    if (loadState.percentage > PAUSE_THRESHOLD && status === "active") {
      void pauseProcessing();
    } else if (
      loadState.percentage <= PAUSE_THRESHOLD &&
      status === "paused"
    ) {
      void resumeProcessing();
    }
  }, [loadState.percentage, status, pauseProcessing, resumeProcessing]);

  // Oracle resonance integration
  useEffect(() => {
    if (
      currentResonance.level > 0.7 &&
      status === "idle" &&
      taskQueue.current.length > 0
    ) {
      // Boost processing during high resonance
      setResonanceLevel(0.9);
      void processQueue();
    }
  }, [currentResonance.level, status, processQueue]);

  // --- Public API --------------------------------------------------------

  return {
    status,
    activeTasks,
    completedTasks,
    error,
    emotionalState,
    resonanceLevel,
    addTask,
    pauseProcessing,
    resumeProcessing,
    gracefulStop,
  };
}
