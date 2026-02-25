import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import ThemeProvider from "@/components/layout/ThemeProvider";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WeatherFlow — 지역 기반 날씨 정보",
  description: "한눈에 파악되는 날씨 정보 서비스. 현재 날씨, 시간별·주간 예보를 확인하세요.",
  keywords: ["날씨", "기상", "예보", "WeatherFlow"],
  openGraph: {
    title: "WeatherFlow",
    description: "한눈에 파악되는 날씨 정보 서비스",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard/" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body
        className={`${geistMono.variable} antialiased`}
        style={{ fontFamily: "Pretendard Variable, Pretendard, -apple-system, sans-serif" }}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
