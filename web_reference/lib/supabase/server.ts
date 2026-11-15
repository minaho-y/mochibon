// サーバー側（Server Component・Server Action・Route Handler）から Supabase に接続するときに使う。
// ログイン状態は cookie に入っているので、リクエストの cookie を Supabase に渡す。
//
// 注意：cookies() はリクエストごとの値なので、ページの中で使うときは
// <Suspense> の内側の部品で呼ぶ（next.config.ts の cacheComponents の決まり）。
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseKey, supabaseUrl } from "./env";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Component からは cookie を書き換えられない。
          // ログイン状態の更新は proxy.ts が毎回行うので、ここでは何もしなくてよい。
        }
      },
    },
  });
}
