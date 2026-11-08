import React from "react";
import { QrCode, ShoppingBag, KeyRound } from "lucide-react";
import SectionDivider from "@/components/common/SectionDivider";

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
      "Select fresh milk, bilona ghee, or malai paneer. Your items are reserved at your chosen branch.",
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
    <section className="py-6 sm:py-8 bg-[#F5EBD8]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-4 sm:mb-5">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#990000] block mb-0.5">
            Effortless Collection
          </span>
          <h2 className="font-sans font-bold text-xl sm:text-2xl md:text-3xl text-black tracking-tight">
            How Counter Pickup Works
          </h2>
          <SectionDivider className="mt-1.5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5 md:gap-4">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-3.5 sm:p-4 flex flex-col items-center text-center shadow-2xs hover:shadow-xs transition-all duration-300 group"
              >
                {/* Step number badge */}
                <span className="font-sans font-bold text-[10px] sm:text-[11px] uppercase tracking-wider text-[#990000]">
                  Step {item.step}
                </span>

                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FFF4B8] border border-[#E3CD9E] text-[#990000] flex items-center justify-center my-1.5 shadow-2xs group-hover:scale-105 transition-transform">
                  <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[1.8]" />
                </div>

                <h3 className="font-sans font-bold text-xs sm:text-sm text-black mb-1 leading-snug">
                  {item.title}
                </h3>
                <p className="text-[11px] text-[#555555] leading-relaxed max-w-xs">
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
