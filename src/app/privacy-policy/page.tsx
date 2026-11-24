"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  Lock,
  ShieldCheck,
  Smartphone,
  EyeOff,
  User,
  Mail,
  Home,
  Phone,
  MapPin,
  ArrowRight,
} from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          {/* Header */}
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[11px] font-bold text-[#990000] uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              <span>Safe & Secure</span>
            </div>
            <h1 className="font-sans font-bold text-2xl sm:text-4xl text-black tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-[#666666]">
              How The Quick Point collects, uses, and protects your personal information.
            </p>
          </div>

          {/* Quick 3 Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                <EyeOff className="w-4 h-4" />
                <span>Zero Spam</span>
              </div>
              <p className="text-[11px] text-[#666666]">We never sell or share your phone number with advertisers.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-[#990000] font-bold text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Secure Payments</span>
              </div>
              <p className="text-[11px] text-[#666666]">256-bit encrypted gateway. We never store card or UPI PINs.</p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1">
              <div className="flex items-center gap-1.5 text-blue-700 font-bold text-xs">
                <Smartphone className="w-4 h-4" />
                <span>Passwordless</span>
              </div>
              <p className="text-[11px] text-[#666666]">Secure 6-digit SMS OTP login without risking passwords.</p>
            </div>
          </div>

          {/* Minimal Content Box */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-8 space-y-6 text-xs sm:text-sm text-[#333333] shadow-xs">
            {/* 1. What We Collect */}
            <div className="space-y-2">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">1</span>
                What Information We Collect
              </h2>
              <div className="pl-7 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#444444]">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <Smartphone className="w-4 h-4 text-[#990000] shrink-0" />
                  <span><strong>Mobile:</strong> For OTP login & order pickup codes</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <User className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span><strong>Name:</strong> For account & invoice greeting</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <Mail className="w-4 h-4 text-blue-700 shrink-0" />
                  <span><strong>Email (Optional):</strong> To receive digital PDF bills</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E8DCC8]">
                  <Home className="w-4 h-4 text-amber-700 shrink-0" />
                  <span><strong>Address:</strong> Strictly for home delivery dispatches</span>
                </div>
              </div>
            </div>

            {/* 2. Payment Security */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">2</span>
                Payment & Card Security
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                All online transactions are processed through RBI-authorized payment gateways (Cashfree Payments). The Quick Point <strong>never</strong> views or stores your credit/debit card numbers, CVVs, or UPI PINs.
              </p>
            </div>

            {/* 3. Location Usage */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">3</span>
                Location Access
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                Browser location is used strictly to display the nearest QuickPoint milk outlet. We do not track you in the background.
              </p>
            </div>

            {/* 4. Your Rights */}
            <div className="space-y-1.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#FFF4B8] text-[#990000] font-bold text-[11px] flex items-center justify-center shrink-0">4</span>
                Your Control & Choices
              </h2>
              <p className="pl-7 text-xs text-[#555555] leading-relaxed">
                You can view or update your name and email anytime via <strong>My Profile</strong>. You may also contact us to delete your account or stored data.
              </p>
            </div>

            {/* Contact Box */}
            <div className="pt-4 border-t border-[#E8DCC8] space-y-2">
              <p className="font-bold text-xs text-black">Privacy Questions or Data Requests?</p>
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
