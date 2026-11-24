import type { ComponentProps } from "react";

// ボタンの種類：主（濃い色）・副（枠線）・注意（削除・退会など）
type ButtonVariant = "primary" | "secondary" | "danger";

// どの種類にも共通の見た目
const baseClassName = [
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6",
  "text-body-lg font-medium transition-colors",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

// 種類ごとの見た目
const variantClassNames: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink/90",
  secondary: "border border-muted bg-card text-ink hover:bg-container",
  danger: "border border-accent bg-card text-accent hover:bg-accent-soft",
};

// 種類に合わせたボタンの見た目（リンクをボタンの形にするときにも使う）
export function buttonClassName(variant: ButtonVariant = "primary") {
  return `${baseClassName} ${variantClassNames[variant]}`;
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClassName(variant)} ${className}`}
      {...props}
    />
  );
}
