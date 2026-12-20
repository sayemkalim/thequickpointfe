"use client";

import React from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import ProductCard from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import SectionDivider from "@/components/common/SectionDivider";

interface BiharTreasuresProps {
  onOpenOutletModal?: () => void;
}

export default function BiharTreasures({ onOpenOutletModal }: BiharTreasuresProps) {
  const { selectedOutlet } = useOutletStore();
  const { data, isLoading } = useProducts({
    per_page: 24,
    outletId: selectedOutlet?._id || undefined,
  });

  // Strictly real products from API where isDairy === false and not Bihar Heritage - last in DB appears first
  const products: Product[] =
    data?.data && Array.isArray(data.data)
      ? [...data.data]
          .reverse()
          .filter((p) => p.isDairy === false && p.isBiharHeritage !== true)
      : [];

  // If no non-dairy products exist in the database, do not show dummy data
  if (data && products.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section className="pt-4 pb-8 sm:pt-6 sm:pb-14 bg-[#F6EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-8">
          <h2 className="font-sans font-bold text-2xl sm:text-4xl text-black tracking-tight">
            Treasures from Bihar&apos;s Soil
          </h2>
          <p className="text-[13px] sm:text-sm text-[#1A1A1A] mt-2 leading-relaxed font-medium">
            Authentic farm specialties available for PAN India Delivery
          </p>
          <SectionDivider className="mt-3" />
        </div>

        {/* Loading Skeletons */}
        {isLoading || !data ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-xl bg-[#FFFCF5] border border-[#E8DCC8] p-3 sm:p-3.5 space-y-3"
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
          /* Real Products Grid using standard ProductCard */
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onOpenOutletModal={onOpenOutletModal}
              />
            ))}
          </div>
        )}

        {/* Centered Explore All Link */}
        <div className="mt-8 sm:mt-12 text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white font-semibold text-xs uppercase tracking-wider transition-all duration-300 shadow-2xs hover:shadow-sm"
          >
            <span>Explore All Farm Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
