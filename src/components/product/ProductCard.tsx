"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product, ProductVariant } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Plus, Minus, ShoppingBasket, Check, Truck, Store } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onOpenOutletModal?: () => void;
  compact?: boolean;
}

export default function ProductCard({
  product,
  onOpenOutletModal,
}: ProductCardProps) {
  const { items, addItem, updateQuantity } = useCartStore();
  const { selectedOutlet } = useOutletStore();
  const [justAdded, setJustAdded] = useState(false);

  // Variants & Options resolution
  const rawVariants: ProductVariant[] =
    product.variants && Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : [];

  const baseWeight =
    product.weight?.trim() ||
    product.unit?.trim() ||
    (product.weight_in_grams ? `${product.weight_in_grams}g` : "Standard");

  const resolveVariantWeight = (v: ProductVariant) => {
    if (v.weight?.trim()) return v.weight.trim();
    if (v.weight_in_grams) return `${v.weight_in_grams}g`;
    if (v.name && v.name.toLowerCase() !== product.name.toLowerCase()) return v.name.trim();
    return v.sku;
  };

  const baseAlreadyInVariants = rawVariants.some(
    (v) =>
      v.sku === product.sku ||
      (baseWeight && resolveVariantWeight(v).toLowerCase() === baseWeight.toLowerCase())
  );

  interface OptionItem {
    sku: string | null;
    weight: string;
    price: number;
    discountedPrice?: number | null;
    inventory?: number;
    isOutOfStock?: boolean;
    images?: string[];
  }

  const allOptions: OptionItem[] = [];

  if (!baseAlreadyInVariants) {
    allOptions.push({
      sku: null,
      weight: baseWeight,
      price: product.price,
      discountedPrice: product.discounted_price,
      inventory: product.available_inventory ?? product.inventory ?? 0,
      isOutOfStock: product.is_out_of_stock,
      images: product.images,
    });
  }

  rawVariants.forEach((v) => {
    allOptions.push({
      sku: v.sku,
      weight: resolveVariantWeight(v),
      price: v.price,
      discountedPrice: v.discounted_price,
      inventory: v.available_inventory ?? v.inventory ?? 99,
      isOutOfStock: v.is_out_of_stock,
      images: v.images,
    });
  });

  const [selectedVariantSku, setSelectedVariantSku] = useState<string | null>(
    allOptions[0]?.sku ?? null
  );

  const activeOption: OptionItem =
    allOptions.find((opt) => opt.sku === selectedVariantSku) ||
    allOptions[0] || {
      sku: null,
      weight: baseWeight,
      price: product.price,
      discountedPrice: product.discounted_price,
      inventory: product.available_inventory ?? product.inventory ?? 0,
      isOutOfStock: product.is_out_of_stock,
    };

  const activeVariantSku = activeOption.sku;

  // Cart item matching for active variant or base product
  const cartItem = items.find(
    (i) =>
      i.productId === product._id &&
      (i.variantSku || null) === (activeVariantSku || null)
  );
  const inCartQty = cartItem?.quantity || 0;

  // Resolve prices based on selected option
  const price = activeOption.price;
  const discountedPrice = activeOption.discountedPrice;
  const hasDiscount =
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice < price;

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - discountedPrice!) / price) * 100)
      : 0;

  const isProductDairy = Boolean(
    product.isDairy !== false &&
    (product as any).is_dairy !== false &&
    (product as any).isDairy !== "false" &&
    (product as any).is_dairy !== "false" &&
    !product.name?.toLowerCase().includes("chura") &&
    !product.name?.toLowerCase().includes("poha") &&
    !product.name?.toLowerCase().includes("makhana") &&
    !product.name?.toLowerCase().includes("sattu")
  );

  // Smart inventory resolution:
  // - Outlet stock: inventory at user's selected outlet (0 for regional non-dairy specialties)
  // - Central stock: central warehouse inventory (product.inventory)
  const outletStock = !isProductDairy
    ? 0
    : (activeOption.inventory ?? (product.available_inventory ?? 0));
  const centralStock = product.inventory ?? 99;

  // Business Protection Rule:
  // If an item has 0 stock at the selected outlet but is in Central Inventory,
  // DO NOT mark it out of stock! It is "Available for Home Delivery Only".
  const hasOutletStock = outletStock > 0;
  const isCentralOnly = !isProductDairy || Boolean(selectedOutlet && outletStock <= 0 && centralStock > 0);
  const isOutOfStock =
    (activeOption.isOutOfStock ?? product.is_out_of_stock) ||
    (outletStock <= 0 && centralStock <= 0);

  // Fallback image helper: Product card always uses banner_image as requested
  const resolveImage = () => {
    if (product.banner_image && (product.banner_image.startsWith("http") || product.banner_image.startsWith("/"))) {
      return product.banner_image;
    }
    if (product.images && product.images.length > 0 && (product.images[0].startsWith("http") || product.images[0].startsWith("/"))) {
      return product.images[0];
    }
    if (activeOption.images && activeOption.images.length > 0 && activeOption.images[0].startsWith("http")) {
      return activeOption.images[0];
    }
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes("chura") || nameLower.includes("poha")) return "/images/chura.jpg";
    if (nameLower.includes("makhana")) return "/images/sweets.webp";
    if (nameLower.includes("ghee")) return "/images/ghee.webp";
    if (nameLower.includes("paneer")) return "/images/paneer.webp";
    if (nameLower.includes("dahi") || nameLower.includes("curd")) return "/images/curd.webp";
    if (nameLower.includes("sweet") || nameLower.includes("jamun") || nameLower.includes("rasgulla")) return "/images/sweets.webp";
    return "/images/milk.webp";
  };

  const displayUnit = activeOption.weight || product.unit?.trim() || null;

  const displayCategory =
    (typeof product.category === "object" && product.category?.name
      ? product.category.name
      : product.dairyCategory) || null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedOutlet && onOpenOutletModal) {
      onOpenOutletModal();
      return;
    }

    addItem(product, 1, activeVariantSku, selectedOutlet?._id || null);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product._id, inCartQty + 1, activeVariantSku);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product._id, inCartQty - 1, activeVariantSku);
  };

  return (
    <div className="group rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-[#990000]/40 relative h-full">
      <div>
        {/* Minimal Image Container with Clean Badges */}
        <Link
          href={`/shop/${product._id}${activeVariantSku ? `?variant=${encodeURIComponent(activeVariantSku)}` : ""}`}
          className="block relative aspect-square rounded-lg overflow-hidden bg-[#fefbf3] border border-[#E8DCC8]/60 p-2 mb-2.5 sm:mb-3 flex items-center justify-center"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src={resolveImage()}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 20vw"
              className="object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>

          {/* Unit Badge (only if unit exists on product) */}
          {displayUnit && (
            <div className="absolute top-2 left-2 z-10">
              <span className="text-[10px] sm:text-[11px] font-extrabold tracking-wide bg-[#FAF5ED] text-black px-2 py-0.5 rounded-md border border-[#DECBB3] shadow-2xs">
                {displayUnit}
              </span>
            </div>
          )}

          {/* Smart Inventory Badge (Delivery Only vs In Stock) */}
          {isCentralOnly ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="text-[9px] sm:text-[10px] font-extrabold tracking-wide bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-300 shadow-2xs flex items-center gap-1">
                <Truck className="w-2.5 h-2.5" />
                <span>Home Delivery Only</span>
              </span>
            </div>
          ) : selectedOutlet && hasOutletStock ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="text-[9px] sm:text-[10px] font-extrabold tracking-wide bg-[#FAF5ED] text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-300 shadow-2xs flex items-center gap-1">
                <Store className="w-2.5 h-2.5" />
                <span>In Stock</span>
              </span>
            </div>
          ) : null}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#29231F]/50 backdrop-blur-2xs flex items-center justify-center p-2 text-center z-20">
              <span className="bg-[#990000] text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                Out of Stock
              </span>
            </div>
          )}
        </Link>

        {/* Minimal Product Title & Category */}
        <div className="space-y-1">
          {displayCategory && (
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#990000] block">
              {displayCategory}
            </span>
          )}

          <Link
            href={`/shop/${product._id}${activeVariantSku ? `?variant=${encodeURIComponent(activeVariantSku)}` : ""}`}
            className="block group-hover:text-[#990000] transition-colors"
          >
            <h3 className="font-sans font-extrabold text-sm sm:text-base text-black line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Smart Fulfillment Modes Indicator */}
          <div className="pt-0.5">
            {isCentralOnly ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800">
                <Truck className="w-3 h-3 text-emerald-700 shrink-0" />
                <span className="truncate">Available for Home Delivery Only</span>
              </span>
            ) : selectedOutlet && hasOutletStock ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#444444]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                <span className="truncate">In Stock at {selectedOutlet.name} — Pickup &amp; Delivery</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#666666]">
                <span className="inline-flex items-center gap-0.5">
                  <Truck className="w-2.5 h-2.5 text-emerald-700" /> Delivery
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5">
                  <Store className="w-2.5 h-2.5 text-[#8b1e1e]" /> Pickup
                </span>
              </span>
            )}
          </div>

          {/* Variant Selector Chips: Box mein Weight show ho */}
          {allOptions.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar mt-1.5">
              {allOptions.map((opt) => {
                const isSelected = activeVariantSku === opt.sku;
                return (
                  <button
                    key={opt.sku || "base"}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedVariantSku(opt.sku);
                    }}
                    className={`text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded-md border transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                      isSelected
                        ? "bg-[#990000] text-white border-[#990000] shadow-2xs"
                        : "bg-[#FFFCF5] text-black border-[#DECBB3] hover:border-black"
                    }`}
                  >
                    {opt.weight}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pricing and Animated Button */}
      <div className="pt-2.5 sm:pt-3 mt-2 sm:mt-2.5 border-t border-[#DECBB3] space-y-2.5">
        {/* Price Row: Clean Sans-serif Numbers with Discount % */}
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-sans font-black text-base sm:text-lg text-black tracking-tight">
            {formatPrice(hasDiscount ? discountedPrice : price)}
          </span>
          {hasDiscount && (
            <span className="font-sans text-xs text-[#444444] line-through font-bold">
              {formatPrice(price)}
            </span>
          )}
          {hasDiscount && discountPercent > 0 && (
            <span className="font-sans text-xs font-black text-[#990000]">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Stepper (Rectangular / Non-rounded) */}
        {inCartQty > 0 ? (
          <div className="w-full h-8 sm:h-9 rounded-md bg-[#FAF5ED] border border-[#DECBB3] p-0.5 sm:p-1 flex items-center justify-between shadow-2xs transition-all duration-200">
            {/* Minus Button: Square light button with subtle border */}
            <button
              type="button"
              onClick={handleDecrement}
              className="w-7 h-7 sm:w-7 sm:h-7 rounded-sm bg-[#FFFCF5] border border-[#DECBB3] flex items-center justify-center text-black hover:bg-[#FFF4B8] active:scale-90 transition-all cursor-pointer shrink-0 shadow-2xs"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5 text-black stroke-[3]" />
            </button>

            {/* Quantity Number */}
            <span className="font-sans font-black text-sm sm:text-base text-black select-none text-center grow">
              {inCartQty}
            </span>

            {/* Plus Button: Square solid brand red button */}
            <button
              type="button"
              onClick={handleIncrement}
              disabled={isOutOfStock}
              className="w-7 h-7 sm:w-7 sm:h-7 rounded-sm bg-[#990000] hover:bg-[#800000] text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer shrink-0 shadow-xs disabled:opacity-50"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5 text-white stroke-[3]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="group/btn relative w-full h-8 sm:h-9 rounded-md bg-[#990000] hover:bg-[#800000] text-white font-semibold text-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-xs transition-all duration-300 ease-out hover:shadow-md active:scale-[0.98] overflow-hidden cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {/* Animated shimmer beam on hover */}
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 ease-in-out pointer-events-none" />

            {justAdded ? (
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
}
