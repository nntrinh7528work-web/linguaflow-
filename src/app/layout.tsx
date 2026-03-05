import type { Metadata } from "next";
import "./globals.css";
import "@/styles/image-scanner.css";

export const metadata: Metadata = {
  title: "LinguaFlow — Ứng dụng Học Ngôn Ngữ Thông Minh",
  description:
    "Ứng dụng hỗ trợ học Tiếng Nhật và Tiếng Anh cho người Việt, tích hợp AI, Pomodoro Timer, và hệ thống ghi chú thông minh.",
  keywords: ["language learning", "japanese", "english", "vietnamese", "pomodoro", "AI"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
