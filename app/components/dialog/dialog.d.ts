import type React from 'react';

export interface DialogProps {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
}

declare const Dialog: React.ComponentType<DialogProps>;
export default Dialog;
