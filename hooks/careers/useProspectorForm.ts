// hooks/careers/useProspectorForm.ts
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";

const RETRY_DELAYS = [1000, 3000, 8000]; // Patient, calming retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const SUCCESS_RESET_DELAY = 5000; // 5-second success state before reset
const RESONANCE_THRESHOLD = 40; // Minimum character count for resonance statement

// Local types so we don't fight whatever is in '@/types/careers'
export type ProspectorFormData = {
  name: string;
  email: string;
  role: string;
  resonanceStatement: string;
  soulprintSignature: string;
  [key: string]: any;
};

export type EmotionalState =
  | "contemplating"
  | "composing"
  | "refining"
  | "signing"
  | "submitting"
  | "celebrating"
  | "calm"
  | "concerned";

// Local API wrapper instead of missing lib export
async function submitProspectorApplicationApi(
  data: ProspectorFormData & { emotionalContext?: unknown },
  options?: { signal?: AbortSignal }
): Promise<void> {
  const response = await fetch("/api/careers/prospector", {
    method: "POST",
    signal: options?.signal,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(
      `Prospector application failed: ${response.status} ${response.statusText}`
    );
  }
}

export function useProspectorForm() {
  const [formData, setFormData] = useState<ProspectorFormData>({
    name: "",
    email: "",
    role: "",
    resonanceStatement: "",
    soulprintSignature: "",
  });
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("contemplating");
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.3);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);
  const successTimer = useRef<NodeJS.Timeout | null>(null);

  // Emotional hook: treat applyResonance as optional
  const emotional = useEmotionalResonance() as
    | {
        applyResonance?: (value: any, mode?: string) => any;
      }
    | undefined;

  // Soulprint continuity: guard against undefined
  const soul = useSoulprintContinuity() ?? {
    getSoulprintContext: () => undefined,
    captureSoulprint: async () => "",
  };
  const { getSoulprintContext, captureSoulprint } = soul;

  // Update resonance level based on statement depth
  useEffect(() => {
    const statementDepth = formData.resonanceStatement.length;
    const newResonance =
      statementDepth >= RESONANCE_THRESHOLD
        ? Math.min(0.7, 0.3 + statementDepth / 200)
        : 0.3;

    setResonanceLevel(newResonance);

    if (statementDepth > 20 && emotionalState === "contemplating") {
      setEmotionalState("composing");
    }
  }, [formData.resonanceStatement, emotionalState]);

  const validateForm = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = "Please share your name";
    }

    if (!formData.email.trim()) {
      errors.email = "We'd love to know how to reach you";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "This doesn't feel like a complete email address";
    }

    if (!formData.role) {
      errors.role = "Which journey calls to you?";
    }

    if (formData.resonanceStatement.length < RESONANCE_THRESHOLD) {
      errors.resonanceStatement = `Share a bit more of your vision (at least ${RESONANCE_THRESHOLD} characters)`;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const getGentleError = useCallback((err: unknown): string => {
    const e =
      err instanceof Error
        ? err
        : new Error(String(err ?? "Unknown error"));

    const msg = e.message || "";

    if (msg.includes("400")) {
      return "Let's gently adjust your application together";
    }
    if (msg.includes("timeout")) {
      return "Patience is wisdom. We're still sending...";
    }
    if (msg.includes("50")) {
      return "Our application garden is resting. Try again when ready";
    }
    return "Something needs our attention. Would you like to try again?";
  }, []);

  const handleFieldChange = useCallback(
    (field: keyof ProspectorFormData, value: string) => {
      setFormData((prev: ProspectorFormData) => ({ ...prev, [field]: value }));
      setValidationErrors((prev: Record<string, string>) => ({
        ...prev,
        [field]: "",
      }));

      if (
        field === "resonanceStatement" &&
        value.length > 0 &&
        emotionalState === "contemplating"
      ) {
        setEmotionalState("composing");
      }
    },
    [emotionalState]
  );

  const captureSoulprintSignature = useCallback(async () => {
    setEmotionalState("signing");
    setResonanceLevel(0.8);

    try {
      const signatureRaw = await captureSoulprint();
      const signature = String(signatureRaw ?? "");

      setFormData((prev: ProspectorFormData) => ({
        ...prev,
        soulprintSignature: signature,
      }));
      return true;
    } catch (err) {
      setError(
        "Your unique essence couldn't be captured gently. Please try again"
      );
      setEmotionalState("concerned");
      setResonanceLevel(0.2);
      return false;
    }
  }, [captureSoulprint]);

  const submitForm = useCallback(async () => {
    // Clear previous state
    if (successTimer.current) clearTimeout(successTimer.current);
    setSuccess(false);
    setError(null);

    // Validate form
    if (!validateForm()) {
      setEmotionalState("refining");
      setResonanceLevel(0.4);
      return;
    }

    // Capture soulprint if missing
    if (!formData.soulprintSignature) {
      const captured = await captureSoulprintSignature();
      if (!captured) return;
    }

    // Begin submission
    abortController.current?.abort();
    abortController.current = new AbortController();
    setSubmitting(true);
    setEmotionalState("submitting");
    setResonanceLevel(0.9);
    retryCount.current = 0;

    const doSubmit = async () => {
      const soulprintContext = getSoulprintContext?.();

      const resonantData = emotional?.applyResonance
        ? emotional.applyResonance(formData, "hopeful")
        : formData;

      await submitProspectorApplicationApi(
        {
          ...(resonantData as ProspectorFormData),
          emotionalContext: soulprintContext,
        },
        {
          signal: abortController.current?.signal,
        }
      );
    };

    try {
      await doSubmit();

      // Success state
      setSuccess(true);
      setEmotionalState("celebrating");
      setResonanceLevel(1.0);

      // Reset after celebration
      successTimer.current = setTimeout(() => {
        setEmotionalState("calm");
        setResonanceLevel(0.5);
        setFormData({
          name: "",
          email: "",
          role: "",
          resonanceStatement: "",
          soulprintSignature: "",
        });
      }, SUCCESS_RESET_DELAY);
    } catch (err) {
      const anyErr = err as { name?: string };

      if (anyErr?.name === "AbortError") return;

      const gentleError = getGentleError(err);
      setError(gentleError);
      setEmotionalState("concerned");
      setResonanceLevel(0.2);

      // Patient retry logic
      if (retryCount.current < MAX_RETRIES) {
        const delay = RETRY_DELAYS[retryCount.current];
        retryCount.current += 1;

        await new Promise((resolve) => setTimeout(resolve, delay));
        return submitForm();
      }
    } finally {
      setSubmitting(false);
    }
  }, [
    formData,
    validateForm,
    emotional,
    getGentleError,
    getSoulprintContext,
    captureSoulprintSignature,
  ]);

  const cancelSubmission = useCallback(() => {
    abortController.current?.abort();
    setEmotionalState("calm");
    setResonanceLevel(0.4);
    setSubmitting(false);
    setError(null);
  }, []);

  return {
    formData,
    handleFieldChange,
    validationErrors,
    submitting,
    success,
    error,
    emotionalState,
    resonanceLevel,
    submitForm,
    cancelSubmission,
  };
}
