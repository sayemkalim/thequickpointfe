"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  Scale,
  Store,
  KeyRound,
  Clock,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
} from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9] text-[#1A1A1A] selection:bg-[#FFF4B8]">
      <Header />

      <main className="grow py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
          {/* Top Breadcrumb & Navigation */}
          <div className="space-y-6">
            <nav className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#777777]">
              <Link href="/" className="hover:text-[#990000] transition-colors">
                Home
              </Link>
              <span className="text-[#CCCCCC]">/</span>
              <span className="text-[#990000] font-semibold">Terms of Service</span>
            </nav>

            {/* Policy Switcher Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-[#E8DCC8] pb-4">
              <Link
                href="/privacy-policy"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#555555] hover:text-black hover:bg-[#FFF4B8]/60 transition-all"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#990000] text-white transition-all shadow-2xs"
              >
                Terms of Service
              </Link>
              <Link
                href="/refund"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#555555] hover:text-black hover:bg-[#FFF4B8]/60 transition-all"
              >
                Refund &amp; Cancellation
              </Link>
            </div>
          </div>

          {/* Editorial Header */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#990000] font-bold">
              <Scale className="w-3.5 h-3.5" />
              <span>Fair &amp; Transparent Terms</span>
              <span>•</span>
              <span className="text-[#666666] font-normal tracking-normal">
                Last Updated: November 2026
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-black tracking-tight leading-tight">
              Terms of Service
            </h1>

            <p className="text-sm sm:text-base text-[#444444] leading-relaxed max-w-3xl">
              Clear and straightforward rules for ordering fresh dairy and authentic products on The Quick Point platform.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#666666] font-medium">
              <span className="flex items-center gap-1.5 font-semibold text-black">
                <Store className="w-4 h-4 text-[#990000]" />
                ₹0 Store Takeaway
              </span>
              <span>•</span>
              <span className="font-semibold text-black">Secure 6-Digit Counter OTP</span>
              <span>•</span>
              <span className="font-semibold text-black">Official GST Invoices</span>
            </div>
          </div>

          {/* Section Divider */}
          <div className="border-t border-[#E8DCC8]" />

          {/* Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center text-[#990000]">
                  <Store className="w-4 h-4" />
                </div>
                <span>₹0 Store Takeaway</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                Zero delivery or packaging fees on outlet pickups.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
                  <KeyRound className="w-4 h-4" />
                </div>
                <span>6-Digit Pickup OTP</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                Secure counter handover via one-time secret PIN.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-800">
                  <Clock className="w-4 h-4" />
                </div>
                <span>06 AM – 09 PM</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                Outlets open all 7 days for morning &amp; evening pickup.
              </p>
            </div>
          </div>

          {/* Content Sections */}
          <div className="space-y-12 text-sm text-[#333333]">
            {/* 1. Store Pickup */}
            <section className="space-y-3">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                01. Store Pickup
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Store Pickup &amp; 6-Digit OTP
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  When ordering fresh dairy, select your preferred QuickPoint store outlet. A unique 6-digit OTP is generated upon payment. Present this OTP at the outlet counter to collect your order.
                </p>
              </div>
            </section>

            {/* 2. Collection Window */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                02. Operating Timings
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Operating Hours &amp; 24-Hour Window
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  Outlets operate daily from <strong>06:00 AM to 09:00 PM</strong>. Fresh dairy items are held in commercial cold chillers. Please collect your order within 24 hours of placing it.
                </p>
              </div>
            </section>

            {/* 3. Pricing & Bills */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                03. Invoices &amp; Taxes
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Pricing &amp; GST Tax Invoices
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  All prices are in Indian Rupees (INR) and inclusive of GST. You can download your official tax invoice directly from the{" "}
                  <Link href="/orders" className="text-[#990000] underline font-bold">
                    Order Details
                  </Link>{" "}
                  screen once collected.
                </p>
              </div>
            </section>

            {/* 4. Freshness & Quality */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                04. Product Purity
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Pure Dairy &amp; Cold Storage
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  Our milk, paneer, and dahi are 100% pure without chemical preservatives. Please boil or store under 4°C refrigeration immediately upon collection.
                </p>
              </div>
            </section>

            {/* Contact Box */}
            <section className="space-y-4 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                05. Questions &amp; Support
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Questions about our terms?
              </h2>

              <div className="p-6 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs">
                  <a
                    href="tel:+919470770350"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-50 text-[#990000] hover:bg-[#990000] hover:text-white font-bold transition-colors border border-red-200"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+91 94707 70350</span>
                  </a>
                  <a
                    href="mailto:thequickpointbarbigha@gmail.com"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold transition-colors border border-amber-200"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#990000]" />
                    <span>thequickpointbarbigha@gmail.com</span>
                  </a>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#666666] pt-1 border-t border-[#E8DCC8]/70">
                  <MapPin className="w-3.5 h-3.5 text-[#990000] shrink-0" />
                  <span>Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101</span>
                </div>
              </div>
            </section>
          </div>

          {/* Quick Footer Links */}
          <div className="pt-6 border-t border-[#E8DCC8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
            <Link
              href="/refund"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Refund Policy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/privacy-policy"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Privacy Policy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
