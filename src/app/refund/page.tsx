"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  RotateCcw,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ShieldAlert,
  PackageX,
  RefreshCw,
  Store,
} from "lucide-react";

export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Header */}
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[11px] font-bold text-[#990000] uppercase tracking-wider">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Easy & Fair</span>
            </div>
            <h1 className="font-sans font-bold text-2xl sm:text-4xl text-black tracking-tight">
              Refund & Cancellation Policy
            </h1>
            <p className="text-xs sm:text-sm text-[#666666]">
              Simple, transparent refund and cancellation terms for The Quick Point customers.
            </p>
          </div>

          {/* Quick 3 Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-[#990000] font-bold text-xs">
                <Clock className="w-4 h-4" />
                <span>Quick Reversal</span>
              </div>
              <p className="text-[11px] text-[#666666]">UPI in 2–24 hrs • Cards in 3–5 days</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>100% Quality</span>
              </div>
              <p className="text-[11px] text-[#666666]">Instant replacement for damaged seals or curdling</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-[#990000] font-bold text-xs">
                <Store className="w-4 h-4" />
                <span>Counter Check</span>
              </div>
              <p className="text-[11px] text-[#666666]">Instant resolution at outlet upon pickup</p>
            </div>
          </div>

          {/* Minimal Content Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-8 space-y-6 text-xs sm:text-sm text-[#333333] shadow-xs">
            {/* 1. Cancellation */}
            <div className="space-y-1.5">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">1</span>
                Order Cancellation
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                You can cancel an order anytime from <Link href="/orders" className="text-[#990000] underline font-semibold">My Orders</Link> while the status is <strong>Pending</strong> for a 100% immediate refund. Once picked up from the store counter via OTP, cancellation is not possible.
              </p>
            </div>

            {/* 2. Eligibility */}
            <div className="space-y-2 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">2</span>
                When Can You Get a Refund or Replacement?
              </h2>
              <div className="pl-7 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-[#444444]">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <ShieldAlert className="w-4 h-4 text-[#990000] shrink-0" />
                  <span>Curdling or souring issue</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <PackageX className="w-4 h-4 text-[#990000] shrink-0" />
                  <span>Damaged, leaked, or broken seal</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <RefreshCw className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Wrong item or variant delivered</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <Store className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Store out of stock after payment</span>
                </div>
              </div>
            </div>

            {/* 3. Refund Timelines */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">3</span>
                Refund Timelines
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                Refunds are credited directly back to the payment account used:
              </p>
              <ul className="pl-12 list-disc space-y-1 text-xs text-[#555555]">
                <li><strong>UPI (GPay / PhonePe / Paytm):</strong> 2 to 24 hours</li>
                <li><strong>Debit & Credit Cards:</strong> 3 to 5 business days</li>
                <li><strong>Net Banking:</strong> 3 to 7 business days</li>
              </ul>
            </div>

            {/* 4. Non-Refundable */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">4</span>
                Non-Refundable
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                Items stored improperly without refrigeration after pickup, or issues reported more than 24 hours after order completion.
              </p>
            </div>

            {/* Contact Box */}
            <div className="pt-4 border-t border-[#E8DCC8] space-y-2">
              <p className="font-bold text-xs text-black">Need a refund or help?</p>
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
            <Link href="/privacy-policy" className="font-semibold text-[#990000] hover:underline flex items-center gap-1">
              <span>Privacy Policy</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link href="/terms" className="font-semibold text-[#990000] hover:underline flex items-center gap-1">
              <span>Terms of Service</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
