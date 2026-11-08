"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

interface FeaturedProductsProps {
  onOpenOutletModal: () => void;
}

export default function FeaturedProducts({
  onOpenOutletModal,
}: FeaturedProductsProps) {
  const { selectedOutlet } = useOutletStore();
  const { data, isLoading } = useProducts({
    per_page: 24,
    outletId: selectedOutlet?._id || undefined,
  });
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);

  // Strictly filter products where isDairy === true (Featured Dairy Essentials)
  const products: Product[] =
    data?.data && Array.isArray(data.data)
      ? data.data.filter((p) => p.isDairy === true)
      : [];

  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  if (data && products.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section className="pt-8 pb-4 sm:pt-14 sm:pb-6 bg-[#F5EBD8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Header */}
        <div className="mb-5 sm:mb-7 max-w-2xl">
          <h2 className="font-sans font-bold text-xl sm:text-3xl text-black tracking-tight">
            Featured Dairy Essentials
          </h2>
          <p className="text-[13px] sm:text-sm text-[#1A1A1A] mt-1 leading-relaxed">
            Handcrafted farm dairy fresh from local Bihar farms.
          </p>
        </div>

        {/* Loading Skeletons */}
        {isLoading || !data ? (
          <div className="flex gap-3 sm:gap-4 overflow-hidden">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="basis-[48%] min-w-[155px] sm:basis-[36%] md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0 rounded-xl bg-[#FFFCF5] border border-[#E8DCC8] p-3 sm:p-3.5 space-y-3"
              >
                <Skeleton className="w-full aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
                <div className="flex justify-between items-center pt-2">
                  <Skeleton className="h-5 w-14 rounded" />
                  <Skeleton className="h-7 w-20 rounded-md" />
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
            className="w-full relative px-0 sm:px-0"
          >
            <CarouselContent className="-ml-2.5 sm:-ml-4 py-2">
              {products.map((product) => (
                <CarouselItem
                  key={product._id}
                  className="pl-2.5 sm:pl-4 basis-[48%] min-w-[155px] sm:basis-[36%] md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0"
                >
                  <ProductCard
                    product={product}
                    onOpenOutletModal={onOpenOutletModal}
                  />
                </CarouselItem>
              ))}

              {/* Final Slide: Explore Full Catalog Compact Card */}
              <CarouselItem className="pl-2.5 sm:pl-4 basis-[48%] min-w-[155px] sm:basis-[36%] md:basis-1/3 lg:basis-1/4 xl:basis-1/5 shrink-0 flex items-stretch">
                <div className="w-full rounded-2xl border border-dashed border-[#C5A88B] bg-[#FAF5ED] p-4 sm:p-5 flex flex-col items-center justify-center text-center space-y-2.5 shadow-2xs hover:border-[#990000] transition-colors">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] sm:text-[11px] uppercase font-semibold tracking-widest text-[#990000] block">
                      More Items
                    </span>
                    <h3 className="font-sans font-bold text-sm sm:text-lg text-black">
                      Full Catalog
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#1A1A1A] leading-tight line-clamp-2">
                      See all fresh milk, bilona ghee, curd & paneer.
                    </p>
                  </div>
                  <div className="pt-1">
                    <Link href="/shop">
                      <Button
                        variant="primary"
                        size="sm"
                        className="rounded-full px-3 sm:px-4 text-[10px] sm:text-[11px] font-semibold gap-1 h-7 sm:h-8"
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
      </div>
    </section>
  );
}
