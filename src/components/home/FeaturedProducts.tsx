"use client";

import React from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import ProductCard from "@/components/product/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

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

  // Strictly filter products where isDairy === true (Featured Dairy Essentials)
  // Reverse the array so the last response product appears first
  const products: Product[] =
    data?.data && Array.isArray(data.data)
      ? [...data.data].filter((p) => p.isDairy === true).reverse()
      : [];

  if (data && products.length === 0 && !isLoading) {
    return null;
  }

  return (
    <section className="pt-8 pb-4 sm:pt-14 sm:pb-6 bg-[#F6EBD9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex items-end justify-between mb-5 sm:mb-7">
          <div className="max-w-2xl">
            <h2 className="font-sans font-bold text-xl sm:text-3xl text-black tracking-tight">
              Featured Dairy Essentials
            </h2>
            <p className="text-[13px] sm:text-sm text-[#1A1A1A] mt-1 leading-relaxed">
              Handcrafted farm dairy fresh from local Bihar farms.
            </p>
          </div>
          <Link
            href="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#990000] hover:text-[#800000] uppercase tracking-wider transition-colors shrink-0"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Loading Skeletons */}
        {isLoading || !data ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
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
          /* 2-Column List Grid (2 per row on mobile/tablet, 4 on desktop) */
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onOpenOutletModal={onOpenOutletModal}
              />
            ))}
          </div>
        )}

        {/* Explore All Products Link */}
        <div className="mt-8 sm:mt-10 text-center">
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
