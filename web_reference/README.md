# 本棚アプリ（web）

紙と電子の本を、シリーズごとにまとめて管理するWebアプリ（仮称：本棚）のアプリ本体。

- Next.js 16（App Router・Cache Components）
- TypeScript
- Tailwind CSS 4
- Supabase（ログイン・データベース）

設計資料は一つ上のフォルダにある（`../README.md` から辿れる）。

## 動かし方

1. Node.js 22 以上を入れる（LTS 版がおすすめ）
2. このフォルダで依存パッケージを入れる

   ```bash
   npm install
   ```

3. `.env.example` をコピーして `.env.local` を作り、Supabase の値を書く（手順は `../docs/setup.md`）。
   まだ書かなくても、画面の骨組みは表示できる。
4. 開発用サーバーを起動して、ブラウザで http://localhost:3000 を開く

   ```bash
   npm run dev
   ```

初めて起動するときは、Google Fonts から日本語フォントを取得するためネット接続が必要。

## よく使うコマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発用サーバーを起動する（保存すると画面が自動で更新される） |
| `npm run build` | 公開用にビルドする。型やページの作りに問題があればここでエラーになる |
| `npm run lint` | コードの書き方をチェックする |

## フォルダ

| フォルダ・ファイル | 内容 |
|---|---|
| `app/` | 画面とURL。`(auth)` はログイン前、`(shelf)` はログイン後の画面 |
| `components/` | 画面の部品 |
| `lib/supabase/` | Supabase への接続 |
| `proxy.ts` | ページを開く前に毎回動く処理（ログイン状態の確認と振り分け） |
| `supabase/migrations/` | データベースの変更履歴（SQL） |

詳しくは `../docs/file_structure.md`。
