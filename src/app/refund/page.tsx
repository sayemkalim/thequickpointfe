"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Clock,
  Store,
  Phone,
  Mail,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  PackageX,
  MessageCircle,
} from "lucide-react";

export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9] text-[#1A1A1A] selection:bg-[#FFF4B8]">
      <Header />

      <main className="grow py-12 md:py-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-12">
          {/* Top Breadcrumb & Policy Switcher */}
          <div className="space-y-6">
            <nav className="flex items-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#777777]">
              <Link href="/" className="hover:text-[#990000] transition-colors">
                Home
              </Link>
              <span className="text-[#CCCCCC]">/</span>
              <span className="text-[#990000] font-semibold">Refund &amp; Cancellation Policy</span>
            </nav>

            {/* Quick Policy Switcher Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-[#E8DCC8] pb-4">
              <Link
                href="/privacy-policy"
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#555555] hover:text-black hover:bg-[#FFF4B8]/60 transition-all"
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
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#990000] text-white transition-all shadow-2xs"
              >
                Refund &amp; Cancellation
              </Link>
            </div>
          </div>

          {/* Editorial Header */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#990000] font-bold">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>100% Quality &amp; Return Guarantee</span>
              <span>•</span>
              <span className="text-[#666666] font-normal tracking-normal">
                Last Updated: November 2026
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-black tracking-tight leading-tight">
              Refund &amp; Cancellation Policy
            </h1>

            <p className="text-sm sm:text-base text-[#444444] leading-relaxed max-w-3xl">
              We believe in complete transparency. If your dairy order doesn&apos;t meet our freshness standards or arrives damaged, our fair refund and replacement process has you covered.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#666666] font-medium">
              <span className="flex items-center gap-1.5 font-semibold text-black">
                <ShieldCheck className="w-4 h-4 text-[#990000]" />
                Instant Counter Replacement
              </span>
              <span>•</span>
              <span className="font-semibold text-black">3–5 Business Days Bank Reversals</span>
              <span>•</span>
              <span className="font-semibold text-black">Zero Cancellation Fee</span>
            </div>
          </div>

          {/* Section Divider */}
          <div className="border-t border-[#E8DCC8]" />

          {/* 3 Step Visual Refund Timeline */}
          <div className="space-y-4">
            <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold flex items-center gap-1.5">
              <span>How Fast Refunds Work</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl font-bold text-[#990000]">01</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                    Step 1
                  </span>
                </div>
                <h4 className="font-bold text-sm text-black">Counter or Photo Check</h4>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Inspect items at the store counter upon pickup, or share a photo on WhatsApp within 24 hours of receiving.
                </p>
              </div>

              <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl font-bold text-[#990000]">02</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
                    Step 2
                  </span>
                </div>
                <h4 className="font-bold text-sm text-black">Instant Verification</h4>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Our store manager or central support team verifies the damaged package, spoiled batch, or missing item on the spot.
                </p>
              </div>

              <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-5 space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-xl font-bold text-[#990000]">03</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 text-[#990000] border border-red-200">
                    Step 3
                  </span>
                </div>
                <h4 className="font-bold text-sm text-black">Replacement / Reversal</h4>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Choose an immediate fresh product replacement at the counter or a 100% refund initiated to your bank account.
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Policy Content Sections */}
          <div className="space-y-12 text-sm text-[#333333]">
            {/* 1. Cancellation Policy */}
            <section className="space-y-4 pt-4 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                01. Cancellation Policy
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Order Cancellation Policy
              </h2>
              <p className="text-xs text-[#666666]">
                When and how an order can be cancelled before handover
              </p>

              <div className="space-y-3 pt-1">
                <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-xs text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Pre-Fulfillment Cancellation (Eligible for 100% Refund)</span>
                  </div>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    You can cancel an order directly from your{" "}
                    <Link href="/orders" className="text-[#990000] font-bold underline hover:text-[#800000]">
                      Order History
                    </Link>{" "}
                    as long as the status is marked <strong>Pending</strong> and the items have not been packed or handed over. 100% of the paid amount is credited back with ₹0 cancellation fee.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FFFCF5] border border-red-200 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-xs text-[#990000]">
                    <AlertCircle className="w-4 h-4 text-[#990000] shrink-0" />
                    <span>Post-Fulfillment Limitation</span>
                  </div>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Because fresh raw cow milk, handset curd, and malai paneer are perishable food items prepared daily, once the counter OTP is verified by the store manager at the counter or the delivery package is handed over, standard order cancellation cannot be accepted.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Refund Eligibility */}
            <section className="space-y-4 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                02. Refund &amp; Replacement
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Refund &amp; Replacement Eligibility
              </h2>
              <p className="text-xs text-[#666666]">
                Conditions under which customers are guaranteed an immediate resolution
              </p>

              <div className="space-y-3 pt-1">
                <p className="text-xs text-[#555555]">
                  You are entitled to a full refund or immediate replacement in any of the following cases:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-800 shrink-0">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Quality or Souring Issue</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9">
                      Fresh milk or curd curds prematurely within its shelf life despite proper refrigeration.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-red-100 flex items-center justify-center text-[#990000] shrink-0">
                        <PackageX className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Damaged or Leaking Pack</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9">
                      The bottle, container, or pouch seal was punctured, damaged, or unsealed prior to pickup.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-blue-800 shrink-0">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Incorrect Product Variant</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9">
                      You received a product, volume, or variant different from what is listed on your bill.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                        <Store className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Outlet Stock Outage</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9">
                      In the rare scenario an outlet experiences unexpected stock run-out, full refund is issued at once.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Refund Timelines Table */}
            <section className="space-y-4 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                03. Processing Modes &amp; Timelines
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Refund Processing Modes &amp; Timelines
              </h2>
              <p className="text-xs text-[#666666]">
                Money is credited directly to the payment account used during checkout
              </p>

              <div className="space-y-3 pt-1">
                <p className="text-xs text-[#555555] leading-relaxed">
                  All refunds are processed programmatically through our payment gateway (Cashfree Payments). We do not issue store credit or vouchers unless explicitly requested by the customer.
                </p>

                <div className="overflow-x-auto rounded-2xl border border-[#E8DCC8] mt-2 shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#F6EBD9] border-b border-[#E8DCC8]">
                        <th className="p-3.5 font-bold text-black">Payment Method</th>
                        <th className="p-3.5 font-bold text-black">Processing Agency</th>
                        <th className="p-3.5 font-bold text-black">Credited Within</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DCC8] bg-[#FFFCF5]">
                      <tr className="hover:bg-[#FFF4B8]/30 transition-colors">
                        <td className="p-3.5 font-bold text-black">UPI (Google Pay, PhonePe, Paytm, BHIM)</td>
                        <td className="p-3.5 text-[#666666]">Instant NPCI Settlement</td>
                        <td className="p-3.5 font-bold text-emerald-800">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[11px]">
                            2 to 24 Hours
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-[#FFF4B8]/30 transition-colors">
                        <td className="p-3.5 font-bold text-black">Debit &amp; Credit Cards (Visa, MasterCard, RuPay)</td>
                        <td className="p-3.5 text-[#666666]">Issuing Bank / Gateway</td>
                        <td className="p-3.5 font-bold text-blue-800">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-900 font-bold text-[11px]">
                            3 to 5 Business Days
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-[#FFF4B8]/30 transition-colors">
                        <td className="p-3.5 font-bold text-black">Net Banking (All Indian Banks)</td>
                        <td className="p-3.5 text-[#666666]">Customer Bank Gateway</td>
                        <td className="p-3.5 font-bold text-purple-800">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 font-bold text-[11px]">
                            3 to 7 Business Days
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-[#FFF4B8]/30 transition-colors">
                        <td className="p-3.5 font-bold text-black">Store Counter Cash Sale</td>
                        <td className="p-3.5 text-[#666666]">Outlet Counter Staff</td>
                        <td className="p-3.5 font-bold text-amber-900">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 font-bold text-[11px]">
                            Instant Cash at Outlet
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* 4. Non-Refundable Scenarios */}
            <section className="space-y-3 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                04. Limitations
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                Non-Refundable Situations
              </h2>
              <p className="text-xs text-[#666666]">
                Situations where returns or refund claims cannot be honoured
              </p>

              <div className="p-5 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] space-y-2 text-xs text-[#555555]">
                <ul className="space-y-2 list-disc pl-5 leading-relaxed">
                  <li>Products stored improperly by the customer after pickup (e.g. fresh milk or paneer left unrefrigerated in ambient heat).</li>
                  <li>Claims submitted more than 24 hours after counter OTP verification or courier delivery.</li>
                  <li>Failure to pick up the order from the selected outlet within 24 hours of notification.</li>
                  <li>Items consumed or partially used beyond what is reasonably required to discover a defect.</li>
                </ul>
              </div>
            </section>

            {/* 5. How to File a Claim */}
            <section className="space-y-4 pt-6 border-t border-[#E8DCC8]">
              <div className="text-xs uppercase tracking-[0.3em] text-[#990000] font-bold">
                05. How to Initiate
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-black">
                How to File a Refund or Replacement Claim
              </h2>
              <p className="text-xs text-[#666666]">
                Fast-track support channels for immediate customer assistance
              </p>

              <div className="space-y-4 pt-1">
                <p className="text-xs text-[#555555]">
                  To request a refund, please provide your <strong>Order Number</strong> and a quick photo/description to our dedicated helpdesk:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <a
                    href="https://wa.me/919470770350"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-emerald-800 text-white shadow-2xs hover:bg-emerald-900 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase font-bold text-emerald-200">WhatsApp Support (Fastest)</p>
                      <p className="text-sm font-bold text-white">+91 94707 70350</p>
                      <p className="text-[11px] text-emerald-200">Click to chat with store manager</p>
                    </div>
                  </a>

                  <a
                    href="mailto:thequickpointbarbigha@gmail.com?subject=Refund%20Request%20-%20Order%20Support"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#990000] text-white shadow-2xs hover:bg-[#800000] transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase font-bold text-amber-200">Email Helpdesk</p>
                      <p className="text-sm font-bold text-white truncate">thequickpointbarbigha@gmail.com</p>
                      <p className="text-[11px] text-amber-200">Responses within 4 to 12 hours</p>
                    </div>
                  </a>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] text-xs text-[#555555]">
                  <MapPin className="w-4 h-4 text-[#990000] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-black">Physical Store Address:</strong> The Quick Point, Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101.
                    <p className="text-[11px] text-[#666666] mt-0.5">Counter walk-in dispute resolution available daily from 06:00 AM to 09:00 PM.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Cross Links to Other Policies */}
          <div className="pt-6 border-t border-[#E8DCC8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
            <Link
              href="/privacy-policy"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Read Privacy Policy</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/terms"
              className="text-[#990000] hover:underline flex items-center gap-1.5"
            >
              <span>Read Terms of Service</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
