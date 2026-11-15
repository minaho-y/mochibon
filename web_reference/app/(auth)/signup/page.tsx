import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "新規登録" };

// 新規登録  URL: /signup
export default function SignupPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-ink">新規登録</h1>
      <ComingSoon
        items={[
          "メールアドレス・パスワード（確認用も）",
          "利用規約とプライバシーポリシーへの同意",
          "登録後、確認メールを送る",
        ]}
      />
      <p className="text-center text-sm">
        <Link href="/login" className="text-terracotta underline">
          ログイン画面へ
        </Link>
      </p>
    </div>
  );
}
