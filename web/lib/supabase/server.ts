// サーバー側（画面・Server Action）から Supabase につなぐときに使う。
// ログイン状態は Cookie に入っているので、リクエストの Cookie を Supabase に渡す。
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
          // 画面（Server Component）からは Cookie を書き換えられない。
          // ログイン状態の更新は proxy.ts が毎回行うので、ここでは何もしなくてよい。
        }
      },
    },
  });
}
