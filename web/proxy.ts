import type { NextRequest  } from "next/server";
import { updateSession } from "./lib/supabase/proxy";

// 画面を開く前に毎回動く処理（Next.js 16 の proxy。以前は middleware と呼ばれていた）
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 画像・CSS・JavaScript などのファイルには動かさない
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ]
};
