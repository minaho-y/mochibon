// 入力のチェック（画面にも Supabase にも関係しない、ただの関数）
// 問題があれば利用者に見せる文を、問題が無ければ undefined（値が無いこと）を返す

// メールアドレス：「@ の前後に、空白と @ 以外の文字が1文字以上ある」形か
export function validateEmail(email: string): string | undefined {
  if (email === "") {
    return "メールアドレスを入力してください。";
  }
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) {
    return "メールアドレスの形が正しくありません。";
  }
  return undefined;
}

// パスワード：8文字以上で、英字と数字をそれぞれ1文字以上含むか
// （新規登録と、設定のパスワード変更で使う）
export function validatePassword(password: string): string | undefined {
  if (password.length < 8) {
    return "パスワードは8文字以上にしてください。";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "英字と数字をそれぞれ1文字以上含めてください。";
  }
  return undefined;
}

// 新規登録の入力
export type SignupInput = {
  email: string;
  password: string;
  passwordConfirm: string;
  agreed: boolean;
}

// 新規登録のエラー（欄ごと。問題の無い欄は undefined）
export type SignupErrors = {
  email?: string;
  password?: string;
  passwordConfirm?: string;
  agreed?: string;
};

export function validateSignup(input: SignupInput): SignupErrors {
  return {
    email: validateEmail(input.email),
    password: validatePassword(input.password),
    passwordConfirm:
      input.passwordConfirm === input.password
        ? undefined
        : "パスワードが一致しません。",
    agreed: input.agreed ? undefined : "登録するには、同意が必要です。",
  }
}

// エラーが1つでもあるか
export function hasErrors(errors: SignupErrors): boolean {
  return Object.values(errors).some((message) => message !== undefined);
}
