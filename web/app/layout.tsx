import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Noto_Serif_JP } from "next/font/google";
import "./globals.css";

// 日本語のフォント
const notoSansJP = Noto_Sans_JP({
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
    default: "Mochibon",
    template: "%s | Mochibon",
  },
  description: "紙の本と電子書籍の所有状況を、シリーズごとにまとめて管理するアプリ",
};

export const viewport: Viewport = {
  themeColor: "#faf9f7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${notoSansJP.variable} ${notoSerifJp.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-surface font-sans text-body text-link">
        {children}
      </body>
    </html>
  );
}
