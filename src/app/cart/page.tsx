"use client";

import React, { useState } from "react";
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
import {
  ShoppingBasket,
  Trash2,
  Plus,
  Minus,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  Clock,
} from "lucide-react";

export default function CartPage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, subtotal, totalItems } =
    useCartStore();
  const { selectedOutlet } = useOutletStore();
  const { isAuthenticated } = useAuthStore();

  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [stockValidationError, setStockValidationError] = useState<string | null>(null);

  const cartSubtotal = subtotal();
  const count = totalItems();

  const handleProceedToCheckout = () => {
    setStockValidationError(null);

    if (items.length === 0) return;

    if (!selectedOutlet) {
      setStockValidationError("Please select a QuickPoint pickup outlet before proceeding.");
      setIsOutletModalOpen(true);
      return;
    }

    for (const item of items) {
      if (item.availableStock !== undefined && item.quantity > item.availableStock) {
        setStockValidationError(
          `Only ${item.availableStock} units of "${item.name}" are available at ${selectedOutlet.name}. Please adjust quantity.`
        );
        return;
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

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-[#E8DCC8] gap-4">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                Your Selection
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-medium text-[#29231F] tracking-tight">
                Shopping Cart
              </h1>
              <p className="text-xs text-[#6F665C] mt-1">
                {count > 0
                  ? `${count} item(s) reserved for store pickup`
                  : "Your cart is currently empty"}
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#6F665C] hover:text-[#29231F] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-md mx-auto shadow-xs my-8">
              <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                <ShoppingBasket className="w-6 h-6" />
              </div>
              <h2 className="font-serif font-medium text-2xl text-[#29231F]">
                Your cart is empty
              </h2>
              <p className="text-xs text-[#6F665C] leading-relaxed">
                Explore our collection of pure cow milk, handcrafted A2 bilona ghee, probiotic dahi, and fresh malai paneer.
              </p>
              <div className="pt-2">
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="gap-2 font-medium rounded-full px-6">
                    Start Shopping
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Cart Items List */}
              <div className="lg:col-span-8 space-y-4">
                {/* Outlet notice banner */}
                <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center shrink-0 text-[#990000]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[12px] uppercase font-semibold tracking-wider text-[#6F665C] block">
                        Pickup Location
                      </span>
                      <p className="font-serif font-medium text-sm text-[#29231F]">
                        {selectedOutlet ? selectedOutlet.name : "No Outlet Selected"}
                      </p>
                      {selectedOutlet && (
                        <p className="text-xs text-[#6F665C]">
                          {selectedOutlet.address?.street}, {selectedOutlet.address?.locality},{" "}
                          {selectedOutlet.address?.city}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsOutletModalOpen(true)}
                    className="text-xs rounded-full h-8 px-4"
                  >
                    {selectedOutlet ? "Change Outlet" : "Select Outlet"}
                  </Button>
                </div>

                {stockValidationError && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{stockValidationError}</span>
                  </div>
                )}

                {/* Items */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] divide-y divide-[#E8DCC8]/60 overflow-hidden shadow-xs">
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
                        className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        {/* Image & Title */}
                        <div className="flex items-center gap-3.5">
                          <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-[#F5EBD8] shrink-0 border border-[#E8DCC8]">
                            <Image
                              src={item.image || "/images/milk.jpg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="space-y-1">
                            <h3 className="font-serif font-medium text-base text-[#29231F] leading-tight">
                              {item.name}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-[#6F665C]">
                              {item.unit && <span>{item.unit}</span>}
                              <span>•</span>
                              <span className="font-serif font-medium text-sm text-[#29231F]">
                                {formatPrice(itemUnitPrice)}
                              </span>
                              {hasDiscount && (
                                <span className="line-through text-xs text-[#6F665C] font-mono">
                                  {formatPrice(item.price)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Controls & Total */}
                        <div className="flex items-center justify-between w-full sm:w-auto sm:justify-end gap-5 pt-1 sm:pt-0">
                          {/* Quantity Stepper Pill */}
                          <div className="flex items-center border border-[#E8DCC8] rounded-full bg-[#F5EBD8]/60 p-1">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - 1,
                                  item.variantSku
                                )
                              }
                              className="w-7 h-7 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] flex items-center justify-center text-[#29231F] hover:bg-[#FFF4B8] transition-colors cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-semibold text-xs text-[#29231F] w-8 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + 1,
                                  item.variantSku
                                )
                              }
                              className="w-7 h-7 rounded-full bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] transition-colors cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Line Total */}
                          <div className="text-right min-w-[70px]">
                            <p className="font-serif font-medium text-base text-[#29231F]">
                              {formatPrice(itemTotalPrice)}
                            </p>
                          </div>

                          {/* Trash button */}
                          <button
                            onClick={() => removeItem(item.productId, item.variantSku)}
                            className="p-2 rounded-full text-[#6F665C] hover:text-[#990000] hover:bg-[#F5EBD8] transition-colors cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearCart}
                    className="text-xs text-[#6F665C] hover:text-[#990000] rounded-full"
                  >
                    Clear All Items
                  </Button>
                </div>
              </div>

              {/* Right Column: Order Summary Box */}
              <div className="lg:col-span-4 space-y-4">
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-5 shadow-xs">
                  <h3 className="font-serif font-medium text-lg text-[#29231F] pb-3 border-b border-[#E8DCC8]">
                    Order Summary
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between text-[#6F665C]">
                      <span>Items Subtotal ({count})</span>
                      <span className="font-serif font-medium text-sm text-[#29231F]">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-[#6F665C]">
                      <span>Store Pickup</span>
                      <span className="font-medium text-[#990000] uppercase tracking-wider text-[13px]">
                        Free
                      </span>
                    </div>

                    <div className="flex justify-between text-[#6F665C]">
                      <span>Taxes & Packaging</span>
                      <span className="font-medium text-[#29231F]">Included</span>
                    </div>

                    <div className="pt-3 border-t border-[#E8DCC8] flex justify-between items-baseline">
                      <span className="font-serif font-medium text-base text-[#29231F]">
                        Total Due
                      </span>
                      <span className="font-serif font-normal text-2xl text-[#29231F]">
                        {formatPrice(cartSubtotal)}
                      </span>
                    </div>
                  </div>

                  {/* Proceed to Checkout CTA */}
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full font-medium gap-2 text-sm rounded-full py-3.5 shadow-xs"
                    onClick={handleProceedToCheckout}
                  >
                    Proceed to Checkout
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  {/* Pickup Rules Note */}
                  <div className="p-4 rounded-2xl bg-[#FFF4B8]/40 border border-[#E8DCC8] text-xs text-[#6F665C] space-y-1.5">
                    <div className="flex items-center gap-2 font-medium text-[#29231F]">
                      <Clock className="w-3.5 h-3.5 text-[#990000]" />
                      <span>Counter Pickup Service</span>
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#6F665C]">
                      Orders are held in cold storage at your selected branch. You will receive an instant 6-digit OTP for smooth collection.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] flex items-center gap-3 text-xs text-[#6F665C] shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-[#990000] shrink-0" />
                  <span>Secure Checkout with Razorpay UPI & Cards</span>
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
