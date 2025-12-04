// components/toast/ToastContainer.tsx
'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility';
import { useCognitiveLoad } from '@/hooks/cognitive';
import { useSpeechInput } from '@/hooks/voice';
import { applyEmotionalStyling } from '@/lib/emotional';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import {
  FiX,
  FiCheck,
  FiAlertTriangle,
  FiInfo,
  FiBell,
  FiMic,
} from 'react-icons/fi';

// Local soulprint marker – we don't rely on a missing lib export
const SOULPRINT_SAFE = 'safe';

// Toast types
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'custom';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
  createdAt: number;
  voiceCommand?: string;
  icon?: React.ReactNode;
  onDismiss?: () => void;
  onAction?: () => void;
  actionLabel?: string;
}

interface ToastContainerProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  maxToasts?: number;
}

const ToastContainer: React.FC<ToastContainerProps> = ({
  position = 'top-right',
  maxToasts = 5,
}) => {
  const { dyslexiaFontEnabled } = useDyslexiaFont();
  const { cognitiveLoad } = useCognitiveLoad();
  const { transcript, isListening, startListening, stopListening } =
    useSpeechInput();

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [paused, setPaused] = useState(false);
  const [voiceToastId, setVoiceToastId] = useState<string | null>(null);
  const toastRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Derive simple emotional state from cognitive load
  const resonanceLevel = 100 - Math.min(Math.max(cognitiveLoad, 0), 100);
  const emotionalState: 'calm' | 'neutral' | 'anxious' =
    cognitiveLoad > 80 ? 'anxious' : cognitiveLoad > 40 ? 'neutral' : 'calm';

  const isVoiceFeatureAvailable =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Add toast to container
  const addToast = useCallback(
    (toast: Omit<Toast, 'id' | 'createdAt'>) => {
      const id = `toast-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      const newToast: Toast = {
        ...toast,
        id,
        createdAt: Date.now(),
        duration: toast.duration || (cognitiveLoad > 70 ? 8000 : 5000),
      };

      setToasts((prev) => {
        const updated = [newToast, ...prev];
        return updated.slice(0, maxToasts);
      });

      return id;
    },
    [maxToasts, cognitiveLoad],
  );

  // Remove toast
  const removeToast = useCallback(
    (id: string) => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
      const toast = toasts.find((t) => t.id === id);
      if (toast?.onDismiss) toast.onDismiss();
    },
    [toasts],
  );

  // Remove all toasts
  const removeAllToasts = useCallback(() => {
    toasts.forEach((toast) => {
      if (toast.onDismiss) toast.onDismiss();
    });
    setToasts([]);
  }, [toasts]);

  // Auto-dismiss toasts
  useEffect(() => {
    if (paused || cognitiveLoad > 90) return;

    const autoDismiss = toasts.filter((t) => t.duration && t.duration > 0);
    if (autoDismiss.length === 0) return;

    const timeouts = autoDismiss.map((toast) => {
      const actualDuration =
        cognitiveLoad > 70 ? toast.duration! * 1.5 : toast.duration!;
      return setTimeout(() => {
        removeToast(toast.id);
      }, actualDuration);
    });

    return () => timeouts.forEach((timeout) => clearTimeout(timeout));
  }, [toasts, paused, cognitiveLoad, removeToast]);

  // Handle voice input for toast actions
  const startVoiceAction = useCallback(
    (toastId: string) => {
      if (isListening) {
        stopListening();
        setVoiceToastId(null);
        return;
      }

      setVoiceToastId(toastId);
      startListening();
    },
    [isListening, startListening, stopListening],
  );

  // Handle voice transcript for toast actions
  useEffect(() => {
    if (!voiceToastId || !transcript) return;

    const toast = toasts.find((t) => t.id === voiceToastId);
    if (toast && transcript.toLowerCase().includes('confirm')) {
      if (toast.onAction) toast.onAction();
      removeToast(toast.id);
    }

    setVoiceToastId(null);
  }, [transcript, voiceToastId, toasts, removeToast]);

  // Get toast icon based on type
  const getToastIcon = (toast: Toast) => {
    if (toast.icon) return toast.icon;

    switch (toast.type) {
      case 'success':
        return <FiCheck className="text-green-500" />;
      case 'error':
        return <FiAlertTriangle className="text-red-500" />;
      case 'warning':
        return <FiAlertTriangle className="text-yellow-500" />;
      case 'info':
        return <FiInfo className="text-blue-500" />;
      default:
        return <FiBell className="text-purple-500" />;
    }
  };

  // Get toast styles based on type and emotional state
  const getToastStyle = (toast: Toast) => {
    const baseStyles =
      'rounded-xl border p-4 transition-all duration-500 ease-soft mb-3 w-full max-w-sm';
    const emotionalStyles = applyEmotionalStyling(emotionalState, {
      base: baseStyles,
      resonanceLevel,
    });

    switch (toast.type) {
      case 'success':
        return `${emotionalStyles} bg-green-50 bg-opacity-80 border-green-200`;
      case 'error':
        return `${emotionalStyles} bg-red-50 bg-opacity-80 border-red-200`;
      case 'warning':
        return `${emotionalStyles} bg-yellow-50 bg-opacity-80 border-yellow-200`;
      case 'info':
        return `${emotionalStyles} bg-blue-50 bg-opacity-80 border-blue-200`;
      default:
        return `${emotionalStyles} bg-purple-50 bg-opacity-80 border-purple-200`;
    }
  };

  // Get container position classes
  const getPositionClasses = () => {
    switch (position) {
      case 'top-right':
        return 'top-4 right-4 items-end';
      case 'top-left':
        return 'top-4 left-4 items-start';
      case 'bottom-right':
        return 'bottom-4 right-4 items-end';
      case 'bottom-left':
        return 'bottom-4 left-4 items-start';
      default:
        return 'top-4 right-4 items-end';
    }
  };

  // Skip rendering during extreme cognitive load
  if (cognitiveLoad > 95) {
    return null;
  }

  // Derive max length for emotionalTruncate from cognitiveLoad
  const getMessageMaxLength = () =>
    cognitiveLoad > 70 ? 80 : 120;

  return (
    <>
      {/* Toast container */}
      <div
        className={`fixed z-50 ${getPositionClasses()} flex flex-col pointer-events-none ${
          dyslexiaFontEnabled ? 'font-dyslexia' : 'font-sans'
        }`}
        data-soulprint={SOULPRINT_SAFE}
        aria-live="polite"
        aria-atomic="true"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            ref={(el) => {
              toastRefs.current[toast.id] = el;
            }}
            className={`${getToastStyle(toast)} ${
              cognitiveLoad > 70 ? 'p-3' : 'p-4'
            } pointer-events-auto transform transition-transform duration-300 hover:scale-[1.02]`}
            role="alert"
            aria-labelledby={`toast-title-${toast.id}`}
            aria-describedby={`toast-message-${toast.id}`}
          >
            <div className="flex">
              {/* Toast icon */}
              <div className="flex-shrink-0 mr-3 text-xl mt-0.5">
                {getToastIcon(toast)}
              </div>

              <div className="flex-1">
                {/* Toast header */}
                <div className="flex items-start justify-between">
                  <h3
                    id={`toast-title-${toast.id}`}
                    className={`font-medium ${
                      cognitiveLoad > 75 ? 'text-base' : 'text-lg'
                    }`}
                  >
                    {toast.title}
                  </h3>
                  <button
                    onClick={() => removeToast(toast.id)}
                    className="ml-2 flex-shrink-0 p-1 rounded-full hover:bg-gray-100 hover:bg-opacity-30 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50"
                    aria-label="Dismiss notification"
                  >
                    <FiX />
                  </button>
                </div>

                {/* Toast message */}
                <div
                  id={`toast-message-${toast.id}`}
                  className={`mt-1 ${
                    cognitiveLoad > 75 ? 'text-sm' : 'text-base'
                  } opacity-90`}
                >
                  {emotionalTruncate(toast.message, {
                    maxLength: getMessageMaxLength(),
                  })}
                </div>

                {/* Toast action */}
                {toast.onAction && (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => {
                        if (toast.onAction) toast.onAction();
                        removeToast(toast.id);
                      }}
                      className={`px-3 py-1 text-sm rounded-lg ${
                        cognitiveLoad > 70
                          ? 'bg-blue-100 bg-opacity-50'
                          : 'bg-blue-100 bg-opacity-70 hover:bg-opacity-90'
                      } transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-opacity-50`}
                      aria-label={toast.actionLabel || 'Confirm action'}
                    >
                      {toast.actionLabel || 'Confirm'}
                    </button>
                    {isVoiceFeatureAvailable && cognitiveLoad < 85 && (
                      <button
                        onClick={() => startVoiceAction(toast.id)}
                        className={`px-3 py-1 text-sm rounded-lg flex items-center ${
                          voiceToastId === toast.id && isListening
                            ? 'bg-red-100 bg-opacity-70 animate-pulse'
                            : 'bg-gray-100 bg-opacity-50 hover:bg-opacity-70'
                        } transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-50`}
                        aria-label={
                          voiceToastId === toast.id
                            ? 'Listening for confirmation'
                            : 'Confirm with voice'
                        }
                      >
                        <FiMic className="mr-1" />
                        Voice
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Voice input overlay */}
      {isListening && voiceToastId && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-[100]">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                <FiMic className="text-white text-2xl" />
              </div>
              <h3 className="text-xl font-medium mb-2">Confirm Action</h3>
              <p className="mb-4 opacity-90">
                Say &quot;confirm&quot; to proceed
              </p>
              <p className="bg-gray-100 rounded-lg p-3 min-h-[44px]">
                {transcript || 'Waiting for confirmation...'}
              </p>
              <button
                onClick={() => {
                  stopListening();
                  setVoiceToastId(null);
                }}
                className="mt-4 px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Export hook for adding toasts
export const useToast = () => {
  const containerRef = useRef<{
    addToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => string;
    removeToast: (id: string) => void;
    removeAllToasts: () => void;
  } | null>(null);

  const registerContainer = (container: {
    addToast: (toast: Omit<Toast, 'id' | 'createdAt'>) => string;
    removeToast: (id: string) => void;
    removeAllToasts: () => void;
  }) => {
    containerRef.current = container;
  };

  const addToast = (toast: Omit<Toast, 'id' | 'createdAt'>) => {
    if (!containerRef.current) {
      console.warn('Toast container not registered');
      return '';
    }
    return containerRef.current.addToast(toast);
  };

  const removeToast = (id: string) => {
    if (containerRef.current) {
      containerRef.current.removeToast(id);
    }
  };

  const removeAllToasts = () => {
    if (containerRef.current) {
      containerRef.current.removeAllToasts();
    }
  };

  return {
    registerContainer,
    addToast,
    removeToast,
    removeAllToasts,
    success: (
      title: string,
      message: string,
      options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'type'>>,
    ) => addToast({ type: 'success', title, message, ...options }),
    error: (
      title: string,
      message: string,
      options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'type'>>,
    ) => addToast({ type: 'error', title, message, ...options }),
    warning: (
      title: string,
      message: string,
      options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'type'>>,
    ) => addToast({ type: 'warning', title, message, ...options }),
    info: (
      title: string,
      message: string,
      options?: Partial<Omit<Toast, 'id' | 'createdAt' | 'type'>>,
    ) => addToast({ type: 'info', title, message, ...options }),
    custom: (toast: Omit<Toast, 'id' | 'createdAt'>) => addToast(toast),
  };
};

export default ToastContainer;
