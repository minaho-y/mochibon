import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "利用規約",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-160">
      <AppHeader title="利用規約" />
      <main className="px-5">
        <p className="mt-4 text-body text-muted">
          利用規約は、アプリを一般に公開する前に用意します。
        </p>
      </main>
    </div>
  );
}
