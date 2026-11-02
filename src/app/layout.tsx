import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import QueryProvider from "@/components/providers/QueryProvider";
import BottomNav from "@/components/common/BottomNav";

export const metadata: Metadata = {
  title: "QuickPoint — Pure Farm-Fresh Dairy & Food in Bihar",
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#F5EBD8] text-[#29231F] pb-16 lg:pb-0">
        <QueryProvider>
          {children}
          <Suspense fallback={null}>
            <BottomNav />
          </Suspense>
        </QueryProvider>
        {/* Razorpay Standard Checkout SDK */}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
