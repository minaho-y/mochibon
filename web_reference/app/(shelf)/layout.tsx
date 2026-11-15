// ログイン後の画面に共通の枠。画面下にタブバー（本棚・追加・設定）を置く。
// ログインしているかの確認は proxy.ts で行うので、ここではしない。
import { Suspense } from "react";
import { BottomNav } from "@/components/layout/BottomNav";
import { BottomNavView } from "@/components/layout/BottomNavView";

export default function ShelfLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* タブバーに隠れないよう、下に余白をとる */}
      <div className="pb-[calc(4rem+env(safe-area-inset-bottom))]">{children}</div>
      {/*
        タブの強調はいまの URL で決まり、URL はページを開いたときにしか分からない。
        そのため <Suspense> で包み、分かるまでは強調なしのタブバーを先に表示する。
      */}
      <Suspense fallback={<BottomNavView pathname={null} />}>
        <BottomNav />
      </Suspense>
    </>
  );
}
