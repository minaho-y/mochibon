# 開発環境の準備（Minahoさんが行う手順）

- 作成日：2026年11月4日
- 対象：`web/`（Next.js のアプリ）を自分のMacで動かし、Supabase につなぐまで

Supabase のアカウント作成やパスワード・キーの扱いは、本人が行う必要がある。管理画面のメニュー名は変わることがあるので、見つからないときは近い名前を探す。

---

## 1. Node.js を入れる

Node.js 22 以上が必要（Supabase のライブラリの条件）。ターミナルで確認する。

```bash
node -v
```

`v22` 以上が表示されればよい。入っていない・古いときは、Node.js の公式サイトから LTS 版を入れる。

## 2. アプリのひな形を作る

`web/` は自分で作る（手順とコードはClaudeが説明する）。`web_reference/` はClaudeが作った見本で、答え合わせ用。

```bash
cd ~/Desktop/mochibon
npx create-next-app@16.4.5 web --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --disable-git --yes
cd web
npm install @supabase/ssr@0.12.7 @supabase/supabase-js@2.118.0
npm run dev
```

ブラウザで http://localhost:3000 を開き、Next.js の最初の画面が出ればよい。止めるときはターミナルで `Ctrl + C`。

`web/package.json` の `"name": "web"` は `"name": "mochibon-web"` に書き換える（アプリ名 Mochibon、D-015）。

## 3. Supabase のプロジェクトを作る

1. Supabase にサインアップし、新しいプロジェクトを作る
   - 名前：例 `mochibon`
   - リージョン：日本から使うなら Tokyo（Northeast Asia）
   - データベースのパスワード：自分で決めて、パスワード管理アプリなどに保管する
2. プロジェクトができるまで数分待つ

## 4. データベースにテーブルを作る

1. 管理画面の **SQL Editor** を開く
2. `db/schema.sql` の中身をすべて貼り付けて **Run**
3. **Table Editor** に `profiles`・`series`・`volumes`・`volume_formats` の4つが出ればよい

テーブル・制約・ビュー・行レベルセキュリティ（RLS）がまとめて作られる。

## 5. ログインの設定

**Authentication** の設定画面で次を確認する。

| 項目 | 設定 |
|---|---|
| メールでのログイン（Email provider） | 有効 |
| メールアドレスの確認（Confirm email） | 有効（要件：確認が終わるまで使えない） |
| Site URL | `http://localhost:3000` |
| Redirect URLs | `http://localhost:3000/auth/callback` を追加 |

公開するときは、公開先のURLも同じように追加する。

## 6. 接続用の値を `.env.local` に書く

1. 管理画面の **Connect**（または Project Settings の API Keys・Data API）で次の2つを確認する
   - Project URL（`https://〇〇〇.supabase.co`）
   - Publishable key（`sb_publishable_` で始まる）
2. `web/.env.local` というファイルを作る（見本：`web_reference/.env.example`）

   ```bash
   cd ~/Desktop/mochibon/web
   cp ../web_reference/.env.example .env.local
   ```

3. `.env.local` を開き、2つの値を書き込む

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://〇〇〇.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_〇〇〇
   ```

`.env.local` は Git に入らない設定になっている。**secret key（`sb_secret_` で始まるもの）や service_role key は書かない**（すべてのデータに触れる鍵なので、ブラウザに渡してはいけない）。

## 7. つながったか確認する

`npm run dev` を一度止めて、もう一度起動する（`.env.local` は起動時に読み込まれる）。

ログイン画面への振り分け（proxy.ts）を作ったあとで、http://localhost:3000 を開いて **ログイン画面（/login）に移動すれば成功**。

---

## 困ったとき

| 症状 | 確認すること |
|---|---|
| `npm install` でエラー | `node -v` が 22 以上か |
| 起動時にフォントの取得エラー | ネットに接続しているか（初回は Google Fonts から取得する） |
| ログイン画面に移らない | `.env.local` の名前・場所（`web/` の中）と値、起動し直したか |
| SQL の実行でエラー | 貼り付けが途中で切れていないか。2回目の実行は「すでにある」エラーになる |
