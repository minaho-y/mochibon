"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasErrors, validateSignup, type SignupErrors } from "@/lib/validation";

// 登録の結果として，画面に返すもの
export type SignupState = {
  errors?: SignupErrors;  // 欄ごとのエラー
  message?: string; // 欄に結びつかないエラー（Supabase での失敗など）
  email?: string; // 入力し直さなくて済むように，入力された値を返す
  agreed?: boolean;
};

// 新規登録（「登録する」を押すと、サーバーで動く）
export async function signup(
  prevState: SignupState,
  formData: FormData,
): Promise<SignupState> {
  // フォームの値を，入力欄の name で取り出す
  const input = {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    passwordConfirm: String(formData.get("passwordConfirm") ?? ""),
    agreed: formData.get("agreed") === "on",
  };

  // 入力のチェック
  const errors = validateSignup(input);
  if (hasErrors(errors)) {
    return { errors, email: input.email, agreed: input.agreed };
  }

  // Supabase にアカウントを作る（Confirm email がオフなので、すぐにログインした状態になる）
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
  });
  if (error) {
    return {
      message: signupErrorMessage(error.code),
      email: input.email,
      agreed: input.agreed,
    };
  }

  // 登録できたら本棚へ移る
  redirect("/");
}

// Supabase のエラーの種類（code）を、利用者に見せる文に変える
function signupErrorMessage(code: string | undefined): string {
  switch (code) {
    case "user_already_exists":
    case "email_exists":
      return "このメールアドレスは登録済みです。ログインしてください。";
    case "email_address_invalid":
      return "このメールアドレスは使えません。別のメールアドレスを入力してください。";
    case "signup_disabled":
      return "現在、新規登録を受け付けていません。";
    case "over_request_rate_limit":
      return "短い時間に何度も送信されました。しばらくしてから、もう一度お試しください。";
    default:
      return "登録できませんでした。時間をおいて、もう一度お試しください。";
  }
}
