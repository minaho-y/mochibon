import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-160">
      <AppHeader title="プライバシーポリシー" />
      <main className="px-5">
        <p className="mt-4 text-body text-muted">
          プライバシーポリシーは、アプリを一般に公開する前に用意します。
        </p>
      </main>
    </div>
  );
}
