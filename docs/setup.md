# 開発環境の準備（Minahoさんが行う手順）

- 作成日：2026年11月4日
- 更新日：2026年11月15日（実際に段階0を行った結果を反映。Git・GitHub、Supabase の仕様変更への対応（GRANT）、確認方法、つまずいた点を追加）、11月27日（メールアドレスの確認をやめた。D-029）
- 対象：`web/`（Next.js のアプリ）を自分のMacで動かし、Supabase につなぎ、GitHub に記録を送るまで（redesign_plan.md 6章の段階0）

Supabase・GitHub のアカウント作成やパスワード・キーの扱いは、本人が行う必要がある。管理画面のメニュー名は変わることがあるので、見つからないときは近い名前を探す。

---

## 0. ターミナルを使うときの注意

- コマンドは、コードの枠の中を**1行ずつ**そのまま打つ
- Mac の zsh では、行の途中の `#` から後ろは説明（コメント）として扱われず、命令の一部になる。説明は枠の外に書いてあるので、`#` を付けて打たない
- 日本語入力のまま打つと、全角のスペースが入って `command not found` になる。英字入力に切り替えてから打つ
- npm の表示の見分け方

| 表示 | 意味 | 対応 |
|---|---|---|
| `npm warn` | 警告。処理は続く | 内容を読んで、たいていはそのまま進める |
| `npm error`（`npm ERR!`） | 失敗。処理が止まる | 表示を読む。分からなければ Claude に貼る |
| `npm notice` | お知らせ | 気にしなくてよい |

## 1. Node.js と Git があるか確認する

```bash
node -v
npm -v
git --version
```

- `node -v` が `v22` 以上ならよい（Supabase のライブラリの条件）。入っていない・古いときは、Node.js の公式サイトから LTS 版を入れ、ターミナルを開き直す
- `git --version` で版が出ればよい。出なければ `xcode-select --install`

## 2. Git を始める

Git は、ファイルの変更を記録して、いつでも前の状態に戻せるようにする道具。最初の3行は Mac で1回だけ行う（誰が記録したか、最初のブランチの名前 `main`）。

```bash
git config --global user.name "Minaho"
git config --global user.email "自分のメールアドレス"
git config --global init.defaultBranch main
cd ~/Desktop/mochibon
git init
echo ".DS_Store" > .gitignore
cat .gitignore
git status
```

- `git init` で `Initialized empty Git repository` と出ればよい
- `cat .gitignore` の表示が `.DS_Store` の1行だけならよい（Mac が自動で作る隠しファイルを記録しない）
- `.gitignore` は、置いたフォルダとその下にだけ効く。`web/` の中には、手順3で別の `.gitignore` ができる

## 3. アプリのひな形を作る

`web/` は自分で作る（手順とコードはClaudeが説明する）。`web_reference/` はClaudeが作った見本で、答え合わせ用。

`create-next-app` は**インストールしない**。`npx` が、その場で取ってきて1回だけ実行してくれる（`npm install create-next-app` をしても、名前だけでは実行できない）。

```bash
cd ~/Desktop/mochibon
npx create-next-app@16.4.5 web --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --disable-git --yes
```

- `Ok to proceed? (y)` と聞かれたら `y` を押して Enter
- 1〜3分かかる。`Success! Created web at ...` が出るまで、ターミナルを閉じずに待つ
- `ls -a web` で `package-lock.json` と `AGENTS.md` があれば、最後まで終わっている
- `npm warn deprecated eslint@9...` は警告なので、そのままでよい（Next.js の設定が ESLint 9 に合わせて作られている）
- `vulnerabilities` と出て `npm audit fix --force` を勧められても、**実行しない**（開発用の道具の中の問題で、`--force` は互換性の無い版まで入れ替えて壊す原因になる）

| オプション | 意味 |
|---|---|
| `@16.4.5` | 版の指定。資料と同じ版にそろえる |
| `--ts` / `--tailwind` / `--eslint` | TypeScript、Tailwind CSS、ESLint を最初から入れる |
| `--app` / `--no-src-dir` | App Router を使い、`app/` を一番上に置く |
| `--import-alias "@/*"` | `@/components/...` のように、`web/` から数えたパスで読み込めるようにする |
| `--use-npm` / `--disable-git` | npm を使う。`web/` の中に別の Git を作らない（`mochibon/` の Git で全体を記録する） |
| `--yes` | 質問を飛ばして、上の指定のとおりに作る |

次に、VS Code で `mochibon` フォルダを開き、`web/package.json` の `"name": "web"` を `"name": "mochibon-web"` に書き換えて保存する（アプリ名 Mochibon、D-015。npm の決まりで小文字だけ）。そのあと、Supabase のライブラリを入れる。

```bash
cd web
npm install @supabase/ssr@0.12.7 @supabase/supabase-js@2.118.0
npm run dev
```

ブラウザで http://localhost:3000 を開き、Next.js の最初の画面が出ればよい。起動中のターミナルはふさがるので、ほかのコマンドは Cmd + T で新しいタブを開いて打つ。止めるときは `Ctrl + C`。

`package.json` を書き換えたのが `npm install` のあとだった場合は、もう一度 `npm install` を実行すると、`package-lock.json` の name も合わせて直る。

## 4. Supabase のプロジェクトを作る

1. Supabase にサインアップし、**New project** を押す

| 項目 | 入力 |
|---|---|
| Project name | `mochibon` |
| Database Password | **Generate a password** で作り、パスワード管理アプリに保管する |
| Region | Northeast Asia (Tokyo) |
| Automatically expose new tables | チェックを入れない（初期設定のまま）。許可は手順5の GRANT で付ける |

2. **Create new project** を押し、プロジェクトができるまで数分待つ

無料プランのプロジェクトは、1週間使わないと一時停止する。そのときは管理画面の **Restore** で戻せる。

## 5. データベースにテーブルを作る

1. VS Code で `db/schema.sql` を開き、Cmd + A（すべて選択）、Cmd + C（コピー）
2. 管理画面の **SQL Editor** に貼り付けて **Run**（**1回だけ**。2回目は「すでにある」エラーになる）
3. 「危険な操作が含まれる」という確認が出たら、そのまま実行してよい（退会用の関数の中の `delete from auth.users` に反応したもの。関数を定義するだけで、何も消えない）
4. `Success. No rows returned` と出ればよい

テーブル・制約・トリガー・ビュー・行レベルセキュリティ（RLS）・退会用の関数・アプリから使うための許可（GRANT）がまとめて作られる。

**確認すること**

- **Table Editor** に `profiles`・`series`・`volumes`・`volume_formats` の4つがある
- **Database → Functions** に `delete_own_account` がある
- SQL Editor で次を実行し、`authenticated` の行が6つ出る（`profiles` は SELECT, UPDATE、3つのテーブルは DELETE, INSERT, SELECT, UPDATE、2つのビューは SELECT）

```sql
select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by table_name, grantee
order by table_name, grantee;
```

**GRANT が必要な理由（D-025）**：2026年5月30日以降に作った Supabase のプロジェクトでは、SQL で作ったテーブルが、アプリ（Data API）から自動では使えない。守りは2段階で、GRANT が「そのテーブルに入ってよいか（建物の入口の鍵）」、RLS が「どの行を触ってよいか（自分の部屋の鍵）」を決める。GRANT が無いと、アプリから `permission denied for table` になる。schema.sql の 7章に入っているので、11月15日より前の schema.sql で作ったときだけ、7章の GRANT の部分を追加で実行する。

## 6. ログインの設定

| 場所 | 設定 |
|---|---|
| Authentication → **Sign In / Providers** → Email | 有効にし、**Confirm email をオフ**にして保存（D-029。登録するとすぐに使える） |
| Authentication → **URL Configuration** | Site URL を `http://localhost:3000` にする。Redirect URLs（`http://localhost:3000/auth/callback`）は、メールのリンクを使う機能（パスワード再設定など）を足すときに追加する |

公開するときは、公開先のURLも同じように追加する。

## 7. 接続用の値を `.env.local` に書く

1. 見本をコピーして `web/.env.local` を作る

```bash
cd ~/Desktop/mochibon/web
cp ../web_reference/.env.example .env.local
ls -a
```

2. 管理画面の上部の **Connect**（または Settings → **API Keys**）で、次の2つを確認する
   - Project URL（`https://〇〇〇.supabase.co`）
   - Publishable key（`sb_publishable_` で始まる）
3. VS Code で `web/.env.local` を開き、`=` の後ろに値を貼り付けて保存する（Git の記録から外れているので、ファイル名が灰色に見えるのは正常）

```
NEXT_PUBLIC_SUPABASE_URL=https://〇〇〇.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_〇〇〇
```

- `=` の前後にスペースを入れない。値を `"` で囲まない
- **左側の名前は変えない**。プログラムはこの名前で値を探す（`web_reference/lib/supabase/env.ts` の `process.env.NEXT_PUBLIC_SUPABASE_URL`。C言語の `getenv("…")` と同じ）。Connect の画面に別の名前が書かれていても、値だけを写す
- よくある失敗：`web/` 以外の場所に作る、先頭の `.` が抜ける（`env.local`）、テキストエディットで保存して `.env.local.txt` になる

**secret key（`sb_secret_` で始まるもの）や service_role key は書かない**。`NEXT_PUBLIC_` で始まる値はブラウザに渡り、誰でも見られる。Publishable key は見られてもよい鍵で、データは RLS で守られている。secret key はすべてのデータに触れる鍵なので、アプリに入れない（D-013）。

## 8. つながったか確認する

`web/` で次を実行する。`source` はファイルの「名前=値」をターミナルの変数として読み込み、`$名前` で値を取り出す。`curl` はターミナルから URL にアクセスするコマンドで、`-H` で添える情報（ヘッダー）を付ける。

```bash
source .env.local
curl "$NEXT_PUBLIC_SUPABASE_URL/auth/v1/settings" -H "apikey: $NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
```

| 結果 | 意味 |
|---|---|
| JSON に `"email":true` と `"mailer_autoconfirm":true` がある | 成功。メールでのログインが有効で、Confirm email はオフ（D-029） |
| `Invalid API key` | 鍵の写し間違い |
| `Could not resolve host` | URL の写し間違い |
| `"mailer_autoconfirm":false` | Confirm email がオンのまま。手順6を見直す |

アプリからの確認は、段階2でログインの振り分け（proxy.ts）を作ったあとに行う。http://localhost:3000 を開いて、ログイン前の入口（`/welcome`）に移動すれば成功。

## 9. 記録して、GitHub に送る

**最初のコミット**

```bash
cd ~/Desktop/mochibon
git add .
git status
```

緑の一覧に `web/.env.local` と `web/node_modules` が**無い**ことを確かめてから記録する。

```bash
git commit -m "資料とNext.jsのひな形を追加"
git log --oneline
```

ふだんの流れ：`git status`（どのファイルが変わったか）→ `git diff`（どの行がどう変わったか。`q` で抜ける）→ `git add .`（記録する変更を選ぶ）→ `git commit -m "…"`（記録する）→ `git push`（GitHub に送る）

**GitHub につなぐ（D-024）**

1. GitHub CLI を入れる：`brew -v` で版が出れば `brew install gh`。出なければ cli.github.com から Mac 用のインストーラを入れる
2. ログインする

```bash
gh auth login
```

| 質問 | 答え |
|---|---|
| Where do you use GitHub? | GitHub.com |
| What is your preferred protocol for Git operations? | HTTPS |
| Authenticate Git with your GitHub credentials? | Yes |
| How would you like to authenticate? | Login with a web browser |

3. github.com の右上の「+」→ **New repository** で、名前 `mochibon`、**Private**、README・.gitignore・license は**どれも追加しない**（手元の歴史とぶつかるため）
4. 作ったリポジトリのページに出るコマンドで、つないで送る

```bash
git remote add origin https://github.com/minaho-y/mochibon.git
git branch -M main
git push -u origin main
```

| 用語 | 意味 |
|---|---|
| リモート（remote）／`origin` | 手元以外の Git の保管場所（今回は GitHub）。1つ目は `origin` と呼ぶのが習慣 |
| `git branch -M main` | いまのブランチの名前を `main` にする（手順2で設定済みなら何も変わらない） |
| `git push -u origin main` | コミットを送り、送り先を覚えさせる。2回目からは `git push` だけでよい |

5. GitHub のページで、名前の横に **Private** と出ていること、`node_modules` と `.env.local` が無いことを確かめる

---

## 困ったとき

| 症状 | 確認すること |
|---|---|
| `command not found: create-next-app` | 先頭の `npx` が抜けている |
| `command not found: npx`（`npm`・`node`） | Node.js が入っていない（手順1） |
| `command not found: npx　create-next-app` のように名前がつながる | 全角のスペース。英字入力で打ち直す |
| `The directory web contains files that could conflict` | 前の実行が途中で止まった `web/` が残っている。Finder で `web` をゴミ箱に入れて、手順3をやり直す |
| `npm install` でエラー | `node -v` が 22 以上か |
| 起動時にフォントの取得エラー | ネットに接続しているか（初回は Google Fonts から取得する） |
| SQL の実行でエラー | 貼り付けが途中で切れていないか。2回目の実行は「すでにある」エラーになる |
| アプリから `permission denied for table …`（42501） | GRANT が足りない（手順5の確認と D-025） |
| ログイン前の入口に移らない | `.env.local` の名前・場所（`web/` の中）と値、`npm run dev` を起動し直したか（`.env.local` は起動時に読み込まれる） |
