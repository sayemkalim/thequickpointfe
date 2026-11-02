"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Plus, Minus, ShoppingBag, Check, MapPin, ArrowRight } from "lucide-react";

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

  // Fallback image helper based on category/name
  const resolveImage = () => {
    if (product.banner_image && product.banner_image.startsWith("http")) {
      return product.banner_image;
    }
    if (product.images && product.images.length > 0 && product.images[0].startsWith("http")) {
      return product.images[0];
    }
    const nameLower = product.name.toLowerCase();
    if (nameLower.includes("ghee")) return "/images/ghee.jpg";
    if (nameLower.includes("paneer")) return "/images/paneer.jpg";
    if (nameLower.includes("dahi") || nameLower.includes("curd")) return "/images/curd.jpg";
    if (nameLower.includes("sweet") || nameLower.includes("jamun") || nameLower.includes("rasgulla")) return "/images/sweets.jpg";
    return "/images/milk.jpg";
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
    <div className="group rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-2 sm:p-3 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-[#990000]/60 relative h-full">
      <div>
        {/* Compact Image Container with Badges */}
        <Link
          href={`/shop/${product._id}`}
          className="block relative aspect-square rounded-xl overflow-hidden bg-[#F5EBD8]/60 mb-2 sm:mb-2.5"
        >
          <Image
            src={resolveImage()}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          {/* Unit Badge (e.g. 500ml / 1L / 500g) */}
          {product.unit && (
            <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2">
              <span className="text-[8px] sm:text-[9px] font-semibold uppercase tracking-wider bg-[#FFFCF5]/90 backdrop-blur-2xs text-[#29231F] px-1.5 py-0.5 rounded-full border border-[#E8DCC8] shadow-2xs">
                {product.unit}
              </span>
            </div>
          )}

          {/* Discount Badge */}
          <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 flex flex-col gap-1 items-end">
            {hasDiscount && (
              <span className="text-[8px] sm:text-[9px] uppercase font-bold tracking-wider bg-[#990000] text-white px-1.5 py-0.5 rounded-full shadow-2xs">
                {discountPercent}% OFF
              </span>
            )}
            {product.is_best_seller && (
              <span className="text-[8px] sm:text-[9px] uppercase font-semibold tracking-wider bg-[#29231F] text-[#FFF4B8] px-1.5 sm:px-2 py-0.5 rounded-full shadow-2xs">
                Best
              </span>
            )}
          </div>

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#29231F]/40 backdrop-blur-2xs flex items-center justify-center p-2 text-center">
              <span className="bg-[#990000] text-white text-[8px] sm:text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Out of Stock
              </span>
            </div>
          )}
        </Link>

        {/* Product Details */}
        <div className="space-y-0.5 sm:space-y-1">
          {product.dairyCategory && (
            <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.16em] text-[#990000] block">
              {product.dairyCategory}
            </span>
          )}

          <Link href={`/shop/${product._id}`} className="block group-hover:text-[#990000] transition-colors">
            <h3 className="font-serif font-medium text-[11px] sm:text-sm text-[#29231F] line-clamp-1 leading-snug">
              {product.name}
            </h3>
          </Link>

          {product.small_description && (
            <p className="text-[10px] sm:text-[11px] text-[#6F665C] line-clamp-1 leading-tight">
              {product.small_description}
            </p>
          )}
        </div>
      </div>

      {/* Pricing, Outlet Stock and CTA Button */}
      <div className="pt-2 sm:pt-2.5 mt-2 sm:mt-2.5 border-t border-[#E8DCC8]/70 space-y-1.5 sm:space-y-2">
        {/* Price row */}
        <div className="flex items-baseline justify-between gap-1">
          <div className="flex items-baseline gap-1 sm:gap-1.5">
            <span className="font-serif font-bold text-xs sm:text-base text-[#29231F]">
              {formatPrice(hasDiscount ? discountedPrice : price)}
            </span>
            {hasDiscount && (
              <span className="text-[9px] sm:text-[11px] text-[#6F665C] line-through font-mono">
                {formatPrice(price)}
              </span>
            )}
          </div>

          {/* Quick Navigate Link */}
          <Link
            href={`/shop/${product._id}`}
            className="text-[9px] sm:text-[10px] text-[#6F665C] hover:text-[#990000] flex items-center gap-0.5 font-medium transition-colors"
            title="View Product Details"
          >
            <span>Details</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </Link>
        </div>

        {/* Outlet stock status indicator */}
        <div className="text-[9px] sm:text-[10px] flex items-center gap-1">
          {selectedOutlet ? (
            isOutOfStock ? (
              <span className="text-red-700 font-medium truncate">
                Out of stock
              </span>
            ) : (
              <span className="text-emerald-800 font-medium flex items-center gap-1 truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block shrink-0" />
                <span className="truncate">In stock at branch</span>
              </span>
            )
          ) : (
            <button
              onClick={(e) => {
                e.preventDefault();
                onOpenOutletModal?.();
              }}
              className="text-[#990000] hover:underline font-medium flex items-center gap-0.5 cursor-pointer truncate"
            >
              <MapPin className="w-2.5 h-2.5 shrink-0" />
              <span className="truncate">Check branch stock</span>
            </button>
          )}
        </div>

        {/* Action Button: Add to Cart or Quantity Stepper */}
        {inCartQty > 0 ? (
          <div className="flex items-center justify-between bg-[#FFF4B8] border border-[#E8DCC8] rounded-full p-0.5">
            <button
              onClick={handleDecrement}
              className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center text-[#990000] hover:bg-white active:scale-95 transition-all cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
            <span className="font-bold text-[10px] sm:text-[11px] text-[#29231F] px-1">
              {inCartQty} in bag
            </span>
            <button
              onClick={handleIncrement}
              className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 rounded-full bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] active:scale-95 transition-all cursor-pointer"
              aria-label="Increase quantity"
              disabled={isOutOfStock}
            >
              <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </button>
          </div>
        ) : (
          <Button
            variant="primary"
            className="w-full text-[10px] sm:text-[11px] font-semibold h-7 sm:h-8 rounded-full shadow-2xs py-1"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {justAdded ? (
              <>
                <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#FFF4B8]" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                Add to Bag
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
