import type React from 'react';

export interface DialogHeaderProps {
  title: string;
  subtitle?: string;
}

declare const DialogHeader: React.ComponentType<DialogHeaderProps>;
export default DialogHeader;
