import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import BottomNav from "@/components/common/BottomNav";
import MandatoryLocationModal from "@/components/outlet/MandatoryLocationModal";

export const metadata: Metadata = {
  title: "The Quick Point — Pure Farm-Fresh Dairy & Food in Bihar",
  description:
    "QuickPoint brings authentic, lab-tested whole cow milk, traditional A2 Bilona desi ghee, hand-set dahi, and fresh malai paneer to your local counter across Bihar. Order online for instant store pickup.",
  keywords: [
    "QuickPoint dairy",
    "pure milk Bihar",
    "bilona ghee Patna",
    "fresh paneer Bihar",
    "dairy outlet Patna",
    "A2 milk",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/logo-icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.png" type="image/png" sizes="192x192" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,600;1,700&family=Tiro+Devanagari+Hindi:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#F6EBD9] text-black pb-16 lg:pb-0">
        <QueryProvider>
          <Suspense fallback={null}>
            <MandatoryLocationModal />
          </Suspense>
          {children}
          <Suspense fallback={null}>
            <BottomNav />
          </Suspense>
        </QueryProvider>
        {/* Cashfree Payment Gateway SDK */}
        <Script
          src="https://sdk.cashfree.com/js/v3/cashfree.js"
          strategy="lazyOnload"
        />
        {/* Razorpay Standard Checkout SDK */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
