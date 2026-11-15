import Link from "next/link";
import type { ReactNode } from "react";

type Props =
  | {
      /** 本棚・追加・設定など、タブで開く画面の見出し */
      variant: "top";
    }
  | {
      /** シリーズ詳細・書籍詳細など、戻る操作がある画面の見出し */
      variant: "sub";
      title: string;
      backHref: string;
      /** 右側に置くボタン（削除など）。無ければ空けておく */
      action?: ReactNode;
    };

/**
 * 画面上部のヘッダー。Figma の Header（通常・階層の2種類）にあたる。
 */
export function AppHeader(props: Props) {
  if (props.variant === "top") {
    return (
      <header className="sticky top-0 z-10 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-screen-sm items-center justify-between px-4">
          <p className="flex items-baseline gap-2">
            <span className="text-xl font-medium text-ink">本棚</span>
            <span className="text-xs tracking-wider text-muted">LIBRARY</span>
          </p>
          <Link
            href="/settings"
            aria-label="アカウントと設定"
            className="flex size-11 items-center justify-center rounded-control bg-container text-ink"
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-10 bg-surface/95 backdrop-blur-md">
      <div className="mx-auto grid h-14 max-w-screen-sm grid-cols-[44px_1fr_44px] items-center px-2">
        <Link
          href={props.backHref}
          aria-label="戻る"
          className="flex size-11 items-center justify-center text-ink"
        >
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
        <h1 className="text-center text-base font-medium text-ink">{props.title}</h1>
        <div className="flex size-11 items-center justify-center">{props.action}</div>
      </div>
    </header>
  );
}
