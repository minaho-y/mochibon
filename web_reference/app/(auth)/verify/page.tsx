import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "メール確認" };

// 確認メールを送ったことの案内  URL: /verify
export default function VerifyPage() {
  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-medium text-ink">確認メールを送りました</h1>
      <p className="text-sm">
        メール内のリンクを開くと登録が完了します。確認が終わるまで本棚は使えません。
      </p>
      <p className="text-sm">
        <Link href="/login" className="text-terracotta underline">
          ログイン画面へ
        </Link>
      </p>
    </div>
  );
}
