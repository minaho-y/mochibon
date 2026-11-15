// ログイン前の画面（ログイン・新規登録など）に共通の枠。タブバーは置かない。
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-full max-w-sm px-4 py-12">{children}</main>;
}
