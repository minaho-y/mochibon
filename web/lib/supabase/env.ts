// Supabase に接続するための値（.env.local に書いたもの）
// NEXT_PUBLIC_ で始まる値はブラウザにも渡る。公開してよい値（URL と publishable key）だけを使う
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
