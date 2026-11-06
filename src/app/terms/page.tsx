"use client";

import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <span className="text-[13px] font-semibold text-[#990000] uppercase tracking-widest block">
              Legal & Compliance
            </span>
            <h1 className="font-serif font-medium text-3xl sm:text-5xl text-[#29231F] tracking-tight leading-tight">
              Terms of Service & Policies
            </h1>
            <p className="text-xs text-[#6F665C]">
              Last updated: October 2026 • QuickPoint Dairy Foods Pvt. Ltd.
            </p>
          </div>

          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 sm:p-12 space-y-8 text-xs sm:text-sm text-[#29231F] leading-relaxed shadow-xs">
            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                1. Store Counter Pickup Model
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                QuickPoint operates on a store-pickup fulfillment model. We do not provide
                home doorstep delivery. When placing an order, customers select a specific
                outlet in Bihar where fresh items are reserved immediately in commercial cold chillers.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                2. 6-Digit Counter Pickup OTP
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                Every confirmed order generates a unique, single-use 6-digit OTP. Customers
                or authorized family members must present this OTP at the outlet counter.
                Items will only be released once the staff verifies the code on the POS system.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                3. Pickup Window & Cold Storage Holds
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                Due to the perishable nature of fresh unpasteurized cow milk, paneer, and clay-set dahi without chemical preservatives,
                orders must be picked up within standard operating hours (06:00 AM to 09:00 PM). Unclaimed
                orders held beyond 24 hours may be discarded for public health compliance.
              </p>
            </section>

            <section id="shipping" className="space-y-2.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                4. Shipping & Pickup Policy
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                All products purchased on QuickPoint are reserved free of shipping charges at your chosen branch. Customers incur ₹0 handling or delivery charges.
              </p>
            </section>

            <section id="refund" className="space-y-2.5 pt-4 border-t border-[#E8DCC8]">
              <h2 className="font-serif font-medium text-xl text-[#29231F]">
                5. Refund & Replacement Policy
              </h2>
              <p className="text-[#6F665C] leading-relaxed">
                If any product seal is found damaged or milk curds prematurely upon inspection at the counter, customers are entitled to an immediate replacement or full refund credited to their original payment method within 3 to 5 business days.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
