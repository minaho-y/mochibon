// 国立国会図書館サーチへの問い合わせ（本を追加する機能で作る）。
// ブラウザから直接 NDL を呼ばず、必ずこのサーバー側の窓口を通す。
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ error: "まだ作っていません" }, { status: 501 });
}
