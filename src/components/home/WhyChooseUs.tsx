import React from "react";
import { Flame, CookingPot, HeartHandshake, Users, ShieldCheck, CheckCircle2 } from "lucide-react";
import SectionDivider from "@/components/common/SectionDivider";

const PILLARS = [
  {
    num: "01",
    icon: Flame,
    title: "लकड़ी की धीमी आँच और असली सोंधापन",
    description:
      "हम गैस या बिजली के स्टोव का इस्तेमाल नहीं करते। हमारे सभी डेयरी उत्पाद पारंपरिक तरीके से लकड़ी की धीमी आँच पर पकाए जाते हैं, जिससे दूध की प्राकृतिक मिठास, पोषण और सोंधापन बरकरार रहता है।",
    badge: "पारंपरिक विधि",
  },
  {
    num: "02",
    icon: CookingPot,
    title: "मिट्टी के कुल्हड़ और मटके का असली स्वाद",
    description:
      "कुल्हड़ और मटके में जमा दही न केवल स्वाद में बेमिसाल होता है, बल्कि मिट्टी के प्राकृतिक गुण इसे मलाईदार और पाचन के लिए बेहद लाभकारी बनाते हैं।",
    badge: "देसी कुल्हड़ व मटका",
  },
  {
    num: "03",
    icon: HeartHandshake,
    title: "सीधे स्थानीय किसानों व पशुपालकों से ताज़ा दूध",
    description:
      "हम सीधे गाँव के उन किसानों व पशुपालकों से दूध खरीदते हैं जो अपने गाय-भैंसों की सेवा परिवार की तरह करते हैं। इससे आपको मिलते हैं 100% शुद्ध दूध से बने हमारे उत्पाद और पशुपालकों को सही दाम।",
    badge: "सीधा किसान से",
  },
  {
    num: "04",
    icon: Users,
    title: "गाँव की महिलाओं का सशक्तिकरण",
    description:
      "दही जमाने से लेकर पनीर और घी तैयार करने तक, हमारी उत्पादन प्रक्रिया में स्थानीय महिलाओं की मुख्य भूमिका है, जिससे उन्हें आत्मनिर्भर बनने का अवसर मिलता है।",
    badge: "महिला सशक्तिकरण",
  },
  {
    num: "05",
    icon: ShieldCheck,
    title: "शून्य मिलावट, 100% शुद्ध",
    description:
      "हमारा हर उत्पाद रोज़ाना सीमित मात्रा में ताज़ा तैयार किया जाता है, ताकि आप तक पहुँचे बिल्कुल ताज़ा और पोषक तत्वों से भरपूर असली देसी स्वाद।",
    badge: "100% शुद्धता की गारंटी",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-10 sm:py-16 bg-[#F6EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#990000] block mb-1.5">
            The Quick Point Standard
          </span>
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-black tracking-tight">
            जानिए क्या बनाता है हमें सबसे अलग!
          </h2>
          {/* <p className="mt-2 text-sm sm:text-base font-semibold text-[#800000]">
            जानिए क्या बनाता है हमें सबसे अलग!
          </p> */}
          <SectionDivider className="mt-3" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            const spanClass =
              idx < 3
                ? "lg:col-span-2"
                : "lg:col-span-3 md:last:col-span-2 lg:last:col-span-3 md:last:max-w-xl md:last:mx-auto md:last:w-full lg:last:max-w-none";

            return (
              <div
                key={idx}
                className={`${spanClass} rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 flex flex-col justify-between hover:border-[#990000]/60 hover:shadow-md transition-all duration-300 relative group`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] text-[#990000] flex items-center justify-center shadow-xs">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="font-sans font-bold text-xl text-[#C5A88B]">
                      {pillar.num}
                    </span>
                  </div>

                  <h3 className="font-sans font-bold text-base sm:text-lg text-black mb-2.5 leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#443322] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-[#E8DCC8]/60 flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#990000]">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                  <span>{pillar.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
