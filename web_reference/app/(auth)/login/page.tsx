import type { Metadata } from "next";
import Link from "next/link";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "ログイン" };

// ログイン  URL: /login
export default function LoginPage() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-medium text-ink">本棚</h1>
        <p className="mt-1 text-sm text-muted">紙と電子の本を、シリーズごとにまとめて管理</p>
      </div>
      <ComingSoon items={["メールアドレスとパスワードでログイン", "パスワード再設定メールの送信"]} />
      <p className="text-center text-sm">
        <Link href="/signup" className="text-terracotta underline">
          アカウントを作成
        </Link>
      </p>
      <NdlCredit />
    </div>
  );
}
