// Supabase に接続するための値（.env.local に書く）。
// NEXT_PUBLIC_ で始まる値はブラウザにも渡る。公開してよい値（URL と publishable key）だけを置く。
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** .env.local が設定済みか。未設定でも画面の骨組みは見られるようにするために使う */
export const isSupabaseConfigured = supabaseUrl !== "" && supabaseKey !== "";
