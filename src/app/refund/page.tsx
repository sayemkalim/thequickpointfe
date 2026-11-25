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
  HelpCircle,
  ArrowRight,
  PackageX,
  CreditCard,
  MessageCircle,
  Sparkles,
} from "lucide-react";

export default function RefundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[#555555]">
            <Link href="/" className="hover:text-[#990000] font-semibold transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#990000] font-bold">Refund & Cancellation Policy</span>
          </nav>

          {/* Vibrant Colorful Hero Banner */}
          <div className="rounded-3xl bg-linear-to-r from-[#990000] via-[#850000] to-[#5C0000] p-8 sm:p-12 text-white shadow-lg relative overflow-hidden">
            {/* Background Decorative Rings */}
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute right-32 -bottom-16 w-48 h-48 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-black uppercase tracking-wider shadow-sm">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>100% Quality & Return Guarantee</span>
              </div>
              <h1 className="font-sans font-black text-3xl sm:text-5xl text-white tracking-tight leading-tight drop-shadow-xs">
                Refund & Cancellation Policy
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 max-w-2xl leading-relaxed">
                We believe in complete transparency. If your dairy order doesn't meet our freshness standards or arrives damaged, our fair refund and replacement process has you covered.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-amber-200/90 font-medium">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Instant Counter Replacement
                </span>
                <span>•</span>
                <span>3–5 Business Days Bank Reversals</span>
                <span>•</span>
                <span>Zero Cancellation Fee</span>
              </div>
            </div>
          </div>

          {/* 3 Step Visual Refund Timeline with Vibrant Color Accents */}
          <div className="space-y-3">
            <h3 className="font-sans font-black text-xs uppercase tracking-widest text-[#990000] px-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#990000]" />
              <span>How Fast Refunds Work</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-[#FFFCF5] border-2 border-amber-200/80 border-l-4 border-l-amber-500 rounded-2xl p-5 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 font-black text-xs shadow-xs">
                    01
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                    Step 1
                  </span>
                </div>
                <h4 className="font-bold text-sm text-black">Counter or Photo Check</h4>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Inspect items at the store counter upon pickup, or share a photo on WhatsApp within 24 hours of receiving.
                </p>
              </div>

              <div className="bg-[#FFFCF5] border-2 border-emerald-200/80 border-l-4 border-l-emerald-600 rounded-2xl p-5 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 font-black text-xs shadow-xs">
                    02
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                    Step 2
                  </span>
                </div>
                <h4 className="font-bold text-sm text-black">Instant Verification</h4>
                <p className="text-xs text-[#555555] leading-relaxed">
                  Our store manager or central support team verifies the damaged package, spoiled batch, or missing item on the spot.
                </p>
              </div>

              <div className="bg-[#FFFCF5] border-2 border-red-200/80 border-l-4 border-l-[#990000] rounded-2xl p-5 space-y-2.5 shadow-xs hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center text-[#990000] font-black text-xs shadow-xs">
                    03
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-100 text-[#990000] border border-red-200">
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

          {/* Detailed Policy Accordions / Content Cards */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-10 space-y-9 text-xs sm:text-sm text-black leading-relaxed shadow-xs">
            {/* 1. Cancellation Policy */}
            <section className="space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#990000] to-[#700000] text-white flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-xs">
                  1
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Order Cancellation Policy
                  </h2>
                  <p className="text-xs text-[#666666]">
                    When and how an order can be cancelled before handover
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Pre-Fulfillment Cancellation (Eligible for 100% Refund)</span>
                  </div>
                  <p className="text-xs text-[#444444] leading-relaxed">
                    You can cancel an order directly from your <Link href="/orders" className="text-[#990000] font-bold underline hover:text-[#800000]">Order History</Link> as long as the status is marked <strong>Pending</strong> and the items have not been packed or handed over. 100% of the paid amount is credited back with ₹0 cancellation fees.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Post-Fulfillment (Once Picked Up via OTP)</span>
                  </div>
                  <p className="text-xs text-[#444444] leading-relaxed">
                    Due to strict cold-chain safety regulations regarding fresh unpasteurized milk and perishables, once the 6-digit OTP is verified at the counter or the delivery package is handed over, standard order cancellation cannot be accepted.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Refund Eligibility */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#990000] to-[#700000] text-white flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-xs">
                  2
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Refund & Replacement Eligibility
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Conditions under which customers are guaranteed an immediate resolution
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <p>You are entitled to a full refund or immediate replacement in any of the following cases:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-4 rounded-2xl border-2 border-amber-200/90 bg-amber-50/40 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-800 shrink-0">
                        <ShieldAlert className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Quality or Souring Issue</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9.5">
                      Fresh milk or curd curds prematurely within its shelf life despite proper refrigeration.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border-2 border-red-200/90 bg-red-50/40 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-red-100 border border-red-300 flex items-center justify-center text-[#990000] shrink-0">
                        <PackageX className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Damaged or Leaking Pack</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9.5">
                      The bottle, container, or pouch seal was punctured, damaged, or unsealed prior to pickup.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border-2 border-blue-200/90 bg-blue-50/40 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-300 flex items-center justify-center text-blue-700 shrink-0">
                        <RefreshCw className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Incorrect Product Variant</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9.5">
                      You received a product, volume, or variant different from what is listed on your bill.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl border-2 border-emerald-200/90 bg-emerald-50/40 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 shrink-0">
                        <Store className="w-3.5 h-3.5" />
                      </div>
                      <p className="font-bold text-xs text-black">Outlet Stock Outage</p>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed pl-9.5">
                      In the rare scenario an outlet experiences unexpected stock run-out, full refund is issued at once.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. Refund Timelines */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#990000] to-[#700000] text-white flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-xs">
                  3
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Refund Processing Modes & Timelines
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Money is credited directly to the payment account used during checkout
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <p>
                  All refunds are processed programmatically through our payment gateway (Cashfree Payments). We do not issue store credit or vouchers unless explicitly requested by the customer.
                </p>

                <div className="overflow-x-auto rounded-2xl border-2 border-[#E8DCC8] mt-2 shadow-xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-linear-to-r from-amber-100/90 via-[#FAF5ED] to-amber-100/90 border-b border-[#E8DCC8]">
                        <th className="p-3 font-bold text-black">Payment Method</th>
                        <th className="p-3 font-bold text-black">Processing Agency</th>
                        <th className="p-3 font-bold text-black">Credited Within</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DCC8] bg-white">
                      <tr className="hover:bg-emerald-50/30 transition-colors">
                        <td className="p-3 font-bold text-black">UPI (Google Pay, PhonePe, Paytm, BHIM)</td>
                        <td className="p-3 text-[#666666]">Instant NPCI Settlement</td>
                        <td className="p-3 font-black text-emerald-700">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                            2 to 24 Hours
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-blue-50/30 transition-colors">
                        <td className="p-3 font-bold text-black">Debit & Credit Cards (Visa, MasterCard, RuPay)</td>
                        <td className="p-3 text-[#666666]">Issuing Bank / Gateway</td>
                        <td className="p-3 font-black text-blue-700">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[11px]">
                            3 to 5 Business Days
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-purple-50/30 transition-colors">
                        <td className="p-3 font-bold text-black">Net Banking (All Indian Banks)</td>
                        <td className="p-3 text-[#666666]">Customer Bank Gateway</td>
                        <td className="p-3 font-black text-purple-700">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 font-bold text-[11px]">
                            3 to 7 Business Days
                          </span>
                        </td>
                      </tr>
                      <tr className="hover:bg-amber-50/30 transition-colors">
                        <td className="p-3 font-bold text-black">Store Counter Cash Sale</td>
                        <td className="p-3 text-[#666666]">Outlet Counter Staff</td>
                        <td className="p-3 font-black text-amber-700">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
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
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#990000] to-[#700000] text-white flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-xs">
                  4
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Non-Refundable Situations
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Situations where returns or refund claims cannot be honoured
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-2 text-[#333333]">
                <ul className="space-y-1.5 list-disc pl-5">
                  <li>Products stored improperly by the customer after pickup (e.g. fresh milk or paneer left unrefrigerated in ambient heat).</li>
                  <li>Claims submitted more than 24 hours after counter OTP verification or courier delivery.</li>
                  <li>Failure to pick up the order from the selected outlet within 24 hours of notification.</li>
                  <li>Items consumed or partially used beyond what is reasonably required to discover a defect.</li>
                </ul>
              </div>
            </section>

            {/* 5. How to Initiate a Claim */}
            <section className="space-y-4 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#990000] to-[#700000] text-white flex items-center justify-center font-black text-xs shrink-0 mt-0.5 shadow-xs">
                  5
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    How to File a Refund or Replacement Claim
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Fast-track support channels for immediate customer assistance
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-4 text-[#333333]">
                <p>
                  To request a refund, please provide your <strong>Order Number</strong> and a quick photo/description to our dedicated helpdesk:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <a
                    href="https://wa.me/919470770350"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-linear-to-r from-emerald-600 to-teal-700 text-white shadow-md hover:brightness-105 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase font-bold text-emerald-100">WhatsApp Support (Fastest)</p>
                      <p className="text-sm font-black text-white">+91 94707 70350</p>
                      <p className="text-[11px] text-emerald-200">Click to chat with store manager</p>
                    </div>
                  </a>

                  <a
                    href="mailto:thequickpointbarbigha@gmail.com?subject=Refund%20Request%20-%20Order%20Support"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-linear-to-r from-[#990000] to-[#700000] text-white shadow-md hover:brightness-105 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase font-bold text-amber-100">Email Helpdesk</p>
                      <p className="text-sm font-black text-white truncate">thequickpointbarbigha@gmail.com</p>
                      <p className="text-[11px] text-amber-200">Responses within 4 to 12 hours</p>
                    </div>
                  </a>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-[#444444]">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              href="/privacy-policy"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#FFFCF5] border-2 border-indigo-200 hover:border-indigo-400 transition-colors shadow-2xs group"
            >
              <div>
                <p className="text-xs font-bold text-black group-hover:text-indigo-800 transition-colors">Privacy Policy</p>
                <p className="text-[11px] text-[#666666]">Learn how your data and payment info are protected</p>
              </div>
              <ArrowRight className="w-4 h-4 text-indigo-700" />
            </Link>

            <Link
              href="/terms"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#FFFCF5] border-2 border-amber-200 hover:border-amber-400 transition-colors shadow-2xs group"
            >
              <div>
                <p className="text-xs font-bold text-black group-hover:text-[#990000] transition-colors">Terms of Service</p>
                <p className="text-[11px] text-[#666666]">Terms and customer store pickup conditions</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#990000]" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
