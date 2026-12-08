import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ADS_ID } from "./ads";
import GoogleAds from "./components/GoogleAds";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "CallByDani · Bilingual Call Answering for Your Business",
  description: "Real bilingual agents answer your business calls in English and Spanish. Your first week, training included, is on us.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {children}
        {/* Google Ads: solo si NEXT_PUBLIC_GOOGLE_ADS_ID tiene valor (ver app/ads.js) */}
        {ADS_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ADS_ID)}`}
              strategy="afterInteractive"
            />
            <GoogleAds />
          </>
        )}
      </body>
    </html>
  );
}
