// ブラウザで動く部品（"use client" のファイル）から Supabase に接続するときに使う。
import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "./env";

export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
