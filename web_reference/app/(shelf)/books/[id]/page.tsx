import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "書籍詳細" };

// 書籍詳細（1冊＝1巻）  URL: /books/〇〇
export default function BookPage() {
  return (
    <>
      <AppHeader variant="sub" title="書籍詳細" backHref="/" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <ComingSoon
          items={[
            "表紙・書名・巻・著者・シリーズ",
            "読書状況の切り替えと読了日",
            "持っている形態ごとの冊数・購入日・ストア名",
            "編集・削除",
          ]}
        />
        <NdlCredit />
      </main>
    </>
  );
}
