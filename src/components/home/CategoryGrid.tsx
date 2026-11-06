"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, ShoppingBag } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";

const CATEGORIES = [
  {
    slug: "milk",
    name: "Pure Fresh Milk",
    subtitle: "Raw & Whole Cow Milk",
    image: "/images/milk.webp",
    badge: "Daily Fresh",
  },
  {
    slug: "ghee",
    name: "A2 Bilona Desi Ghee",
    subtitle: "Wooden Bilona Churned",
    image: "/images/ghee.webp",
    badge: "Aromatic Granular",
  },
  {
    slug: "curd",
    name: "Clay-Set Curd",
    subtitle: "Terracotta Matka Dahi",
    image: "/images/curd.webp",
    badge: "Live Culture",
  },
  {
    slug: "paneer",
    name: "Fresh Malai Paneer",
    subtitle: "Soft Hand-Pressed Chenna",
    image: "/images/paneer.webp",
    badge: "Zero Starch",
  },
  {
    slug: "sweets",
    name: "Dairy Delicacies",
    subtitle: "Pure Desi Ghee Mithai",
    image: "/images/sweets.webp",
    badge: "Artisanal",
  },
];

export default function CategoryGrid() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <section className="py-10 sm:py-20 bg-[#F5EBD8] border-b border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-12">
          <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.25em] text-[#990000] block mb-1">
            Artisanal Selection
          </span>
          <h2 className="font-serif font-normal text-2xl sm:text-4xl text-[#29231F] tracking-tight">
            Explore Handcrafted Categories
          </h2>
          <p className="text-[13px] sm:text-sm text-[#6F665C] mt-1.5 leading-relaxed max-w-lg mx-auto">
            Prepared exclusively from indigenous desi cow milk using age-old slow churn methods.
          </p>
        </div>

        {/* Shadcn Horizontal Category Slider */}
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            loop: false,
          }}
          className="w-full relative px-0"
        >
          <CarouselContent className="-ml-2.5 sm:-ml-4 py-2">
            {CATEGORIES.map((cat) => (
              <CarouselItem
                key={cat.slug}
                className="pl-2.5 sm:pl-4 basis-[46%] min-w-[150px] sm:basis-[32%] md:basis-1/4 lg:basis-1/5 shrink-0"
              >
                <Link
                  href={`/shop?category=${cat.slug}`}
                  className="group rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-2.5 sm:p-3.5 flex flex-col justify-between hover:shadow-md hover:border-[#990000]/60 transition-all duration-300 relative overflow-hidden h-full shadow-2xs block"
                >
                  {/* Image Frame */}
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#F5EBD8] mb-2.5 sm:mb-3">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 20vw"
                      className="object-cover object-center group-hover:scale-106 transition-transform duration-500"
                    />
                    <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 bg-[#FFFCF5]/90 backdrop-blur-2xs text-[#29231F] text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full border border-[#E8DCC8] shadow-2xs">
                      {cat.badge}
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="space-y-0.5 px-0.5 pb-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-serif font-medium text-xs sm:text-sm text-[#29231F] group-hover:text-[#990000] transition-colors line-clamp-1">
                        {cat.name}
                      </h3>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6F665C] group-hover:text-[#990000] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                    </div>
                    <p className="text-[12px] sm:text-[13px] text-[#6F665C] line-clamp-1">
                      {cat.subtitle}
                    </p>
                  </div>
                </Link>
              </CarouselItem>
            ))}

            {/* Final Slide: Explore Full Catalog */}
            <CarouselItem className="pl-2.5 sm:pl-4 basis-[46%] min-w-[150px] sm:basis-[32%] md:basis-1/4 lg:basis-1/5 shrink-0 flex items-stretch">
              <Link
                href="/shop"
                className="w-full rounded-3xl border border-dashed border-[#C5A88B] bg-[#FAF5ED] p-3 sm:p-4 flex flex-col items-center justify-center text-center space-y-2 hover:border-[#990000] transition-colors shadow-2xs group"
              >
                <div className="w-10 h-10 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000] group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-widest text-[#990000] block">
                    Catalog
                  </span>
                  <h3 className="font-serif font-medium text-xs sm:text-sm text-[#29231F]">
                    All Products
                  </h3>
                  <p className="text-[12px] text-[#6F665C] line-clamp-1">
                    Explore full range
                  </p>
                </div>
                <div className="pt-1 flex items-center gap-1 text-[12px] font-semibold text-[#990000]">
                  <span>View All</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </CarouselItem>
          </CarouselContent>

          {/* Floating Navigation Buttons */}
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>

        {/* Carousel Slide Indicators */}
        <div className="mt-5 flex items-center justify-center gap-1.5">
          {Array.from({ length: Math.min(count, 6) }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => api?.scrollTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                current === idx
                  ? "w-6 bg-[#990000]"
                  : "w-1.5 bg-[#E8DCC8] hover:bg-[#990000]/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
