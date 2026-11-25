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
  Sparkles,
} from "lucide-react";

export default function PrivacyPolicyPage() {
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
            <span className="text-[#990000] font-bold">Privacy Policy</span>
          </nav>

          {/* Vibrant Colorful Hero Banner */}
          <div className="rounded-3xl bg-linear-to-r from-[#990000] via-[#850000] to-[#5C0000] p-7 sm:p-10 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute right-28 -bottom-16 w-48 h-48 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

            <div className="space-y-3 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-black uppercase tracking-wider shadow-sm">
                <Lock className="w-3.5 h-3.5" />
                <span>100% Encrypted & Safe</span>
              </div>
              <h1 className="font-sans font-black text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Privacy Policy
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 max-w-xl leading-relaxed">
                How The Quick Point collects, uses, and safeguards your personal data. We prioritize complete confidentiality with zero third-party data sharing.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-amber-200/90 font-medium">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  RBI-Authorized Gateways
                </span>
                <span>•</span>
                <span>Zero Spam</span>
                <span>•</span>
                <span>Passwordless OTP</span>
              </div>
            </div>
          </div>

          {/* Quick 3 Colored Highlight Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-emerald-200/80 border-l-4 border-l-emerald-600 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-emerald-800 font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
                  <EyeOff className="w-4 h-4" />
                </div>
                <span>Zero Spam</span>
              </div>
              <p className="text-[11px] text-[#555555]">We never sell or share your phone number with advertisers.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-amber-200/80 border-l-4 border-l-amber-600 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-amber-900 font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span>Secure Payments</span>
              </div>
              <p className="text-[11px] text-[#555555]">256-bit encrypted gateway. We never store card or UPI PINs.</p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border-2 border-blue-200/80 border-l-4 border-l-blue-600 space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-1.5 text-blue-900 font-black text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
                  <Smartphone className="w-4 h-4" />
                </div>
                <span>Passwordless</span>
              </div>
              <p className="text-[11px] text-[#555555]">Secure 6-digit SMS OTP login without risking passwords.</p>
            </div>
          </div>

          {/* Content Card with Rich Section Accents */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-9 space-y-6 text-xs sm:text-sm text-[#333333] shadow-xs">
            {/* 1. What We Collect */}
            <div className="space-y-3">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">1</span>
                What Information We Collect
              </h2>
              <div className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#444444]">
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E8DCC8]">
                  <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-[#990000] shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-black block">Mobile Number</strong>
                    <span className="text-[#666666] text-[11px]">For OTP login & order pickup codes</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E8DCC8]">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-black block">Customer Name</strong>
                    <span className="text-[#666666] text-[11px]">For account & invoice greeting</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E8DCC8]">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-black block">Email (Optional)</strong>
                    <span className="text-[#666666] text-[11px]">To receive digital PDF tax invoices</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E8DCC8]">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700 shrink-0">
                    <Home className="w-4 h-4" />
                  </div>
                  <div>
                    <strong className="text-black block">Delivery Address</strong>
                    <span className="text-[#666666] text-[11px]">Strictly for home delivery dispatches</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Payment Security */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">2</span>
                Payment & Card Security
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                All online transactions are processed through RBI-authorized payment gateways (Cashfree Payments). The Quick Point <strong>never</strong> views or stores your credit/debit card numbers, CVVs, or UPI PINs.
              </p>
            </div>

            {/* 3. Location Access */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">3</span>
                Location Access
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                Browser location is used strictly to display the nearest QuickPoint milk outlet. We do not track you in the background.
              </p>
            </div>

            {/* 4. Your Rights */}
            <div className="space-y-2 pt-5 border-t border-[#E8DCC8]">
              <h2 className="font-bold text-sm text-black flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#FFF4B8] text-[#990000] font-black text-xs flex items-center justify-center shrink-0">4</span>
                Your Control & Choices
              </h2>
              <p className="pl-8 text-xs text-[#555555] leading-relaxed">
                You can view or update your name and email anytime via <strong>My Profile</strong>. You may also contact us to delete your account or stored data.
              </p>
            </div>

            {/* Contact Box with Colorful Accents */}
            <div className="pt-6 border-t border-[#E8DCC8] space-y-3">
              <p className="font-bold text-xs text-black">Privacy Questions or Data Requests?</p>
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

          {/* Quick Policy Navigation Links */}
          <div className="flex items-center justify-between text-xs pt-1">
            <Link href="/refund" className="font-bold text-[#990000] hover:underline flex items-center gap-1">
              <span>Refund Policy</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link href="/terms" className="font-bold text-[#990000] hover:underline flex items-center gap-1">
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
