import type { Metadata } from "next";
import { Geist, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const notoSerif = Noto_Serif_SC({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "知屿｜我的个人知识库",
  description: "一个简洁、安静、本地优先的个人知识管理空间。",
  openGraph: {
    title: "知屿｜我的个人知识库",
    description: "一个简洁、安静、本地优先的个人知识管理空间。",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "知屿｜我的个人知识库",
    description: "一个简洁、安静、本地优先的个人知识管理空间。",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${geist.variable} ${notoSerif.variable}`}>
        {children}
      </body>
    </html>
  );
}
