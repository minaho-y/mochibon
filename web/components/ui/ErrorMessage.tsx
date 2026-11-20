import type { ReactNode } from "react";
import { CircleAlert } from "lucide-react";

type ErrorMessageProps = {
  children: ReactNode;
  className?: string;
};

export function ErrorMessage({ children, className = "" }: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={`flex gap-2 rounded-input bg-accent-soft p-4 text-body text-accent ${className}`}
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
