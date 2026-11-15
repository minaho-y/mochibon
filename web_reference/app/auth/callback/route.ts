// 確認メール・パスワード再設定メールのリンクの行き先。
// リンクに付いているコードを Supabase に渡してログイン状態にし、目的の画面へ移す。
//   新規登録の確認メール      → /auth/callback?code=...           → 本棚（/）
//   パスワード再設定のメール  → /auth/callback?code=...&next=/reset-password
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(new URL("/login", origin));
  }

  const supabase = await createClient();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) {
    // 通常の形式：?code=...
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    // メールのテンプレートを変えた場合の形式：?token_hash=...&type=...
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  }

  if (ok) {
    return NextResponse.redirect(new URL(next, origin));
  }
  // リンクの期限切れ・使用済みなど
  return NextResponse.redirect(new URL("/login?error=link", origin));
}

/** 移動先はこのサイトの中のパスだけにする（外部サイトへ飛ばされないように） */
function safeNextPath(value: string | null) {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/";
}
