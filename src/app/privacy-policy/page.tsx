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
    <div className="min-h-screen flex flex-col bg-[#F6EBD9] text-[#1A1A1A] selection:bg-[#FFF4B8]">
      <Header />

      <main className="grow py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
          {/* Breadcrumb & Navigation */}
          <div className="space-y-6">
            <nav className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#777777]">
              <Link href="/" className="hover:text-[#990000] transition-colors">
                Home
              </Link>
              <span className="text-[#CCCCCC]">/</span>
              <span className="text-[#990000] font-semibold">Privacy Policy</span>
            </nav>

            {/* Policy Switcher Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-[#E8DCC8] pb-4">
              <Link
                href="/privacy-policy"
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#990000] text-white transition-all shadow-2xs"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#555555] hover:text-black hover:bg-[#FFF4B8]/60 transition-all"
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
              <Lock className="w-3.5 h-3.5" />
              <span>100% Encrypted &amp; Safe</span>
              <span>•</span>
              <span className="text-[#666666] font-normal tracking-normal">
                Last Updated: November 2026
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-black tracking-tight leading-tight">
              Privacy Policy
            </h1>

            <p className="text-sm sm:text-base text-[#444444] leading-relaxed max-w-3xl">
              How The Quick Point collects, uses, and safeguards your personal data. We prioritize complete confidentiality with zero third-party data sharing.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#666666] font-medium">
              <span className="flex items-center gap-1.5 font-semibold text-black">
                <ShieldCheck className="w-4 h-4 text-[#990000]" />
                RBI-Authorized Gateways
              </span>
              <span>•</span>
              <span className="font-semibold text-black">Zero Spam</span>
              <span>•</span>
              <span className="font-semibold text-black">Passwordless OTP</span>
            </div>
          </div>

          {/* Section Divider */}
          <div className="border-t border-[#E8DCC8]" />

          {/* Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800">
                  <EyeOff className="w-4 h-4" />
                </div>
                <span>Zero Spam</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                We never sell or share your phone number with advertisers.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-800">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span>Secure Payments</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                256-bit encrypted gateway. We never store card or UPI PINs.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-1.5 shadow-2xs">
              <div className="flex items-center gap-2 text-black font-bold text-xs">
                <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-800">
                  <Smartphone className="w-4 h-4" />
                </div>
                <span>Passwordless</span>
              </div>
              <p className="text-xs text-[#555555] leading-relaxed">
                Secure 6-digit SMS OTP login without risking passwords.
              </p>
            </div>
          </div>

          {/* Content Sections */}
          <div className="space-y-12 text-sm text-[#333333]">
            {/* 1. What Information We Collect */}
            <section className="space-y-4">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                01. Information Collection
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                What Information We Collect
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#990000] shrink-0">
                    <Smartphone className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <strong className="text-black block text-xs">Mobile Number</strong>
                    <span className="text-[#666666] text-xs">For OTP login &amp; order pickup codes</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <strong className="text-black block text-xs">Customer Name</strong>
                    <span className="text-[#666666] text-xs">For account &amp; invoice greeting</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-800 shrink-0">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <strong className="text-black block text-xs">Email (Optional)</strong>
                    <span className="text-[#666666] text-xs">To receive digital PDF tax invoices</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
                    <Home className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <strong className="text-black block text-xs">Delivery Address</strong>
                    <span className="text-[#666666] text-xs">Strictly for home delivery dispatches</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Payment Security */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                02. Payment Security
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Payment &amp; Card Security
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  All online transactions are processed through RBI-authorized payment gateways (Cashfree Payments). The Quick Point <strong>never</strong> views or stores your credit/debit card numbers, CVVs, or UPI PINs.
                </p>
              </div>
            </section>

            {/* 3. Location Access */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                03. Location Access
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Location Access
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  Browser location is used strictly to display the nearest QuickPoint milk outlet. We do not track you in the background.
                </p>
              </div>
            </section>

            {/* 4. Your Rights */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                04. Customer Control
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Your Control &amp; Choices
              </h2>
              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                  You can view or update your name and email anytime via <strong>My Profile</strong>. You may also contact us to delete your account or stored data.
                </p>
              </div>
            </section>

            {/* Contact Box */}
            <section className="space-y-4 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                05. Inquiries &amp; Support
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Privacy Questions or Data Requests?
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

          {/* Quick Policy Navigation Links */}
          <div className="pt-6 border-t border-[#E8DCC8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
            <Link
              href="/refund"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Refund Policy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/terms"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Terms of Service</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
