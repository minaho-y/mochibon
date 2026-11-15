# アプリのファイル構成（案）

- 作成日：2026年11月3日
- 技術：Next.js（App Router）＋ TypeScript ＋ Tailwind CSS ＋ Supabase
- もとにしたもの：Figma仕様書6章のディレクトリ案（design/figma_ui.md）に、認証画面・Supabase・NDL連携・3つのタブ（D-007）を足した

---

## 1. mochibon フォルダ全体

```
mochibon/
├── README.md        何がどこにあるかの案内
├── docs/            要件・決定事項・調査・設計の資料
├── db/              DBのSQL
├── design/          デザインの資料
└── web/             Next.js のアプリ（ステップ5で作る）
```

資料とアプリのコードを同じフォルダ（1つのGitリポジトリ）で管理する。アプリは `web/` に分けておき、資料と混ざらないようにする。

---

## 2. web/ の中

```
web/
├── app/                          画面とURL（Next.js の App Router）
│   ├── layout.tsx                全画面に共通の枠。フォント（Noto Serif JP・Noto Sans JP）を読み込む
│   ├── globals.css               Tailwind と、デザインの色・余白の定義
│   │
│   ├── (auth)/                   ログイン前の画面（タブバーなし）
│   │   ├── layout.tsx            ログイン前の画面に共通の枠
│   │   ├── login/page.tsx        /login           ログイン・パスワード再設定メールの送信
│   │   ├── signup/page.tsx       /signup          新規登録
│   │   ├── verify/page.tsx       /verify          確認メールを送ったことの案内
│   │   └── reset-password/page.tsx /reset-password 新しいパスワードの設定（メールのリンク先）
│   │
│   ├── auth/callback/route.ts    メール内のリンクを受け取り、ログイン状態にする
│   │
│   ├── (shelf)/                  ログイン後の画面（タブバーあり）
│   │   ├── layout.tsx            ログインしているかの確認と、タブバー（本棚・追加・設定）
│   │   ├── page.tsx              /                本棚（ホーム）
│   │   ├── series/[id]/page.tsx  /series/〇〇      シリーズ詳細
│   │   ├── books/[id]/page.tsx   /books/〇〇       書籍詳細（形態・冊数・読書状況の変更）
│   │   ├── books/[id]/edit/page.tsx               書籍の編集
│   │   ├── add/page.tsx          /add             本を追加（バーコード・書名・手動入力）
│   │   └── settings/page.tsx     /settings        設定・アカウント
│   │
│   └── api/ndl/route.ts          NDLサーチへの問い合わせ（サーバー側で行う）
│
├── components/                   画面の部品
│   ├── ui/                       どの画面でも使う部品
│   │   ├── Button.tsx            主・副・危険な操作の3種類
│   │   ├── Badge.tsx
│   │   ├── Stepper.tsx           冊数の増減
│   │   ├── Segment.tsx           読書状況などの切り替え
│   │   ├── TextField.tsx
│   │   ├── PasswordInput.tsx     表示・非表示の切り替え付き
│   │   ├── Dialog.tsx            削除・退会などの確認
│   │   ├── EmptyState.tsx        空の状態の案内
│   │   └── Skeleton.tsx          読み込み中の表示
│   ├── layout/
│   │   ├── AppHeader.tsx         通常と階層（戻る付き）の2種類
│   │   ├── BottomNav.tsx         画面下のタブ
│   │   └── NdlCredit.tsx         「書誌情報：国立国会図書館サーチ」の表示
│   ├── shelf/                    本棚・シリーズの画面で使う部品
│   │   ├── BookCover.tsx         書影。無いときと未所有のときの表示も
│   │   ├── FormatBadge.tsx       紙・電子・両方
│   │   ├── ReadingStatusBadge.tsx
│   │   ├── ShelfStats.tsx        本棚の数字
│   │   ├── NextPurchaseCard.tsx  次に買う本
│   │   ├── SeriesRow.tsx         本棚のシリーズの行
│   │   ├── StandaloneRow.tsx     本棚の単独の本の行
│   │   ├── VolumeList.tsx        シリーズの巻一覧
│   │   └── MissingVolumeBanner.tsx 抜け巻のお知らせ
│   └── book/                     本の登録・編集で使う部品
│       ├── BarcodeScanner.tsx    カメラでバーコードを読む
│       ├── IsbnSearchForm.tsx
│       ├── TitleSearchForm.tsx
│       ├── SearchResultList.tsx
│       ├── BookForm.tsx          登録内容の確認・手動登録・編集で共通のフォーム
│       ├── FormatCard.tsx        形態ごとの冊数・購入日・ストア名
│       └── DuplicateDialog.tsx   同じISBNを登録しようとしたときの確認
│
├── lib/                          画面に関係しない処理
│   ├── supabase/
│   │   ├── client.ts             ブラウザから Supabase に接続する
│   │   └── server.ts             サーバーから Supabase に接続する
│   ├── ndl.ts                    NDLサーチのXMLを書誌情報に変換する
│   ├── isbn.ts                   ISBNの正規化（ハイフン除去・10桁→13桁・チェック数字の確認）
│   └── volume-number.ts          「VOL.1」「#3」「上」などから巻数を取り出す
│
├── types/
│   ├── database.ts               DBの型（Supabase CLI で自動生成する。手で書かない）
│   └── book.ts                   画面で使う型（NDLの検索結果など）
│
├── supabase/
│   └── migrations/               DBの変更履歴。db/schema.sql を最初の1つとして置く
│
└── public/                       代替表紙などの画像
```

ログインしていない人をログイン画面に移す仕組みは、ページを開く前に動く `web/proxy.ts`（Next.js 15 までの middleware.ts）で作る。

### 11月4日に作ったもの（ひな形）

| ファイル | 内容 |
|---|---|
| `proxy.ts` と `lib/supabase/proxy.ts` | ログイン状態の更新と振り分け（未ログイン → /login、ログイン済みで /login → /） |
| `lib/supabase/env.ts` | 接続用の値。未設定のあいだは振り分けをせず、骨組みだけ見られる |
| `lib/supabase/client.ts`・`server.ts` | ブラウザ用・サーバー用の接続 |
| `app/auth/callback/route.ts` | 確認メール・再設定メールのリンクの行き先 |
| `components/layout/BottomNav.tsx`・`BottomNavView.tsx` | タブバー。URLを読む部分（BottomNav）と見た目（BottomNavView）を分け、URLが分かるまでは強調なしで表示する |
| `components/ui/ComingSoon.tsx` | まだ作っていない画面の仮表示。画面を作ったら置き換える |
| `app/globals.css` | デザインの色・角丸・影を Tailwind のクラスとして定義（`text-ink`・`rounded-card` など） |

---

## 3. Figmaのディレクトリ案からの変更

| Figmaの案 | この案 | 理由 |
|---|---|---|
| `(shelf)/page.tsx`（URLは `/shelf`） | `(shelf)/page.tsx`（URLは `/`） | ログイン後の最初の画面なので、トップのURLにする |
| `book/[id]/page.tsx` | `books/[id]/page.tsx` と `books/[id]/edit/page.tsx` | URLを複数形にそろえる。書名やシリーズを直す編集画面を分ける |
| `scan/page.tsx` | `add/page.tsx` | バーコードだけでなく、書名検索と手動入力も含むので「追加」にする |
| `api/ndl/route.ts`（NDLプロキシキャッシュ） | `api/ndl/route.ts` | 同じ。キャッシュは必要になってから足す |
| （なし） | `(auth)/`・`auth/callback/` | 認証の画面がFigmaの案に無かった |
| （なし） | `lib/supabase/`・`supabase/migrations/` | Supabase を使うため |
| `types/shelf.ts`（手で書いた型） | `types/database.ts`（自動生成） | DBと型がずれないようにする（figma_ui.md 3章の14） |
| `components/shelf/SpineBar` | 作らない | 背表紙の表現は BookCover の中で行う |

---

## 4. 読み方（App Router の決まりごと）

| 書き方 | 意味 |
|---|---|
| `page.tsx` | そのフォルダのURLで表示される画面。`app/settings/page.tsx` は `/settings` になる |
| `layout.tsx` | そのフォルダ以下の画面に共通の枠。ヘッダーやタブバーをここに置くと、画面を移動しても作り直されない |
| `(auth)` のようなかっこ付きのフォルダ | URLには入らない。画面をグループに分けて、グループごとに別の `layout.tsx` を使うためのもの。`(auth)/login/page.tsx` のURLは `/login` |
| `[id]` のような角かっこのフォルダ | URLの一部を変数として受け取る。`/series/abc` を開くと `id` に `abc` が入る |
| `route.ts` | 画面ではなく、データを返す窓口（API）。`app/api/ndl/route.ts` は `/api/ndl` で呼べる |

---

## 5. 名前の付け方

| 対象 | ルール | 例 |
|---|---|---|
| 部品（Reactのコンポーネント） | 単語の頭を大文字にしてつなげる | `BookCover.tsx` |
| 部品以外のファイル | 小文字をハイフンでつなげる | `volume-number.ts` |
| URL | 英小文字。一覧になるものは複数形 | `/books`・`/series` |
| DBのテーブル・列 | 小文字をアンダースコアでつなげる | `volume_formats`・`store_name` |
