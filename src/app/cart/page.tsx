"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import {
  useCartStore,
  isItemUnavailableForTakeaway,
  isDairyItem,
  isCartItemOutOfStock,
} from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice, cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import CheckoutSteps from "@/components/cart/CheckoutSteps";
import CouponSection from "@/components/checkout/CouponSection";
import LoginModal from "@/components/auth/LoginModal";
import CashbackTermsModal from "@/components/reward/CashbackTermsModal";
import { calculateCouponDiscount } from "@/types/coupon";
import { CartItem } from "@/types";
import { outletApi } from "@/lib/api/endpoints";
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
  Bookmark,
  CheckCircle2,
  TicketPercent,
  XCircle,
  Lock,
  AlertCircle,
  Coins,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    savedItems = [],
    updateQuantity,
    removeItem,
    clearCart,
    saveItemsForLater,
    restoreSavedItem,
    removeSavedItem,
    subtotal,
    totalItems,
    fulfillmentType,
    setFulfillmentType,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    outOfStockItemIds = [],
  } = useCartStore();
  const {
    selectedOutlet,
    outletInventoryMap,
    isInventoryLoaded,
    loadOutletInventory,
    setOutlet,
  } = useOutletStore();
  const { isAuthenticated } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCashbackTermsOpen, setIsCashbackTermsOpen] = useState(false);
  const [stockValidationError, setStockValidationError] = useState<string | null>(null);
  const [activeOrderTab, setActiveOrderTab] = useState<"takeaway" | "delivery">("takeaway");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch default outlet & live inventory immediately on cart page mount
  useEffect(() => {
    let isCancelled = false;
    if (!selectedOutlet) {
      outletApi
        .getAllOutlets()
        .then((res) => {
          if (!isCancelled && res.success && res.data && res.data.length > 0) {
            setOutlet(res.data[0]);
            loadOutletInventory(res.data[0]._id);
          }
        })
        .catch(() => {});
    } else if (selectedOutlet?._id) {
      loadOutletInventory(selectedOutlet._id);
    }
    return () => {
      isCancelled = true;
    };
  }, [selectedOutlet, setOutlet, loadOutletInventory]);

  const dairyItems = items.filter(isDairyItem);
  const nonDairyItems = items.filter((item) => !isDairyItem(item));
  const hasDairy = dairyItems.length > 0;
  const hasNonDairy = nonDairyItems.length > 0;

  // Helper to check if an item is unavailable for takeaway at the current outlet
  const checkUnavailableForTakeaway = (item: CartItem) => {
    return isItemUnavailableForTakeaway(
      item,
      outletInventoryMap,
      isInventoryLoaded,
      Boolean(selectedOutlet)
    );
  };

  // Non-dairy items that have 0 outlet stock (warehouse PAN delivery only)
  const homeDeliveryOnlyItems = items.filter(
    (item) => !isDairyItem(item) && checkUnavailableForTakeaway(item)
  );
  // Items that can be taken away at this outlet (dairy in stock + non-dairy with outlet stock)
  const takeawayAvailableItems = items.filter(
    (item) => !checkUnavailableForTakeaway(item)
  );

  const outOfStockPickupItems = items.filter(checkUnavailableForTakeaway);
  const hasUnavailablePickupItems = outOfStockPickupItems.length > 0;

  // CONFLICT: Dairy items (strictly takeaway) AND Home Delivery Only items exist in the same cart
  const isFulfillmentConflict = hasDairy && homeDeliveryOnlyItems.length > 0;

  // Evaluate out-of-stock items according to their effective fulfillment mode:
  // In a split fulfillment scenario, non-dairy items are fulfilled via Home Delivery (central warehouse)
  // while dairy items are fulfilled via Store Takeaway.
  const outOfStockItems = items.filter((item) => {
    const itemFulfillment = isFulfillmentConflict && !isDairyItem(item) ? "delivery" : fulfillmentType;
    return isCartItemOutOfStock(
      item,
      outOfStockItemIds,
      itemFulfillment,
      outletInventoryMap,
      isInventoryLoaded,
      Boolean(selectedOutlet)
    );
  });
  const hasAnyOutOfStock = outOfStockItems.length > 0;

  const takeawaySubtotal = takeawayAvailableItems.reduce((sum, item) => {
    const price = item.discountedPrice ?? item.price;
    return sum + price * item.quantity;
  }, 0);

  const homeDeliverySubtotal = homeDeliveryOnlyItems.reduce((sum, item) => {
    const price = item.discountedPrice ?? item.price;
    return sum + price * item.quantity;
  }, 0);

  // Dairy products are strictly Store Takeaway (never Home Delivery)
  useEffect(() => {
    if (isFulfillmentConflict) {
      if (fulfillmentType !== "pickup") {
        setFulfillmentType("pickup");
      }
      if (activeOrderTab === "takeaway" && takeawayAvailableItems.length === 0 && homeDeliveryOnlyItems.length > 0) {
        setActiveOrderTab("delivery");
      } else if (activeOrderTab === "delivery" && homeDeliveryOnlyItems.length === 0 && takeawayAvailableItems.length > 0) {
        setActiveOrderTab("takeaway");
      }
    } else if (hasDairy && fulfillmentType !== "pickup") {
      setFulfillmentType("pickup");
    } else if (!hasDairy && hasUnavailablePickupItems && fulfillmentType === "pickup") {
      setFulfillmentType("delivery");
    }
  }, [
    hasDairy,
    hasUnavailablePickupItems,
    isFulfillmentConflict,
    fulfillmentType,
    setFulfillmentType,
    activeOrderTab,
    takeawayAvailableItems.length,
    homeDeliveryOnlyItems.length,
  ]);

  const cartSubtotal = mounted ? subtotal() : 0;
  const count = mounted ? totalItems() : 0;
  const couponDiscount = mounted ? calculateCouponDiscount(appliedCoupon, cartSubtotal) : 0;
  const finalCartTotal = Math.max(0, cartSubtotal - couponDiscount);

  // Active tab conflict metrics
  const activeConflictSubtotal = activeOrderTab === "takeaway" ? takeawaySubtotal : homeDeliverySubtotal;
  const activeConflictCount =
    activeOrderTab === "takeaway"
      ? takeawayAvailableItems.reduce((acc, i) => acc + i.quantity, 0)
      : homeDeliveryOnlyItems.reduce((acc, i) => acc + i.quantity, 0);
  const activeConflictCouponDiscount = mounted ? calculateCouponDiscount(appliedCoupon, activeConflictSubtotal) : 0;
  const activeConflictTotal = Math.max(0, activeConflictSubtotal - activeConflictCouponDiscount);

  const handleCheckoutTakeaway = () => {
    setStockValidationError(null);
    const hasTakeawayOos = takeawayAvailableItems.some((item) =>
      isCartItemOutOfStock(
        item,
        outOfStockItemIds,
        "pickup",
        outletInventoryMap,
        isInventoryLoaded,
        Boolean(selectedOutlet)
      )
    );
    if (hasTakeawayOos) {
      setStockValidationError("Some takeaway items in your cart are OUT OF STOCK. Please remove them before proceeding.");
      return;
    }
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    if (!selectedOutlet) {
      setStockValidationError("Please select a QuickPoint store for counter takeaway.");
      setIsOutletModalOpen(true);
      return;
    }
    // Save home-delivery-only items for next order
    saveItemsForLater((item) => !isDairyItem(item) && checkUnavailableForTakeaway(item));
    setFulfillmentType("pickup");
    router.push("/checkout");
  };

  const handleCheckoutHomeDelivery = () => {
    setStockValidationError(null);
    const hasDeliveryOos = homeDeliveryOnlyItems.some((item) =>
      isCartItemOutOfStock(
        item,
        outOfStockItemIds,
        "delivery",
        outletInventoryMap,
        isInventoryLoaded,
        Boolean(selectedOutlet)
      )
    );
    if (hasDeliveryOos) {
      setStockValidationError("Some home delivery items in your cart are OUT OF STOCK. Please remove them before proceeding.");
      return;
    }
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    // Save dairy items for next order
    saveItemsForLater(isDairyItem);
    setFulfillmentType("delivery");
    router.push("/checkout");
  };

  const handleProceedToCheckout = () => {
    setStockValidationError(null);

    if (items.length === 0) return;

    if (hasAnyOutOfStock) {
      setStockValidationError("One or more items in your cart are OUT OF STOCK. Please remove them before proceeding to checkout.");
      return;
    }

    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }

    if (isFulfillmentConflict) {
      setStockValidationError("Your bag has mixed fulfillment items. Please choose Store Takeaway or Home Delivery checkout below.");
      return;
    }

    // Rule 1: Fresh dairy products are strictly Store Takeaway only
    if (fulfillmentType === "delivery" && hasDairy) {
      setStockValidationError("Fresh dairy products are strictly Store Takeaway only. Home Delivery is not permitted.");
      return;
    }

    // Rule 2: Takeaway unavailable items must be removed
    if (fulfillmentType === "pickup" && hasUnavailablePickupItems) {
      setStockValidationError("Some items are out of stock at this store. Please remove them or choose another store.");
      return;
    }

    if (fulfillmentType === "pickup" && hasDairy && !selectedOutlet) {
      setStockValidationError("Please select a QuickPoint pickup store for your fresh dairy items.");
      setIsOutletModalOpen(true);
      return;
    }

    router.push("/checkout");
  };

  // Helper to render an item row consistently
  const renderItemRow = (item: CartItem) => {
    // In a split-fulfillment conflict (dairy=pickup + non-dairy=delivery),
    // the global fulfillmentType is forced to "pickup". But non-dairy items
    // in the split scenario are fulfilled via Home Delivery (central warehouse).
    // Use per-item effective fulfillment type so out-of-stock is evaluated correctly.
    const itemFulfillmentType: "pickup" | "delivery" =
      isFulfillmentConflict && !isDairyItem(item) ? "delivery" : fulfillmentType;

    const isOutOfStock = isCartItemOutOfStock(
      item,
      outOfStockItemIds,
      itemFulfillmentType,
      outletInventoryMap,
      isInventoryLoaded,
      Boolean(selectedOutlet)
    );

    const pId = String(item.productId);
    const vKey = item.variantSku ? `${pId}_${item.variantSku}` : "";
    let liveOutletStock: number | null = null;
    if (outletInventoryMap && isInventoryLoaded) {
      if (vKey && vKey in outletInventoryMap) {
        liveOutletStock = outletInventoryMap[vKey];
      } else if (pId in outletInventoryMap) {
        liveOutletStock = outletInventoryMap[pId];
      }
    }

    const isNonDairyDeliveryItem = itemFulfillmentType === "delivery" && !isDairyItem(item);
    let itemMaxStock = 999;
    if (!isNonDairyDeliveryItem && liveOutletStock !== null) {
      itemMaxStock = Math.max(0, liveOutletStock);
    } else if (item.availableStock !== undefined && item.availableStock > 0) {
      itemMaxStock = item.availableStock;
    }

    const isMaxStockReached = !isOutOfStock && itemMaxStock < 999 && item.quantity >= itemMaxStock;
    const itemUnitPrice =
      item.discountedPrice !== null && item.discountedPrice !== undefined
        ? item.discountedPrice
        : item.price;
    const hasDiscount =
      item.discountedPrice !== null &&
      item.discountedPrice !== undefined &&
      item.discountedPrice < item.price;

    return (
      <div
        key={`${item.productId}-${item.variantSku || "base"}`}
        className={cn(
          "p-4 sm:p-5 flex items-start gap-4 sm:gap-5 relative group transition-all duration-300 rounded-2xl border",
          isOutOfStock
            ? "bg-[#FFF9F9] border-2 border-red-500 shadow-sm my-2.5 ring-1 ring-red-400/20"
            : "bg-transparent border-transparent hover:bg-[#FAF5ED]/30"
        )}
      >
        {/* 1. Big Image on Left */}
        <div
          className={cn(
            "relative w-28 sm:w-36 h-36 sm:h-44 rounded-2xl overflow-hidden shrink-0 border flex items-center justify-center shadow-xs",
            isOutOfStock ? "bg-white border-red-200" : "bg-[#FAF5ED] border-[#E8DCC8]"
          )}
        >
          <Image
            src={item.image || "/images/curd.webp"}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 112px, 144px"
            unoptimized
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* 2. Right: Content Details */}
        <div className="grow min-w-0 flex flex-col justify-between self-stretch py-0.5">
          <div>
            {/* Top row: Title & Trash Button */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-sans font-bold text-base sm:text-lg uppercase tracking-wide leading-tight text-black">
                {item.name}
              </h3>

              <div className="flex items-center gap-1 shrink-0 -mr-1 -mt-1">
                {isFulfillmentConflict && !isOutOfStock && (
                  <button
                    type="button"
                    onClick={() =>
                      saveItemsForLater(
                        (i) =>
                          i.productId === item.productId &&
                          (i.variantSku || null) === (item.variantSku || null)
                      )
                    }
                    className="p-1.5 text-xs text-[#555555] hover:text-[#990000] transition-colors cursor-pointer rounded-lg hover:bg-[#990000]/10 flex items-center gap-1"
                    title="Save for Later"
                  >
                    <Bookmark className="w-4 h-4" />
                    <span className="hidden sm:inline text-[11px] font-medium">Save for later</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.variantSku)}
                  className={cn(
                    "p-1.5 transition-colors cursor-pointer rounded-lg",
                    isOutOfStock
                      ? "text-red-600 hover:text-red-700 hover:bg-red-50"
                      : "text-[#444444] hover:text-[#990000] hover:bg-[#990000]/10"
                  )}
                  aria-label="Remove item"
                  title="Remove from Cart"
                >
                  <Trash2 className="w-4.5 h-4.5 stroke-[1.8]" />
                </button>
              </div>
            </div>

            {/* Stepper Pill & Unit */}
            <div className="flex flex-wrap items-center gap-2.5 mt-2.5">
              <div
                className={cn(
                  "inline-flex items-center border rounded-full p-0.5 sm:p-1 shadow-2xs",
                  isOutOfStock
                    ? "border-red-200 bg-red-50/50 opacity-60"
                    : "border-[#E8DCC8] bg-[#FAF5ED]"
                )}
              >
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() =>
                    updateQuantity(
                      item.productId,
                      item.quantity - 1,
                      item.variantSku
                    )
                  }
                  className={cn(
                    "w-6 h-6 sm:w-7 sm:h-7 rounded-full border flex items-center justify-center transition-colors active:scale-95 cursor-pointer",
                    isOutOfStock
                      ? "bg-neutral-100 border-neutral-300 text-neutral-400 cursor-not-allowed"
                      : "bg-[#FFFCF5] border-[#E8DCC8] text-black hover:bg-[#FFF4B8]"
                  )}
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span
                  className={cn(
                    "font-sans font-bold text-xs sm:text-sm w-7 sm:w-8 text-center select-none",
                    isOutOfStock ? "text-neutral-500" : "text-black"
                  )}
                >
                  {item.quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || isMaxStockReached}
                  onClick={() =>
                    updateQuantity(
                      item.productId,
                      item.quantity + 1,
                      item.variantSku
                    )
                  }
                  className={cn(
                    "w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center transition-colors shadow-xs",
                    isOutOfStock || isMaxStockReached
                      ? "bg-neutral-100 border-neutral-300 text-neutral-400 cursor-not-allowed opacity-50"
                      : "bg-[#990000] text-white hover:bg-[#800000] active:scale-95 cursor-pointer"
                  )}
                  aria-label="Increase quantity"
                  title={isMaxStockReached ? `Maximum available stock (${itemMaxStock}) reached` : "Increase quantity"}
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {item.unit && (
                <span
                  className={cn(
                    "inline-block border rounded-md px-2.5 py-1 text-xs font-semibold",
                    isOutOfStock
                      ? "bg-neutral-100 border-neutral-200 text-neutral-600"
                      : "bg-[#FAF5ED] border-[#E8DCC8] text-black"
                  )}
                >
                  Weight: {item.unit}
                </span>
              )}

              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1 bg-red-600 text-white font-bold rounded px-2.5 py-0.5 text-[11px] uppercase tracking-wider shadow-2xs">
                  <XCircle className="w-3 h-3 text-white" />
                  <span>Out of Stock</span>
                </span>
              ) : !isDairyItem(item) && checkUnavailableForTakeaway(item) ? (
                <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-300 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-2xs">
                  <Truck className="w-3 h-3 text-amber-800" />
                  <span>PAN Delivery Only</span>
                </span>
              ) : isDairyItem(item) ? (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-2xs">
                  <Store className="w-3 h-3 text-emerald-700" />
                  <span>Store Takeaway</span>
                </span>
              ) : itemFulfillmentType === "pickup" ? (
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-2xs">
                  <Store className="w-3 h-3 text-emerald-700" />
                  <span>Store Takeaway</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-800 border border-blue-300 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-2xs">
                  <Truck className="w-3 h-3 text-blue-700" />
                  <span>PAN Delivery</span>
                </span>
              )}
            </div>

            {/* Out of Stock Warning Banner inside card */}
            {isOutOfStock && (
              <div className="mt-2.5 p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-center gap-2 text-red-800 text-xs font-semibold">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>
                  {isDairyItem(item)
                    ? "Fresh dairy is Store Takeaway only & currently OUT OF STOCK at this store. Please remove to checkout."
                    : "Currently OUT OF STOCK at this store. Please remove this item from your cart to proceed."}
                </span>
              </div>
            )}

            {/* Price Row: SellingPrice OriginalPrice DiscountOff */}
            <div className="flex items-baseline gap-2.5 mt-3 pt-1">
              <span
                className={cn(
                  "font-sans font-extrabold text-base sm:text-xl tracking-tight",
                  isOutOfStock ? "text-red-700" : "text-black"
                )}
              >
                {formatPrice(itemUnitPrice)}
              </span>
              {hasDiscount && (
                <>
                  <span
                    className={cn(
                      "line-through text-xs sm:text-sm font-sans font-medium",
                      isOutOfStock ? "text-neutral-400" : "text-[#444444]"
                    )}
                  >
                    {formatPrice(item.price)}
                  </span>
                  {!isOutOfStock && (
                    <span className="font-sans font-bold text-xs sm:text-sm text-[#C57600]">
                      {formatPrice(item.price - itemUnitPrice)} Off
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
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
            savedItems && savedItems.length > 0 ? (
              <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-6 sm:p-8 max-w-xl mx-auto space-y-4 shadow-2xs my-6">
                <div className="flex items-center gap-3 border-b border-[#E8DCC8] pb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF4B8] border border-[#E3CD9E] text-[#8b1e1e] flex items-center justify-center shadow-2xs shrink-0">
                    <ShoppingBasket className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div>
                    <h2 className="font-sans font-bold text-base sm:text-lg text-black">
                      You have saved items ready to order!
                    </h2>
                    <p className="text-xs text-[#555555]">
                      These items were safely saved from your previous split fulfillment bag.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-[#E8DCC8]/60">
                  {savedItems.map((sItem) => {
                    const sPrice = sItem.discountedPrice ?? sItem.price;
                    return (
                      <div
                        key={`${sItem.productId}-${sItem.variantSku || "base"}`}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-12 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] overflow-hidden shrink-0 flex items-center justify-center">
                            <Image
                              src={sItem.image || "/images/curd.webp"}
                              alt={sItem.name}
                              fill
                              className="object-contain p-1"
                              unoptimized
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-sans font-bold text-xs sm:text-sm text-black truncate uppercase">
                              {sItem.name}
                            </p>
                            <div className="flex items-center gap-2 text-[11px] text-[#555555] mt-0.5">
                              {sItem.unit && <span>Weight: {sItem.unit}</span>}
                              <span>•</span>
                              <span>Qty: {sItem.quantity}</span>
                              <span>•</span>
                              <span className="font-bold text-black font-sans">{formatPrice(sPrice * sItem.quantity)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => restoreSavedItem(sItem.productId, sItem.variantSku)}
                            className="text-xs font-semibold rounded-lg h-7.5 px-3 bg-[#990000] text-white hover:bg-[#800000] border-transparent cursor-pointer"
                          >
                            Move to Bag
                          </Button>
                          <button
                            type="button"
                            onClick={() => removeSavedItem(sItem.productId, sItem.variantSku)}
                            className="p-1.5 text-[#555555] hover:text-[#990000] transition-colors cursor-pointer rounded-lg hover:bg-[#990000]/10"
                            title="Remove saved item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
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
            )
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
              {/* Left Column: Cart Items List */}
              <div className="lg:col-span-8 space-y-2.5">
                {/* ==================================================== */}
                {/* FULFILLMENT HEADER / RESOLUTION BANNER */}
                {/* ==================================================== */}
                {isFulfillmentConflict ? (
                  /* ==================================================== */
                  /* TWO ORDERS TABS SWITCHER */
                  /* ==================================================== */
                  <div className="space-y-3">
                    {/* Modern Tabs Bar */}
                    <div className="bg-[#FAF5ED] border border-[#E8DCC8] p-1.5 rounded-2xl grid grid-cols-2 gap-2 shadow-2xs">
                      {/* Tab 1: Store Takeaway */}
                      <button
                        type="button"
                        onClick={() => setActiveOrderTab("takeaway")}
                        className={cn(
                          "flex flex-col justify-between p-2.5 sm:p-3 rounded-xl transition-all text-left cursor-pointer min-h-[64px] sm:min-h-[70px]",
                          activeOrderTab === "takeaway"
                            ? "bg-[#990000] text-white shadow-xs"
                            : "bg-white/90 hover:bg-white text-black border border-[#E8DCC8]"
                        )}
                      >
                        {/* Top Row: Icon + Title + Count Badge */}
                        <div className="flex items-center justify-between w-full gap-1">
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <div
                              className={cn(
                                "w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0",
                                activeOrderTab === "takeaway"
                                  ? "bg-white/20 text-white"
                                  : "bg-[#FAF5ED] text-[#990000] border border-[#E8DCC8]"
                              )}
                            >
                              <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                            </div>
                            <span className="font-bold text-xs sm:text-sm whitespace-nowrap">
                              Store Takeaway
                            </span>
                            <span
                              className={cn(
                                "text-[10px] font-extrabold px-1.5 py-0.2 rounded-full shrink-0",
                                activeOrderTab === "takeaway"
                                  ? "bg-white text-[#990000]"
                                  : "bg-[#FAF5ED] text-[#555555] border border-[#E8DCC8]"
                              )}
                            >
                              {takeawayAvailableItems.length}
                            </span>
                          </div>
                        </div>

                        {/* Bottom Row: Subtitle + Price */}
                        <div className="flex items-baseline justify-between w-full gap-1.5 mt-1 pt-0.5 border-t border-black/5 dark:border-white/10">
                          <span
                            className={cn(
                              "text-[10px] sm:text-[11px] truncate leading-tight",
                              activeOrderTab === "takeaway" ? "text-white/85" : "text-[#666666]"
                            )}
                          >
                            {selectedOutlet?.name || "Counter Pickup"}
                          </span>
                          <span className="font-extrabold text-xs sm:text-sm font-sans shrink-0">
                            {formatPrice(takeawaySubtotal)}
                          </span>
                        </div>
                      </button>

                      {/* Tab 2: PAN Delivery */}
                      <button
                        type="button"
                        onClick={() => setActiveOrderTab("delivery")}
                        className={cn(
                          "flex flex-col justify-between p-2.5 sm:p-3 rounded-xl transition-all text-left cursor-pointer min-h-[64px] sm:min-h-[70px]",
                          activeOrderTab === "delivery"
                            ? "bg-[#990000] text-white shadow-xs"
                            : "bg-white/90 hover:bg-white text-black border border-[#E8DCC8]"
                        )}
                      >
                        {/* Top Row: Icon + Title + Count Badge */}
                        <div className="flex items-center justify-between w-full gap-1">
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <div
                              className={cn(
                                "w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0",
                                activeOrderTab === "delivery"
                                  ? "bg-white/20 text-white"
                                  : "bg-[#FAF5ED] text-[#990000] border border-[#E8DCC8]"
                              )}
                            >
                              <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
                            </div>
                            <span className="font-bold text-xs sm:text-sm whitespace-nowrap">
                              PAN Delivery
                            </span>
                            <span
                              className={cn(
                                "text-[10px] font-extrabold px-1.5 py-0.2 rounded-full shrink-0",
                                activeOrderTab === "delivery"
                                  ? "bg-white text-[#990000]"
                                  : "bg-[#FAF5ED] text-[#555555] border border-[#E8DCC8]"
                              )}
                            >
                              {homeDeliveryOnlyItems.length}
                            </span>
                          </div>
                        </div>

                        {/* Bottom Row: Subtitle + Price */}
                        <div className="flex items-baseline justify-between w-full gap-1.5 mt-1 pt-0.5 border-t border-black/5 dark:border-white/10">
                          <span
                            className={cn(
                              "text-[10px] sm:text-[11px] truncate leading-tight",
                              activeOrderTab === "delivery" ? "text-white/85" : "text-[#666666]"
                            )}
                          >
                            Courier Doorstep
                          </span>
                          <span className="font-extrabold text-xs sm:text-sm font-sans shrink-0">
                            {formatPrice(homeDeliverySubtotal)}
                          </span>
                        </div>
                      </button>
                    </div>

                    {/* Active Tab Context Header */}
                    {activeOrderTab === "takeaway" ? (
                      <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 shadow-2xs">
                        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 mt-0.5 sm:mt-0">
                            <Store className="w-4 h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-sans font-bold text-xs sm:text-sm text-black">
                                Store Counter Takeaway
                              </p>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF5ED] text-[#8b1e1e] border border-[#E8DCC8] shrink-0">
                                Self Pickup
                              </span>
                            </div>
                            <p className="text-[11px] sm:text-xs text-[#555555] truncate mt-0.5">
                              {selectedOutlet
                                ? `${selectedOutlet.name}${selectedOutlet.address?.street ? ` • ${selectedOutlet.address.street}` : ""}`
                                : "Select a store for counter pickup"}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsOutletModalOpen(true)}
                          className="text-xs font-semibold rounded-full h-7 px-3 bg-white border-[#E8DCC8] text-black hover:bg-black hover:text-white transition-colors cursor-pointer self-start sm:self-auto shrink-0"
                        >
                          Change Store
                        </Button>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 shadow-2xs">
                        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-800 shrink-0 mt-0.5 sm:mt-0">
                            <Truck className="w-4 h-4 stroke-[2]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-sans font-bold text-xs sm:text-sm text-black">
                                PAN Courier Delivery
                              </p>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 shrink-0">
                                Across India
                              </span>
                            </div>
                            <p className="text-[11px] sm:text-xs text-[#555555] mt-0.5 leading-tight">
                              Dispatched from Central Warehouse directly to your doorstep.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : hasDairy ? (
                  /* Case 1: Dairy items present -> Strictly Store Takeaway */
                  <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                        <Store className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-sans font-bold text-sm text-black truncate">
                            Store Counter Takeaway
                          </p>
                        </div>
                        <p className="text-xs text-[#555555] truncate mt-0.5">
                          {selectedOutlet
                            ? `${selectedOutlet.name}${selectedOutlet.address?.street ? ` • ${selectedOutlet.address.street}` : ""}`
                            : "Select a store for counter pickup"}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsOutletModalOpen(true)}
                      className="text-xs font-semibold rounded-full h-7.5 px-3.5 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      {selectedOutlet ? "Change Store" : "Select Store"}
                    </Button>
                  </div>
                ) : hasUnavailablePickupItems ? (
                  /* Case 2: Only Home Delivery items (not available for takeaway) -> Clean single bar */
                  <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex items-center justify-between gap-3 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                        <Truck className="w-4 h-4 stroke-[2]" />
                      </div>
                      <div>
                        <p className="font-sans font-bold text-sm text-black">
                          Home Delivery
                        </p>
                        <p className="text-xs text-[#555555]">
                          Direct doorstep delivery to your address
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Case 3: Both Home Delivery & Store Takeaway available -> Compact toggle */
                  <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0">
                        {fulfillmentType === "delivery" ? (
                          <Truck className="w-4 h-4 stroke-[2]" />
                        ) : (
                          <Store className="w-4 h-4 stroke-[2]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-sans font-bold text-sm text-black truncate">
                          {fulfillmentType === "delivery"
                            ? "Home Delivery"
                            : selectedOutlet
                            ? `Store Takeaway (${selectedOutlet.name})`
                            : "Store Counter Takeaway"}
                        </p>
                        <p className="text-xs text-[#555555] truncate">
                          {fulfillmentType === "delivery"
                            ? "Free doorstep delivery directly to your address"
                            : selectedOutlet
                            ? `${selectedOutlet.address?.street ? `${selectedOutlet.address.street}, ` : ""}${selectedOutlet.address?.city || ""}`
                            : "Counter pickup from local store"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-1.5 w-full sm:w-auto shrink-0 pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[#E8DCC8]/60 sm:border-transparent">
                      <div className="inline-flex rounded-full bg-[#FAF5ED] p-0.5 border border-[#E8DCC8] shadow-2xs shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setFulfillmentType("delivery");
                            setStockValidationError(null);
                          }}
                          className={cn(
                            "flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                            fulfillmentType === "delivery"
                              ? "bg-[#8b1e1e] text-white shadow-xs"
                              : "text-[#555555] hover:text-black"
                          )}
                        >
                          <Truck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                          <span>Home Delivery</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setFulfillmentType("pickup");
                            setStockValidationError(null);
                          }}
                          className={cn(
                            "flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
                            fulfillmentType === "pickup"
                              ? "bg-[#8b1e1e] text-white shadow-xs"
                              : "text-[#555555] hover:text-black"
                          )}
                        >
                          <Store className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                          <span>Store Takeaway</span>
                        </button>
                      </div>

                      {fulfillmentType === "pickup" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsOutletModalOpen(true)}
                          className="text-[11px] sm:text-xs font-bold rounded-full h-7 px-2.5 sm:px-3 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer shrink-0"
                        >
                          Change
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {hasAnyOutOfStock && (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-red-50 border-2 border-red-500 text-red-950 flex items-center justify-between gap-3 shadow-sm animate-in fade-in">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-red-100 border border-red-300 flex items-center justify-center text-red-600 shrink-0">
                        <AlertTriangle className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-red-900 uppercase tracking-wider">
                          {outOfStockItems.length} {outOfStockItems.length === 1 ? "Item is" : "Items are"} Currently Out of Stock
                        </p>
                        <p className="text-[11px] text-red-700 truncate">
                          Please remove the out-of-stock items below to proceed with your order.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        outOfStockItems.forEach((i) => removeItem(i.productId, i.variantSku));
                      }}
                      className="shrink-0 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer uppercase tracking-wider"
                    >
                      Remove All
                    </button>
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

                {/* Items Container */}
                <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] overflow-hidden shadow-2xs">
                  {isFulfillmentConflict ? (
                    <div>
                      {/* Active Tab Items List */}
                      <div className="divide-y divide-[#E8DCC8]/60">
                        {activeOrderTab === "takeaway"
                          ? takeawayAvailableItems.map((item) => renderItemRow(item))
                          : homeDeliveryOnlyItems.map((item) => renderItemRow(item))}
                      </div>

                      {/* Cross-tab Switcher Banner at Bottom of list */}
                      <div className="p-3 bg-[#FAF5ED] border-t border-[#E8DCC8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <span className="text-[#555555] flex items-center gap-1.5">
                          {activeOrderTab === "takeaway" ? (
                            <>
                              <Truck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                              <span>
                                You also have <strong>{homeDeliveryOnlyItems.length} PAN Delivery {homeDeliveryOnlyItems.length === 1 ? "item" : "items"}</strong> in your bag
                              </span>
                            </>
                          ) : (
                            <>
                              <Store className="w-3.5 h-3.5 text-[#8b1e1e] shrink-0" />
                              <span>
                                You also have <strong>{takeawayAvailableItems.length} Store Takeaway {takeawayAvailableItems.length === 1 ? "item" : "items"}</strong> in your bag
                              </span>
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveOrderTab(activeOrderTab === "takeaway" ? "delivery" : "takeaway")}
                          className="font-bold text-[#990000] hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto shrink-0"
                        >
                          <span>
                            {activeOrderTab === "takeaway"
                              ? `Switch to PAN Delivery Order (${formatPrice(homeDeliverySubtotal)})`
                              : `Switch to Takeaway Order (${formatPrice(takeawaySubtotal)})`}
                          </span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E8DCC8]/60">
                      {items.map((item) => renderItemRow(item))}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="text-xs text-[#1A1A1A] hover:text-[#990000] hover:bg-[#990000]/10 rounded-lg px-2 cursor-pointer"
                  >
                    Clear All Items
                  </Button>
                </div>

                {/* ==================================================== */}
                {/* SAVED FOR NEXT ORDER SECTION */}
                {/* ==================================================== */}
                {savedItems && savedItems.length > 0 && (
                  <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-4 sm:p-5 space-y-3 shadow-2xs mt-4">
                    <div className="flex items-center justify-between border-b border-[#E8DCC8] pb-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-md bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e]">
                          <ShoppingBasket className="w-3.5 h-3.5" />
                        </div>
                        <h4 className="font-sans font-bold text-sm text-black">
                          Saved for Next Order ({savedItems.length})
                        </h4>
                      </div>
                      <span className="text-[11px] text-[#666666]">
                        Saved from split fulfillment
                      </span>
                    </div>

                    <div className="divide-y divide-[#E8DCC8]/60">
                      {savedItems.map((sItem) => {
                        const sPrice = sItem.discountedPrice ?? sItem.price;
                        return (
                          <div
                            key={`${sItem.productId}-${sItem.variantSku || "base"}`}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative w-12 h-12 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] overflow-hidden shrink-0 flex items-center justify-center">
                                <Image
                                  src={sItem.image || "/images/curd.webp"}
                                  alt={sItem.name}
                                  fill
                                  className="object-contain p-1"
                                  unoptimized
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-sans font-bold text-xs sm:text-sm text-black truncate uppercase">
                                  {sItem.name}
                                </p>
                                <div className="flex items-center gap-2 text-[11px] text-[#555555] mt-0.5">
                                  {sItem.unit && <span>Weight: {sItem.unit}</span>}
                                  <span>•</span>
                                  <span>Qty: {sItem.quantity}</span>
                                  <span>•</span>
                                  <span className="font-bold text-black font-sans">{formatPrice(sPrice * sItem.quantity)}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => restoreSavedItem(sItem.productId, sItem.variantSku)}
                                className="text-xs font-semibold rounded-lg h-7.5 px-3 bg-[#990000] text-white hover:bg-[#800000] border-transparent cursor-pointer"
                              >
                                Move to Bag
                              </Button>
                              <button
                                type="button"
                                onClick={() => removeSavedItem(sItem.productId, sItem.variantSku)}
                                className="p-1.5 text-[#555555] hover:text-[#990000] transition-colors cursor-pointer rounded-lg hover:bg-[#990000]/10"
                                title="Remove saved item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Order Summary Box */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-xl border border-[#E8DCC8] bg-[#fefbf3] p-3.5 sm:p-4 space-y-3 shadow-2xs">
                  <h3 className="font-sans font-bold text-sm sm:text-base text-black pb-2.5 border-b border-[#E8DCC8] tracking-tight">
                    Order Summary
                  </h3>

                  {/* Coupon Section */}
                  <CouponSection
                    subtotal={cartSubtotal}
                    appliedCoupon={appliedCoupon}
                    onApply={applyCoupon}
                    onRemove={removeCoupon}
                    variant="cart"
                  />

                  <div className="space-y-2.5 text-xs pt-1 border-t border-[#E8DCC8]">
                    {isFulfillmentConflict ? (
                      <>
                        <div className="flex justify-between text-[#1A1A1A]">
                          <span className="flex items-center gap-1.5">
                            {activeOrderTab === "takeaway" ? (
                              <Store className="w-3.5 h-3.5 text-[#8b1e1e]" />
                            ) : (
                              <Truck className="w-3.5 h-3.5 text-sky-700" />
                            )}
                            <span>
                              {activeOrderTab === "takeaway"
                                ? `Takeaway Subtotal (${takeawayAvailableItems.reduce((acc, i) => acc + i.quantity, 0)} items)`
                                : `Delivery Subtotal (${homeDeliveryOnlyItems.reduce((acc, i) => acc + i.quantity, 0)} items)`}
                            </span>
                          </span>
                          <span className="font-sans font-bold text-xs sm:text-sm text-black">
                            {formatPrice(activeConflictSubtotal)}
                          </span>
                        </div>

                        <div className="flex justify-between text-[#1A1A1A]">
                          <span>{activeOrderTab === "takeaway" ? "Store Pickup" : "Courier Delivery"}</span>
                          <span className="font-sans font-bold text-xs text-emerald-700 uppercase tracking-wider">
                            Free
                          </span>
                        </div>

                        {/* Note about other tab order */}
                        <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-[11px] text-[#555555] flex items-center justify-between gap-2">
                          <span className="truncate">
                            Other order: <strong>{activeOrderTab === "takeaway" ? "PAN Delivery" : "Store Takeaway"}</strong> ({formatPrice(activeOrderTab === "takeaway" ? homeDeliverySubtotal : takeawaySubtotal)})
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveOrderTab(activeOrderTab === "takeaway" ? "delivery" : "takeaway")}
                            className="font-bold text-[#990000] hover:underline shrink-0 cursor-pointer"
                          >
                            Switch Tab &rarr;
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between text-[#1A1A1A]">
                          <span>Items Subtotal ({count})</span>
                          <span className="font-sans font-bold text-xs sm:text-sm text-black">
                            {formatPrice(cartSubtotal)}
                          </span>
                        </div>

                        <div className="flex justify-between text-[#1A1A1A]">
                          <span>{fulfillmentType === "delivery" ? "Home Delivery" : "Store Pickup"}</span>
                          <span className="font-sans font-bold text-xs text-emerald-700 uppercase tracking-wider">
                            Free
                          </span>
                        </div>
                      </>
                    )}

                    {couponDiscount > 0 && appliedCoupon && (
                      <div className="flex justify-between items-center text-[#1A1A1A]">
                        <span className="flex items-center gap-1.5 font-normal text-[#333333]">
                          <TicketPercent className="w-3.5 h-3.5 text-[#8b1e1e]" />
                          <span>Coupon Discount ({appliedCoupon.code})</span>
                        </span>
                        <span className="font-sans font-bold text-xs sm:text-sm text-[#8b1e1e]">
                          -{formatPrice(couponDiscount)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>Taxes & Packaging</span>
                      <span className="font-sans font-medium text-xs text-black">Included</span>
                    </div>

                    {/* Instant Potential Reward Points Notice */}
                    {finalCartTotal >= 200 ? (
                      <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50/80 via-[#FFF4B8]/40 to-amber-50/80 border border-amber-300 text-amber-950 text-xs space-y-1.5 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold text-amber-900">
                            <Coins className="w-4 h-4 text-amber-700 shrink-0" />
                            <span>First Order Offer: 100% Cashback</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsCashbackTermsOpen(true)}
                            className="text-[10px] font-bold text-[#990000] hover:underline cursor-pointer bg-white/70 px-2 py-0.5 rounded-full border border-amber-200 shrink-0"
                          >
                            *T&amp;C Apply
                          </button>
                        </div>
                        <p className="text-[11px] text-[#443322] leading-relaxed">
                          You will receive <strong>+{Math.floor(isFulfillmentConflict ? activeConflictTotal : finalCartTotal)} Reward Points (100% Cashback worth {formatPrice(isFulfillmentConflict ? activeConflictTotal : finalCartTotal)})</strong> 
                        </p>
                      </div>
                    ) : finalCartTotal > 0 ? (
                      <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-[11px] text-[#555555] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-medium text-amber-900">
                            <Coins className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                            <span>First Order Offer: 100% Cashback</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsCashbackTermsOpen(true)}
                            className="text-[10px] font-bold text-[#990000] hover:underline cursor-pointer shrink-0"
                          >
                            *T&amp;C
                          </button>
                        </div>
                        <p className="leading-relaxed">
                          Add <strong>{formatPrice(200 - (isFulfillmentConflict ? activeConflictTotal : finalCartTotal))}</strong> more to unlock <strong>100% Cashback in Points</strong>! On your next orders, redeem up to <strong>10% of the total amount</strong> (min order ₹200).
                        </p>
                      </div>
                    ) : null}

                    <div className="pt-2.5 border-t border-[#E8DCC8] flex justify-between items-baseline">
                      <span className="font-sans font-bold text-sm sm:text-base text-black">
                        Total Due
                      </span>
                      <span className="font-sans font-extrabold text-xl sm:text-2xl text-black tracking-tight">
                        {formatPrice(isFulfillmentConflict ? activeConflictTotal : finalCartTotal)}
                      </span>
                    </div>
                  </div>

                  {/* Proceed to Checkout CTA */}
                  {!isAuthenticated ? (
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={hasAnyOutOfStock}
                      className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3.5 bg-[#990000] hover:bg-[#800000] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => setIsLoginModalOpen(true)}
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        Login to Checkout (
                        {formatPrice(isFulfillmentConflict ? activeConflictTotal : finalCartTotal)}
                        )
                      </span>
                    </Button>
                  ) : isFulfillmentConflict ? (
                    <div className="space-y-2 pt-1">
                      {activeOrderTab === "takeaway" ? (
                        <Button
                          variant="primary"
                          size="lg"
                          disabled={hasAnyOutOfStock}
                          className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3.5 bg-[#990000] hover:bg-[#800000] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={handleCheckoutTakeaway}
                        >
                          <Store className="w-4 h-4" />
                          <span>Checkout Store Takeaway ({formatPrice(takeawaySubtotal)})</span>
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          size="lg"
                          disabled={hasAnyOutOfStock}
                          className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3.5 bg-[#990000] hover:bg-[#800000] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          onClick={handleCheckoutHomeDelivery}
                        >
                          <Truck className="w-4 h-4" />
                          <span>Checkout PAN Delivery ({formatPrice(homeDeliverySubtotal)})</span>
                        </Button>
                      )}

                      <p className="text-[11px] text-[#666666] text-center leading-tight pt-0.5">
                        Placing this {activeOrderTab === "takeaway" ? "Takeaway" : "Delivery"} order keeps the other order items saved in your bag.
                      </p>
                    </div>
                  ) : fulfillmentType === "delivery" && hasDairy ? (
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={hasAnyOutOfStock}
                      className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3 bg-[#8b1e1e] hover:bg-[#731818] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => setFulfillmentType("pickup")}
                    >
                      <Store className="w-4 h-4" />
                      <span>Switch to Store Takeaway to Checkout</span>
                    </Button>
                  ) : fulfillmentType === "pickup" && hasUnavailablePickupItems && !hasDairy ? (
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={hasAnyOutOfStock}
                      className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3 bg-[#8b1e1e] hover:bg-[#731818] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={() => {
                        setFulfillmentType("delivery");
                        router.push("/checkout");
                      }}
                    >
                      <Truck className="w-4 h-4" />
                      <span>Switch to Home Delivery &amp; Checkout</span>
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={hasAnyOutOfStock}
                      className="w-full font-bold gap-2 text-xs sm:text-sm rounded-lg py-3 bg-[#990000] hover:bg-[#800000] text-white shadow-xs tracking-wider uppercase transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleProceedToCheckout}
                    >
                      <span>Proceed to Checkout ({formatPrice(finalCartTotal)})</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  )}

                  {/* Fulfillment Reassurance Note */}
                  {isFulfillmentConflict ? (
                    <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#1A1A1A] space-y-1 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold text-black">
                        <div className="w-6 h-6 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                        <span>Separate Order Handling</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#555555]">
                        {activeOrderTab === "takeaway"
                          ? "This order will be prepared for store counter pickup at your selected store."
                          : "This order will be dispatched from our central warehouse directly to your doorstep."}
                      </p>
                    </div>
                  ) : fulfillmentType === "delivery" ? (
                    <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#1A1A1A] space-y-1 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold text-black">
                        <div className="w-6 h-6 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <Truck className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                        <span>Doorstep Delivery</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#555555]">
                        Safely packed and dispatched directly to your address with free shipping.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#1A1A1A] space-y-1 shadow-2xs">
                      <div className="flex items-center gap-2 font-bold text-black">
                        <div className="w-6 h-6 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <Clock className="w-3.5 h-3.5 stroke-[2]" />
                        </div>
                        <span>Counter Pickup Service</span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#555555]">
                        Your order is reserved at your selected store. Present your 6-digit OTP at the counter for pickup.
                      </p>
                    </div>
                  )}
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

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      <CashbackTermsModal
        isOpen={isCashbackTermsOpen}
        onClose={() => setIsCashbackTermsOpen(false)}
      />
    </div>
  );
}
