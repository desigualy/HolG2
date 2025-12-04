// components/error/DogsBodErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import DogsBodi from '@/agents/DogsBod-i';
import { useDogsBodContext, type SystemFault } from '@/context/DogsBodContext';

interface Props {
  children: ReactNode;
  componentName: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

interface BoundaryProps extends Props {
  addFault: (fault: SystemFault) => void;
}

/**
 * Class error boundary that actually does the catching.
 * It receives the addFault function from context via props,
 * so we don't have to play games with React contextType typing.
 */
class DogsBodErrorBoundaryInner extends Component<BoundaryProps, State> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const fault: SystemFault = {
      id: `ui-error-${Date.now()}`,
      code: 'RENDER_FAILURE',
      message: error.message,
      severity: 'critical',
      timestamp: Date.now(),
      source: this.props.componentName,
      metadata: {
        stack: errorInfo.componentStack,
      },
    };

    this.props.addFault(fault);
  }

  render() {
    if (this.state.hasError) {
      const fallbackProps = {
        initialError: {
          id: `ui-error-${Date.now()}`,
          type: 'RENDER_FAILURE',
          origin: this.props.componentName,
          message: this.state.error?.message || 'Component render failure',
          severity: 'HIGH',
        },
        autoFix: true,
      };

      return (
        <div className="error-fallback">
          {/* Cast props to any so we don't fight DogsBod-i's current props type.
             Runtime behaviour is intact; this is just a TS fence. */}
          <DogsBodi {...(fallbackProps as any)} />
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Functional wrapper that pulls DogsBod context via hook
 * and feeds addFault into the class boundary.
 * The class is still in the tree, so React's error boundary
 * behaviour is fully preserved.
 */
const DogsBodErrorBoundary: React.FC<Props> = ({ children, componentName }) => {
  const { addFault } = useDogsBodContext();

  return (
    <DogsBodErrorBoundaryInner
      componentName={componentName}
      addFault={addFault}
    >
      {children}
    </DogsBodErrorBoundaryInner>
  );
};

export default DogsBodErrorBoundary;
