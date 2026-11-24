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
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  FileText,
} from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Header */}
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[11px] font-bold text-[#990000] uppercase tracking-wider">
              <Scale className="w-3.5 h-3.5" />
              <span>Simple Terms</span>
            </div>
            <h1 className="font-sans font-bold text-2xl sm:text-4xl text-black tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs sm:text-sm text-[#666666]">
              Clear and straightforward rules for ordering on The Quick Point.
            </p>
          </div>

          {/* Quick 3 Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-[#990000] font-bold text-xs">
                <Store className="w-4 h-4" />
                <span>₹0 Store Takeaway</span>
              </div>
              <p className="text-[11px] text-[#666666]">Zero delivery or packaging fees on outlet pickups.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                <KeyRound className="w-4 h-4" />
                <span>6-Digit Pickup OTP</span>
              </div>
              <p className="text-[11px] text-[#666666]">Secure counter handover via one-time secret PIN.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-blue-700 font-bold text-xs">
                <Clock className="w-4 h-4" />
                <span>06 AM – 09 PM</span>
              </div>
              <p className="text-[11px] text-[#666666]">Outlets open all 7 days for morning & evening pickup.</p>
            </div>
          </div>

          {/* Minimal Content Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-8 space-y-6 text-xs sm:text-sm text-[#333333] shadow-xs">
            {/* 1. Store Pickup */}
            <div className="space-y-1.5">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">1</span>
                Store Pickup & 6-Digit OTP
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                When ordering fresh dairy, select your preferred QuickPoint store outlet. A unique 6-digit OTP is generated upon payment. Present this OTP at the outlet counter to collect your order.
              </p>
            </div>

            {/* 2. Collection Window */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">2</span>
                Operating Hours & 24-Hour Window
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                Outlets operate daily from <strong>06:00 AM to 09:00 PM</strong>. Fresh dairy items are held in commercial cold chillers. Please collect your order within 24 hours of placing it.
              </p>
            </div>

            {/* 3. Pricing & Bills */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">3</span>
                Pricing & GST Tax Invoices
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                All prices are in Indian Rupees (INR) and inclusive of GST. You can download your official tax invoice directly from the <Link href="/orders" className="text-[#990000] underline font-semibold">Order Details</Link> screen once collected.
              </p>
            </div>

            {/* 4. Freshness & Quality */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">4</span>
                Pure Dairy & Cold Storage
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                Our milk, paneer, and dahi are 100% pure without chemical preservatives. Please boil or store under 4°C refrigeration immediately upon collection.
              </p>
            </div>

            {/* Contact Box */}
            <div className="pt-4 border-t border-[#E8DCC8] space-y-2">
              <p className="font-bold text-xs text-black">Questions about our terms?</p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs text-[#555555]">
                <a href="tel:+919470770350" className="inline-flex items-center gap-1.5 font-bold text-black hover:text-[#990000]">
                  <Phone className="w-3.5 h-3.5 text-[#990000]" />
                  <span>+91 94707 70350</span>
                </a>
                <span className="hidden sm:inline">•</span>
                <a href="mailto:thequickpointbarbigha@gmail.com" className="inline-flex items-center gap-1.5 font-bold text-black hover:text-[#990000]">
                  <Mail className="w-3.5 h-3.5 text-[#990000]" />
                  <span>thequickpointbarbigha@gmail.com</span>
                </a>
              </div>
              <p className="text-[11px] text-[#777777] flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#990000]" />
                Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101
              </p>
            </div>
          </div>

          {/* Quick Footer Links */}
          <div className="flex items-center justify-between text-xs text-[#666666] pt-1">
            <Link href="/refund" className="font-semibold text-[#990000] hover:underline flex items-center gap-1">
              <span>Refund Policy</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link href="/privacy-policy" className="font-semibold text-[#990000] hover:underline flex items-center gap-1">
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
