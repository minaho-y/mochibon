"use client";

// タブバーに「いまの画面」を伝える部品。
// URL を読む usePathname はブラウザ側で動く機能なので、このファイルは "use client" にしている。
// 使う側では <Suspense> で包む（app/(shelf)/layout.tsx を参照）。
import { usePathname } from "next/navigation";
import { BottomNavView } from "./BottomNavView";

export function BottomNav() {
  const pathname = usePathname();
  return <BottomNavView pathname={pathname} />;
}
