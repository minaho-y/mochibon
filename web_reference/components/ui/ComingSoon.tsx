/**
 * まだ作っていない画面に置く仮の表示。
 * 作る予定の内容を並べておき、実装したら画面ごとに置き換える。
 */
export function ComingSoon({ items }: { items: string[] }) {
  return (
    <section className="rounded-card bg-card p-4 shadow-card">
      <p className="text-sm font-medium text-ink">この画面は準備中です</p>
      <p className="mt-1 text-xs text-muted">作る予定のもの</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
