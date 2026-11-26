import Image from "next/image";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/Button";

export default function WelcomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-160 flex-col items-center gap-4 px-8 pt-24 pb-12">
      <div className="flex flex-col items-center gap-2">
        <Image src="/logo-mark.svg" alt="" width={56} height={56} />
        <h1 className="font-serif text-logo font-semibold">Mochibon</h1>
        <p className="text-caption text-muted">もちぼん</p>
      </div>

      <Image
        src="/illustrations/cat-on-books.png"
        alt="本の上で眠る猫のイラスト"
        width={280}
        height={172}
        loading="eager"
        className="mt-12"
      />
      <p className="text-body-lg">本のある毎日を、もっと近くに。</p>

      <div className="mt-auto flex w-full flex-col gap-3">
        <Link href="/login" className={buttonClassName("primary")}>
          ログイン
        </Link>
        <Link href="/signup" className={buttonClassName("secondary")}>
          新規登録
        </Link>
      </div>
    </main>
  );
}
