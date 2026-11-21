import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";
import { Mail, Trash2 } from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Checkbox } from "@/components/ui/Checkbox";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { AppHeader } from "@/components/layout/AppHeader";

export const metadata: Metadata = {
  title: "部品の見本",
};

// 色の見本
const colors = [
  { name: "surface", className: "bg-surface" },
  { name: "card", className: "bg-card" },
  { name: "container", className: "bg-container" },
  { name: "ink", className: "bg-ink" },
  { name: "muted", className: "bg-muted" },
  { name: "line", className: "bg-line" },
  { name: "accent", className: "bg-accent" },
  { name: "accent-soft", className: "bg-accent-soft" },
  { name: "sage", className: "bg-sage" },
  { name: "sage-soft", className: "bg-sage-soft" },
  { name: "ebook", className: "bg-ebook" },
  { name: "ebook-line", className: "bg-ebook-line" },
];

export default function DevUiPage() {
  return (
    <main className="mx-auto max-w-160 px-5 py-8">
      <h1 className="font-serif text-logo">Mochibon</h1>
      <p className="text-muted">部品の見本（開発中だけのページ）</p>

      <section className="mt-8">
        <h2 className="font-serif text-heading">色</h2>
        <ul className="mt-3 grid grid-cols-3 gap-3">
          {colors.map((color) => (
            <li key={color.name}>
              <div
                className={`h-12 rounded-input border border-line ${color.className}`}
              />
              <p className="mt-1 text-caption text-muted">{color.name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-heading">文字</h2>
        <div className="mt-3 space-y-2">
          <p className="font-serif text-title">見出し大：葬送のフリーレン</p>
          <p className="font-serif text-heading">見出し：最近追加した本</p>
          <p className="text-body-lg">本文大：入力欄とボタンの文字</p>
          <p className="text-body">本文：一覧の書名や説明</p>
          <p className="text-caption text-muted">
            補足：書誌情報：国立国会図書館サーチ
          </p>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-heading">角丸と影</h2>
        <div className="mt-3 flex items-end gap-4">
          <div className="h-24 w-16 rounded-cover bg-container" />
          <div className="h-12 w-32 rounded-input border border-line bg-card" />
          <div className="h-24 w-40 rounded-card bg-card shadow-card" />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-heading">ボタン</h2>
        <div className="mt-3 flex flex-col gap-3">
          <Button>ログイン</Button>
          <Button variant="secondary">新規登録</Button>
          <Button variant="danger">
            <Trash2 aria-hidden="true" className="size-5" />
            削除する
          </Button>
          <Button disabled>押せないボタン</Button>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-heading">入力欄</h2>
        <div className="mt-3 flex flex-col gap-4">
          <TextField
            label="メールアドレス"
            type="email"
            placeholder="example@example.com"
            icon={<Mail className="size-5" />}
          />
          <PasswordInput
            label="パスワード"
            placeholder="8文字以上・英字と数字を含む"
            autoComplete="new-password"
          />
          <TextField
            label="書名"
            placeholder="例：葬送のフリーレン"
            error="書名を入力してください"
          />
        </div>
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-heading">チェックボックス</h2>
        <div className="mt-3">
          <Checkbox label="利用規約とプライバシーポリシーに同意します" />
          <Checkbox label="最初からチェックが入っている見本" defaultChecked />
        </div>
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-heading">エラーの表示</h2>
        <ErrorMessage className="mt-3">
          メールアドレスかパスワードが違います
        </ErrorMessage>
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-heading">ヘッダー</h2>
        <div className="mt-3 rounded-card border border-line">
          <AppHeader title="Mochibon" />
        </div>
        <div className="mt-3 rounded-card border border-line">
          <AppHeader title="ログイン" backHref="/dev/ui" />
        </div>
      </section>
    </main>
  );
}
