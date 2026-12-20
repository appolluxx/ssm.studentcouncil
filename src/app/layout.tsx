import type { Metadata, Viewport } from "next";
import { Anuphan, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

const anuphan = Anuphan({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-anuphan",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55",
    template: "%s | สภานักเรียนโรงเรียนสุรศักดิ์มนตรี",
  },
  description:
    "ศูนย์กลางข่าวประกาศ ปฏิทินกิจกรรม ระบบโหวตลับ แจ้งปัญหา ยืมคืนอุปกรณ์ QR และบริการนักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55 ปีการศึกษา 2569",
  openGraph: {
    title: "สภานักเรียนโรงเรียนสุรศักดิ์มนตรี รุ่นที่ 55",
    description:
      "ศูนย์รวมข่าวสาร ปฏิทินกิจกรรม โหวตออนไลน์ และบริการนักเรียนโรงเรียนสุรศักดิ์มนตรี",
    locale: "th_TH",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B2499",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${anuphan.variable} ${geistMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#0A0D16] font-sans antialiased">
        <a href="#main-content" className="skip-link">
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <SiteHeader />
        <main
          id="main-content"
          className="flex-1 w-full pb-24 md:pb-12"
        >
          {children}
        </main>
        <SiteFooter />
        <MobileBottomNav />
      </body>
    </html>
  );
}
