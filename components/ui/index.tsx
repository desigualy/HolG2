// components/ui/index.tsx

import React from "react";

// Super-simple, generic UI primitives just to satisfy imports.
// You can later swap these for shadcn/ui or your own design system.

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;
export const Button: React.FC<ButtonProps> = (props) => <button {...props} />;

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;
export const Input: React.FC<InputProps> = (props) => <input {...props} />;

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;
export const Textarea: React.FC<TextareaProps> = (props) => <textarea {...props} />;

// Emotional / cognitive-aware surfaces
// Re-exported so consumers can do:
//   import { EmotionalCard, CalmSection } from '@/components/ui';

export { default as EmotionalCard } from './EmotionalCard';
export { default as CalmSection } from './CalmSection';

// Additional UI pieces can be re-exported here as they become canonical.
