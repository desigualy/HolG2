import type React from 'react';

export interface ErrorDialogBodyProps {
  title: string;
  message: string;
}

declare const ErrorDialogBody: React.ComponentType<ErrorDialogBodyProps>;
export default ErrorDialogBody;
