"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { TextField, type TextFieldProps } from "./TextField";

// TextField の props から、PasswordInput が自分で決める3つを除いたもの
type PasswordInputProps = Omit<TextFieldProps, "type" | "icon" | "action">;

export function PasswordInput(props: PasswordInputProps) {
  // パスワードを見える状態にしているか（最初は隠す）
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      icon={<Lock className="size-5" />}
      action={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "パスワードを隠す" : "パスワードを表示する"}
          aria-pressed={visible}
          className="-mr-3 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      }
    />
  );
}
