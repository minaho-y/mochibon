// proxy.ts（ページを開く前に毎回動く処理）から呼ぶ関数。
//  1. ログイン状態（cookie）を確認し、期限が近ければ Supabase が更新する
//  2. ログインしていない人がログイン後の画面を開いたら /login へ移す
//  3. ログイン済みの人がログイン画面を開いたら本棚（/）へ移す
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env";

/** ログインしていなくても開ける画面 */
const PUBLIC_PATHS = ["/login", "/signup", "/verify", "/auth"];
/** ログイン済みなら開く必要がない画面（本棚へ移す） */
const GUEST_ONLY_PATHS = ["/login", "/signup", "/verify"];

const startsWithAny = (path: string, list: string[]) =>
  list.some((p) => path === p || path.startsWith(`${p}/`));

export async function updateSession(request: NextRequest) {
  // .env.local が未設定のあいだは、ログインの確認をせずに画面の骨組みだけ見られるようにする
  if (!isSupabaseConfigured) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // 更新された cookie を、このあと動くページと、ブラウザへの返事の両方に渡す
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // ログイン情報を含む返事が CDN に保存されないようにするヘッダー
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // この呼び出しでログイン状態の確認と更新が行われる（この前に別の処理を挟まない）
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);

  const path = request.nextUrl.pathname;
  // API は画面ではないので移動させない（API の中で個別にログインを確認する）
  if (path.startsWith("/api")) {
    return response;
  }

  if (!isLoggedIn && !startsWithAny(path, PUBLIC_PATHS)) {
    return redirectWithCookies(request, response, "/login");
  }
  if (isLoggedIn && startsWithAny(path, GUEST_ONLY_PATHS)) {
    return redirectWithCookies(request, response, "/");
  }

  return response;
}

/** 移動先へのリダイレクトに、更新済みの cookie とヘッダーを引き継ぐ */
function redirectWithCookies(request: NextRequest, from: NextResponse, to: string) {
  const redirect = NextResponse.redirect(new URL(to, request.url));
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  from.headers.forEach((value, key) => {
    if (["cache-control", "expires", "pragma"].includes(key)) redirect.headers.set(key, value);
  });
  return redirect;
}
