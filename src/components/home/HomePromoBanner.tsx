"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSecondBanner } from "@/hooks/useDairyData";
import { Banner } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

interface NormalizedBanner extends Banner {
  _raw_url?: string;
}

export default function HomePromoBanner() {
  const { data: apiData, isLoading, isPending } = useSecondBanner();

  // Resolve active second banner from /api/second-banner endpoint
  const banner: NormalizedBanner | null = useMemo(() => {
    if (!apiData) return null;

    let rawItem: Record<string, unknown> | null = null;
    if (Array.isArray(apiData)) {
      rawItem = ((apiData[0] as unknown) as Record<string, unknown>) || null;
    } else if (apiData && typeof apiData === "object") {
      const dataObj = (apiData as unknown) as Record<string, unknown>;
      if (Array.isArray(dataObj.data)) {
        rawItem = ((dataObj.data[0] as unknown) as Record<string, unknown>) || null;
      } else if (dataObj.data && typeof dataObj.data === "object") {
        rawItem = (dataObj.data as unknown) as Record<string, unknown>;
      } else {
        rawItem = dataObj;
      }
    }

    if (!rawItem || typeof rawItem !== "object") return null;

    const rawImg =
      (rawItem.banner_url as string) ||
      (rawItem.banner_image as string) ||
      (rawItem.image as string) ||
      (rawItem.imageUrl as string) ||
      (rawItem.bannerImage as string) ||
      (rawItem.url as string) ||
      "";

    if (!rawImg) return null;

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

    // Target navigation link: support populated product object or ID
    let targetLink = (rawItem.link as string) || "";
    if (!targetLink) {
      if (
        typeof rawItem.product === "object" &&
        rawItem.product !== null &&
        (rawItem.product as { _id?: string })._id
      ) {
        targetLink = `/shop/${(rawItem.product as { _id: string })._id}`;
      } else if (typeof rawItem.product === "string" && rawItem.product) {
        targetLink = `/shop/${rawItem.product}`;
      } else if (Array.isArray(rawItem.products) && rawItem.products.length > 0) {
        const firstProd = rawItem.products[0];
        targetLink =
          typeof firstProd === "object" &&
          firstProd !== null &&
          (firstProd as { _id?: string })._id
            ? `/shop/${(firstProd as { _id: string })._id}`
            : `/shop/${firstProd}`;
      } else {
        targetLink = "/shop";
      }
    }

    return {
      ...(rawItem as unknown as Banner),
      banner_url: webpImg,
      banner_image: webpImg,
      _raw_url: rawImg,
      link: targetLink,
    };
  }, [apiData]);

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

  // Loading skeleton state
  if (isLoading || isPending || !apiData) {
    return (
      <section className="py-4 sm:py-8 bg-[#F5EBD8]">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="w-full aspect-[16/7] rounded-2xl bg-[#DBC8AB] border border-[#D0BA98]/60" />
        </div>
      </section>
    );
  }

  // If no banner returned from /api/second-banner, do not display empty container
  if (!banner || !imgSrc) {
    return null;
  }

  return (
    <section className="py-4 sm:py-8 bg-[#F5EBD8]" aria-label="Featured Collection Second Banner">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={banner.link || "/shop"}
          className="group block relative w-full rounded-2xl overflow-hidden border border-[#E8DCC8] shadow-xs bg-[#FFFCF5] transition-all hover:shadow-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={banner.title || "QuickPoint Special Banner"}
            className="w-full h-auto block object-contain transition-transform duration-500 ease-out group-hover:scale-[1.005]"
            onError={handleError}
          />
        </Link>
      </div>
    </section>
  );
}
