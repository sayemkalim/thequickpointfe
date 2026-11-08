"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useBanners } from "@/hooks/useDairyData";
import { Banner } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface NormalizedBanner extends Banner {
  _raw_url?: string;
}

export default function HomePromoBanner() {
  const { data: apiData, isLoading, isPending } = useBanners();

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
          .map((b: Banner) => {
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

            // Target navigation link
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

  // Use the banner from API: if multiple banners exist, pick index 1 (or 0 if only 1 exists)
  const banner = useMemo(() => {
    if (banners.length === 0) return null;
    return banners.length > 1 ? banners[1] : banners[0];
  }, [banners]);

  const primarySrc = banner?.banner_url || banner?.banner_image || "";
  const [imgSrc, setImgSrc] = useState<string>(primarySrc);
  const [errorCount, setErrorCount] = useState(0);

  useEffect(() => {
    if (banner) {
      setImgSrc(banner.banner_url || banner.banner_image || "");
      setErrorCount(0);
    }
  }, [banner]);

  const handleError = () => {
    if (errorCount === 0 && banner?._raw_url && banner._raw_url !== imgSrc) {
      setImgSrc(banner._raw_url);
      setErrorCount(1);
    }
  };

  // Loading skeleton
  if (isLoading || isPending || !apiData) {
    return (
      <section className="py-4 sm:py-8 bg-[#F5EBD8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="w-full aspect-[1600/918] sm:aspect-[1600/650] md:aspect-[1600/500] rounded-2xl bg-[#DBC8AB] border border-[#D0BA98]/60" />
        </div>
      </section>
    );
  }

  // If no banners from API, do not display empty section
  if (!banner || !imgSrc) {
    return null;
  }

  return (
    <section className="py-4 sm:py-8 bg-[#F5EBD8]" aria-label="Featured Farm Collection Banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={banner.link || "/shop"}
          className="group block relative w-full aspect-[1600/918] sm:aspect-[1600/650] md:aspect-[1600/500] rounded-2xl overflow-hidden border border-[#E8DCC8] shadow-xs bg-[#FFFCF5]"
        >
          <Image
            src={imgSrc}
            alt={banner.title || "QuickPoint Special"}
            fill
            unoptimized
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.008]"
            onError={handleError}
          />
        </Link>
      </div>
    </section>
  );
}

