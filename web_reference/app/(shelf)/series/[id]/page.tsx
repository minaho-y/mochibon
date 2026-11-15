import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "シリーズ詳細" };

// シリーズ詳細  URL: /series/〇〇
export default function SeriesPage() {
  return (
    <>
      <AppHeader variant="sub" title="シリーズ詳細" backHref="/" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <ComingSoon
          items={[
            "シリーズ名・レーベル・連載中／完結",
            "所有巻数と発売済み巻数、「新刊を確認」ボタン",
            "抜け巻のお知らせと次に買う巻",
            "巻の一覧（すべて・未所持・所持）",
          ]}
        />
        <NdlCredit />
      </main>
    </>
  );
}
