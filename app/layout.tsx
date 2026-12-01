import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.jistage.kr"),
  title: "JI.Stage | 음악을 배우고, 몸을 움직이고, 생각을 나누는 공간",
  description:
    "IMAP 스튜디오가 제안하는 일상의 음악과 연습, 그리고 문화 기획 프로그램 파트 JI.Stage",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "JI.Stage | 음악을 배우고, 몸을 움직이고, 생각을 나누는 공간",
    description:
      "IMAP 스튜디오가 제안하는 일상의 음악과 연습, 그리고 문화 기획 프로그램 파트 JI.Stage",
    url: "https://www.jistage.kr",
    siteName: "JI.Stage",
    images: [
      {
        url: "/moon.jpg",
        width: 576,
        height: 1024,
        alt: "ji-stage",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  verification: {
    google: "nIqCaczgFR304wUcQuFRkQ_mXEz7woYvoajg5NLjWLk",
    other: {
      "naver-site-verification": "25b5461e23bab1aeee56086ef4e7c27d42f9d1c5",
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-[var(--primary-light)] selection:text-[var(--primary)]">
        {/* Google Analytics 4 (GA4) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-MEXGECMBY2"
          strategy="afterInteractive"
        />
        <Script id="ga4-config" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-MEXGECMBY2');`}
        </Script>
        {children}
      </body>
    </html>
  );
}

