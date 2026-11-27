import { useId, type ComponentProps, type ReactNode } from "react";

export type TextFieldProps = ComponentProps<"input"> & {
  label: string;
  icon?: ReactNode;
  action?: ReactNode;
  hint?: string;
  error?: string;
};

export function TextField({
  label,
  icon,
  action,
  hint,
  error,
  id,
  className = "",
  ...props
}: TextFieldProps) {
  // ラベル・入力欄・エラーの説明を結びつけるための ID
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  // エラーがあればエラーを、無ければ補足の説明を、入力欄の下に出す
  const message = error ?? hint;

  return (
    <div className={className}>
      <label htmlFor={inputId} className="block text-body font-medium">
        {label}
      </label>

      <div
        className={`mt-2 flex h-12 items-center gap-3 rounded-input border bg-card px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${error ? "border-accent" : "border-line"}`}
      >
        {icon && (
          <span aria-hidden="true" className="text-muted">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-body-lg outline-none placeholder:text-muted"
          {...props}
        />
        {action}
      </div>

      {message && (
        <p
          id={messageId}
          className={`mt-2 text-caption ${error ? "text-accent" : "text-muted"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
