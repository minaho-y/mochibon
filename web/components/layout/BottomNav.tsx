"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CirclePlus, Library, Settings } from "lucide-react";

const tabs = [
  { href: "/", label: "本棚", icon: Library },
  { href: "/add", label: "追加", icon: CirclePlus },
  { href: "/settings", label: "設定", icon: Settings },
];

// 今の画面が，そのタブの画面かどうか
function isCurrentTab(pathname: string, href: string) {
  if (href === "/") {
    // 追加・設定以外（本棚・シリーズ詳細・本の詳細など）は「本棚」のタブ
    return !pathname.startsWith("/add") && !pathname.startsWith("/settings");
  }
  return pathname.startsWith(href);
}

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 border-t border-line bg-card px-2 pt-1 pb-6 lg:hidden"
    >
      <div className="mx-auto flex max-w-160">
        {tabs.map((tab) => {
          const current = isCurrentTab(pathname, tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={current ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-input py-1.5 text-caption focus-visible:outline-2 focus-visible:outline-ink ${current ? "font-medium text-accent" : "text-muted"}`}
            >
              <Icon aria-hidden="true" className="size-6" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
