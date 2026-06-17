import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";

const notoSansKR = Noto_Sans_KR({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "충주고 알리미",
  description: "충주고등학교 급식, 시간표, 논문 검색",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={`${notoSansKR.className} antialiased min-h-screen bg-slate-50`}>
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
