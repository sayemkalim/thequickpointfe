"use client";

import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-[#990000] uppercase tracking-widest block">
              Customer Trust
            </span>
            <h1 className="font-serif font-medium text-3xl sm:text-5xl text-[#29231F] tracking-tight leading-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#6F665C]">
              Last updated: October 2026 • QuickPoint Dairy Foods Pvt. Ltd.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 sm:p-12 space-y-8 text-xs sm:text-sm text-[#29231F] leading-relaxed shadow-xs">
            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                1. Data Collection & Purpose
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                QuickPoint collects customer mobile phone numbers, full names, and optional email addresses
                strictly to generate secure counter pickup OTPs, send transaction notifications,
                and maintain pickup order records.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                2. Location Information
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                When you grant browser location permissions, we use coordinates solely to calculate
                distances and suggest the closest QuickPoint dairy outlet across Bihar. We do not track or store
                your background location.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                3. Payment Security & Encryption
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                Online payments are processed directly through Razorpay with 256-bit SSL encryption.
                QuickPoint does not store your credit/debit card numbers, CVVs, or UPI PINs on our servers.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                4. Third-Party Sharing Restrictions
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                We never sell or rent your personal information to third-party advertisers. Data is only
                shared with verified SMS gateways to dispatch your pickup codes.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
