import React from "react";
import { QrCode, ShoppingBag, KeyRound } from "lucide-react";
import SectionDivider from "@/components/common/SectionDivider";

const STEPS = [
  {
    step: "चरण 01",
    icon: QrCode,
    title: "नज़दीकी दुकान चुनें या QR स्कैन करें",
    description:
      "बिहार में अपनी नज़दीकी 'द क्विक पॉइंट' दुकान चुनें या सीधे दुकान के काउंटर पर लगे QR कोड को स्कैन करें।",
  },
  {
    step: "चरण 02",
    icon: ShoppingBag,
    title: "उपलब्ध सामान ऑनलाइन बुक करें",
    description:
      "अपनी पसंद के उत्पाद चुनकर ऑनलाइन ऑर्डर बुक करें। आपके चुने हुए स्टोर पर आपका सामान अलग से सुरक्षित रख दिया जाएगा।",
  },
  {
    step: "चरण 03",
    icon: KeyRound,
    title: "OTP दिखाएं और सामान ले जाएं",
    description:
      "काउंटर पर अपना 6 अंकों का पिकअप OTP दिखाएं और बिना इंतज़ार किए तुरंत अपना ऑर्डर प्राप्त करें।",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-8 sm:py-12 bg-[#F6EBD9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-6 sm:mb-8">
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#990000] block mb-1">
            Effortless Collection
          </span>
          <h2 className="font-sans font-bold text-2xl sm:text-3xl md:text-4xl text-black tracking-tight">
            आसान काउंटर पिकअप


          </h2>
            {/* <p className="mt-2 text-sm sm:text-base font-semibold text-[#800000]">
              आसान काउंटर पिकअप
            </p> */}
          <SectionDivider className="mt-2.5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 flex flex-col items-center text-center shadow-xs hover:border-[#990000]/60 hover:shadow-md transition-all duration-300 group"
              >
                {/* Step number badge */}
                <span className="font-sans font-bold text-xs sm:text-[13px] tracking-wide text-[#990000] bg-[#FFF4B8] px-3 py-1 rounded-full border border-[#E8DCC8]">
                  {item.step}
                </span>

                <div className="w-12 h-12 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] text-[#990000] flex items-center justify-center my-3 shadow-2xs group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6 stroke-[1.8]" />
                </div>

                <h3 className="font-sans font-bold text-base sm:text-lg text-black mb-2 leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#443322] leading-relaxed max-w-xs">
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
