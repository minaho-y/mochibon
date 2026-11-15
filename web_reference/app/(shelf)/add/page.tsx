import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "本を追加" };

// 本を追加  URL: /add
export default function AddPage() {
  return (
    <>
      <AppHeader variant="top" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <div>
          <h1 className="text-xl font-medium text-ink">本を追加</h1>
          <p className="text-sm text-muted">ISBNバーコードまたは書誌情報から登録</p>
        </div>
        <ComingSoon
          items={[
            "バーコード読み取り（978で始まる上の段）",
            "書名・著者で検索",
            "手動入力",
            "登録内容の確認（形態・冊数・読書状況）",
          ]}
        />
        <NdlCredit />
      </main>
    </>
  );
}
