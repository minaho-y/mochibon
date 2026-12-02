import type { Metadata } from "next";
import Link from "next/link";
import { AppHeader } from "@/components/layout/AppHeader";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "新規登録",
};

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-160">
      <AppHeader title="新規登録" backHref="/welcome" />
      <main className="flex flex-col gap-6 px-5 pt-4 pb-8">
        <p className="text-body text-muted">
          メールアドレスとパスワードを入力して、アカウントを作成してください。
        </p>
        <SignupForm />
        <p className="flex items-center justify-center gap-1 text-body text-muted">
          すでにアカウントをお持ちの方は
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center font-medium text-accent"
          >
            ログイン
          </Link>
        </p>
      </main>
    </div>
  );
}
