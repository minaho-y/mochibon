import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import "./globals.css";

// 日本語フォント。Google Fonts から取得し、Next.js がサイトの一部として配信する。
// 日本語の文字は subsets で指定できないため、preload は false にしている。
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  preload: false,
  display: "swap",
});

const notoSerifJp = Noto_Serif_JP({
  variable: "--font-noto-serif-jp",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "本棚",
    template: "%s | 本棚",
  },
  description: "紙と電子の本を、シリーズごとにまとめて管理する",
};

export const viewport: Viewport = {
  themeColor: "#faf9f7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${notoSansJp.variable} ${notoSerifJp.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
