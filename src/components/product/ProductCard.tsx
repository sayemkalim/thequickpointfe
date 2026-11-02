"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Plus, Minus, ShoppingBag, Check, MapPin, Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onOpenOutletModal?: () => void;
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
    <div className="group rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-3.5 sm:p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:border-[#990000]/60 relative">
      <div>
        {/* Image Container with Badges */}
        <Link href={`/shop/${product._id}`} className="block relative aspect-square rounded-xl overflow-hidden bg-[#F5EBD8]/60 mb-3.5">
          <Image
            src={resolveImage()}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover object-center group-hover:scale-106 transition-transform duration-500"
          />

          {/* Unit Badge (e.g. 500ml / 1L / 500g) */}
          {product.unit && (
            <div className="absolute top-2.5 left-2.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider bg-[#FFFCF5]/90 backdrop-blur-2xs text-[#29231F] px-2 py-0.5 rounded-full border border-[#E8DCC8] shadow-2xs">
                {product.unit}
              </span>
            </div>
          )}

          {/* Discount or Best Seller Badge */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1 items-end">
            {hasDiscount && (
              <span className="text-[10px] uppercase font-bold tracking-wider bg-[#990000] text-white px-2 py-0.5 rounded-full shadow-2xs">
                {discountPercent}% OFF
              </span>
            )}
            {product.is_best_seller && (
              <span className="text-[10px] uppercase font-semibold tracking-wider bg-[#29231F] text-[#FFF4B8] px-2 py-0.5 rounded-full shadow-2xs flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Favorite
              </span>
            )}
          </div>

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 bg-[#29231F]/40 backdrop-blur-2xs flex items-center justify-center p-2 text-center">
              <span className="bg-[#990000] text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                Out of Stock
              </span>
            </div>
          )}
        </Link>

        {/* Product Details */}
        <div className="space-y-1.5">
          {product.dairyCategory && (
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#990000]">
              {product.dairyCategory}
            </span>
          )}

          <Link href={`/shop/${product._id}`} className="block">
            <h3 className="font-serif font-bold text-base text-[#29231F] group-hover:text-[#990000] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          {product.small_description && (
            <p className="text-xs text-[#6F665C] line-clamp-2 leading-relaxed">
              {product.small_description}
            </p>
          )}
        </div>
      </div>

      {/* Pricing, Outlet Stock and CTA Button */}
      <div className="pt-3 mt-3 border-t border-[#E8DCC8]/70 space-y-3">
        {/* Price row */}
        <div className="flex items-baseline gap-2">
          <span className="font-serif font-bold text-lg text-[#29231F]">
            {formatPrice(hasDiscount ? discountedPrice : price)}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#6F665C] line-through">
              {formatPrice(price)}
            </span>
          )}
        </div>

        {/* Outlet stock status indicator */}
        <div className="text-[11px] flex items-center gap-1.5">
          {selectedOutlet ? (
            isOutOfStock ? (
              <span className="text-red-700 font-medium">
                Unavailable at {selectedOutlet.name}
              </span>
            ) : (
              <span className="text-emerald-800 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                Available at {selectedOutlet.name}
              </span>
            )
          ) : (
            <button
              onClick={(e) => {
                e.preventDefault();
                onOpenOutletModal?.();
              }}
              className="text-[#990000] hover:underline font-medium flex items-center gap-1 cursor-pointer"
            >
              <MapPin className="w-3 h-3" /> Select outlet for live stock
            </button>
          )}
        </div>

        {/* Action Button: Add to Cart or Quantity Stepper */}
        {inCartQty > 0 ? (
          <div className="flex items-center justify-between bg-[#FFF4B8] border border-[#E8DCC8] rounded-full p-1">
            <button
              onClick={handleDecrement}
              className="w-7.5 h-7.5 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center text-[#990000] hover:bg-white active:scale-95 transition-all cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-bold text-xs text-[#29231F] px-2">
              {inCartQty} in cart
            </span>
            <button
              onClick={handleIncrement}
              className="w-7.5 h-7.5 rounded-full bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] active:scale-95 transition-all cursor-pointer"
              aria-label="Increase quantity"
              disabled={isOutOfStock}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <Button
            variant="primary"
            className="w-full text-xs font-bold h-9.5 rounded-full shadow-2xs"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#FFF4B8]" />
                Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                Add to Bag
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
