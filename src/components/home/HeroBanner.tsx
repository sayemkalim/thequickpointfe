"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useBanners } from "@/hooks/useDairyData";
import { Banner } from "@/types";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroBannerProps {
  onOpenOutletModal?: () => void;
}

interface NormalizedBanner extends Banner {
  _raw_url?: string;
}

function BannerSlide({ banner, index = 0 }: { banner: NormalizedBanner; index?: number }) {
  const primarySrc = banner.banner_url || banner.banner_image || "";
  const [imgSrc, setImgSrc] = useState<string>(primarySrc);
  const [errorCount, setErrorCount] = useState(0);

  useEffect(() => {
    const src = banner.banner_url || banner.banner_image || "";
    setImgSrc(src);
    setErrorCount(0);
  }, [banner.banner_url, banner.banner_image]);

  const handleError = () => {
    if (errorCount === 0 && banner._raw_url && banner._raw_url !== imgSrc) {
      setImgSrc(banner._raw_url);
      setErrorCount(1);
    }
  };

  if (!imgSrc) return null;

  return (
    <Link
      href={banner.link || "/shop"}
      className="group block relative w-full aspect-[1600/918] md:aspect-auto md:h-[90vh] rounded-xl sm:rounded-2xl md:rounded-none overflow-hidden border border-[#E8DCC8] md:border-0 shadow-xs bg-[#FFFCF5]"
    >
      <Image
        src={imgSrc}
        alt={banner.title || `QuickPoint Banner ${index + 1}`}
        fill
        priority={index === 0}
        unoptimized
        sizes="(max-width: 768px) 100vw, 100vw"
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.005]"
        onError={handleError}
      />
    </Link>
  );
}

export default function HeroBanner({ onOpenOutletModal }: HeroBannerProps) {
  const { data: apiData, isLoading, isPending } = useBanners();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Resolve active banners from API (supporting banner_url, banner_image & webp conversion)
  const banners: NormalizedBanner[] = useMemo(() => {
    if (apiData) {
      const bannerList = Array.isArray(apiData)
        ? apiData
        : Array.isArray((apiData as { data?: Banner[] }).data)
        ? (apiData as { data: Banner[] }).data
        : null;

      if (bannerList && bannerList.length > 0) {
        return bannerList
          .filter((b: Banner) => b.is_active !== false)
          .map((b: Banner, idx: number) => {
            const rawImg =
              b.banner_url ||
              b.banner_image ||
              (b as unknown as { image?: string }).image ||
              (b as unknown as { imageUrl?: string }).imageUrl ||
              (b as unknown as { bannerImage?: string }).bannerImage ||
              (b as unknown as { url?: string }).url ||
              "";

            let webpImg = rawImg;
            // Cloudinary URL: Convert to .webp format dynamically
            if (typeof webpImg === "string" && webpImg.includes("res.cloudinary.com")) {
              if (webpImg.match(/\.(jpg|jpeg|png)$/i)) {
                webpImg = webpImg.replace(/\.(jpg|jpeg|png)$/i, ".webp");
              }
            } else if (
              typeof webpImg === "string" &&
              webpImg.startsWith("/images/") &&
              webpImg.endsWith(".jpg")
            ) {
              webpImg = webpImg.replace(".jpg", ".webp");
            }

            // Compute target navigation link (product or shop)
            const targetLink =
              b.link ||
              (b.product ? `/shop/${b.product}` : null) ||
              (b.products && b.products.length > 0 ? `/shop/${b.products[0]}` : null) ||
              "/shop";

            return {
              ...b,
              banner_url: webpImg,
              banner_image: webpImg,
              _raw_url: rawImg,
              link: targetLink,
            };
          })
          .filter((b) => Boolean(b.banner_url));
      }
    }
    return [];
  }, [apiData]);

  // Sync carousel slide position & count (only needed if count > 1)
  useEffect(() => {
    if (!api) return;

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  // Autoplay slider every 4.5 seconds with pause on hover
  useEffect(() => {
    if (!api || isPaused || count <= 1 || banners.length <= 1) return;

    const timer = setInterval(() => {
      api.scrollNext();
    }, 4500);

    return () => clearInterval(timer);
  }, [api, isPaused, count, banners.length]);

  // Loading skeleton state: show skeleton while loading or before API data is available
  if (isLoading || isPending || !apiData) {
    return (
      <section className="relative w-full pt-2 pb-3 sm:pt-3 sm:pb-4 md:py-0 overflow-hidden">
        <div className="w-full px-3 sm:px-6 md:px-0">
          <Skeleton className="w-full aspect-[1600/918] md:aspect-auto md:h-[90vh] rounded-xl sm:rounded-2xl md:rounded-none bg-[#C2AC85] border border-[#BFA880]/50 md:border-0" />
        </div>
      </section>
    );
  }

  // If API has finished loading and genuinely returned 0 active banners, don't show empty block
  if (banners.length === 0) {
    return null;
  }

  // Single banner: no carousel, direct full-width render
  if (banners.length === 1) {
    return (
      <section className="relative w-full pt-2 pb-3 sm:pt-3 sm:pb-4 md:py-0 overflow-hidden">
        <div className="w-full px-3 sm:px-6 md:px-0">
          <BannerSlide banner={banners[0]} index={0} />
        </div>
      </section>
    );
  }

  // Multiple banners: render carousel
  return (
    <section
      className="relative w-full pt-2 pb-3 sm:pt-3 sm:pb-4 md:py-0 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full px-3 sm:px-6 md:px-0">
        <Carousel
          setApi={setApi}
          opts={{
            loop: true,
            align: "start",
          }}
          className="w-full relative group"
        >
          <CarouselContent className="-ml-0">
            {banners.map((banner, index) => (
              <CarouselItem
                key={banner._id || index}
                className="basis-full min-w-0 shrink-0 grow-0 pl-0 w-full"
              >
                <BannerSlide banner={banner} index={index} />
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Previous / Next Arrow Controls */}
          {count > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  api?.scrollPrev();
                }}
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full border border-[#E8DCC8]/80 bg-[#FFFCF5]/90 hover:bg-[#990000] hover:text-white hover:border-[#990000] text-[#29231F] flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-md cursor-pointer"
                aria-label="Previous banner"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  api?.scrollNext();
                }}
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-full border border-[#E8DCC8]/80 bg-[#FFFCF5]/90 hover:bg-[#990000] hover:text-white hover:border-[#990000] text-[#29231F] flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 shadow-md cursor-pointer"
                aria-label="Next banner"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </>
          )}

          {/* Carousel Slide Indicators / Dots */}
          {count > 1 && (
            <div className="absolute bottom-3 md:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-1.5 sm:gap-2">
              {Array.from({ length: count }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => api?.scrollTo(idx)}
                  className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer shadow-xs ${
                    current === idx
                      ? "w-6 sm:w-8 bg-[#990000]"
                      : "w-1.5 sm:w-2 bg-[#29231F]/30 hover:bg-[#29231F]/60"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </Carousel>
      </div>
    </section>
  );
}
