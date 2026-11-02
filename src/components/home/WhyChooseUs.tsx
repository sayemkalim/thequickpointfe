import React from "react";
import { ShieldCheck, Sparkles, HeartHandshake, Award, CheckCircle2 } from "lucide-react";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Pure & Lab-Tested",
    description:
      "Every single batch undergoes testing for fat content, SNF, and zero synthetic adulterants before reaching the counter.",
  },
  {
    icon: Sparkles,
    title: "Traditional Bilona Method",
    description:
      "Our desi cow ghee is slow-crafted by hand from whole curd using traditional wooden churners, preserving vital nutrients.",
  },
  {
    icon: HeartHandshake,
    title: "Empowering Bihar Farmers",
    description:
      "We source directly from local dairy farmers across Bihar, ensuring fair pricing and sustainable animal welfare.",
  },
  {
    icon: Award,
    title: "Chilled Counter Pickup",
    description:
      "No transit spoilage or warm delivery vans. Your order is reserved in cold refrigeration at your neighborhood outlet.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 sm:py-24 bg-[#F5EBD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#990000]">
            The QuickPoint Standard
          </span>
          <h2 className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F] mt-2 tracking-tight">
            Why Families Across Bihar Trust Us
          </h2>
          <p className="text-xs sm:text-sm text-[#6F665C] mt-2 leading-relaxed">
            We reject industrial shortcuts. Discover how traditional honesty and modern
            food safety create the purest dairy for your family.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 flex flex-col justify-between hover:border-[#990000] hover:shadow-md transition-all duration-300"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#29231F] mb-2 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#6F665C] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-[#E8DCC8]/60 flex items-center gap-1.5 text-[11px] font-semibold text-[#990000]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Certified Fresh</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
