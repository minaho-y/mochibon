import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseKey, supabaseUrl } from "./env";

// ログインしていなくても開ける画面
const PUBLIC_PATHS = [
  "/welcome",
  "/login",
  "/signup",
  "/verify",
  "/forgot-password",
  "/terms",
  "/privacy",
  "/auth",
  "/dev",
];

// ログイン済みなら開く必要がない（本棚へ移す）
const GUEST_ONLY_PATHS = ["/welcome", "/login", "/signup", "/verify", "/forgot-password"];

// path が list のどれかと同じか，その下の画面かどうか
function matchesAny(path: string, list: string[]) {
  return list.some((p) => path === p || path.startsWith(`${p}/`));
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // 更新された cookie を，このあと動く画面と，ブラウザへの返事の両方に渡す
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // ログイン情報を含む返事が，途中のサーバーに保存されないようにする
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // ログイン状態の確認と更新（この前に別の処理を挟まない）
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);

  const path = request.nextUrl.pathname;

  if (!isLoggedIn && !matchesAny(path, PUBLIC_PATHS)) {
    return redirectTo(request, response, "/welcome");
  }
  if (isLoggedIn && matchesAny(path, GUEST_ONLY_PATHS)) {
    return redirectTo(request, response, "/");
  }
  return response;
}

// 別の画面へ移す。更新した cookie と、保存させないためのヘッダーも引き継ぐ
function redirectTo(request: NextRequest, from: NextResponse, to: string) {
  const redirect = NextResponse.redirect(new URL(to, request.url));
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  from.headers.forEach((value, key) => {
    if (["cache-control", "expires", "pragma"].includes(key)) {
      redirect.headers.set(key, value);
    }
  });
  return redirect;
}
