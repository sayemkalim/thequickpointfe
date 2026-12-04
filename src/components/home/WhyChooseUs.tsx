"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    const container = sliderRef.current;
    if (!container) return;
    const itemWidth = container.clientWidth;
    if (itemWidth > 0) {
      const idx = Math.round(container.scrollLeft / itemWidth);
      setActiveIndex(Math.max(0, Math.min(idx, PILLARS.length - 1)));
    }
  };

  const scrollToSlide = (idx: number) => {
    const container = sliderRef.current;
    if (!container) return;
    const clamped = (idx + PILLARS.length) % PILLARS.length;
    container.scrollTo({
      left: clamped * container.clientWidth,
      behavior: "smooth",
    });
    setActiveIndex(clamped);
  };

  return (
    <section className="py-10 sm:py-16 bg-[#F6EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-14">
          <span className="text-[12px] font-bold uppercase tracking-[0.25em] text-[#990000] block mb-1.5">
            The Quick Point Standard
          </span>
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-black tracking-tight">
            जानिए क्या बनाता है हमें सबसे अलग!
          </h2>
          <SectionDivider className="mt-3" />
        </div>

        {/* Mobile / Tablet Slider */}
        <div className="lg:hidden relative">
          <div
            ref={sliderRef}
            onScroll={handleScroll}
            className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {PILLARS.map((pillar, idx) => (
              <div
                key={idx}
                className="w-full shrink-0 snap-center flex flex-col items-center text-center px-6"
              >
                <div className="w-36 h-32 flex items-center justify-center mb-3">
                  <Image
                    src={pillar.image}
                    alt={pillar.title}
                    width={160}
                    height={130}
                    className="max-h-full w-auto object-contain mix-blend-multiply"
                  />
                </div>

                <h3 className="font-serif font-bold text-lg text-[#800000] mb-2 leading-snug max-w-[260px]">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-[#443322] leading-relaxed max-w-[280px]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>

          {/* Left / Right Arrow Buttons */}
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Previous pillar"
            className="absolute left-0 top-14 w-8 h-8 rounded-full bg-[#FFFCF5]/90 border border-[#E8DCC8] text-[#990000] flex items-center justify-center shadow-xs hover:bg-[#FFF4B8] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Next pillar"
            className="absolute right-0 top-14 w-8 h-8 rounded-full bg-[#FFFCF5]/90 border border-[#E8DCC8] text-[#990000] flex items-center justify-center shadow-xs hover:bg-[#FFF4B8] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Dot Indicators */}
          <div className="flex items-center justify-center gap-2 mt-5">
            {PILLARS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx
                    ? "w-6 bg-[#990000]"
                    : "w-2 bg-[#C5A88B]/60 hover:bg-[#990000]/50"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop 5-Column Layout */}
        <div className="hidden lg:grid lg:grid-cols-5 gap-5">
          {PILLARS.map((pillar, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center text-center group"
            >
              <div className="w-36 h-32 flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-105">
                <Image
                  src={pillar.image}
                  alt={pillar.title}
                  width={160}
                  height={130}
                  className="max-h-full w-auto object-contain mix-blend-multiply"
                />
              </div>

              <h3 className="font-serif font-bold text-[17px] text-[#800000] mb-2 leading-snug max-w-[240px]">
                {pillar.title}
              </h3>
              <p className="text-[13px] text-[#443322] leading-relaxed max-w-[260px]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
