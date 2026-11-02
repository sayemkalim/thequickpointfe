"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useProducts } from "@/hooks/useDairyData";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ShoppingBag,
} from "lucide-react";

// Catalog fallback products matching backend schema
const FALLBACK_DAIRY_PRODUCTS: Product[] = [
  {
    _id: "prod_milk_1l",
    name: "Pure Fresh Whole Cow Milk",
    sku: "QP-MILK-1L",
    small_description: "Raw unpasteurized farm fresh cow milk with natural cream.",
    price: 70,
    discounted_price: 66,
    unit: "1 Litre Glass Bottle",
    inventory: 150,
    available_inventory: 150,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg"],
    banner_image: "/images/milk.jpg",
  },
  {
    _id: "prod_ghee_500g",
    name: "Traditional A2 Bilona Cow Ghee",
    sku: "QP-GHEE-500G",
    small_description: "Handcrafted via wooden bilona churning from cultured curd.",
    price: 950,
    discounted_price: 899,
    unit: "500g Jar",
    inventory: 80,
    available_inventory: 80,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "ghee",
    images: ["/images/ghee.jpg"],
    banner_image: "/images/ghee.jpg",
  },
  {
    _id: "prod_dahi_500g",
    name: "Clay-Set Probiotic Dahi (Curd)",
    sku: "QP-DAHI-500G",
    small_description: "Thick natural dahi set traditionally in terracotta earthen pots.",
    price: 85,
    discounted_price: 80,
    unit: "500g Clay Handi",
    inventory: 120,
    available_inventory: 120,
    isDairy: true,
    dairyCategory: "curd",
    images: ["/images/curd.jpg"],
    banner_image: "/images/curd.jpg",
  },
  {
    _id: "prod_paneer_500g",
    name: "Fresh Handcrafted Malai Paneer",
    sku: "QP-PANEER-500G",
    small_description: "Melt-in-mouth cottage cheese crafted daily from cow milk.",
    price: 240,
    discounted_price: 220,
    unit: "500g Fresh Pack",
    inventory: 90,
    available_inventory: 90,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  {
    _id: "prod_milk_500ml",
    name: "Pure Fresh Whole Cow Milk (500ml)",
    sku: "QP-MILK-500ML",
    small_description: "Daily portion bottle of unadulterated farm milk.",
    price: 36,
    discounted_price: 34,
    unit: "500ml Glass Bottle",
    inventory: 200,
    available_inventory: 200,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg"],
    banner_image: "/images/milk.jpg",
  },
  {
    _id: "prod_sweets_box",
    name: "Artisanal Chenna Sweets Box",
    sku: "QP-SWT-MIX",
    small_description: "Spongy rasgulla & gulab jamun in pure desi ghee.",
    price: 360,
    discounted_price: 320,
    unit: "500g Festive Box",
    inventory: 40,
    available_inventory: 40,
    isDairy: true,
    dairyCategory: "sweets",
    images: ["/images/sweets.jpg"],
    banner_image: "/images/sweets.jpg",
  },
  {
    _id: "prod_paneer_250g",
    name: "Fresh Soft Malai Paneer (250g)",
    sku: "QP-PANEER-250G",
    small_description: "Soft cottage cheese pressed with muslin cloth.",
    price: 125,
    unit: "250g Fresh Pack",
    inventory: 100,
    available_inventory: 100,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
];

interface FeaturedProductsProps {
  onOpenOutletModal: () => void;
}

export default function FeaturedProducts({
  onOpenOutletModal,
}: FeaturedProductsProps) {
  const { data, isLoading } = useProducts({ per_page: 8 });
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  const products: Product[] =
    data?.data && Array.isArray(data.data) && data.data.length > 0
      ? data.data
      : FALLBACK_DAIRY_PRODUCTS;

  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  return (
    <section className="py-14 sm:py-20 bg-[#FFF4B8]/20 border-y border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Title, Slider Navigation Controls, and View More Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] text-[10px] font-bold uppercase tracking-[0.2em] text-[#990000] mb-2 shadow-2xs">
              <Sparkles className="w-3 h-3 text-[#990000]" />
              <span>Daily Signatures</span>
            </div>
            <h2 className="font-serif font-medium text-2xl sm:text-3xl text-[#29231F] tracking-tight">
              Featured Dairy Essentials
            </h2>
            <p className="text-xs sm:text-sm text-[#6F665C] mt-1.5 leading-relaxed max-w-xl">
              Handcrafted farm dairy reserved in cold chillers at your chosen Bihar branch.
            </p>
          </div>

          {/* Right Action: View More Pill Button */}
          <div className="flex items-center gap-3">
            <Link href="/shop">
              <Button
                variant="outline"
                size="default"
                className="gap-2 font-semibold text-xs rounded-full px-5 h-9.5 border-[#E8DCC8] bg-[#FFFCF5] hover:border-[#990000] hover:text-[#990000] transition-all shadow-2xs"
              >
                <span>View More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>

            {/* Header Mini Prev/Next Buttons using Embla API */}
            <div className="hidden sm:flex items-center gap-1.5 pl-1">
              <button
                onClick={() => api?.scrollPrev()}
                disabled={!api?.canScrollPrev()}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:bg-[#990000] hover:text-white hover:border-[#990000] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => api?.scrollNext()}
                disabled={!api?.canScrollNext()}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-[#29231F] hover:bg-[#990000] hover:text-white hover:border-[#990000] disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-all cursor-pointer shadow-2xs"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Shadcn UI Carousel Slider with Navigation Buttons */}
        {isLoading ? (
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="basis-[70%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0 h-80 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-3 flex flex-col justify-between"
              >
                <div className="w-full aspect-square bg-[#F5EBD8]/60 rounded-xl" />
                <div className="space-y-2 pt-3">
                  <div className="h-3.5 bg-[#E8DCC8] rounded w-3/4" />
                  <div className="h-3 bg-[#E8DCC8]/60 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: false,
            }}
            className="w-full relative px-1 sm:px-0"
          >
            <CarouselContent className="-ml-3 sm:-ml-4 py-2">
              {products.map((product) => (
                <CarouselItem
                  key={product._id}
                  className="pl-3 sm:pl-4 basis-[68%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0"
                >
                  <ProductCard
                    product={product}
                    onOpenOutletModal={onOpenOutletModal}
                  />
                </CarouselItem>
              ))}

              {/* Final Slide: Explore Full Catalog Compact Card */}
              <CarouselItem className="pl-3 sm:pl-4 basis-[68%] sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0 flex items-stretch">
                <div className="w-full rounded-2xl border border-dashed border-[#C5A88B] bg-[#FAF5ED] p-5 flex flex-col items-center justify-center text-center space-y-3 shadow-2xs hover:border-[#990000] transition-colors">
                  <div className="w-11 h-11 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase font-semibold tracking-widest text-[#990000] block">
                      More Items
                    </span>
                    <h3 className="font-serif font-medium text-lg text-[#29231F]">
                      Full Catalog
                    </h3>
                    <p className="text-[11px] text-[#6F665C] leading-snug">
                      See all fresh milk, bilona ghee, curd & paneer.
                    </p>
                  </div>
                  <div className="pt-1">
                    <Link href="/shop">
                      <Button
                        variant="primary"
                        size="sm"
                        className="rounded-full px-4 text-[11px] font-semibold gap-1.5 h-8"
                      >
                        <span>View More</span>
                        <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </CarouselItem>
            </CarouselContent>

            {/* Official Shadcn Floating Carousel Buttons */}
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )}

        {/* Carousel Bottom Indicator & Centered "View All" CTA */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 pt-3 border-t border-[#E8DCC8]">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: Math.min(count, 8) }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => api?.scrollTo(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  current === idx
                    ? "w-7 bg-[#990000]"
                    : "w-2 bg-[#E8DCC8] hover:bg-[#990000]/50"
                }`}
              />
            ))}
          </div>

          <Link href="/shop">
            <Button
              variant="primary"
              size="default"
              className="gap-2 font-medium text-xs rounded-full px-6 py-2.5 shadow-2xs"
            >
              <span>View All Dairy Products</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
