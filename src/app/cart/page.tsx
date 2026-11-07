"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/ui/button";
import CheckoutSteps from "@/components/cart/CheckoutSteps";
import {
  ShoppingBasket,
  Trash2,
  Plus,
  Minus,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Truck,
  Store,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    removeDairyItems,
    removeNonDairyItems,
    subtotal,
    totalItems,
  } = useCartStore();
  const { selectedOutlet } = useOutletStore();
  const { isAuthenticated } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [stockValidationError, setStockValidationError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const dairyItems = items.filter((item) => item.isDairy !== false);
  const nonDairyItems = items.filter((item) => item.isDairy === false);
  const hasDairy = dairyItems.length > 0;
  const hasNonDairy = nonDairyItems.length > 0;
  const isMixedCart = hasDairy && hasNonDairy;

  const cartSubtotal = mounted ? subtotal() : 0;
  const count = mounted ? totalItems() : 0;

  const handleProceedToCheckout = () => {
    setStockValidationError(null);

    if (items.length === 0) return;

    if (isMixedCart) {
      setStockValidationError(
        "Dairy products (Store Pickup) and Non-Dairy products (Home Delivery) cannot be ordered together. Please select one category."
      );
      return;
    }

    if (hasDairy && !selectedOutlet) {
      setStockValidationError("Please select a QuickPoint pickup outlet for your dairy items.");
      setIsOutletModalOpen(true);
      return;
    }

    if (hasDairy && selectedOutlet) {
      for (const item of dairyItems) {
        if (item.availableStock !== undefined && item.quantity > item.availableStock) {
          setStockValidationError(
            `Only ${item.availableStock} units of "${item.name}" are available at ${selectedOutlet.name}. Please adjust quantity.`
          );
          return;
        }
      }
    }

    if (!isAuthenticated) {
      router.push("/login?redirect=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-3 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3.5 sm:space-y-4">
          {/* Checkout Steps Progress Indicator */}
          <div className="py-1 flex items-center justify-center">
            <CheckoutSteps currentStep="bag" />
          </div>

          {/* Breadcrumb Only */}
          <nav className="text-[11px] sm:text-xs text-[#444444] flex items-center gap-1.5 font-medium">
            <Link href="/" className="hover:text-[#990000] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-black font-semibold">Cart</span>
          </nav>

          {!mounted ? (
            <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-8 max-w-md mx-auto h-52 animate-pulse" />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-8 sm:p-12 text-center space-y-4 max-w-md mx-auto shadow-2xs my-8">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] text-[#8b1e1e] flex items-center justify-center mx-auto shadow-2xs">
                <ShoppingBasket className="w-6 h-6 stroke-[2]" />
              </div>
              <h2 className="font-sans font-bold text-xl text-black">
                Your cart is empty
              </h2>
              <p className="text-xs text-[#1A1A1A] leading-relaxed">
                Explore our collection of pure cow milk, handcrafted A2 bilona ghee, probiotic dahi, and fresh malai paneer.
              </p>
              <div className="pt-2">
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="gap-2 font-semibold text-xs rounded-lg px-6 bg-[#990000] hover:bg-[#800000] text-white cursor-pointer">
                    Start Shopping
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
              {/* Left Column: Cart Items List */}
              <div className="lg:col-span-8 space-y-3 sm:space-y-3.5">
                {/* Fulfillment Status & Mixed Cart Warning */}
                {isMixedCart ? (
                  <div className="rounded-2xl border-2 border-[#8b1e1e] bg-amber-50 p-4 sm:p-5 space-y-3.5 shadow-xs">
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs mt-0.5">
                        <AlertTriangle className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-sans font-black text-sm sm:text-base text-black">
                          Dairy and Non-Dairy products cannot be ordered together
                        </h3>
                        <p className="text-xs text-black font-semibold leading-relaxed">
                          Your cart contains both cold-chain fresh dairy and ambient non-dairy items. Due to different fulfillment logistics, please order them separately:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                          <div className="p-2.5 rounded-xl bg-white border border-[#E8DCC8] flex items-center gap-2.5 shadow-2xs">
                            <div className="w-7 h-7 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                              <Store className="w-3.5 h-3.5 stroke-[2]" />
                            </div>
                            <span>
                              <strong>Fresh Dairy ({dairyItems.length})</strong>: Store Counter Pickup only
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-[#E8DCC8] flex items-center gap-2.5 shadow-2xs">
                            <div className="w-7 h-7 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                              <Truck className="w-3.5 h-3.5 stroke-[2]" />
                            </div>
                            <span>
                              <strong>Non-Dairy ({nonDairyItems.length})</strong>: Home Delivery only
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-[#E8DCC8] pt-3 flex flex-wrap items-center justify-between gap-2.5">
                      <span className="text-xs font-black text-black">
                        Choose which items to order now:
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={removeNonDairyItems}
                          className="rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-8 px-3.5 flex items-center gap-1.5"
                        >
                          <Store className="w-3.5 h-3.5" />
                          <span>Order Dairy Only (Pickup)</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={removeDairyItems}
                          className="rounded-full border-black text-black hover:bg-black/5 font-bold text-xs h-8 px-3.5 flex items-center gap-1.5"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Order Non-Dairy Only (Delivery)</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : !hasDairy && hasNonDairy ? (
                  /* Non-Dairy items only: Strictly Home Delivery (Free) */
                  <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                        <Truck className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-wider text-[#8b1e1e] block">
                          Fulfillment Method
                        </span>
                        <p className="font-sans font-bold text-sm sm:text-base text-black tracking-tight">
                          Home Delivery Only (Free Shipping)
                        </p>
                        <p className="text-xs text-[#555555] font-normal">
                          Non-dairy products are delivered directly to your doorstep across PAN India. Store takeaway is not available.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Dairy items: Strictly Store Counter Pickup */
                  <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                        <MapPin className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-wider text-[#8b1e1e] block">
                          Pickup Location (Fresh Dairy Counter)
                        </span>
                        <p className="font-sans font-bold text-sm sm:text-base text-black tracking-tight">
                          {selectedOutlet ? selectedOutlet.name : "No Outlet Selected"}
                        </p>
                        {selectedOutlet && (
                          <p className="text-xs text-[#555555] mt-0.5">
                            {selectedOutlet.address?.street ? `${selectedOutlet.address.street}, ` : ""}{selectedOutlet.address?.city}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsOutletModalOpen(true)}
                      className="text-xs font-semibold rounded-full h-8 px-4 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      {selectedOutlet ? "Change Outlet" : "Select Outlet"}
                    </Button>
                  </div>
                )}

                {stockValidationError && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3 shadow-2xs">
                    <div className="w-7 h-7 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                      <AlertTriangle className="w-3.5 h-3.5 stroke-[2]" />
                    </div>
                    <span>{stockValidationError}</span>
                  </div>
                )}

                {/* Items */}
                <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] divide-y divide-[#E8DCC8]/60 overflow-hidden shadow-2xs">
                  {items.map((item) => {
                    const itemUnitPrice =
                      item.discountedPrice !== null && item.discountedPrice !== undefined
                        ? item.discountedPrice
                        : item.price;
                    const itemTotalPrice = itemUnitPrice * item.quantity;
                    const hasDiscount =
                      item.discountedPrice !== null &&
                      item.discountedPrice !== undefined &&
                      item.discountedPrice < item.price;

                    return (
                      <div
                        key={`${item.productId}-${item.variantSku || "base"}`}
                        className="p-4 sm:p-5 flex items-start gap-4 sm:gap-5 relative group hover:bg-[#FAF5ED]/30 transition-colors"
                      >
                        {/* 1. Big Image on Left */}
                        <div className="relative w-28 sm:w-36 h-36 sm:h-44 rounded-2xl overflow-hidden bg-[#FAF5ED] shrink-0 border border-[#E8DCC8] flex items-center justify-center shadow-xs">
                          <Image
                            src={item.image || "/images/curd.webp"}
                            alt={item.name}
                            fill
                            sizes="(max-width: 640px) 112px, 144px"
                            unoptimized
                            className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>

                        {/* 2. Right: Content Details */}
                        <div className="grow min-w-0 flex flex-col justify-between self-stretch py-0.5">
                          <div>
                            {/* Top row: Title & Trash Button */}
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-sans font-bold text-base sm:text-lg text-black uppercase tracking-wide leading-tight">
                                {item.name}
                              </h3>

                              {/* Trash Button */}
                              <button
                                type="button"
                                onClick={() => removeItem(item.productId, item.variantSku)}
                                className="p-1.5 -mr-1 -mt-1 text-[#444444] hover:text-[#990000] transition-colors cursor-pointer rounded-lg hover:bg-[#990000]/10"
                                aria-label="Remove item"
                                title="Remove from Cart"
                              >
                                <Trash2 className="w-4.5 h-4.5 stroke-[1.8]" />
                              </button>
                            </div>

                            {/* Stepper Pill & Unit (Stepper Upar) */}
                            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
                              <div className="inline-flex items-center border border-[#E8DCC8] rounded-full bg-[#FAF5ED] p-0.5 sm:p-1 shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item.productId,
                                      item.quantity - 1,
                                      item.variantSku
                                    )
                                  }
                                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center text-black hover:bg-[#FFF4B8] transition-colors active:scale-95 cursor-pointer"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="font-sans font-bold text-xs sm:text-sm text-black w-7 sm:w-8 text-center select-none">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQuantity(
                                      item.productId,
                                      item.quantity + 1,
                                      item.variantSku
                                    )
                                  }
                                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] transition-colors shadow-xs active:scale-95 cursor-pointer"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              {item.unit && (
                                <span className="inline-block bg-[#FAF5ED] border border-[#E8DCC8] rounded-md px-2.5 py-1 text-xs font-semibold text-black">
                                  Weight: {item.unit}
                                </span>
                              )}
                            </div>

                            {/* Price Row (Uske Niche Price): SellingPrice OriginalPrice DiscountOff */}
                            <div className="flex items-baseline gap-2.5 mt-3 pt-1">
                              <span className="font-sans font-extrabold text-base sm:text-xl text-black tracking-tight">
                                {formatPrice(itemUnitPrice)}
                              </span>
                              {hasDiscount && (
                                <>
                                  <span className="line-through text-xs sm:text-sm text-[#444444] font-sans font-medium">
                                    {formatPrice(item.price)}
                                  </span>
                                  <span className="font-sans font-bold text-xs sm:text-sm text-[#C57600]">
                                    {formatPrice(item.price - itemUnitPrice)} Off
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="text-xs text-[#1A1A1A] hover:text-[#990000] hover:bg-[#990000]/10 rounded-lg px-2"
                  >
                    Clear All Items
                  </Button>
                </div>
              </div>

              {/* Right Column: Order Summary Box */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3.5 sm:p-4 space-y-3 shadow-2xs">
                  <h3 className="font-sans font-bold text-sm sm:text-base text-black pb-2.5 border-b border-[#E8DCC8] tracking-tight">
                    Order Summary
                  </h3>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>Items Subtotal ({count})</span>
                      <span className="font-sans font-bold text-xs sm:text-sm text-black">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>Store Pickup</span>
                      <span className="font-sans font-bold text-xs text-emerald-700 uppercase tracking-wider">
                        Free
                      </span>
                    </div>

                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>Taxes & Packaging</span>
                      <span className="font-sans font-medium text-xs text-black">Included</span>
                    </div>

                    <div className="pt-2.5 border-t border-[#E8DCC8] flex justify-between items-baseline">
                      <span className="font-sans font-bold text-sm sm:text-base text-black">
                        Total Due
                      </span>
                      <span className="font-sans font-extrabold text-xl sm:text-2xl text-black tracking-tight">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>
                  </div>

                  {/* Proceed to Checkout CTA */}
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3 bg-[#990000] hover:bg-[#800000] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer"
                    onClick={handleProceedToCheckout}
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  {/* Pickup Rules Note */}
                  <div className="p-3.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#1A1A1A] space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-black">
                      <div className="w-6 h-6 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                        <Clock className="w-3.5 h-3.5 stroke-[2]" />
                      </div>
                      <span>Counter Pickup Service</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#555555]">
                      Your order is freshly reserved at your selected outlet. Present your 6-digit OTP at the counter for instant pickup.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] flex items-center gap-3 text-xs text-[#1A1A1A] shadow-2xs">
                  <div className="w-7 h-7 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                    <ShieldCheck className="w-4 h-4 stroke-[2]" />
                  </div>
                  <span className="text-[11px] font-medium text-[#333333]">Secure Checkout with Cashfree UPI &amp; Cards</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />

      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </div>
  );
}
