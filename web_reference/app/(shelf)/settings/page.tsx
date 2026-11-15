import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";
import { NdlCredit } from "@/components/layout/NdlCredit";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = { title: "設定" };

// 設定  URL: /settings
export default function SettingsPage() {
  return (
    <>
      <AppHeader variant="top" />
      <main className="mx-auto max-w-screen-sm space-y-6 px-4 py-4">
        <h1 className="text-xl font-medium text-ink">設定</h1>
        <ComingSoon
          items={[
            "ログイン中のアカウント（メールアドレス）",
            "本棚の状況（総蔵書・読了・読書中）",
            "パスワードの変更、利用規約、プライバシーポリシー",
            "ログアウト、退会",
          ]}
        />
        <NdlCredit />
      </main>
    </>
  );
}
