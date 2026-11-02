import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

const CATEGORIES = [
  {
    slug: "milk",
    name: "Pure Fresh Milk",
    subtitle: "Raw & Pasteurized Whole Milk",
    image: "/images/milk.jpg",
    badge: "Daily Fresh",
  },
  {
    slug: "ghee",
    name: "A2 Bilona Desi Ghee",
    subtitle: "Traditional Wooden Churned",
    image: "/images/ghee.jpg",
    badge: "Aromatic & Granular",
  },
  {
    slug: "curd",
    name: "Clay-Set Curd (Dahi)",
    subtitle: "Probiotic Thick Earthen Dahi",
    image: "/images/curd.jpg",
    badge: "100% Natural Culture",
  },
  {
    slug: "paneer",
    name: "Fresh Malai Paneer",
    subtitle: "Soft Handcrafted Cottage Cheese",
    image: "/images/paneer.jpg",
    badge: "Super Soft & Fresh",
  },
  {
    slug: "sweets",
    name: "Artisanal Dairy Sweets",
    subtitle: "Pure Desi Ghee & Chenna Mithai",
    image: "/images/sweets.jpg",
    badge: "Bihar Specials",
  },
];

export default function CategoryGrid() {
  return (
    <section className="py-16 sm:py-24 bg-[#F5EBD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#990000]">
            Fresh From The Dairy
          </span>
          <h2 className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F] mt-2 tracking-tight">
            Explore Handcrafted Categories
          </h2>
          <p className="text-xs sm:text-sm text-[#6F665C] mt-2 leading-relaxed">
            Every creation is prepared with local Bihar milk, traditional slow-churn methods,
            and tested strictly for purity.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-3.5 sm:p-4 flex flex-col justify-between hover:shadow-md hover:border-[#990000] transition-all duration-300 relative overflow-hidden"
            >
              {/* Image Frame */}
              <div className="relative aspect-square rounded-xl overflow-hidden bg-[#F5EBD8] mb-3">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-cover object-center group-hover:scale-106 transition-transform duration-500"
                />
                <div className="absolute top-2.5 left-2.5 bg-[#FFF4B8]/95 backdrop-blur-2xs text-[#29231F] text-[9px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-[#E8DCC8]">
                  {cat.badge}
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-[#29231F] group-hover:text-[#990000] transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#6F665C] group-hover:text-[#990000] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                </div>
                <p className="text-[11px] text-[#6F665C] line-clamp-1">
                  {cat.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
