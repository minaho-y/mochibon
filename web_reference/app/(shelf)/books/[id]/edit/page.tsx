import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "書籍の編集" };

// 書籍の編集  URL: /books/〇〇/edit
// 「登録内容の確認」と同じフォーム（BookForm）を使う予定
export default function BookEditPage() {
  return (
    <>
      {/* 戻り先は、この画面を作るときに書籍詳細（/books/〇〇）にする */}
      <AppHeader variant="sub" title="書籍の編集" backHref="/" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <ComingSoon items={["書名・巻・著者・シリーズの修正（登録と同じフォーム）"]} />
      </main>
    </>
  );
}
