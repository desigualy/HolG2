import type React from 'react';
import type { ErrorDialogBodyProps } from './body';

export interface ErrorDialogProps extends ErrorDialogBodyProps {
  open: boolean;
  onClose?: () => void;
}

declare const ErrorDialog: React.ComponentType<ErrorDialogProps>;
export default ErrorDialog;
