import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

type AppHeaderProps = {
  title: string;
  backHref?: string;
  action?: ReactNode;
};

export function AppHeader({ title, backHref, action }: AppHeaderProps) {
  // 戻る先が無い画面（本棚・追加・設定）は「トップ」の形
  if (!backHref) {
    return (
      <header className="flex h-16 items-center px-5">
        <h1 className="font-serif text-title font-semibold">{title}</h1>
      </header>
    );
  }

  // その他の画面は「戻る」の形
  return (
    <header className="flex h-14 items-center px-2">
      <Link
        href={backHref}
        aria-label="戻る"
        className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ink"
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </Link>
      <h1 className="flex-1 text-center text-body-lg font-medium">{title}</h1>
      <div className="flex size-11 shrink-0 items-center justify-center">
        {action}
      </div>
    </header>
  );
}
