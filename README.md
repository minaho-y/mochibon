# Mochibon（もちぼん）

紙の本と電子書籍の所有状況をまとめて管理するWebアプリ。シリーズごとに、持っている巻と持っていない巻が分かることが特徴。

アプリ名は「持ち本」から（docs/decisions.md の D-015）。

## フォルダ構成

```
mochibon/
├── README.md                     このファイル
├── docs/
│   ├── bookshelf_requirements.md 要件定義書（最初の仕様）
│   ├── decisions.md              決定事項ログ（要件からの変更はこちらが優先）
│   ├── api_research.md           書籍情報APIの調査結果
│   ├── db_design.md              DB設計（ER図・テーブル定義）
│   ├── file_structure.md         アプリのファイル構成
│   ├── redesign_plan.md          新しいデザインでの実装計画（画面・部品・実装の段階）
│   └── setup.md                  開発環境の準備（Node.js・Git・GitHub・Supabase）
├── db/
│   └── schema.sql                DBのSQL（Supabase / PostgreSQL 用）
├── design/
│   ├── new_ui.png                画面デザイン（採用版。D-017）
│   ├── illustrations/
│   │   └── cat-on-books.png      ウェルカム画面のイラスト（D-019）
│   ├── figma_ui.md               以前のFigmaデザインのまとめ（記録として残す）
│   └── prompts/
│       ├── design_prompt.md            デザイン依頼のプロンプト（レイアウトの指定あり）
│       ├── design_prompt_no_layout.md  デザイン依頼のプロンプト（レイアウトの指定なし）
│       └── design_prompt_new_direction.md デザイン依頼のプロンプト（別の方向性の案）
├── web/                          Next.js のアプリ（Minahoさんが手順に沿って作る）
└── web_reference/                見本（Claudeが作ったひな形。答え合わせ用で、編集しない。アプリ名が決まる前のものなので、アプリ名の「本棚」は Mochibon に読み替える）
```

## 外部にある資料

| 資料 | 場所 |
|---|---|
| コードと資料の記録 | GitHub「minaho-y/mochibon」（Private。D-024）。コミットしたら `git push` で送る |
| 画面デザイン（決定版） | Figma「Mochibon UI」 https://www.figma.com/design/N35nrLxW8PfMLLOiBZBtPq/ のページ「10 決定版：デザインの基本」（色・文字の変数とスタイル、部品のコンポーネント）・「11 決定版：画面（モバイル）」（18画面）・「12 決定版：状態バリエーション」（11画面）・「13 決定版：PC」（2画面）。11月13日に作成 |
| 以前の画面デザイン（D-017 で変更。記録として残す） | 同じFigmaファイルの「（旧）」が付いたページ（01 画面・02 状態バリエーション・03 デザイン仕様書・99 変更前） |
| ワイヤーフレーム（参考） | claude.ai のアーティファクト「本棚アプリ ワイヤーフレーム」 |

## 読む順番

1. `docs/bookshelf_requirements.md`：何を作るか
2. `docs/decisions.md`：そのあと決めたこと。要件定義書と食い違うときはこちらが優先
3. `docs/db_design.md` と `db/schema.sql`：データの持ち方
4. `docs/redesign_plan.md` と `design/new_ui.png`：画面のデザイン・部品・実装の段階
5. `docs/file_structure.md`：アプリのどこに何を作るか（増えた画面・部品は redesign_plan.md 5章）

## 進み具合

| ステップ | 内容 | 状態 |
|---|---|---|
| 1 | 要件の確定 | 完了（決定事項で随時更新） |
| 2 | 書籍情報APIの調査 | 完了 |
| 3 | DB設計 | 完了 |
| 4 | 画面設計 | 完了（11月13日に新しいデザインへ変更。D-017） |
| 5 | 開発環境の準備 | 完了（11月15日。web/ の作成、Supabase、Git・GitHub） |
| 6 | 実装（redesign_plan.md 6章の段階0〜10） | 段階0 完了（11月15日）。段階1 完了（11月21日）。段階1.5（本棚の見た目を見本のデータで作る。D-028）完了（11月24日）。次は段階2（認証） |
