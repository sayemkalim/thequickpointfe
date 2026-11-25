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
  Sparkles,
} from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[#555555]">
            <Link href="/" className="hover:text-[#990000] font-semibold transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#990000] font-bold">Terms of Service</span>
          </nav>

          {/* Vibrant Colorful Hero Banner */}
          <div className="rounded-3xl bg-linear-to-r from-[#990000] via-[#850000] to-[#5C0000] p-7 sm:p-10 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute right-28 -bottom-16 w-48 h-48 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

            <div className="space-y-3 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-black uppercase tracking-wider shadow-sm">
                <Scale className="w-3.5 h-3.5" />
                <span>Fair & Transparent Terms</span>
              </div>
              <h1 className="font-sans font-black text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Terms of Service
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl leading-relaxed">
                Clear and straightforward rules for ordering fresh dairy and authentic products on The Quick Point platform.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-amber-200/90 font-medium">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  ₹0 Store Takeaway
                </span>
                <span>•</span>
                <span>Secure 6-Digit Counter OTP</span>
                <span>•</span>
                <span>Official GST Invoices</span>
              </div>
            </div>
          </div>

          {/* Quick 3 Colored Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-red-200/80 border-l-4 border-l-[#990000] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-[#990000] font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center text-[#990000]">
                  <Store className="w-4 h-4" />
                </div>
                <span>₹0 Store Takeaway</span>
              </div>
              <p className="text-[11px] text-[#555555]">Zero delivery or packaging fees on outlet pickups.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-emerald-200/80 border-l-4 border-l-emerald-600 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <KeyRound className="w-4 h-4" />
                </div>
                <span>6-Digit Pickup OTP</span>
              </div>
              <p className="text-[11px] text-[#555555]">Secure counter handover via one-time secret PIN.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-blue-200/80 border-l-4 border-l-blue-600 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-blue-900 font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
                  <Clock className="w-4 h-4" />
                </div>
                <span>06 AM – 09 PM</span>
              </div>
              <p className="text-[11px] text-[#555555]">Outlets open all 7 days for morning & evening pickup.</p>
            </div>
          </div>

          {/* Minimal Content Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-9 space-y-6 text-xs sm:text-sm text-[#333333] shadow-xs">
            {/* 1. Store Pickup */}
            <div className="space-y-2">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">1</span>
                Store Pickup & 6-Digit OTP
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                When ordering fresh dairy, select your preferred QuickPoint store outlet. A unique 6-digit OTP is generated upon payment. Present this OTP at the outlet counter to collect your order.
              </p>
            </div>

            {/* 2. Collection Window */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">2</span>
                Operating Hours & 24-Hour Window
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                Outlets operate daily from <strong>06:00 AM to 09:00 PM</strong>. Fresh dairy items are held in commercial cold chillers. Please collect your order within 24 hours of placing it.
              </p>
            </div>

            {/* 3. Pricing & Bills */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">3</span>
                Pricing & GST Tax Invoices
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                All prices are in Indian Rupees (INR) and inclusive of GST. You can download your official tax invoice directly from the <Link href="/orders" className="text-[#990000] underline font-bold">Order Details</Link> screen once collected.
              </p>
            </div>

            {/* 4. Freshness & Quality */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">4</span>
                Pure Dairy & Cold Storage
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                Our milk, paneer, and dahi are 100% pure without chemical preservatives. Please boil or store under 4°C refrigeration immediately upon collection.
              </p>
            </div>

            {/* Contact Box */}
            <div className="pt-6 border-t border-[#E8DCC8] space-y-3">
              <p className="font-bold text-xs text-black">Questions about our terms?</p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 text-xs">
                <a
                  href="tel:+919470770350"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 text-[#990000] hover:bg-[#990000] hover:text-white font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>+91 94707 70350</span>
                </a>
                <a
                  href="mailto:thequickpointbarbigha@gmail.com"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-900 hover:bg-amber-100 font-bold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#990000]" />
                  <span>thequickpointbarbigha@gmail.com</span>
                </a>
              </div>
              <p className="text-[11px] text-[#777777] flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-[#990000] shrink-0" />
                Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101
              </p>
            </div>
          </div>

          {/* Quick Footer Links */}
          <div className="flex items-center justify-between text-xs pt-1">
            <Link href="/refund" className="font-bold text-[#990000] hover:underline flex items-center gap-1">
              <span>Refund Policy</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link href="/privacy-policy" className="font-bold text-[#990000] hover:underline flex items-center gap-1">
              <span>Privacy Policy</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
