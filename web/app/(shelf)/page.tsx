import { ChevronRight } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { BookCover } from "@/components/shelf/BookCover";

// 見本のデータ（段階5で、データベースから読み出した本物のデータに入れ替える）
const stats = [
  { label: "登録シリーズ", value: 12 },
  { label: "所有している本", value: 85 },
  { label: "未所有巻がある\nシリーズ", value: 4 },
];

const recentBooks = [
  { id: "1", title: "海の見える街 4巻" },
  { id: "2", title: "旅する日々" },
  { id: "3", title: "はじめてのTypeScript" },
  { id: "4", title: "星降る図書館 4巻" },
];

const shelfItems = [
  { id: "1", title: "海の見える街", detail: "所有 3／5巻・連載中" },
  { id: "2", title: "旅する日々", detail: "森 みのり" },
  { id: "3", title: "星降る図書館", detail: "所有 4巻・発売済み巻数は不明" },
  { id: "4", title: "ねこの時間", detail: "小川 しずく" },
  { id: "5", title: "はじめてのTypeScript", detail: "山田 太郎" },
];

export default function ShelfPage() {
  return (
    <div className="mx-auto max-w-160">
      <AppHeader title="Mochibon" />

      <main className="px-5 pb-8">
        {/* 数字3つ */}
        <section
          aria-label="本棚の数字"
          className="mt-4 flex rounded-card bg-card px-2 py-4 shadow-card"
        >
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-1 flex-col items-center gap-1 p-1 text-center"
            >
              <p className="font-serif text-title font-semibold">
                {stat.value}
              </p>
              <p className="whitespace-pre-line text-caption text-muted">
                {stat.label}
              </p>
            </div>
          ))}
        </section>

        {/* 最近追加した本（横にスクロール） */}
        <section className="mt-8">
          <h2 className="font-serif text-heading">最近追加した本</h2>
          <ul className="-mx-5 mt-3 flex gap-3 overflow-x-auto px-5">
            {recentBooks.map((book) => (
              <li key={book.id} className="w-24 shrink-0">
                <BookCover title={book.title} className="h-36 w-24" />
                <p className="mt-1.5 text-body">{book.title}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* 本棚の一覧 */}
        <section className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-heading">本棚</h2>
            <p className="text-caption text-muted">
              {shelfItems.length}件・登録が新しい順
            </p>
          </div>
          <ul className="mt-1">
            {shelfItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-4 border-b border-line py-3"
              >
                <BookCover title={item.title} className="h-18 w-12 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-body-lg font-medium">
                    {item.title}
                  </p>
                  <p className="text-body text-muted">{item.detail}</p>
                </div>
                <ChevronRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted"
                />
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-8 text-center text-caption text-muted">
          書誌情報：国立国会図書館サーチ
        </p>
      </main>
    </div>
  );
}
