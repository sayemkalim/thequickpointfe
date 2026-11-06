"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Plus, Minus, ShoppingBasket, Check } from "lucide-react";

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

  // Cart item matching
  const cartItem = items.find((i) => i.productId === product._id && !i.variantSku);
  const inCartQty = cartItem?.quantity || 0;

  // Resolve prices
  const price = product.price;
  const discountedPrice = product.discounted_price;
  const hasDiscount =
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice < price;

  const discountPercent = hasDiscount
    ? Math.round(((price - discountedPrice!) / price) * 100)
    : 0;

  // Resolve inventory
  const stock = product.available_inventory ?? product.inventory ?? 0;
  const isOutOfStock = stock <= 0 || product.is_out_of_stock;

  // Fallback image helper based on category/name using modern WebP
  const resolveImage = () => {
    if (product.banner_image && product.banner_image.startsWith("http")) {
      return product.banner_image;
    }
    if (product.images && product.images.length > 0 && product.images[0].startsWith("http")) {
      return product.images[0];
    }
    if (product.banner_image && product.banner_image.endsWith(".webp")) {
      return product.banner_image;
    }
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes("ghee")) return "/images/ghee.webp";
    if (nameLower.includes("paneer")) return "/images/paneer.webp";
    if (nameLower.includes("dahi") || nameLower.includes("curd")) return "/images/curd.webp";
    if (nameLower.includes("sweet") || nameLower.includes("jamun") || nameLower.includes("rasgulla")) return "/images/sweets.webp";
    return "/images/milk.webp";
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!selectedOutlet && onOpenOutletModal) {
      onOpenOutletModal();
      return;
    }

    addItem(product, 1, null, selectedOutlet?._id || null);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product._id, inCartQty + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(product._id, inCartQty - 1);
  };

  return (
    <div className="group rounded-xl border border-[#E8DCC8] bg-[#FFFCF5] p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:border-[#990000]/40 hover:-translate-y-0.5 relative h-full">
      <div>
        {/* Minimal Image Container with Clean Badges */}
        <Link
          href={`/shop/${product._id}`}
          className="block relative aspect-square rounded-lg overflow-hidden bg-[#F5EBD8]/60 mb-2.5 sm:mb-3"
        >
          <Image
            src={resolveImage()}
            alt={product.name}
            fill
            unoptimized
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          />

          {/* Unit Badge (e.g. 500ml / 1L / 500g) */}
          {product.unit && (
            <div className="absolute top-2 left-2">
              <span className="text-[11px] sm:text-[12px] font-medium tracking-wide bg-[#FFFCF5]/95 backdrop-blur-xs text-[#29231F] px-2 py-0.5 rounded-md border border-[#E8DCC8] shadow-2xs">
                {product.unit}
              </span>
            </div>
          )}

          {/* Discount Badge */}
          {hasDiscount && (
            <div className="absolute top-2 right-2">
              <span className="text-[11px] sm:text-[12px] uppercase font-bold tracking-wider bg-[#990000] text-white px-2 py-0.5 rounded-md shadow-2xs">
                {discountPercent}% OFF
              </span>
            </div>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#29231F]/50 backdrop-blur-2xs flex items-center justify-center p-2 text-center">
              <span className="bg-[#990000] text-white text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm">
                Out of Stock
              </span>
            </div>
          )}
        </Link>

        {/* Minimal Product Title & Category */}
        <div className="space-y-0.5">
          {product.dairyCategory && (
            <span className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.18em] text-[#990000] block">
              {product.dairyCategory}
            </span>
          )}

          <Link href={`/shop/${product._id}`} className="block group-hover:text-[#990000] transition-colors">
            <h3 className="font-serif font-semibold text-xs sm:text-[17px] text-[#29231F] line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>
      </div>

      {/* Pricing and Animated Button */}
      <div className="pt-2.5 sm:pt-3 mt-2 sm:mt-2.5 border-t border-[#E8DCC8]/60 space-y-2">
        {/* Price Row */}
        <div className="flex items-baseline gap-1.5">
          <span className="font-serif font-bold text-sm sm:text-base text-[#29231F]">
            {formatPrice(hasDiscount ? discountedPrice : price)}
          </span>
          {hasDiscount && (
            <span className="text-[12px] sm:text-xs text-[#6F665C] line-through font-sans">
              {formatPrice(price)}
            </span>
          )}
        </div>

        {/* Action Button with Hover Animation and Less Border Radius */}
        {inCartQty > 0 ? (
          <div className="flex items-center justify-between bg-[#FFF4B8] border border-[#E8DCC8] rounded-lg p-1 h-8 sm:h-9">
            <button
              onClick={handleDecrement}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center text-[#990000] hover:bg-white active:scale-95 transition-all cursor-pointer shadow-2xs"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3 h-3 stroke-[2.2]" />
            </button>
            <span className="font-bold text-[13px] sm:text-xs text-[#29231F] px-2 font-mono">
              {inCartQty} in basket
            </span>
            <button
              onClick={handleIncrement}
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] active:scale-95 transition-all cursor-pointer shadow-2xs"
              aria-label="Increase quantity"
              disabled={isOutOfStock}
            >
              <Plus className="w-3 h-3 stroke-[2.2]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="group/btn relative w-full h-8 sm:h-9 rounded-lg bg-[#990000] hover:bg-[#800000] text-white font-medium text-[13px] sm:text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all duration-300 ease-out hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] overflow-hidden cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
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
                <span>Add to Basket</span>
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
