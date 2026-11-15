import { AppHeader } from "@/components/layout/AppHeader";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

// 本棚（ホーム）  URL: /
export default function ShelfPage() {
  return (
    <>
      <AppHeader variant="top" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <h1 className="sr-only">本棚</h1>
        <ComingSoon
          items={[
            "本棚の数字（シリーズ数・所有している本・未所有巻があるシリーズ数）",
            "次に買う本",
            "読書中の本",
            "本棚の一覧（シリーズはまとめて、単独の本はそのまま）",
          ]}
        />
        <NdlCredit />
      </main>
    </>
  );
}
