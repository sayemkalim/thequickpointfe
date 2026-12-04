import React from "react";
import Image from "next/image";
import SectionDivider from "@/components/common/SectionDivider";

const PILLARS = [
  {
    image: "/images/pillars/woodfire.png",
    title: "लकड़ी की धीमी आँच और असली सोंधापन",
    description:
      "हम गैस या बिजली के स्टोव का इस्तेमाल नहीं करते। हमारे सभी डेयरी उत्पाद पारंपरिक तरीके से लकड़ी की धीमी आँच पर पकाए जाते हैं, जिससे दूध की प्राकृतिक मिठास, पोषण और सोंधापन बरकरार रहता है।",
  },
  {
    image: "/images/pillars/matka.png",
    title: "मिट्टी के कुल्हड़ और मटके का असली स्वाद",
    description:
      "कुल्हड़ और मटके में जमा दही न केवल स्वाद में बेमिसाल होता है, बल्कि मिट्टी के प्राकृतिक गुण इसे मलाईदार और पाचन के लिए बेहद लाभकारी बनाते हैं।",
  },
  {
    image: "/images/pillars/farmers.png",
    title: "सीधे स्थानीय किसानों व पशुपालकों से ताज़ा दूध",
    description:
      "हम सीधे गाँव के उन किसानों व पशुपालकों से दूध खरीदते हैं जो अपने गाय-भैंसों की सेवा परिवार की तरह करते हैं। इससे आपको मिलते हैं 100% शुद्ध उत्पाद और पशुपालकों को सही दाम।",
  },
  {
    image: "/images/pillars/women.png",
    title: "गाँव की महिलाओं का सशक्तिकरण",
    description:
      "दही जमाने से लेकर पनीर और घी तैयार करने तक, हमारी उत्पादन प्रक्रिया में स्थानीय महिलाओं की मुख्य भूमिका है, जिससे उन्हें आत्मनिर्भर बनने का अवसर मिलता है।",
  },
  {
    image: "/images/pillars/purity.png",
    title: "शून्य मिलावट, 100% शुद्ध",
    description:
      "हमारा हर उत्पाद रोज़ाना सीमित मात्रा में ताज़ा तैयार किया जाता है, ताकि आप तक पहुँचे बिल्कुल ताज़ा और पोषक तत्वों से भरपूर असली देसी स्वाद।",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-10 sm:py-16 bg-[#F6EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#990000] block mb-1.5">
            The Quick Point Standard
          </span>
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-black tracking-tight">
            जानिए क्या बनाता है हमें सबसे अलग!
          </h2>
          <SectionDivider className="mt-3" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-7 lg:gap-5">
          {PILLARS.map((pillar, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center text-center group ${
                idx === PILLARS.length - 1
                  ? "sm:col-span-2 lg:col-span-1 sm:max-w-xs sm:mx-auto lg:max-w-none"
                  : ""
              }`}
            >
              <div className="w-32 h-28 sm:w-36 sm:h-32 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105">
                <Image
                  src={pillar.image}
                  alt={pillar.title}
                  width={160}
                  height={130}
                  className="max-h-full w-auto object-contain mix-blend-multiply"
                />
              </div>

              <h3 className="font-serif font-bold text-base sm:text-[17px] text-[#800000] mb-2 leading-snug max-w-[240px]">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#443322] leading-relaxed max-w-[260px]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
