"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Plus, Minus, ShoppingBasket, Check, MapPin, ArrowRight } from "lucide-react";
import SectionDivider from "@/components/common/SectionDivider";

interface BiharProductItem {
  product: Product;
  hindiName: string;
  region: string;
  heritageTag: string;
  image: string;
}

const BIHAR_SOIL_PRODUCTS: BiharProductItem[] = [
  {
    product: {
      _id: "bihar-soil-katarni-chura",
      name: "Bhagalpuri Katarni Chura",
      sku: "BHR-CHURA-500G",
      small_description: "Aromatic GI-tagged Bhagalpuri Katarni flattened rice flakes, traditionally paired with earthen pot Dahi and Gur.",
      price: 65,
      discounted_price: 55,
      inventory: 50,
      unit: "500g",
      dairyCategory: "other",
      isDairy: false,
    },
    hindiName: "भागलपुरी कतरनी चूड़ा",
    region: "Bhagalpur GI Tagged",
    heritageTag: "Aromatic Flakes",
    image: "/images/chura.jpg",
  },
  {
    product: {
      _id: "6aede990406a00c72874224",
      name: "Mitti Handi Set Dahi",
      sku: "BHR-DAHI-HANDI",
      small_description: "Naturally cultured whole-milk curd set in traditional earthen clay pots from the riverbanks of Ganga.",
      price: 50,
      discounted_price: 49,
      inventory: 50,
      unit: "500g",
      dairyCategory: "curd",
      isDairy: true,
    },
    hindiName: "मिट्टी की हांडी दही",
    region: "Ganga Clay Pots",
    heritageTag: "Living Probiotics",
    image: "/images/curd.webp",
  },
  {
    product: {
      _id: "bihar-soil-bilona-ghee",
      name: "Champaran A2 Bilona Cow Ghee",
      sku: "BHR-GHEE-500ML",
      small_description: "Traditional wooden bilona churned A2 Desi cow cultured ghee, golden and granular.",
      price: 650,
      discounted_price: 599,
      inventory: 35,
      unit: "500ml",
      dairyCategory: "ghee",
      isDairy: true,
    },
    hindiName: "चंपारण देसी गाय बिलोना घी",
    region: "Pastoral Champaran",
    heritageTag: "Vedic Wooden Churn",
    image: "/images/ghee.webp",
  },
  {
    product: {
      _id: "bihar-soil-mithila-makhana",
      name: "Mithila Premium Phool Makhana",
      sku: "BHR-MAKHANA-250G",
      small_description: "Organic GI-tagged large fox nuts hand-popped from the pristine lotus wetlands of Mithilanchal.",
      price: 220,
      discounted_price: 195,
      inventory: 40,
      unit: "250g",
      dairyCategory: "other",
      isDairy: false,
    },
    hindiName: "मिथिला आर्गेनिक मखाना",
    region: "Mithilanchal GI Tag",
    heritageTag: "Lotus Wetlands",
    image: "/images/sweets.webp",
  },
];

interface BiharTreasuresProps {
  onOpenOutletModal?: () => void;
}

export default function BiharTreasures({ onOpenOutletModal }: BiharTreasuresProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const { selectedOutlet } = useOutletStore();
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleAddToCart = (product: Product) => {
    if (!selectedOutlet && onOpenOutletModal) {
      onOpenOutletModal();
      return;
    }

    addItem(product, 1, null, selectedOutlet?._id || null);
    setJustAddedId(product._id);
    setTimeout(() => setJustAddedId(null), 1200);
  };

  return (
    <section className="py-8 sm:py-14 bg-[#F5EBD8] border-b border-[#E8DCC8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header matching Explore Handcrafted Categories style */}
        <div className="text-center max-w-2xl mx-auto mb-5 sm:mb-8">
          <span className="text-xs sm:text-[13px] font-bold text-[#990000] block mb-1 tracking-normal">
            बिहार की मिट्टी के अनमोल उत्पाद
          </span>
          <h2 className="font-serif font-normal text-2xl sm:text-4xl text-[#29231F] tracking-tight">
            Treasures from Bihar&apos;s Soil
          </h2>
          <SectionDivider className="mt-2" />
        </div>

        {/* 4-Product Grid with Real E-Commerce Cards & Steppers */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {BIHAR_SOIL_PRODUCTS.map(({ product, hindiName, region, heritageTag, image }) => {
            const price = product.price;
            const discountedPrice = product.discounted_price;
            const hasDiscount =
              discountedPrice !== null &&
              discountedPrice !== undefined &&
              discountedPrice < price;
            const discountPercent = hasDiscount
              ? Math.round(((price - discountedPrice!) / price) * 100)
              : 0;

            const cartItem = items.find((i) => i.productId === product._id && !i.variantSku);
            const inCartQty = cartItem?.quantity || 0;
            const isJustAdded = justAddedId === product._id;

            return (
              <div
                key={product._id}
                className="group rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-[#990000]/40 relative h-full"
              >
                <div>
                  {/* Image Container with Badges */}
                  <div className="block relative aspect-square rounded-lg overflow-hidden bg-[#fefbf3] border border-[#E8DCC8]/60 p-2 mb-2.5 sm:mb-3 flex items-center justify-center">
                    <div className="relative w-full h-full flex items-center justify-center">
                      <Image
                        src={image}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 20vw"
                        className="object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    </div>

                    {/* Unit Badge (e.g. 500g / 500ml / 250g) */}
                    {product.unit && (
                      <div className="absolute top-2 left-2 z-10">
                        <span className="text-[10px] sm:text-[11px] font-bold tracking-wide bg-[#FAF5ED] text-[#29231F] px-2 py-0.5 rounded-md border border-[#E8DCC8] shadow-2xs">
                          {product.unit}
                        </span>
                      </div>
                    )}

                    {/* Heritage Tag on Top Right */}
                    <div className="absolute top-2 right-2 z-10">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider bg-[#990000] text-white px-2 py-0.5 rounded-md shadow-2xs">
                        {heritageTag}
                      </span>
                    </div>
                  </div>

                  {/* Title & Region */}
                  <div className="space-y-0.5 mb-2">
                    <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#990000]">
                      <MapPin className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{region}</span>
                    </div>

                    <h4 className="font-serif font-bold text-sm sm:text-base text-[#29231F] line-clamp-1 leading-snug">
                      {product.name}
                    </h4>

                    <p className="text-xs font-medium text-[#6F665C] truncate">
                      {hindiName}
                    </p>
                  </div>
                </div>

                {/* Pricing & Stepper / Add to Bag Button */}
                <div className="pt-2.5 sm:pt-3 mt-1 sm:mt-2 border-t border-[#E8DCC8]/60 space-y-2.5">
                  {/* Clean Sans-serif Price with Red % OFF */}
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="font-sans font-extrabold text-base sm:text-lg text-[#29231F] tracking-tight">
                      {formatPrice(hasDiscount ? discountedPrice : price)}
                    </span>
                    {hasDiscount && (
                      <span className="font-sans text-xs text-[#8C827A] line-through font-medium">
                        {formatPrice(price)}
                      </span>
                    )}
                    {hasDiscount && discountPercent > 0 && (
                      <span className="font-sans text-xs font-bold text-[#990000]">
                        {discountPercent}% OFF
                      </span>
                    )}
                  </div>

                  {/* Symmetrical Red Stepper or Add to Bag */}
                  {inCartQty > 0 ? (
                    <div className="flex items-center justify-between bg-[#990000] text-white rounded-lg px-1.5 h-8 sm:h-9 shadow-xs transition-all duration-200">
                      <button
                        type="button"
                        onClick={() => updateQuantity(product._id, inCartQty - 1)}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-white/15 hover:bg-white/25 active:scale-90 flex items-center justify-center text-white transition-all cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                      <span className="font-sans font-bold text-xs sm:text-[13px] text-white tracking-wide select-none">
                        {inCartQty} in bag
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product._id, inCartQty + 1)}
                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-white/15 hover:bg-white/25 active:scale-90 flex items-center justify-center text-white transition-all cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="group/btn relative w-full h-8 sm:h-9 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-medium text-[13px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all duration-300 ease-out hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] overflow-hidden cursor-pointer"
                    >
                      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-in-out pointer-events-none" />

                      {isJustAdded ? (
                        <span className="flex items-center gap-1.5 font-semibold text-[#FFF4B8] animate-in zoom-in-90 duration-200">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>Added</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 tracking-wide">
                          <ShoppingBasket className="w-3.5 h-3.5 transition-transform duration-300 group-hover/btn:scale-110 group-hover/btn:-rotate-6" />
                          <span>Add to Bag</span>
                        </span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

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