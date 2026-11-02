"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  Check,
} from "lucide-react";

export default function Footer() {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email || phone) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail("");
        setPhone("");
      }, 3000);
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative bg-[#F4ECE1] text-[#29231F] pt-16 pb-0 overflow-hidden mt-auto border-t border-[#E8DCC8]">
      {/* Main Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-16">
          {/* Column 1: Brand Emblem & Mission (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <Link href="/" className="inline-block group">
              <div className="flex flex-col items-start gap-2">
                {/* Artisanal Seal Emblem */}
                <div className="w-16 h-16 rounded-full border border-[#C5A88B] bg-[#FAF5ED] p-1 flex items-center justify-center shadow-xs">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-12 h-12 text-[#29231F]"
                    fill="currentColor"
                  >
                    {/* Stylized traditional botanical tree / dairy seal */}
                    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="1" />
                    <path d="M50 20 C42 30 35 42 42 56 C45 62 50 66 50 78 C50 66 55 62 58 56 C65 42 58 30 50 20 Z" fill="#990000" opacity="0.9" />
                    <circle cx="50" cy="36" r="3" fill="#FFF4B8" />
                    <path d="M38 45 C32 48 30 55 35 60 C38 60 41 57 40 52 Z" fill="#29231F" />
                    <path d="M62 45 C68 48 70 55 65 60 C62 60 59 57 60 52 Z" fill="#29231F" />
                    <path d="M43 65 C38 70 40 76 45 77 C48 75 48 70 45 66 Z" fill="#29231F" />
                    <path d="M57 65 C62 70 60 76 55 77 C52 75 52 70 55 66 Z" fill="#29231F" />
                  </svg>
                </div>

                <div className="pt-1">
                  <span className="font-serif font-bold text-2xl tracking-[0.16em] text-[#29231F] block leading-none">
                    QUICKPOINT
                  </span>
                  <span className="text-[10px] uppercase font-semibold tracking-[0.25em] text-[#6F665C] block mt-1">
                    NATURE&apos;S PURITY
                  </span>
                </div>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-[#29231F] leading-relaxed max-w-xs font-normal">
              Bringing the wisdom and flavors of Old Bharat to today&apos;s tables — that&apos;s the QuickPoint promise.
            </p>
          </div>

          {/* Column 2: HELPFUL LINKS (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="font-serif font-bold text-xs tracking-[0.18em] text-[#29231F] uppercase">
              HELPFUL LINKS
            </h4>
            <ul className="space-y-2 text-xs sm:text-[13px] text-[#29231F]">
              <li>
                <Link href="/about" className="hover:text-[#990000] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#990000] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/about#purity" className="hover:text-[#990000] transition-colors">
                  Recipes & Purity
                </Link>
              </li>
              <li>
                <Link href="/shop?category=milk" className="hover:text-[#990000] transition-colors">
                  Fresh Cow Milk
                </Link>
              </li>
              <li>
                <Link href="/about#lab" className="hover:text-[#990000] transition-colors">
                  Lab Reports
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#990000] transition-colors">
                  Manufacturer List
                </Link>
              </li>
              <li>
                <Link href="/contact#careers" className="hover:text-[#990000] transition-colors">
                  Career
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: POLICIES (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="font-serif font-bold text-xs tracking-[0.18em] text-[#29231F] uppercase">
              POLICIES
            </h4>
            <ul className="space-y-2 text-xs sm:text-[13px] text-[#29231F]">
              <li>
                <Link href="/terms#refund" className="hover:text-[#990000] transition-colors">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/terms#shipping" className="hover:text-[#990000] transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#990000] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#990000] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: CONTACT US (2.5 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="font-serif font-bold text-xs tracking-[0.18em] text-[#29231F] uppercase">
              CONTACT US
            </h4>
            <div className="space-y-3 text-xs sm:text-[13px] text-[#29231F] leading-snug">
              <div>
                <p className="font-bold">QuickPoint Dairy Foods Pvt. Ltd.</p>
                <p className="mt-0.5 text-[#3A322C]">
                  Fraser Road, Near Dak Bungalow Chowk, Patna, Bihar - 800001
                </p>
                <p className="font-bold mt-1 text-[#29231F] tracking-wide">+91 94310 98765</p>
              </div>

              <div>
                <p className="font-bold">Registered Dairy Plant</p>
                <p className="mt-0.5 text-[#3A322C]">
                  Zone-1, Industrial Growth Centre, Muzaffarpur, Bihar - 842001
                </p>
              </div>
            </div>
          </div>

          {/* Column 5: SUBSCRIBE TO OUR NEWSLETTER (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="font-serif font-bold text-xs tracking-[0.18em] text-[#29231F] uppercase">
              SUBSCRIBE TO OUR NEWSLETTER
            </h4>

            <form onSubmit={handleSubscribe} className="space-y-2.5 max-w-xs">
              {/* Phone Input */}
              <div className="relative">
                <input
                  type="tel"
                  placeholder="Enter your phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#FAF5ED] border border-[#C5A88B] text-xs text-[#29231F] placeholder:text-[#8E8378] px-4 py-2.5 rounded-xl outline-none focus:border-[#990000] transition-colors"
                />
              </div>

              {/* Email Input with Submit Arrow */}
              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-[#8E8378] pointer-events-none">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-[#FAF5ED] border border-[#C5A88B] text-xs text-[#29231F] placeholder:text-[#8E8378] pl-10 pr-10 py-2.5 rounded-xl outline-none focus:border-[#990000] transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="absolute right-2.5 p-1 text-[#8E8378] hover:text-[#990000] transition-colors cursor-pointer"
                >
                  {subscribed ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>

              {subscribed && (
                <p className="text-[11px] text-emerald-700 font-medium">
                  Thank you! You have been subscribed.
                </p>
              )}
            </form>

            {/* Social Icons & Scroll to Top */}
            <div className="flex items-center gap-3 pt-2">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#3D2516] text-[#FAF4E8] flex items-center justify-center hover:bg-[#990000] transition-colors"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#3D2516] text-[#FAF4E8] flex items-center justify-center hover:bg-[#990000] transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full bg-[#3D2516] text-[#FAF4E8] flex items-center justify-center hover:bg-[#990000] transition-colors"
                aria-label="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* Scroll to top button in warm mustard/amber */}
              <button
                onClick={scrollToTop}
                className="w-9 h-9 rounded-full bg-[#A6631E] hover:bg-[#8D5316] text-white flex items-center justify-center transition-colors shadow-xs ml-3 cursor-pointer"
                aria-label="Back to top"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Warm Sand Organic Dune Wave at Bottom */}
      <div className="relative w-full overflow-hidden leading-none z-0">
        <svg
          viewBox="0 0 1440 120"
          className="w-full h-16 sm:h-24 md:h-28 text-[#CBB093]"
          preserveAspectRatio="none"
          fill="currentColor"
        >
          {/* Organic double wave hills */}
          <path d="M0,70 C180,20 320,85 520,50 C720,15 880,75 1080,45 C1240,20 1360,65 1440,55 L1440,120 L0,120 Z" />
        </svg>

        {/* Delicate artistic wheat / botanical stalks engraved in white overlay on the right wave */}
        <div className="absolute right-12 sm:right-28 bottom-0 w-28 sm:w-44 h-24 sm:h-28 pointer-events-none opacity-30">
          <svg viewBox="0 0 160 120" className="w-full h-full text-white" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M40 120 C45 70 65 30 110 10" />
            <path d="M60 70 C70 60 85 62 80 50" />
            <path d="M75 50 C85 40 100 42 95 30" />
            <path d="M80 120 C85 80 105 45 140 25" />
            <path d="M98 75 C108 65 120 68 116 55" />
            <path d="M20 120 C30 85 45 55 75 35" />
          </svg>
        </div>

        {/* Small copyright strip on the sand */}
        <div className="bg-[#CBB093] pb-4 pt-1 px-4 text-center text-[11px] text-[#29231F]/80">
          © 2026 QuickPoint Dairy Foods Pvt. Ltd. • All rights reserved • Bihar, India
        </div>
      </div>

      {/* Floating WhatsApp Action Button */}
      <a
        href="https://wa.me/919431098765?text=Hello%20QuickPoint%20Dairy"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-50 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
      </a>
    </footer>
  );
}
