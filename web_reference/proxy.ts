// Next.js 16 の proxy（以前の middleware）。ページを開く前に毎回動く。
// ここではログイン状態の更新と、ログインが必要な画面の振り分けだけを行う。
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 画像・CSS・JS などのファイルには動かさない
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
