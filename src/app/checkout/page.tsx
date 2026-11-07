"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import {
  orderApi,
  outletApi,
  CheckoutRequest,
  DeliveryCheckoutRequest,
} from "@/lib/api/endpoints";
import { formatPrice } from "@/lib/utils";
import { lookupPincode, fetchLocationByPincode } from "@/lib/pincode";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Badge } from "@/ui/badge";
import CheckoutSteps from "@/components/cart/CheckoutSteps";
import {
  MapPin,
  Clock,
  ShieldCheck,
  CreditCard,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Phone,
  User,
  Mail,
  Lock,
  Loader2,
  ShoppingBag,
  Truck,
  Store,
} from "lucide-react";

declare global {
  interface Window {
    Razorpay?: unknown;
    Cashfree?: (config: { mode: "sandbox" | "production" | string }) => {
      checkout: (options: {
        paymentSessionId: string;
        redirectTarget?: "_modal" | "_self" | "_blank";
      }) => Promise<{
        paymentDetails?: unknown;
        error?: { message: string; code?: string };
        redirect?: boolean;
      }>;
    };
  }
}

// Reliable Cashfree JS SDK loader
const loadCashfreeSdk = async () => {
  if (typeof window !== "undefined" && window.Cashfree) {
    return window.Cashfree;
  }
  return new Promise<(config: { mode: string }) => any>((resolve, reject) => {
    if (typeof window === "undefined") {
      return reject(new Error("Window is not defined"));
    }
    const existing = document.getElementById("cashfree-js-sdk") as HTMLScriptElement;
    if (existing) {
      if (window.Cashfree) {
        return resolve(window.Cashfree);
      }
      existing.addEventListener("load", () => resolve(window.Cashfree!));
      existing.addEventListener("error", () => reject(new Error("Failed to load Cashfree SDK")));
      return;
    }
    const script = document.createElement("script");
    script.id = "cashfree-js-sdk";
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => resolve(window.Cashfree!);
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.head.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    totalItems,
    clearCart,
    removeDairyItems,
    removeNonDairyItems,
  } = useCartStore();
  const { selectedOutlet, setOutlet, isQrLocked } = useOutletStore();
  const { isAuthenticated, user } = useAuthStore();

  // Dairy Rule Definitions:
  // 1. isDairy: true -> Strictly Store Takeaway / Counter Pickup ONLY (Cold-chain freshness).
  // 2. isDairy: false -> Strictly Home Delivery ONLY (Takeaway not available).
  // 3. Mixed Cart (both isDairy: true AND isDairy: false) -> Conflict! User must be notified in English.
  const dairyItems = items.filter((item) => item.isDairy !== false);
  const nonDairyItems = items.filter((item) => item.isDairy === false);
  const hasDairy = dairyItems.length > 0;
  const hasNonDairy = nonDairyItems.length > 0;
  const isMixedCart = hasDairy && hasNonDairy;

  // If only non-dairy items exist, it is strictly Home Delivery.
  // If dairy items exist (pure dairy), it is strictly Store Pickup.
  const isHomeDelivery = !hasDairy && hasNonDairy;

  // Contact Details: Automatically pre-filled with logged-in user's name & phone number
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Home Delivery Address fields (Clean empty fields for non-dairy items)
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanPin = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPincode(cleanPin);

    if (cleanPin.length === 6) {
      const loc = lookupPincode(cleanPin);
      if (loc) {
        if (loc.city) setCity(loc.city);
        if (loc.state) setState(loc.state);
      } else {
        fetchLocationByPincode(cleanPin).then((res) => {
          if (res) {
            if (res.city) setCity(res.city);
            if (res.state) setState(res.state);
          }
        });
      }
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-fill logged-in user credentials (Name, Phone number, Email)
  useEffect(() => {
    if (user) {
      if (user.name) {
        setCustomerName((prev) => (prev ? prev : user.name || ""));
      }
      if (user.phone) {
        const cleanDigits = user.phone.replace(/\D/g, "");
        const tenDigits =
          cleanDigits.length > 10 && cleanDigits.startsWith("91")
            ? cleanDigits.slice(-10)
            : cleanDigits;
        setCustomerPhone((prev) => (prev ? prev : tenDigits || ""));
      }
      if (user.email) {
        setCustomerEmail((prev) => (prev ? prev : user.email || ""));
      }
    }
  }, [user]);

  // If no outlet is selected in store yet, pick the default one (needed for dairy orders)
  useEffect(() => {
    let isCancelled = false;
    const fetchDefaultOutlet = async () => {
      if (!selectedOutlet) {
        try {
          const res = await outletApi.getAllOutlets();
          if (!isCancelled && res.success && res.data && res.data.length > 0) {
            setOutlet(res.data[0]);
          }
        } catch {
          // ignore
        }
      }
    };
    fetchDefaultOutlet();
    return () => {
      isCancelled = true;
    };
  }, [selectedOutlet, setOutlet]);

  const cartSubtotal = mounted ? subtotal() : 0;
  const count = mounted ? totalItems() : 0;
  // Free delivery (₹40 fee removed)
  const deliveryFee = 0;
  const totalAmount = cartSubtotal + deliveryFee;

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <main className="grow py-6 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="py-2 flex items-center justify-center">
              <CheckoutSteps currentStep="address" />
            </div>
            <div className="h-64 rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] animate-pulse" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <main className="grow py-6 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="py-2 flex items-center justify-center">
              <CheckoutSteps currentStep="bag" />
            </div>
            <div className="flex items-center justify-center p-4">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-8 sm:p-10 text-center max-w-sm space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#8b1e1e] shadow-xs">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h2 className="font-sans font-bold text-xl sm:text-2xl text-[#111111]">
                  Your Cart is Empty
                </h2>
                <p className="text-xs sm:text-sm text-[#555555] font-normal leading-relaxed">
                  Please add farm-fresh dairy items or regional specialties to your cart before proceeding.
                </p>
                <div className="pt-2">
                  <Link href="/shop">
                    <Button variant="primary" size="sm" className="w-full rounded-full bg-[#8b1e1e] hover:bg-[#731818] font-bold h-11 text-sm cursor-pointer">
                      Browse Products
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleCheckoutAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (isSubmitting) return;

    // Guard: Prevent mixed checkout
    if (isMixedCart) {
      setErrorMessage(
        "Dairy items (Store Pickup) and Non-Dairy items (Home Delivery) cannot be checked out together. Please select one category above."
      );
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number for order verification & OTP.");
      return;
    }

    if (!customerName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    // Mode-specific validation
    if (!isHomeDelivery) {
      // Store Pickup Validation
      if (!selectedOutlet) {
        setErrorMessage("Please select a QuickPoint outlet for pickup before paying.");
        setIsOutletModalOpen(true);
        return;
      }
    } else {
      // Home Delivery Validation
      if (!street.trim()) {
        setErrorMessage("Please enter your flat / house number and street address.");
        return;
      }
      if (!city.trim()) {
        setErrorMessage("Please enter your delivery city.");
        return;
      }
      const cleanPincode = pincode.replace(/\D/g, "");
      if (cleanPincode.length !== 6) {
        setErrorMessage("Please enter a valid 6-digit postal pincode.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      let orderId = "";
      let paymentSessionId = "";

      if (!isHomeDelivery) {
        // STORE TAKEAWAY / PICKUP (Dairy items)
        const payload: CheckoutRequest = {
          franchiseId: selectedOutlet!._id,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            variant_sku: i.variantSku || null,
          })),
          customerName: customerName.trim(),
          customerPhone: cleanPhone.slice(-10),
          customerEmail: customerEmail.trim() || undefined,
          paymentGateway: "cashfree",
          isQrLocked: Boolean(isQrLocked),
        };

        const res = await orderApi.checkout(payload);
        if (!res.success || !res.data) {
          throw new Error(res.message || "Failed to initiate store pickup order.");
        }

        orderId = res.data.order._id;
        paymentSessionId = res.data.gatewayDetails?.payment_session_id || "";
      } else {
        // HOME DELIVERY (Non-dairy items only)
        const deliveryPayload: DeliveryCheckoutRequest = {
          items: items.map((i) => ({
            product: i.productId,
            quantity: i.quantity,
          })),
          address: {
            name: customerName.trim(),
            mobile: cleanPhone.slice(-10),
            street: street.trim(),
            city: city.trim(),
            state: state.trim() || "Bihar",
            pincode: pincode.trim(),
            landmark: landmark.trim() || undefined,
          },
          paymentMode: "ONLINE",
          paymentGateway: "cashfree",
        };

        const res = await orderApi.checkoutDelivery(deliveryPayload, !isAuthenticated);
        if (!res.success || !res.data) {
          throw new Error(res.message || "Failed to initiate home delivery order.");
        }

        orderId = res.data.order._id;
        paymentSessionId = res.data.gatewayDetails?.payment_session_id || "";
      }

      // Open Cashfree Modal - Order placed ONLY after successful payment verification!
      if (!paymentSessionId) {
        throw new Error("Payment session could not be created by the gateway. Order was not placed.");
      }

      try {
        const CashfreeFactory = await loadCashfreeSdk();
        const cashfree = CashfreeFactory({
          mode: (process.env.NEXT_PUBLIC_CASHFREE_MODE as string) || "sandbox",
        });

        cashfree
          .checkout({
            paymentSessionId,
            redirectTarget: "_modal",
          })
          .then(async (result: any) => {
            if (result?.paymentDetails) {
              // Cashfree modal completed with payment details -> Now verify payment with backend
              setIsVerifyingPayment(true);
              try {
                const confRes = await orderApi.confirmCashfreePayment({
                  orderId,
                  gateway: "cashfree",
                });

                if (confRes && confRes.success) {
                  // PAYMENT VERIFIED SUCCESSFULLY -> Place Order & Clear Cart
                  clearCart();
                  router.push(`/order-success?orderId=${orderId}`);
                } else {
                  // Backend verification failed -> Cancel unverified draft order
                  try {
                    await orderApi.cancelOrder(orderId, "Payment verification unconfirmed by gateway");
                  } catch {
                    // ignore
                  }
                  setErrorMessage(
                    confRes?.message ||
                      "Payment verification pending or unsuccessful. Order not placed. Please check with your bank or contact support."
                  );
                  setIsSubmitting(false);
                  setIsVerifyingPayment(false);
                }
              } catch (confErr: any) {
                console.error("Payment confirmation failed:", confErr);
                try {
                  await orderApi.cancelOrder(orderId, "Payment confirmation error");
                } catch {
                  // ignore
                }
                setErrorMessage(
                  confErr?.response?.data?.message ||
                    confErr?.message ||
                    "Payment verification failed. Your order has not been placed. If money was debited, please contact support."
                );
                setIsSubmitting(false);
                setIsVerifyingPayment(false);
              }
            } else if (result?.error) {
              // Payment rejected or failed in Cashfree modal -> Cancel draft order
              try {
                await orderApi.cancelOrder(orderId, "Payment failed / rejected");
              } catch {
                // ignore
              }
              setErrorMessage(
                "Payment failed: " +
                  (result.error.message || "Payment was rejected or cancelled. Order not placed.")
              );
              setIsSubmitting(false);
              setIsVerifyingPayment(false);
            } else {
              // Customer dismissed modal without finishing payment -> Cancel draft order
              try {
                await orderApi.cancelOrder(orderId, "Payment modal dismissed by user");
              } catch {
                // ignore
              }
              setErrorMessage("Payment was not completed. Your order has not been placed.");
              setIsSubmitting(false);
              setIsVerifyingPayment(false);
            }
          })
          .catch((err: any) => {
            setErrorMessage(err.message || "Cashfree payment modal could not be loaded.");
            setIsSubmitting(false);
            setIsVerifyingPayment(false);
          });
        return;
      } catch (sdkError: any) {
        console.error("Cashfree SDK modal error:", sdkError);
        setErrorMessage("Payment gateway SDK could not be initialized. Order not placed. Please try again.");
        setIsSubmitting(false);
        setIsVerifyingPayment(false);
        return;
      }
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(
        error.message ||
          "Checkout failed. Selected item may be out of stock in this outlet."
      );
      setIsSubmitting(false);
      setIsVerifyingPayment(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-4 sm:py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
          
          {/* Top Checkout Steps Indicator (BAG --------- ADDRESS --------- PAYMENT) */}
          <div className="py-2 flex items-center justify-center">
            <CheckoutSteps currentStep="address" />
          </div>

          {/* Breadcrumb Indicator */}
          <div className="flex items-center gap-2 text-xs font-medium text-[#555555] select-none">
            <Link href="/" className="hover:text-[#8b1e1e] transition-colors">Home</Link>
            <span className="text-black/30">/</span>
            <Link href="/cart" className="hover:text-[#8b1e1e] transition-colors">Cart</Link>
            <span className="text-black/30">/</span>
            <span className="text-[#8b1e1e] font-semibold">Checkout</span>
          </div>

          {/* ==================================================== */}
          {/* ALERT: MIXED CART DETECTED (DAIRY + NON-DAIRY) */}
          {/* ==================================================== */}
          {isMixedCart && (
            <div className="rounded-3xl border border-[#8b1e1e]/30 bg-gradient-to-b from-[#FFFDF8] to-[#FFF6EA] p-5 sm:p-7 shadow-xs space-y-4 animate-in fade-in">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-[#8b1e1e]/10 border border-[#8b1e1e]/20 flex items-center justify-center text-[#8b1e1e] shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="space-y-1">
                  <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111] tracking-tight">
                    Dairy &amp; Non-Dairy Products Cannot Be Ordered Together
                  </h2>
                  <p className="text-xs sm:text-sm text-[#4A4238] font-normal leading-relaxed">
                    Your cart contains both temperature-controlled fresh dairy and ambient regional specialties. These categories have different fulfillment channels:
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {/* Dairy Items Info */}
                <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-white space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-[#8b1e1e]">
                        <Store className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-xs uppercase text-[#111111] tracking-wider">
                        Fresh Dairy ({dairyItems.length} items)
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8b1e1e] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      Pickup Only
                    </span>
                  </div>
                  <p className="text-xs text-[#555555] font-normal leading-relaxed">
                    Whole Milk, Hand-Set Dahi, Fresh Paneer &amp; Bilona Ghee are strictly available for <strong>Store Counter Pickup only</strong> to guarantee cold-chain freshness.
                  </p>
                </div>

                {/* Non-Dairy Items Info */}
                <div className="p-4 rounded-2xl border border-[#E8DCC8] bg-white space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-xs uppercase text-[#111111] tracking-wider">
                        Non-Dairy Specialties ({nonDairyItems.length} items)
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Delivery Only
                    </span>
                  </div>
                  <p className="text-xs text-[#555555] font-normal leading-relaxed">
                    Treasures from Bihar&apos;s Soil are shipped PAN India via <strong>Home Delivery only</strong> (store counter takeaway is not available).
                  </p>
                </div>
              </div>

              <div className="border-t border-[#E8DCC8] pt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#333333] uppercase tracking-wider">
                  Please choose which items to order now:
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    onClick={removeNonDairyItems}
                    className="rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-9 px-4.5 shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Order Dairy Items Only (Pickup)</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={removeDairyItems}
                    className="rounded-full border-black text-black hover:bg-black hover:text-white font-bold text-xs h-9 px-4.5 shadow-xs cursor-pointer flex items-center gap-1.5 transition-all"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Order Non-Dairy Only (Delivery)</span>
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Form Details (8 Cols) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              <form id="checkout-form" onSubmit={handleCheckoutAndPay} className="space-y-6">

                {/* ==================================================== */}
                {/* CARD 1: PICKUP BRANCH (OR DELIVERY ADDRESS IF NON-DAIRY) */}
                {/* ==================================================== */}
                {!isHomeDelivery ? (
                  /* DAIRY ITEMS: STRICTLY STORE COUNTER PICKUP (Original Screen) */
                  <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <MapPin className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                            Pickup Branch
                          </h2>
                          <p className="text-xs text-[#555555] font-normal">
                            Direct counter pickup • Zero delivery transit delay
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsOutletModalOpen(true)}
                        className="rounded-full text-xs font-semibold border-black text-black hover:bg-black hover:text-white transition-colors h-8 px-3.5 cursor-pointer"
                      >
                        Change Branch
                      </Button>
                    </div>

                    {/* Branch Details Card */}
                    {selectedOutlet ? (
                      <div className="rounded-2xl border border-[#E8DCC8] bg-[#F7F2E7] p-4 sm:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="font-sans font-bold text-base text-[#111111] block">
                              {selectedOutlet.name}
                            </span>
                            <p className="text-xs text-[#444444] font-normal leading-relaxed">
                              {selectedOutlet.address?.street ? `${selectedOutlet.address.street}, ` : ""}
                              {selectedOutlet.address?.city || "Sheikhpura"}, {selectedOutlet.address?.state || "Bihar"} {selectedOutlet.address?.pincode || "811105"}
                            </p>
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-black bg-white px-3 py-1 rounded-full border border-black shadow-2xs shrink-0">
                            {selectedOutlet.code || "QP-SHEIKHPURA-597"}
                          </span>
                        </div>

                        <div className="pt-2.5 border-t border-[#E8DCC8] flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-[#333333] font-medium">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#8b1e1e]" />
                            <span>
                              {selectedOutlet.operatingHours?.openingTime || selectedOutlet.operatingHours?.open || "06:00"} – {selectedOutlet.operatingHours?.closingTime || selectedOutlet.operatingHours?.close || "22:00"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#8b1e1e]" />
                            <span>{selectedOutlet.phone || "9876543210"}</span>
                          </div>
                          <div className="sm:ml-auto flex items-center gap-1.5 text-emerald-800 text-[11px] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Verified Pickup Counter</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#E8DCC8] bg-[#F7F2E7] p-5 text-center space-y-2">
                        <p className="text-xs font-medium text-[#555555]">No pickup outlet selected yet.</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setIsOutletModalOpen(true)}
                          className="rounded-full text-xs font-semibold border-black"
                        >
                          Select Branch
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* NON-DAIRY ITEMS: STRICTLY HOME DELIVERY (Takeaway not available) */
                  <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E8DCC8] pb-3.5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <Truck className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                            Home Delivery Address
                          </h2>
                          <p className="text-xs text-[#555555] font-normal">
                            Non-dairy products are dispatched directly to your address across PAN India
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-[#8b1e1e] text-white font-bold text-xs flex items-center gap-1 px-3 py-1">
                        <Truck className="w-3 h-3" />
                        <span>HOME DELIVERY ONLY</span>
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Flat / House No., Apartment &amp; Street Address <span className="text-[#8b1e1e]">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <Input
                            type="text"
                            required
                            value={street}
                            onChange={(e) => setStreet(e.target.value)}
                            placeholder="House/Flat no., building, street, locality"
                            className="pl-10 h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Pincode <span className="text-[#8b1e1e]">*</span>
                        </label>
                        <Input
                          type="text"
                          required
                          maxLength={6}
                          value={pincode}
                          onChange={handlePincodeChange}
                          placeholder="Enter 6-digit postal pincode"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          City <span className="text-[#8b1e1e]">*</span>
                        </label>
                        <Input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City / District"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          State <span className="text-[#8b1e1e]">*</span>
                        </label>
                        <Input
                          type="text"
                          required
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          placeholder="State"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Landmark (Optional)
                        </label>
                        <Input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Nearby landmark (e.g. Near Park / Bank)"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================================================== */}
                {/* CARD 2: PICKUP / CUSTOMER CONTACT DETAILS */}
                {/* ==================================================== */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                      <User className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                        {isHomeDelivery ? "Customer Contact Details" : "Pickup Contact Details"}
                      </h2>
                      <p className="text-xs text-[#555555] font-normal">
                        {isHomeDelivery
                          ? "Delivery updates and shipment tracking SMS will be sent to this number."
                          : "The 6-digit pickup OTP will be generated for this mobile number."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                        Full Name <span className="text-[#8b1e1e]">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                          <User className="w-4 h-4" />
                        </div>
                        <Input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Enter your full name"
                          className="pl-10 h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                        Mobile Phone (Required for OTP) <span className="text-[#8b1e1e]">*</span>
                      </label>
                      <div className="relative flex rounded-xl border border-[#D8CAB3] bg-white shadow-xs overflow-hidden focus-within:border-[#8b1e1e] focus-within:ring-2 focus-within:ring-[#8b1e1e]/15">
                        <div className="flex items-center px-3.5 bg-[#FAF6EE] border-r border-[#E3D6C1] text-xs font-bold text-[#222222] select-none">
                          <Phone className="w-3.5 h-3.5 mr-1 text-[#8b1e1e]" />
                          <span>+91</span>
                        </div>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="Enter 10-digit mobile number"
                          className="w-full h-11.5 px-3.5 bg-transparent text-[#111111] font-medium placeholder:text-neutral-400 text-sm focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                        Email Address (Optional)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <Input
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="Enter email address (optional)"
                          className="pl-10 h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error Banner */}
                {errorMessage && (
                  <div className="rounded-2xl border border-red-300 bg-red-50 p-4 sm:p-5 flex items-start gap-3 text-red-900 animate-in fade-in shadow-xs">
                    <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                    <p className="text-xs font-medium leading-relaxed">{errorMessage}</p>
                  </div>
                )}
              </form>
            </div>

            {/* Right Column: Order Summary & Purity Guarantee (Sticky together!) */}
            <div className="lg:col-span-5 xl:col-span-4 sticky top-20 sm:top-24 space-y-4">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="font-sans font-bold text-lg text-[#111111] pb-3 border-b border-[#E8DCC8]">
                  Order Summary
                </h3>

                {/* Items List (compact preview) */}
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1 divide-y divide-[#E8DCC8]/60">
                  {items.map((item) => (
                    <div key={`${item.productId}-${item.variantSku || ""}`} className="pt-3 first:pt-0 flex items-center gap-3">
                      <div className="relative w-11 h-11 rounded-xl bg-[#EFE4D2] border border-[#E8DCC8] shrink-0 overflow-hidden shadow-2xs">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="44px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-black">
                            QP
                          </div>
                        )}
                      </div>
                      <div className="grow min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                            {item.name}
                          </p>
                          {item.isDairy === false ? (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded shrink-0 flex items-center gap-0.5">
                              <Truck className="w-2.5 h-2.5" />
                              <span>Delivery</span>
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-[#8b1e1e] bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded shrink-0 flex items-center gap-0.5">
                              <Store className="w-2.5 h-2.5" />
                              <span>Pickup</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-normal text-[#666666]">
                          Qty: {item.quantity} {item.unit ? `• Weight: ${item.unit}` : ""}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-xs sm:text-sm text-[#111111]">
                          {formatPrice((item.discountedPrice || item.price) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotals & Delivery (Exact match to Cart Order Summary) */}
                <div className="border-t border-[#E8DCC8] pt-3.5 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">Items Subtotal ({count})</span>
                    <span className="font-sans font-bold text-xs sm:text-sm text-black">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">
                      {isHomeDelivery ? "Home Delivery" : "Store Pickup"}
                    </span>
                    <span className="font-sans font-bold text-xs text-emerald-700 uppercase tracking-wider">
                      FREE
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">Taxes &amp; Packaging</span>
                    <span className="font-sans font-medium text-xs text-black">Included</span>
                  </div>

                  <div className="pt-3 border-t border-[#E8DCC8] flex justify-between items-baseline">
                    <span className="font-sans font-bold text-sm sm:text-base text-black">
                      Total Due
                    </span>
                    <span className="font-sans font-extrabold text-xl sm:text-2xl text-black tracking-tight">
                      {formatPrice(totalAmount)}
                    </span>
                  </div>
                </div>

                {/* Pay Button */}
                <Button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting || isVerifyingPayment || isMixedCart}
                  className="w-full h-12 rounded-xl font-sans font-bold text-sm text-white tracking-wider uppercase shadow-xs transition-colors flex items-center justify-center gap-2 bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isVerifyingPayment ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Verifying Payment...</span>
                    </>
                  ) : isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Opening Cashfree...</span>
                    </>
                  ) : isMixedCart ? (
                    <span>Resolve Mixed Items to Pay</span>
                  ) : (
                    <>
                      <span>Pay {formatPrice(totalAmount)}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

                {/* Instant Counter Reservation / Dispatch */}
                <div className="pt-0.5 text-center space-y-0.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#111111]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>
                      {isHomeDelivery ? "Instant Order Dispatch" : "Instant Counter Reservation"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#666666] font-normal">
                    {isMixedCart
                      ? "Mixed Cart Detected: Please resolve fulfillment conflict above."
                      : isHomeDelivery
                      ? "Courier dispatch details generated immediately upon verified payment."
                      : "Pickup OTP is generated immediately upon verified payment."}
                  </p>
                </div>
              </div>

              {/* Purity Guarantee Badge (Sticky together with Order Summary!) */}
              <div className="rounded-2xl border border-[#E8DCC8] bg-[#fefbf3] p-3.5 text-center flex items-center justify-center gap-2.5 shadow-2xs">
                <div className="w-7 h-7 rounded-lg bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                  <ShieldCheck className="w-4 h-4 stroke-[2]" />
                </div>
                <span className="text-xs font-medium text-[#222222]">
                  Backed by QuickPoint&apos;s 100% Purity &amp; Freshness Guarantee.
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* Outlet Selector Modal */}
      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </div>
  );
}
