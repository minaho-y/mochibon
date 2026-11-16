-- =====================================================================
-- Mochibon データベーススキーマ（初期リリース・案）
--
-- 対象   : Supabase（PostgreSQL 15 以上）
-- 設計書 : docs/db_design.md
--
-- 構成
--   1. 共通の関数
--   2. テーブル（profiles / series / volumes / volume_formats）
--   3. トリガー
--   4. ビュー（series_progress / shelf_items）
--   5. 行レベルセキュリティ（RLS）
--   6. 退会（delete_own_account）
--   7. Data API への公開（GRANT）
-- =====================================================================


-- =====================================================================
-- 1. 共通の関数
-- =====================================================================

-- 行が更新されたときに updated_at を現在時刻にする
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- =====================================================================
-- 2. テーブル
-- =====================================================================

-- ---------------------------------------------------------------------
-- profiles : ユーザーのプロフィール
--   メールアドレスとパスワードは Supabase Auth（auth.users）が管理する。
--   ここにはアプリ独自の情報だけを持つ。
-- ---------------------------------------------------------------------
create table public.profiles (
  id               uuid        primary key references auth.users (id) on delete cascade,
  nickname         text        check (char_length(nickname) between 1 and 30),
  terms_version    text        not null,  -- 同意した利用規約の版
  privacy_version  text        not null,  -- 同意したプライバシーポリシーの版
  agreed_at        timestamptz not null default now(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- series : シリーズ（同じ作品・同じ版の巻の集まり）
--   例：「葬送のフリーレン」と「SLAM DUNK（新装再編版）」は別シリーズ。
-- ---------------------------------------------------------------------
create table public.series (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  title       text        not null check (char_length(title) between 1 and 200),
  title_kana  text,                       -- 読み（五十音順の並び替え用）
  label       text,                       -- レーベル名（例：少年サンデーコミックス）
  edition     text,                       -- 版の名前（例：新装再編版、文庫版）。通常版は null
  status      text        not null default 'unknown'
                          check (status in ('ongoing', 'completed', 'unknown')),

  -- 発売済み巻数は「外部から取得した値」と「ユーザーが設定した値」を別々に持つ。
  -- 画面ではユーザー設定を優先する（要件3.3.7）。
  released_count_external    integer check (released_count_external >= 0),
  released_count_checked_at  timestamptz,
  released_count_manual      integer check (released_count_manual >= 0),

  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- 子テーブルから (id, user_id) の組で参照するための一意制約
  unique (id, user_id)
);

create index series_user_id_idx on public.series (user_id);

-- ---------------------------------------------------------------------
-- volumes : 巻（所有判定・読書状況の単位）
--   series_id が null のものは単独書籍。
-- ---------------------------------------------------------------------
create table public.volumes (
  id             uuid        primary key default gen_random_uuid(),
  user_id        uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  series_id      uuid,
  title          text        not null check (char_length(title) between 1 and 300),
  title_kana     text,
  subtitle       text,
  authors        text,                     -- 表示用の著者名（例：山田鐘人, アベツカサ）
  volume_label   text,                     -- 表示用の巻表記（例：VOL.1、上、#3）
  volume_number  numeric(6, 1)             -- 並び順・未所有判定用の数値（例：1、15、1.5）
                 check (volume_number >= 0),
  cover_url      text,                     -- 表示用の表紙画像URL
  read_status    text        not null default 'unread'
                             check (read_status in ('unread', 'reading', 'finished')),
  finished_on    date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),

  unique (id, user_id),

  -- 自分のシリーズにしか所属できないよう、user_id も含めて参照する
  foreign key (series_id, user_id)
    references public.series (id, user_id) on delete cascade,

  -- 読了日は「読了」のときだけ持てる
  check (finished_on is null or read_status = 'finished')
);

create index volumes_user_created_idx on public.volumes (user_id, created_at desc);
create index volumes_series_id_idx    on public.volumes (series_id);

-- 同じシリーズに同じ巻数を二重登録できないようにする
create unique index volumes_series_number_uniq
  on public.volumes (series_id, volume_number)
  where series_id is not null and volume_number is not null;

-- ---------------------------------------------------------------------
-- volume_formats : 所有している形態（紙・電子）
--   1行 = 「ある巻を、ある形態で何冊持っているか」。
--   行があれば所有、無ければ未所有。
-- ---------------------------------------------------------------------
create table public.volume_formats (
  id            uuid        primary key default gen_random_uuid(),
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  volume_id     uuid        not null,
  format        text        not null check (format in ('paper', 'ebook')),
  isbn          text        check (isbn ~ '^97[89][0-9]{10}$'),  -- ハイフンなしの13桁。無ければ null
  publisher     text,
  published_on  date,                      -- 発売日（日が不明なら1日とする）
  copies        integer     not null default 1 check (copies >= 1),
  purchased_on  date,
  store_name    text        check (char_length(store_name) <= 50),  -- 購入したストア（電子のみ。例：Kindle）
  source        text        not null default 'manual'
                            check (source in ('manual', 'ndl', 'google_books', 'rakuten')),
  source_id     text,                      -- 取得元でのID（NDLの書誌IDなど）
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  foreign key (volume_id, user_id)
    references public.volumes (id, user_id) on delete cascade,

  -- ストア名は電子のときだけ持てる
  constraint store_name_ebook_only check (format = 'ebook' or store_name is null),

  -- 1つの巻につき、紙・電子それぞれ1行まで（冊数は copies で表す）
  unique (volume_id, format)
);

-- 同じユーザーが同じISBNを二重登録できないようにする（要件3.2.3）
create unique index volume_formats_user_isbn_uniq
  on public.volume_formats (user_id, isbn)
  where isbn is not null;


-- =====================================================================
-- 3. トリガー
-- =====================================================================

-- updated_at の自動更新
create trigger profiles_set_updated_at       before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger series_set_updated_at         before update on public.series
  for each row execute function public.set_updated_at();
create trigger volumes_set_updated_at        before update on public.volumes
  for each row execute function public.set_updated_at();
create trigger volume_formats_set_updated_at before update on public.volume_formats
  for each row execute function public.set_updated_at();

-- 読了日の自動設定（U-007）
--   ・「読了」になったときに読了日が空なら、その日（日本時間）を入れる
--   ・「読了」以外に戻したら読了日を消す
create or replace function public.set_finished_on()
returns trigger
language plpgsql
as $$
begin
  if new.read_status = 'finished' then
    if new.finished_on is null
       and (tg_op = 'INSERT' or old.read_status is distinct from 'finished') then
      new.finished_on := (now() at time zone 'Asia/Tokyo')::date;
    end if;
  else
    new.finished_on := null;
  end if;
  return new;
end;
$$;

create trigger volumes_set_finished_on
  before insert or update of read_status, finished_on on public.volumes
  for each row execute function public.set_finished_on();

-- 新規登録時に profiles を作る
--   登録画面で signUp の options.data に terms_version / privacy_version を渡す。
--   渡されなければ not null 制約で登録が失敗する（＝規約に同意しないと登録できない）。
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, terms_version, privacy_version)
  values (
    new.id,
    new.raw_user_meta_data ->> 'terms_version',
    new.raw_user_meta_data ->> 'privacy_version'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- =====================================================================
-- 4. ビュー
--   security_invoker = true にすると、ビューを呼んだユーザーの権限（RLS）で
--   元のテーブルが読まれる。付け忘れると他人のデータが見えてしまうので必須。
-- =====================================================================

-- ---------------------------------------------------------------------
-- series_progress : シリーズごとの所有状況・未所有巻・次に買う巻
-- ---------------------------------------------------------------------
create view public.series_progress
with (security_invoker = true)
as
with owned as (
  -- 1冊以上の形態を持っている巻 = 所有している巻
  select v.series_id, v.volume_number, f.last_added_at
  from public.volumes v
  join (
    select volume_id, max(created_at) as last_added_at
    from public.volume_formats
    group by volume_id
  ) f on f.volume_id = v.id
  where v.series_id is not null
),
base as (
  select
    s.id      as series_id,
    s.user_id,
    s.title,
    s.edition,
    s.status,
    coalesce(s.released_count_manual, s.released_count_external) as released_count,
    count(o.series_id)                as owned_count,
    max(o.volume_number)              as max_owned_number,
    max(o.last_added_at)              as last_added_at
  from public.series s
  left join owned o on o.series_id = s.id
  group by s.id
)
select
  b.series_id,
  b.user_id,
  b.title,
  b.edition,
  b.status,
  b.released_count,
  b.released_count is not null      as is_released_count_known,
  b.owned_count,
  b.max_owned_number,
  m.missing_numbers,
  case
    -- 抜けている巻があれば、その中で一番小さい巻
    when cardinality(m.missing_numbers) > 0 then m.missing_numbers[1]
    -- 発売済み巻数が不明なら、所有している最大巻の次（発売済みかは未確認）
    when b.released_count is null and b.max_owned_number is not null
      then floor(b.max_owned_number)::int + 1
  end                               as next_number,
  b.last_added_at
from base b
cross join lateral (
  -- 1〜発売済み巻数（不明なら所有している最大巻）のうち、所有していない巻
  select array(
    select n
    from generate_series(1, coalesce(b.released_count, floor(b.max_owned_number)::int, 0)) as n
    where not exists (
      select 1 from owned o
      where o.series_id = b.series_id and o.volume_number = n
    )
    order by n
  ) as missing_numbers
) m;

-- ---------------------------------------------------------------------
-- shelf_items : 本棚に並べる単位（シリーズは1つにまとめ、単独書籍はそのまま）
-- ---------------------------------------------------------------------
create view public.shelf_items
with (security_invoker = true)
as
select
  'series'::text   as kind,
  s.id             as series_id,
  null::uuid       as volume_id,
  s.title,
  s.title_kana,
  (select v.cover_url
     from public.volumes v
    where v.series_id = s.id and v.cover_url is not null
    order by v.volume_number nulls last
    limit 1)       as cover_url,
  s.user_id,
  s.created_at,
  greatest(s.updated_at,
           (select max(v.updated_at) from public.volumes v where v.series_id = s.id))
                   as updated_at
from public.series s
union all
select
  'volume'::text,
  null::uuid,
  v.id,
  v.title,
  v.title_kana,
  v.cover_url,
  v.user_id,
  v.created_at,
  v.updated_at
from public.volumes v
where v.series_id is null;


-- =====================================================================
-- 5. 行レベルセキュリティ（RLS）
--   すべてのテーブルで「自分の行だけ」読み書きできるようにする。
--   auth.uid() を (select auth.uid()) と書くと、1回の問い合わせで1回だけ
--   評価されるため速くなる（Supabase 推奨の書き方）。
-- =====================================================================

alter table public.profiles       enable row level security;
alter table public.series         enable row level security;
alter table public.volumes        enable row level security;
alter table public.volume_formats enable row level security;

-- profiles：作成はトリガーが行い、削除は退会時に auth.users から連鎖する
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "series_all_own" on public.series
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "volumes_all_own" on public.volumes
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "volume_formats_all_own" on public.volume_formats
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));


-- =====================================================================
-- 6. 退会（アカウントの削除）
--   アプリには secret key を置かない方針（D-013）なので、管理者用の API ではなく
--   「ログイン中のユーザーが、自分のアカウントだけを消せる関数」を用意する。
--   auth.users の行を消すと、on delete cascade で profiles・series・volumes・
--   volume_formats の行もすべて消える（要件 F-008）。
--   アプリからは supabase.rpc('delete_own_account') で呼ぶ。
-- =====================================================================

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer        -- 作成者の権限で動く（ふつうのユーザーは auth.users を消せないため）
set search_path = ''    -- 名前の解決先を固定し、すり替えを防ぐ
as $$
declare
  uid uuid := auth.uid();  -- 呼び出したユーザーのID（未ログインなら null）
begin
  if uid is null then
    raise exception 'ログインしていません';
  end if;

  -- 自分の行だけを消す。他人のIDを渡す引数は持たせない
  delete from auth.users where id = uid;
end;
$$;

-- 実行できるのはログイン中のユーザーだけにする
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;


-- =====================================================================
-- 7. Data API への公開（GRANT）（11月15日に追加。D-025）
--   2026年5月30日以降に作った Supabase のプロジェクトでは、SQL で作った
--   テーブル・ビューは、アプリ（Data API）から自動では使えない。
--   アプリから使ってよい操作を GRANT で明示する。
--   ・GRANT は「そのテーブルを操作してよいか」、RLS（5章）は「どの行を
--     操作してよいか」を決める。両方がそろって、はじめてアプリから使える。
--   ・anon（ログインしていない人）には何も許可しない。
--   ・profiles は RLS の方針と同じく、見る・変えるだけ（作成はトリガー、
--     削除は退会の関数が行う）。
--   ・ビューは読むだけ。security_invoker なので、元のテーブルの GRANT と RLS
--     もあわせて使われる。
--   ・プロジェクト作成時に「Automatically expose new tables」をオンにした場合は
--     anon にも許可が付くが、RLS のポリシーが authenticated だけなので
--     ログインしていない人には何も見えない。
-- =====================================================================

grant select, update                 on public.profiles       to authenticated;
grant select, insert, update, delete on public.series         to authenticated;
grant select, insert, update, delete on public.volumes        to authenticated;
grant select, insert, update, delete on public.volume_formats to authenticated;
grant select on public.series_progress to authenticated;
grant select on public.shelf_items     to authenticated;

-- 確認用：付いている許可の一覧（SQL Editor で実行する）
--   select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
--   from information_schema.role_table_grants
--   where table_schema = 'public' and grantee in ('anon', 'authenticated')
--   group by table_name, grantee
--   order by table_name, grantee;
