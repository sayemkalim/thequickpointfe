"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useCartStore, resolveProductAvailability } from "@/store/useCartStore";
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
  const { items, addItem, updateQuantity, setFulfillmentType } = useCartStore();
  const { selectedOutlet, outletInventoryMap } = useOutletStore();
  const [justAdded, setJustAdded] = useState(false);

  // Base Product Properties (Card strictly displays the Base Product)
  const baseWeight =
    product.weight?.trim() ||
    product.unit?.trim() ||
    (product.weight_in_grams ? `${product.weight_in_grams}g` : null);

  const price = product.price;
  const discountedPrice = product.discounted_price;
  const hasDiscount =
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice < price;

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - discountedPrice!) / price) * 100)
      : 0;

  // Cart item matching for the base product
  const cartItem = items.find(
    (i) =>
      i.productId === product._id &&
      (!i.variantSku || i.variantSku === product.sku)
  );
  const inCartQty = cartItem?.quantity || 0;

  // Smart inventory & badging resolution matrix for Base Product based on selected outlet.
  // We pass a base-variant object (same as product detail page) so available_inventory is
  // checked before the raw inventory field for non-dairy central-warehouse items.
  const baseVariant = {
    sku: null as null,
    inventory: product.available_inventory ?? product.inventory ?? 0,
    available_inventory: product.available_inventory,
    isOutOfStock: product.is_out_of_stock,
  };
  const availability = resolveProductAvailability(
    product,
    baseVariant,
    selectedOutlet?._id,
    outletInventoryMap
  );
  const isOutOfStock = !availability.isOrderable;

  const maxStock = availability.isDairy
    ? availability.outletStock
    : availability.outletStock > 0
    ? availability.outletStock
    : availability.centralStock > 0
    ? availability.centralStock
    : 0;

  const isMaxStockReached = !isOutOfStock && maxStock > 0 && inCartQty >= maxStock;

  // Fallback image helper: Product card always uses banner_image as requested
  const resolveImage = () => {
    if (product.banner_image && (product.banner_image.startsWith("http") || product.banner_image.startsWith("/"))) {
      return product.banner_image;
    }
    if (product.images && product.images.length > 0 && (product.images[0].startsWith("http") || product.images[0].startsWith("/"))) {
      return product.images[0];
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

  const displayUnit = baseWeight || product.unit?.trim() || null;

  const displayCategory =
    (typeof product.category === "object" && product.category?.name
      ? product.category.name
      : product.dairyCategory) || null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!availability.isOrderable) return;

    if (availability.isDairy && !selectedOutlet && onOpenOutletModal) {
      onOpenOutletModal();
      return;
    }

    // On Add to Cart / Buy Now: sets fulfillment mode to "pickup"
    if (availability.isDairy) {
      setFulfillmentType("pickup");
    }

    addItem(product, 1, null, selectedOutlet?._id || null);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!availability.isOrderable || isMaxStockReached) return;
    updateQuantity(product._id, inCartQty + 1, null);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product._id, inCartQty - 1, null);
  };

  return (
    <div className="group rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-[#990000]/40 relative h-full">
      <div>
        {/* Minimal Image Container with Clean Badges */}
        <Link
          href={`/shop/${product._id}`}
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
        </Link>

        {/* Minimal Product Title & Category */}
        <div className="space-y-1">
          {displayCategory && (
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#990000] block">
              {displayCategory}
            </span>
          )}

          <Link
            href={`/shop/${product._id}`}
            className="block group-hover:text-[#990000] transition-colors"
          >
            <h3 className="font-sans font-extrabold text-sm sm:text-base text-black line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Fulfillment Badges */}
          {availability.isDairy ? (
            <div className="pt-0.5">
              <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold tracking-tight bg-amber-50 text-amber-900 px-2 py-0.5 rounded-md border border-amber-200 shadow-2xs">
                <Store className="w-3 h-3 text-amber-700 shrink-0" />
                <span>Store Takeaway Only</span>
              </span>
            </div>
          ) : availability.badgeType === "nondairy_both" ? (
            <div className="pt-0.5">
              <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold tracking-tight bg-emerald-50 text-emerald-900 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">
                <Store className="w-3 h-3 text-emerald-700 shrink-0" />
                <span>Takeaway & PAN India Delivery</span>
              </span>
            </div>
          ) : availability.badgeColor === "blue" ? (
            <div className="pt-0.5">
              <span className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10px] font-bold tracking-tight bg-sky-50 text-sky-900 px-2 py-0.5 rounded-md border border-sky-200 shadow-2xs">
                <Truck className="w-3 h-3 text-sky-700 shrink-0" />
                <span>PAN India Delivery</span>
              </span>
            </div>
          ) : null}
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
        {inCartQty > 0 && !isOutOfStock ? (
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
              disabled={isOutOfStock || isMaxStockReached}
              className="w-7 h-7 sm:w-7 sm:h-7 rounded-sm bg-[#990000] hover:bg-[#800000] text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer shrink-0 shadow-xs disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:hover:bg-neutral-300"
              aria-label="Increase quantity"
              title={isMaxStockReached ? `Maximum available stock (${maxStock}) reached` : "Increase quantity"}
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
            ) : isOutOfStock ? (
              <span className="flex items-center gap-1.5 tracking-wide text-white/90">
                <span>{availability.badgeText || "Out of Stock"}</span>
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
