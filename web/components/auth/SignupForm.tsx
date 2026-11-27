import Link from "next/link";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { TextField } from "@/components/ui/TextField";

// 規約・ポリシーのリンクの見た目
const documentLinkClassName =
  "py-1 font-medium text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-ink";

export function SignupForm() {
  return (
    <form className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <TextField
          label="メールアドレス"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="example@mail.com"
          icon={<Mail className="size-5" />}
        />
        <PasswordInput
          label="パスワード"
          name="password"
          autoComplete="new-password"
          placeholder="8文字以上・英字と数字を含む"
          hint="8文字以上で、英字と数字をそれぞれ1文字以上含めてください。"
        />
        <PasswordInput
          label="パスワード（確認用）"
          name="passwordConfirm"
          autoComplete="new-password"
          placeholder="もう一度入力"
        />
      </div>

      <div>
        <Checkbox
          name="agreed"
          label="利用規約とプライバシーポリシーに同意します"
        />
        <p className="flex gap-4 pl-8 text-body">
          <Link href="/terms" target="_blank" className={documentLinkClassName}>
            利用規約<span className="sr-only">（新しいタブで開きます）</span>
          </Link>
          <Link
            href="/privacy"
            target="_blank"
            className={documentLinkClassName}
          >
            プライバシーポリシー
            <span className="sr-only">（新しいタブで開きます）</span>
          </Link>
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button type="submit">登録する</Button>
        <p className="text-caption text-muted">
          同意にチェックすると登録できます。
        </p>
      </div>
    </form>
  );
}
