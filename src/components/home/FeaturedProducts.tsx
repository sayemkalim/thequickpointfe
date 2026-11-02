"use client";

import React from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useProducts } from "@/hooks/useDairyData";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

// Catalog fallback products matching backend schema
const FALLBACK_DAIRY_PRODUCTS: Product[] = [
  {
    _id: "prod_milk_1l",
    name: "Pure Fresh Whole Cow Milk",
    sku: "QP-MILK-1L",
    small_description: "Raw unpasteurized farm fresh cow milk with natural cream.",
    price: 70,
    discounted_price: 66,
    unit: "1 Litre",
    inventory: 150,
    available_inventory: 150,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg"],
    banner_image: "/images/milk.jpg",
  },
  {
    _id: "prod_milk_500ml",
    name: "Pure Fresh Whole Cow Milk (500ml)",
    sku: "QP-MILK-500ML",
    small_description: "Daily portion bottle of fresh farm milk.",
    price: 36,
    discounted_price: 34,
    unit: "500ml",
    inventory: 200,
    available_inventory: 200,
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
    small_description: "Thick natural dahi set traditionally in earthen pots.",
    price: 60,
    unit: "500g Clay Handi",
    inventory: 120,
    available_inventory: 120,
    isDairy: true,
    dairyCategory: "curd",
    images: ["/images/curd.jpg"],
    banner_image: "/images/curd.jpg",
  },
  {
    _id: "prod_paneer_250g",
    name: "Fresh Soft Malai Paneer",
    sku: "QP-PANEER-250G",
    small_description: "Melt-in-mouth cottage cheese crafted daily from cow milk.",
    price: 120,
    unit: "250g Pack",
    inventory: 100,
    available_inventory: 100,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  {
    _id: "prod_paneer_500g",
    name: "Fresh Soft Malai Paneer (500g)",
    sku: "QP-PANEER-500G",
    small_description: "Pure cow milk paneer block for family dining.",
    price: 230,
    unit: "500g Pack",
    inventory: 90,
    available_inventory: 90,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  {
    _id: "prod_gulab_jamun",
    name: "Desi Ghee Gulab Jamun",
    sku: "QP-JAMUN-500G",
    small_description: "Soft chenna dumplings fried in pure bilona desi ghee.",
    price: 220,
    unit: "500g Box (10 Pcs)",
    inventory: 50,
    available_inventory: 50,
    isDairy: true,
    dairyCategory: "sweets",
    images: ["/images/sweets.jpg"],
    banner_image: "/images/sweets.jpg",
  },
  {
    _id: "prod_rasgulla",
    name: "Authentic Chenna Rasgulla",
    sku: "QP-RASGULLA-500G",
    small_description: "Spongy cottage cheese balls soaked in light syrup.",
    price: 180,
    unit: "500g Box (8 Pcs)",
    inventory: 60,
    available_inventory: 60,
    isDairy: true,
    dairyCategory: "sweets",
    images: ["/images/sweets.jpg"],
    banner_image: "/images/sweets.jpg",
  },
];

interface FeaturedProductsProps {
  onOpenOutletModal: () => void;
}

export default function FeaturedProducts({
  onOpenOutletModal,
}: FeaturedProductsProps) {
  const { data, isLoading } = useProducts({ per_page: 8 });

  const products: Product[] =
    data?.data && Array.isArray(data.data) && data.data.length > 0
      ? data.data
      : FALLBACK_DAIRY_PRODUCTS;

  return (
    <section className="py-16 sm:py-24 bg-[#FFF4B8]/25 border-y border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header with Shop All Link */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#990000]">
              Daily Signatures
            </span>
            <h2 className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F] mt-2 tracking-tight">
              Featured Dairy Essentials
            </h2>
            <p className="text-xs sm:text-sm text-[#6F665C] mt-2 leading-relaxed">
              Hand-picked daily favorites reserved fresh at your chosen Bihar outlet.
            </p>
          </div>

          <Link href="/shop">
            <Button
              variant="outline"
              size="default"
              className="gap-2 font-bold text-xs border-[#29231F]"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-4 flex flex-col justify-between"
              >
                <div className="w-full aspect-square bg-[#E8DCC8]/40 rounded-xl" />
                <div className="space-y-2 pt-3">
                  <div className="h-4 bg-[#E8DCC8]/60 rounded-md w-3/4" />
                  <div className="h-3 bg-[#E8DCC8]/40 rounded-md w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.slice(0, 8).map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onOpenOutletModal={onOpenOutletModal}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
