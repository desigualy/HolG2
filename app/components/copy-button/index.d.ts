import type React from 'react';

export interface CopyButtonProps {
  value: string;
  label?: string;
}

declare const CopyButton: React.ComponentType<CopyButtonProps>;
export default CopyButton;
