"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {

  return (
    <footer className="relative bg-[#F4ECE1] text-[#29231F] pt-16 pb-0 overflow-hidden mt-auto border-t border-[#E8DCC8]">
      {/* Monochrome Red Engraved Pastoral Landscape Background Overlay */}
      <div className="absolute inset-x-0 bottom-4 sm:bottom-8 md:bottom-10 -translate-y-[1px] pointer-events-none z-0 overflow-hidden h-82 sm:h-88 md:h-[500px] w-full opacity-25 sm:opacity-30 mix-blend-multiply select-none">
        <Image
          src="/images/Beige Rural Countryside Milk Harvest.webp"
          alt="Monochrome Red Engraved Pastoral Landscape"
          fill
          className="object-cover object-[center_100%]"
          sizes="100vw"
        />
        {/* Atmospheric soft fades for pristine text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-[#F4ECE1]/30 to-[#F4ECE1]" />
      </div>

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

          {/* Column 5: Social Media & Download App (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-serif font-bold text-xs tracking-[0.18em] text-[#29231F] uppercase">
              FOLLOW US
            </h4>

            {/* Social Icons & Scroll to Top */}
            <div className="flex items-center gap-3">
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
            </div>

            {/* Download App Section */}
            <div className="pt-4 space-y-2.5">
              <h4 className="font-serif font-medium text-sm sm:text-[15px] text-[#29231F] tracking-tight">
                Download App
              </h4>
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Google Play */}
                <a
                  href="https://play.google.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Get it on Google Play"
                  className="bg-black hover:bg-neutral-900 text-white px-4 py-2 rounded-none flex items-center gap-3 border border-neutral-700 shadow-sm transition-opacity hover:opacity-90"
                >
                  <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0">
                    <path fill="#4285F4" d="M3.609 1.814L13.792 12 3.61 22.186c-.352-.33-.568-.824-.568-1.42V3.234c0-.596.216-1.09.568-1.42z"/>
                    <path fill="#34A853" d="M17.156 8.636l-3.364 3.364 3.364 3.364 3.796-2.187c.725-.418.725-1.107 0-1.526l-3.796-2.015z"/>
                    <path fill="#EA4335" d="M13.792 12L3.609 1.814c.31-.292.748-.445 1.254-.236l12.293 7.058-3.364 3.364z"/>
                    <path fill="#FBBC04" d="M13.792 12l3.364 3.364-12.293 7.058c-.506.209-.944.056-1.254-.236L13.792 12z"/>
                  </svg>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[9px] uppercase tracking-wider text-neutral-300 font-sans">
                      GET IT ON
                    </span>
                    <span className="text-[13px] font-bold text-white tracking-tight">
                      Google Play
                    </span>
                  </div>
                </a>

                {/* App Store */}
                <a
                  href="https://apple.com/app-store"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Download on the App Store"
                  className="bg-black hover:bg-neutral-900 text-white px-4 py-2 rounded-none flex items-center gap-3 border border-neutral-700 shadow-sm transition-opacity hover:opacity-90"
                >
                  <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white shrink-0">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.63 1.35-.57.65-1.06 1.73-.93 2.76.99.08 2.02-.51 2.64-1.26z"/>
                  </svg>
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-[9px] tracking-tight text-neutral-300 font-sans">
                      Download on the
                    </span>
                    <span className="text-[13px] font-bold text-white tracking-tight">
                      App Store
                    </span>
                  </div>
                </a>
              </div>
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
        <svg
          viewBox="0 0 24 24"
          className="w-6 h-6 sm:w-7 sm:h-7 fill-white"
          aria-hidden="true"
        >
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
        </svg>
      </a>
    </footer>
  );
}
