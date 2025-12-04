// components/ui/Form.tsx

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface FormGroupProps {
  children: ReactNode;
  label: ReactNode;
  required?: boolean;
  className?: string;
}

const FormGroup = ({
  children,
  label,
  required = false,
  className,
}: FormGroupProps): JSX.Element => {
  return (
    <div className={cn("form-group", className)}>
      <label className="form-label">
        {label}
        {required && <span className="required-indicator">*</span>}
      </label>
      {children}
    </div>
  );
};

export default FormGroup;
