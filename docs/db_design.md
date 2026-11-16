# Mochibon データベース設計書（初期リリース・案）

- 作成日：2026年11月3日（11月4日：ストア名を追加。11月13日：退会用の関数を追加。11月15日：アプリから使うための許可（GRANT）を追加）
- 対象：Supabase（PostgreSQL 15以上）
- 関連ファイル：../db/schema.sql（このスキーマのSQL）、decisions.md、api_research.md

---

## 1. 設計方針

### 1.1 書籍情報はユーザーごとに持つ

要件定義書5.2では、書籍情報（Books）を全ユーザーで共有する案だった。本設計では共有せず、**ユーザーごとに書籍情報を持つ**方式に変更する。

| 観点 | 共有する案（5.2） | ユーザーごとに持つ案（本設計） |
|---|---|---|
| ユーザーの編集（6.2） | 他のユーザーに影響しないよう、上書き情報を別に持つ必要がある | そのまま自分のデータを編集すればよい |
| データの分離（5.3） | 共有部分と個人部分の境界の管理が必要 | すべての行に user_id があり、混ざらない |
| アクセス制御（RLS） | テーブルごとに異なるルールが必要 | 全テーブル「自分の行だけ」で統一できる |
| 欠点 | 設計・実装が複雑になる | 同じ本の情報が利用者ごとに重複して保存される |

要件5.1の「書籍情報と所有情報の論理的な分離」は、**巻（volumes）と所有形態（volume_formats）を別テーブルにする**ことで満たす。

### 1.2 その他の方針

1. **所有判定は「巻」単位**：紙・電子は「形態」として巻にぶら下げる（U-005a）。
2. **版ごとに別シリーズ**：版の名前は `series.edition` に持つ（U-005b）。
3. **未所有巻は保存しない**：発売済み巻数と所有している巻から、ビューで毎回計算する。
4. **発売済み巻数は2つ持つ**：外部から取得した値とユーザーが設定した値を別々に保存し、ユーザー設定を優先する（要件3.3.7）。
5. **巻数は表示用と計算用を分ける**：APIの表記ゆれ（「VOL.1」「Vol. 10」「#1」）に対応するため（api_research.md 4章）。

---

## 2. ER図

```mermaid
erDiagram
    auth_users ||--|| profiles : "プロフィール"
    auth_users ||--o{ series : "所有"
    auth_users ||--o{ volumes : "所有"
    series |o--o{ volumes : "所属（単独書籍は所属なし）"
    volumes ||--o{ volume_formats : "所有している形態"

    auth_users {
        uuid id PK
        text email "Supabase Authが管理"
    }
    profiles {
        uuid id PK "auth_users.id"
        text nickname "任意"
        text terms_version "同意した規約の版"
        text privacy_version "同意したポリシーの版"
    }
    series {
        uuid id PK
        uuid user_id FK
        text title "作品のシリーズ名"
        text label "レーベル名"
        text edition "版の名前"
        text status "連載中・完結・不明"
        int released_count_external "外部取得の発売済み巻数"
        int released_count_manual "ユーザー設定の発売済み巻数"
    }
    volumes {
        uuid id PK
        uuid user_id FK
        uuid series_id FK "nullなら単独書籍"
        text title
        text volume_label "表示用の巻表記"
        numeric volume_number "計算用の巻数"
        text cover_url
        text read_status "未読・読書中・読了"
        date finished_on
    }
    volume_formats {
        uuid id PK
        uuid user_id FK
        uuid volume_id FK
        text format "紙・電子"
        text isbn "任意"
        int copies "冊数"
        date purchased_on
        text store_name "ストア名（電子）"
    }
```

---

## 3. テーブル定義

共通事項：

- 主キー `id` は UUID で、自動採番する。
- `user_id` は省略するとログイン中のユーザーIDが入る（`default auth.uid()`）。
- `created_at` は登録日時、`updated_at` は最終更新日時（トリガーで自動更新）。

### 3.1 profiles（プロフィール）

メールアドレスとパスワードは Supabase Auth（`auth.users`）が管理する。ここにはアプリ独自の情報だけを持つ。

| 列 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | uuid | ○ | `auth.users.id` と同じ値 |
| nickname | text | | 1〜30文字。公開本棚（後続リリース）で使う |
| terms_version | text | ○ | 同意した利用規約の版 |
| privacy_version | text | ○ | 同意したプライバシーポリシーの版 |
| agreed_at | timestamptz | ○ | 同意日時 |

新規登録時にトリガーで自動作成する。規約の版が渡されないと作成に失敗し、登録自体が完了しない（要件3.15）。

### 3.2 series（シリーズ）

| 列 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | uuid | ○ | |
| user_id | uuid | ○ | |
| title | text | ○ | 作品としてのシリーズ名（例：葬送のフリーレン） |
| title_kana | text | | 読み。五十音順の並び替えに使う |
| label | text | | レーベル名（例：少年サンデーコミックス、文春文庫） |
| edition | text | | 版の名前（例：新装再編版）。通常版は空 |
| status | text | ○ | `ongoing`（連載中）・`completed`（完結）・`unknown`（不明） |
| released_count_external | integer | | 外部から取得した発売済み巻数 |
| released_count_checked_at | timestamptz | | 外部から取得した日時 |
| released_count_manual | integer | | ユーザーが設定した発売済み巻数。こちらを優先 |

### 3.3 volumes（巻）

所有判定と読書状況の単位。`series_id` が空なら単独書籍。

| 列 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | uuid | ○ | |
| user_id | uuid | ○ | |
| series_id | uuid | | 所属シリーズ。空なら単独書籍 |
| title | text | ○ | 書名 |
| title_kana | text | | 読み |
| subtitle | text | | 副題 |
| authors | text | | 表示用の著者名 |
| volume_label | text | | 表示用の巻表記（例：VOL.1、上、#3） |
| volume_number | numeric(6,1) | | 並び順・未所有判定用の数値（例：1、15、1.5） |
| cover_url | text | | 表紙画像のURL |
| read_status | text | ○ | `unread`（未読）・`reading`（読書中）・`finished`（読了）。初期値は未読 |
| finished_on | date | | 読了日。読了のときだけ入る |

上・中・下のような巻は、`volume_label` に「上」、`volume_number` に 1 のように入れれば、並び順と未所有判定が使える。

### 3.4 volume_formats（所有している形態）

1行は「ある巻を、ある形態で何冊持っているか」を表す。**行があれば所有、無ければ未所有**。

| 列 | 型 | 必須 | 説明 |
|---|---|---|---|
| id | uuid | ○ | |
| user_id | uuid | ○ | |
| volume_id | uuid | ○ | どの巻か |
| format | text | ○ | `paper`（紙）・`ebook`（電子） |
| isbn | text | | ハイフンなしの13桁。電子書籍や古い本は空 |
| publisher | text | | 出版社 |
| published_on | date | | 発売日（日が不明なら1日） |
| copies | integer | ○ | 所有冊数（1以上） |
| purchased_on | date | | 購入日 |
| store_name | text | | 購入したストア（電子のみ。例：Kindle）。50文字まで |
| source | text | ○ | 情報の取得元：`manual`・`ndl`・`google_books`・`rakuten` |
| source_id | text | | 取得元でのID（NDLの書誌IDなど） |

紙を2冊、電子を1冊持っている巻は、`paper`（copies=2）と `ebook`（copies=1）の2行になる（要件3.4）。

---

## 4. 制約と要件の対応

| 制約 | 内容 | 対応する要件 |
|---|---|---|
| `volume_formats (user_id, isbn)` 一意 | 同じユーザーが同じISBNを二重登録できない | 3.2.3 重複登録防止 |
| `volumes (series_id, volume_number)` 一意 | 同じシリーズに同じ巻数を二重登録できない | 3.3.3 巻数管理 |
| `volume_formats (volume_id, format)` 一意 | 1つの巻に紙・電子それぞれ1行まで。複数冊は copies で表す | 3.4 所有状況管理 |
| 複合外部キー `(series_id, user_id)` など | 他のユーザーのシリーズや巻に自分のデータをつなげられない | 5.3・7.4 データの分離 |
| `finished_on` のチェックとトリガー | 読了日は読了のときだけ。空なら読了にした日（日本時間）を入れる | 3.5・U-007 |
| `profiles` の規約の版が必須 | 規約に同意しないと登録できない | 3.15 |
| ストア名のチェック | ストア名は電子の行だけに入れられる | D-008 |
| `on delete cascade` | シリーズを消すと巻・形態も消える。退会するとすべて消える | 3.9・F-008 |
| `delete_own_account()` 関数 | ログイン中のユーザーが自分のアカウントだけを消せる（security definer）。ログインしていない人は実行できない。secret key をアプリに置かずに退会を実現する（D-013） | F-008 |

---

## 5. ビュー

ビューはすべて `security_invoker = true` を付ける。付けないと、ビュー経由で他のユーザーのデータが見えてしまう。

### 5.1 series_progress（シリーズの所有状況）

| 列 | 説明 |
|---|---|
| released_count | 発売済み巻数（ユーザー設定 → 外部取得の順で採用） |
| is_released_count_known | 発売済み巻数が分かっているか |
| owned_count | 所有している巻の数 |
| missing_numbers | 未所有の巻数の配列 |
| next_number | 次に買う巻 |
| last_added_at | このシリーズで最後に本を追加した日時 |

判定ルール：

1. 形態の行が1つ以上ある巻を「所有」とする。
2. 未所有巻は「1〜発売済み巻数」のうち所有していない巻。発売済み巻数が不明なら「1〜所有している最大巻」で判定する。
3. 次に買う巻は未所有巻の最小値。未所有巻が無く、発売済み巻数が不明なら「所有している最大巻＋1」とする（発売済みかは未確認なので、画面で区別する）。

### 5.2 shelf_items（本棚に並べる単位）

シリーズは1件にまとめ、単独書籍はそのまま並べる（要件3.3.1）。`kind` が `series` か `volume` かで区別する。シリーズの表紙は、表紙がある巻のうち巻数が最も小さいものを使う。

---

## 6. 画面・機能との対応

| 機能 | データの取り方 |
|---|---|
| 本棚一覧 | `shelf_items` を登録日時の新しい順で取得 |
| 登録シリーズ数 | `series` の件数 |
| 所有書籍数 | 所有している巻の数（紙と電子の両方を持つ巻も1と数える。要確認） |
| 未所有巻があるシリーズ数 | `series_progress` で `missing_numbers` が空でない件数 |
| 次に買う本（全体で1冊） | `series_progress` で `next_number` があるものを `last_added_at` の新しい順に1件（U-006） |
| 最近追加した本 | `volumes` を `created_at` の新しい順で取得 |
| シリーズ詳細 | `volumes` と `volume_formats` をシリーズで絞り込み、`series_progress` と組み合わせる |
| 電子版の追加 | 既存の巻に `format = 'ebook'` の行を追加 |

### 書籍登録の流れ（ISBN検索の場合）

1. ISBNを13桁に正規化し、`volume_formats` に同じISBNが無いか確認する。あれば冊数を増やす操作を案内する。
2. NDLサーチで書誌情報を取得する。
3. タイトル・レーベル・版から、既存のシリーズ候補を探す。無ければ新しいシリーズを作る（単独書籍ならシリーズなし）。
4. 巻（`volumes`）を作る。巻表記から `volume_number` を取り出す。
5. 形態（`volume_formats`）を作る。

---

## 7. アプリ側で行う処理

データベースでは行わず、アプリ（Next.js のサーバー側）で行う処理。

| 処理 | 内容 |
|---|---|
| ISBNの正規化 | ハイフンを除き、10桁のISBNは13桁に変換する。DBは13桁しか受け付けない |
| 巻数の抽出 | 「VOL.1」「Vol. 10」「#3」などから数字を取り出す。上・中・下は 1・2・3 を候補として提案する |
| シリーズ名の推定 | NDLのシリーズ欄はレーベル名なので、タイトルからシリーズ名を推定し、ユーザーに確認してもらう |
| ISBN無しの重複判定 | タイトル・巻数・出版社が一致する巻があれば警告する |
| 読了日 | 画面で読了にしたとき、利用者の端末の日付を送る。送らない場合はトリガーが日本時間で補う |

---

## 8. 後続リリースで追加するテーブル

| テーブル | 用途 |
|---|---|
| genres / volume_genres | 標準ジャンル・独自ジャンル（独自ジャンルは user_id を持つ） |
| tags / volume_tags | タグ |
| collections / collection_volumes | コレクション |
| ownership_history | 手放した本の履歴 |
| shelf_shares | 公開本棚の設定（公開・非公開、共有URLのトークン） |
| book_cache | 外部APIの取得結果のキャッシュ（必要になれば） |

列の追加候補：読んだページ数（`volumes.current_page`・`total_pages`）。Figmaデザインにあるが、次の段階に回した（D-008）。

タグ・コレクションなどは、要件5.2の案では共有の書籍（Books）を参照していた。本設計では**ユーザーの巻（volumes）を参照する**ため、他のユーザーと情報が混ざらない。

---

## 9. 検証結果

PostgreSQL 16 に Supabase の認証部分を模擬した環境を作り、schema.sql を実行して確認した。

| 確認内容 | 結果 |
|---|---|
| 規約の版を付けて登録するとプロフィールが作られる／付けないと登録が失敗する | ○ |
| 未所有巻・次に買う巻の計算（巻数判明・不明・上中下・形態の無い巻） | ○ |
| ユーザー設定の発売済み巻数が外部取得より優先される | ○ |
| 本棚一覧でシリーズはまとまり、単独書籍はそのまま並ぶ | ○ |
| 読了日の自動設定（読了で今日、読了以外で消去、指定日の保持） | ○ |
| 同じISBN・同じ巻数・同じ形態の二重登録、10桁ISBN、冊数0を拒否する | ○ |
| 他のユーザーのデータは見えない・変更できない・自分のデータをつなげられない | ○ |
| 未ログインでは何も見えない | ○ |
| シリーズ削除で巻と形態も消え、退会で全データが消える | ○ |
| ストア名は電子の行にだけ入れられる（50文字まで） | ○ |
| 退会用の関数：ログインしていない人は実行できない／自分のアカウントだけが消え、関連データもすべて消える（11月13日） | ○ |
| GRANT（schema.sql 7章）：ログイン中の人は登録・読み出し・ビューの参照ができ、profiles には作成できない。ログインしていない人はテーブル・ビューとも許可が無いと拒否される。7章が無いとログイン中の人も拒否される（Supabase の仕様変更の再現。11月15日） | ○ |

---

## 10. 決定済みの確認事項

| 項目 | 決定 |
|---|---|
| 所有書籍数の数え方 | 所有している巻の数（D-002） |
| 同じ巻・同じ形態の別商品 | 初期は扱わない（D-004） |
| 発売済み巻数の再取得 | シリーズ詳細の「新刊を確認」ボタンを押したとき（D-003）。取得値は `released_count_external` と `released_count_checked_at` に保存する |
