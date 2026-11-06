import React from "react";
import { QrCode, ShoppingBag, KeyRound } from "lucide-react";

const STEPS = [
  {
    step: "01",
    icon: QrCode,
    title: "Select Outlet or Scan QR",
    description:
      "Find your nearest QuickPoint branch in Bihar or scan the QR code displayed at the store counter.",
  },
  {
    step: "02",
    icon: ShoppingBag,
    title: "Reserve Live Stock Online",
    description:
      "Select fresh milk, bilona ghee, or malai paneer. Your items are reserved in the branch chiller.",
  },
  {
    step: "03",
    icon: KeyRound,
    title: "Counter Pickup with OTP",
    description:
      "Visit the counter, show your secure 6-digit pickup OTP to our staff, and collect your order instantly.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-24 bg-[#FFF4B8]/20 border-t border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
          <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#990000] block mb-1">
            Effortless Collection
          </span>
          <h2 className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F] tracking-tight">
            How Counter Pickup Works
          </h2>
          <p className="text-xs sm:text-sm text-[#6F665C] mt-2 leading-relaxed max-w-lg mx-auto">
            Zero transit delays, zero delivery fees. Your fresh dairy reserved in commercial refrigeration until you arrive.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 flex flex-col items-center text-center shadow-2xs hover:shadow-md transition-all duration-300 group"
              >
                {/* Step number badge */}
                <span className="font-serif font-bold text-xs uppercase tracking-[0.18em] text-[#990000] mb-2">
                  Step {item.step}
                </span>

                <div className="w-13 h-13 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center my-3 shadow-2xs group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="font-serif font-medium text-lg text-[#29231F] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-[#6F665C] leading-relaxed max-w-xs">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
