"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import {
  Truck,
  Store,
  Clock,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Package,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-10 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-[#666666]">
            <Link href="/" className="hover:text-[#990000] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-black font-semibold">Shipping & Delivery Policy</span>
          </nav>

          {/* Vibrant Colorful Hero Banner */}
          <div className="rounded-3xl bg-linear-to-r from-[#990000] via-[#850000] to-[#5C0000] p-7 sm:p-12 text-white shadow-lg relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
            <div className="absolute right-28 -bottom-16 w-48 h-48 rounded-full bg-amber-400/20 blur-xl pointer-events-none" />

            <div className="space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF4B8] text-[#990000] text-xs font-black uppercase tracking-wider shadow-sm">
                <Truck className="w-3.5 h-3.5" />
                <span>Fast & Reliable Fulfillment</span>
              </div>
              <h1 className="font-sans font-black text-3xl sm:text-5xl text-white tracking-tight leading-tight">
                Shipping & Delivery Policy
              </h1>
              <p className="text-xs sm:text-sm text-amber-100/90 max-w-2xl leading-relaxed">
                Learn how The Quick Point delivers fresh dairy and packaged goods to your hands. We offer zero-cost store counter takeaway pickups across our outlet network in Bihar alongside door-to-door delivery for packaged products.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-amber-200/90 font-medium">
                <span>• Effective: November 2026</span>
                <span>• Servicing: Barbigha, Sheikhpura & Across Bihar</span>
              </div>
            </div>
          </div>

          {/* 4 Feature Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-4.5 space-y-2 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center text-[#990000]">
                <Store className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-xs uppercase tracking-wide text-black">
                ₹0 Store Pickup
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Always free. Reserve online and collect from your chosen store outlet with zero delivery fees.
              </p>
            </div>

            <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-4.5 space-y-2 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-xs uppercase tracking-wide text-black">
                Same-Day Collection
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Stores open 06:00 AM to 09:00 PM daily. Pick up your milk & curd at your convenience.
              </p>
            </div>

            <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-4.5 space-y-2 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
                <Package className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-xs uppercase tracking-wide text-black">
                Sealed Cold-Chain
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Items are held in commercial chillers to preserve pure taste, aroma, and natural nutrition.
              </p>
            </div>

            <div className="bg-[#FFFCF5] border border-[#E8DCC8] rounded-2xl p-4.5 space-y-2 shadow-2xs">
              <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center text-[#990000]">
                <Truck className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-xs uppercase tracking-wide text-black">
                Express Courier
              </h3>
              <p className="text-xs text-[#555555] leading-relaxed">
                Packaged non-perishable goods dispatched securely across Bihar and India within 1–5 days.
              </p>
            </div>
          </div>

          {/* Policy Body */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-10 space-y-9 text-xs sm:text-sm text-black leading-relaxed shadow-xs">
            {/* 1. Fulfillment Modes */}
            <section className="space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Fulfillment Models: Takeaway vs Home Delivery
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Understanding which products are delivered to doorstep vs collected at store
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="p-4 rounded-2xl bg-white border border-[#E8DCC8] space-y-2">
                    <div className="flex items-center gap-2 font-bold text-xs text-black">
                      <Store className="w-4 h-4 text-[#990000]" />
                      <span>Store Counter Takeaway (Pickup)</span>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      <strong>Applicable Products:</strong> Fresh cow & buffalo milk, paneer, dahi (curd), churned butter, and all perishables.
                    </p>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      <strong>Shipping Charge:</strong> <span className="font-bold text-emerald-700">₹0 (Free)</span>
                    </p>
                    <p className="text-[11px] text-[#777777]">
                      Fresh unpasteurized dairy cannot undergo long courier transit and is exclusively available for store counter takeaway.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-[#E8DCC8] space-y-2">
                    <div className="flex items-center gap-2 font-bold text-xs text-black">
                      <Truck className="w-4 h-4 text-blue-700" />
                      <span>Doorstep Home Delivery</span>
                    </div>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      <strong>Applicable Products:</strong> Pure Desi Ghee, long-shelf packaged sweets, dry foods, and non-perishables.
                    </p>
                    <p className="text-xs text-[#555555] leading-relaxed">
                      <strong>Shipping Charge:</strong> Calculated transparently at checkout based on package weight and destination pincode.
                    </p>
                    <p className="text-[11px] text-[#777777]">
                      Dispatched securely via verified courier partners with live tracking links.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Counter Pickup Protocol */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Store Takeaway Pickup Protocol
                  </h2>
                  <p className="text-xs text-[#666666]">
                    How to collect your order smoothly from your selected store
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <ul className="space-y-2 list-disc pl-5">
                  <li>
                    <strong>6-Digit Pickup OTP:</strong> As soon as your order is confirmed, an OTP code is displayed on your screen and sent to your registered mobile phone. Simply show this OTP to our store staff.
                  </li>
                  <li>
                    <strong>Operating Hours:</strong> Our store counters are open every day from <strong>06:00 AM to 09:00 PM</strong>.
                  </li>
                  <li>
                    <strong>24-Hour Collection Window:</strong> Fresh dairy orders are held in commercial chillers at the branch for up to 24 hours. Please collect your order within this timeframe to enjoy peak freshness.
                  </li>
                </ul>
              </div>
            </section>

            {/* 3. Delivery Timelines */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Delivery Timelines & Shipping Rates
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Standard timelines for door-to-door courier dispatches
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-3 text-[#333333]">
                <div className="overflow-x-auto rounded-2xl border border-[#E8DCC8] mt-1">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#FAF5ED] border-b border-[#E8DCC8]">
                        <th className="p-3 font-bold text-black">Fulfillment Destination</th>
                        <th className="p-3 font-bold text-black">Estimated Transit Time</th>
                        <th className="p-3 font-bold text-black">Courier Tracking</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DCC8] bg-white">
                      <tr>
                        <td className="p-3 font-semibold text-black">Store Counter Takeaway (All Bihar Outlets)</td>
                        <td className="p-3 font-bold text-emerald-700">Immediate / Same Day (Within 24 Hours)</td>
                        <td className="p-3 text-[#666666]">Order Details Status (OTP)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-black">Home Delivery within Bihar</td>
                        <td className="p-3 font-bold text-black">1 to 3 Business Days</td>
                        <td className="p-3 text-blue-700">Live Shiprocket AWB Tracking</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-black">Pan-India Metro Cities</td>
                        <td className="p-3 font-bold text-black">3 to 5 Business Days</td>
                        <td className="p-3 text-blue-700">Air / Surface Express Tracking</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-semibold text-black">Rest of India & Remote Areas</td>
                        <td className="p-3 font-bold text-black">4 to 7 Business Days</td>
                        <td className="p-3 text-blue-700">Standard Surface Courier</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* 4. Packaging & Quality */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  4
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Packaging Standards & Leak Protection
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Food-grade, tamper-evident containers for pure dairy products
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-2.5 text-[#333333]">
                <p>
                  We follow stringent safety protocols so your products arrive in pristine condition:
                </p>
                <ul className="space-y-1.5 list-disc pl-5">
                  <li><strong>Milk & Curd:</strong> Sealed food-grade BPA-free packaging or earthen matka clay pots maintained under cold-chain.</li>
                  <li><strong>Ghee & Sweets:</strong> Airtight sealed glass/PET jars with induction heat seals to prevent leakage or oxidation.</li>
                  <li><strong>Courier Parcels:</strong> Multi-layer corrugated outer boxes with bubble reinforcement and fragile labeling.</li>
                </ul>
              </div>
            </section>

            {/* 5. Undelivered / Missing Items */}
            <section className="space-y-3.5 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  5
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Delayed, Damaged, or Missing Packages
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Immediate escalation and support resolution
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-2 text-[#333333]">
                <p>
                  If a courier package arrives damaged or tracking shows no movement for more than 48 hours, reach out to our team immediately. We will initiate a priority carrier inquiry and arrange an immediate replacement or full refund under our{" "}
                  <Link href="/refund" className="text-[#990000] font-semibold underline hover:text-[#800000]">
                    Refund & Cancellation Policy
                  </Link>.
                </p>
              </div>
            </section>

            {/* 6. Contact Information */}
            <section className="space-y-4 pt-7 border-t border-[#E8DCC8]">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  6
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                    Shipping & Delivery Support Desk
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Reach our logistics coordination and outlet fulfillment team
                  </p>
                </div>
              </div>

              <div className="pl-11 space-y-4 text-[#333333]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <a
                    href="tel:+919470770350"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] hover:border-[#990000] transition-colors shadow-2xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-[#990000] shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] uppercase font-bold text-[#666666]">Phone / WhatsApp</p>
                      <p className="text-sm font-bold text-black">+91 94707 70350</p>
                      <p className="text-[11px] text-[#777777]">Daily 06:00 AM – 09:00 PM</p>
                    </div>
                  </a>

                  <a
                    href="mailto:thequickpointbarbigha@gmail.com?subject=Delivery%20Tracking%20Query"
                    className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] hover:border-[#990000] transition-colors shadow-2xs"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-[#990000] shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase font-bold text-[#666666]">Logistics Email</p>
                      <p className="text-sm font-bold text-black truncate">thequickpointbarbigha@gmail.com</p>
                      <p className="text-[11px] text-[#777777]">Delivery queries resolved in 24 hrs</p>
                    </div>
                  </a>
                </div>

                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#444444]">
                  <MapPin className="w-4 h-4 text-[#990000] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-black">Head Office & Central Warehouse:</strong> The Quick Point, Behind HDFC Bank Barbigha, Dist.- Sheikhpura (Bihar) 811101.
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Cross Links to Other Policies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Link
              href="/refund"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] hover:border-[#990000] transition-colors"
            >
              <div>
                <p className="text-xs font-bold text-black">Refund & Cancellation Policy</p>
                <p className="text-[11px] text-[#666666]">Returns, replacement & refund timelines</p>
              </div>
              <ArrowRight className="w-4 h-4 text-[#990000]" />
            </Link>

            <Link
              href="/terms"
              className="flex items-center justify-between p-4 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] hover:border-[#990000] transition-colors"
            >
              <div>
                <p className="text-xs font-bold text-black">Terms of Service</p>
                <p className="text-[11px] text-[#666666]">General conditions and pickup agreements</p>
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
