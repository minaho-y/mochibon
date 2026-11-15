import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "新しいパスワード" };

// 新しいパスワードの設定  URL: /reset-password
// パスワード再設定メールのリンク → /auth/callback → この画面、の順に来る
export default function ResetPasswordPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium text-ink">新しいパスワード</h1>
      <ComingSoon items={["新しいパスワードを2回入力して保存"]} />
    </div>
  );
}
