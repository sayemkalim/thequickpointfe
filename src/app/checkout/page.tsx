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
  CreateOrderPayload,
} from "@/lib/api/endpoints";
import { formatPrice, cn } from "@/lib/utils";
import { lookupPincode, fetchLocationByPincode } from "@/lib/pincode";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import CheckoutSteps from "@/components/cart/CheckoutSteps";
import {
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  User,
  Mail,
  Loader2,
  ShoppingBag,
  Truck,
  Store,
  AlertTriangle,
  ArrowRight,
  Home,
  Briefcase,
} from "lucide-react";

declare global {
  interface Window {
    Cashfree?: (config: { mode: "sandbox" | "production" | string }) => {
      checkout: (options: {
        paymentSessionId: string;
        redirectTarget?: "_modal" | "_self" | "_blank";
      }) => Promise<{
        paymentDetails?: any;
        error?: { message: string; code?: string };
        redirect?: boolean;
      }>;
    };
  }
}

// Reliable Cashfree JS SDK v3 loader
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
  } = useCartStore();
  const { selectedOutlet, setOutlet } = useOutletStore();
  const { isAuthenticated, user } = useAuthStore();

  // Smart Inventory Awareness helper:
  // Detect if any items in cart cannot be fulfilled via store takeaway at physical outlet
  // (e.g. non-dairy regional items shipped only from Central Warehouse, or items with 0 stock at outlet)
  const isItemUnavailableForPickup = (item: {
    name?: string;
    isDairy?: boolean;
    availableStock?: number;
  }) => {
    if (item.isDairy === false) return true;
    const nameLower = (item.name || "").toLowerCase();
    if (
      nameLower.includes("chura") ||
      nameLower.includes("poha") ||
      nameLower.includes("makhana") ||
      nameLower.includes("sattu")
    ) {
      return true;
    }
    if (item.availableStock !== undefined && item.availableStock <= 0) {
      return true;
    }
    return false;
  };

  const outOfStockForPickup = items.filter(isItemUnavailableForPickup);
  const hasUnavailablePickupItems = outOfStockForPickup.length > 0;

  // Fulfillment Selection:
  // Default to delivery if items are unavailable at outlet, otherwise pickup/delivery
  const [fulfillmentType, setFulfillmentType] = useState<"delivery" | "pickup">(
    hasUnavailablePickupItems ? "delivery" : "pickup"
  );

  useEffect(() => {
    if (hasUnavailablePickupItems) {
      setFulfillmentType("delivery");
    }
  }, [hasUnavailablePickupItems]);

  // Contact Details: Automatically pre-filled with logged-in user credentials
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Home Delivery Address fields
  const [street, setStreet] = useState("");
  const [locality, setLocality] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [addressType, setAddressType] = useState<"home" | "work">("home");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stockSwitchAlert, setStockSwitchAlert] = useState<string | null>(null);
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

  // If no outlet is selected in store yet, pick the default one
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

  const cartSubtotal = mounted ? subtotal() : 0;
  const count = mounted ? totalItems() : 0;
  const deliveryFee = 0; // Free delivery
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
    setStockSwitchAlert(null);

    if (isSubmitting || isVerifyingPayment) return;

    // Prevent lost sales: If user is on Store Takeaway and item is out of stock at outlet,
    // immediately show smart alert with one-click switch to Home Delivery!
    if (fulfillmentType === "pickup" && hasUnavailablePickupItems) {
      setStockSwitchAlert(
        `"${outOfStockForPickup[0].name}" is out of stock at this outlet for takeaway. Please choose Home Delivery or select another outlet.`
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

    // Validation by fulfillment type
    if (fulfillmentType === "delivery") {
      if (!street.trim()) {
        setErrorMessage("Please enter your flat / house number and street address.");
        return;
      }
      const cleanPincode = pincode.replace(/\D/g, "");
      if (cleanPincode.length !== 6) {
        setErrorMessage("Please enter a valid 6-digit postal pincode.");
        return;
      }
      if (!city.trim()) {
        setErrorMessage("Please enter your delivery city.");
        return;
      }
      if (!state.trim()) {
        setErrorMessage("Please enter your delivery state.");
        return;
      }
    } else {
      // Pickup validation
      if (!selectedOutlet) {
        setErrorMessage("Please select a QuickPoint outlet for pickup before proceeding.");
        setIsOutletModalOpen(true);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // Step 1 (Initiate Order): Call POST /api/order
      // Backend reserves stock and returns gatewayDetails.paymentSessionId
      let payload: CreateOrderPayload;

      const orderItems = items.map((i) => ({
        product: i.productId,
        quantity: i.quantity,
        variant_sku: i.variantSku || "base",
      }));

      if (fulfillmentType === "delivery") {
        payload = {
          items: orderItems,
          fulfillmentType: "delivery",
          customerName: customerName.trim(),
          customerPhone: cleanPhone.slice(-10),
          customerEmail: customerEmail.trim() || undefined,
          address: {
            name: customerName.trim(),
            mobile: cleanPhone.slice(-10),
            street: street.trim(),
            address_line: street.trim(),
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            landmark: landmark.trim() || undefined,
            locality: locality.trim() || street.trim(),
            addressType: addressType || "home",
          },
          shippingCost: 0,
          paymentGateway: "cashfree",
        };
      } else {
        payload = {
          items: orderItems,
          fulfillmentType: "pickup",
          franchiseId: selectedOutlet!._id,
          customerName: customerName.trim(),
          customerPhone: cleanPhone.slice(-10),
          customerEmail: customerEmail.trim() || undefined,
          paymentGateway: "cashfree",
        };
      }

      const res = await orderApi.createOrder(payload);

      if (!res || !res.success || !res.data) {
        const errMsg = res?.message || "Failed to initiate order. Please try again.";
        const isStockIssue =
          errMsg.toLowerCase().includes("stock") ||
          errMsg.toLowerCase().includes("out of stock") ||
          errMsg.toLowerCase().includes("outlet") ||
          errMsg.toLowerCase().includes("takeaway") ||
          errMsg.toLowerCase().includes("inventory") ||
          errMsg.toLowerCase().includes("home delivery");

        if (fulfillmentType === "pickup" && isStockIssue) {
          setStockSwitchAlert(errMsg);
          setErrorMessage(null);
          setIsSubmitting(false);
          setIsVerifyingPayment(false);
          return;
        }
        throw new Error(errMsg);
      }

      const orderId =
        res.data.order?._id ||
        (res.data as any)?._id ||
        (res.data as any)?.orderId ||
        (res as any)?.order?._id;

      const paymentSessionId =
        res.data.gatewayDetails?.payment_session_id ||
        res.data.gatewayDetails?.paymentSessionId ||
        (res.data as any)?.paymentSessionId ||
        (res.data as any)?.payment_session_id;

      if (!paymentSessionId) {
        throw new Error("Payment session could not be created by Cashfree. Your order has not been placed.");
      }

      // Step 2 (Checkout Modal): Open Cashfree Web SDK popup using paymentSessionId with redirectTarget: "_modal"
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
              // Step 4 (Verify Payment): Payment completed in modal -> Call POST /api/order/verify-payment
              setIsVerifyingPayment(true);
              try {
                const cfPaymentId =
                  result.paymentDetails.cf_payment_id ||
                  result.paymentDetails.paymentId ||
                  result.paymentDetails.payment_id ||
                  result.paymentDetails.referenceId ||
                  result.paymentDetails.order_id ||
                  "cashfree_verified";

                const verifyRes = await orderApi.verifyOrderPayment({
                  orderId,
                  cashfree_payment_id: String(cfPaymentId),
                  gateway: "cashfree",
                });

                // Step 5 (Order Confirmed): Only upon receiving success: true from verify-payment, clear cart & redirect
                if (verifyRes && (verifyRes.success || verifyRes.statusCode === 200)) {
                  clearCart();
                  router.push(`/order-success?orderId=${orderId}`);
                } else {
                  setErrorMessage(
                    verifyRes?.message ||
                      "Payment verification pending or unsuccessful. Order not confirmed. If money was deducted, please contact support."
                  );
                  setIsSubmitting(false);
                  setIsVerifyingPayment(false);
                }
              } catch (verifyErr: any) {
                console.error("Payment verification failed:", verifyErr);
                setErrorMessage(
                  verifyErr?.response?.data?.message ||
                    verifyErr?.message ||
                    "Payment verification failed. Your order has not been placed. If money was debited, please contact support."
                );
                setIsSubmitting(false);
                setIsVerifyingPayment(false);
              }
            } else if (result?.error) {
              // Step 3: Payment rejected or failed in popup -> DO NOT mark order placed and DO NOT clear cart
              setErrorMessage(
                "Payment failed: " +
                  (result.error.message || "Payment was rejected or cancelled. Your order was not placed.")
              );
              setIsSubmitting(false);
              setIsVerifyingPayment(false);
            } else {
              // Step 3 (Handle Cancel/Close): User closed or cancelled Cashfree popup
              // DO NOT mark order placed and DO NOT clear cart
              setErrorMessage(
                "Payment was not completed. Your order has not been placed, and your cart items are saved."
              );
              setIsSubmitting(false);
              setIsVerifyingPayment(false);
            }
          })
          .catch((err: any) => {
            setErrorMessage(err.message || "Cashfree payment modal could not be loaded. Please try again.");
            setIsSubmitting(false);
            setIsVerifyingPayment(false);
          });
      } catch (sdkError: any) {
        console.error("Cashfree SDK modal error:", sdkError);
        setErrorMessage("Payment gateway SDK could not be initialized. Order not placed. Please try again.");
        setIsSubmitting(false);
        setIsVerifyingPayment(false);
      }
    } catch (err: unknown) {
      const error = err as any;
      const errMsg =
        error?.response?.data?.message ||
        error?.message ||
        "Checkout failed. Selected item may be out of stock in this outlet.";

      const isStockIssue =
        errMsg.toLowerCase().includes("stock") ||
        errMsg.toLowerCase().includes("out of stock") ||
        errMsg.toLowerCase().includes("outlet") ||
        errMsg.toLowerCase().includes("takeaway") ||
        errMsg.toLowerCase().includes("inventory") ||
        errMsg.toLowerCase().includes("home delivery");

      if (fulfillmentType === "pickup" && isStockIssue) {
        setStockSwitchAlert(errMsg);
        setErrorMessage(null);
      } else {
        setErrorMessage(errMsg);
      }
      setIsSubmitting(false);
      setIsVerifyingPayment(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-4 sm:py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
          {/* Top Checkout Steps Indicator */}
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
          {/* SMART INVENTORY ALERT: OUT OF STOCK AT OUTLET FOR TAKEAWAY */}
          {/* Proactively shown right when Store Takeaway is selected BEFORE placing order */}
          {/* ==================================================== */}
          {(fulfillmentType === "pickup" && hasUnavailablePickupItems) || stockSwitchAlert ? (
            <div className="rounded-2xl border-2 border-[#8b1e1e] bg-amber-50 p-4 sm:p-5 space-y-3 animate-in fade-in shadow-xs">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#8b1e1e] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-sans font-bold text-sm text-[#111111]">
                    {stockSwitchAlert
                      ? stockSwitchAlert
                      : outOfStockForPickup.length === 1
                      ? `"${outOfStockForPickup[0].name}" is out of stock at this outlet for takeaway. Please choose Home Delivery or select another outlet.`
                      : `"${outOfStockForPickup.map((i) => i.name).join('", "')}" are out of stock at this outlet for takeaway. Please choose Home Delivery or select another outlet.`}
                  </p>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Want this delivered to your doorstep instead? Our Central Warehouse has inventory ready to fulfill your entire order across PAN India.
                  </p>
                </div>
              </div>
              <div className="pt-1 flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("delivery");
                    setStockSwitchAlert(null);
                    setErrorMessage(null);
                  }}
                  className="rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-9 px-5 cursor-pointer shadow-xs flex items-center gap-1.5 transition-all"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Switch to Home Delivery &amp; Continue</span>
                </Button>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Form Details (8 Cols) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              <form id="checkout-form" onSubmit={handleCheckoutAndPay} className="space-y-6">

                {/* ==================================================== */}
                {/* SECTION 1: FULFILLMENT SELECTOR */}
                {/* ==================================================== */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-6 shadow-xs space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                        Fulfillment Method
                      </h2>
                      <p className="text-xs text-[#555555] font-normal">
                        {fulfillmentType === "delivery"
                          ? "Fulfilled by Central Warehouse or local outlet directly to your address."
                          : "Counter takeaway from physical store outlet."}
                      </p>
                    </div>

                    {/* Interactive Dual Toggle */}
                    <div className="inline-flex rounded-full bg-[#FAF5ED] p-1 border border-[#E8DCC8] self-start sm:self-auto shadow-2xs">
                      <button
                        type="button"
                        onClick={() => {
                          setFulfillmentType("delivery");
                          setStockSwitchAlert(null);
                          setErrorMessage(null);
                        }}
                        className={cn(
                          "flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer",
                          fulfillmentType === "delivery"
                            ? "bg-[#8b1e1e] text-white shadow-xs"
                            : "text-[#555555] hover:text-[#111111]"
                        )}
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Home Delivery</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setFulfillmentType("pickup");
                          setErrorMessage(null);
                        }}
                        className={cn(
                          "flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer relative",
                          fulfillmentType === "pickup"
                            ? "bg-[#8b1e1e] text-white shadow-xs"
                            : "text-[#555555] hover:text-[#111111]"
                        )}
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>Store Takeaway</span>
                        {hasUnavailablePickupItems && (
                          <span className="text-[10px] font-bold text-amber-900 bg-amber-200/90 px-1.5 py-0.2 rounded-full">
                            Notice
                          </span>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Reassuring Note for Home Delivery when Cart has Takeaway-Unavailable Items */}
                  {fulfillmentType === "delivery" && hasUnavailablePickupItems && (
                    <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-3.5 flex items-center gap-2.5 text-xs text-emerald-950 font-medium animate-in fade-in">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>
                        <strong>Home Delivery Active:</strong> All items in your cart (including {outOfStockForPickup.map((i) => `"${i.name}"`).join(", ")}) are fulfilled safely via Central Warehouse PAN India doorstep dispatch.
                      </span>
                    </div>
                  )}
                </div>

                {/* ==================================================== */}
                {/* SECTION 2: ADDRESS (IF DELIVERY) OR OUTLET (IF PICKUP) */}
                {/* ==================================================== */}
                {fulfillmentType === "delivery" ? (
                  /* HOME DELIVERY: Full shipping address (Outlet is NOT needed) */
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
                            Direct dispatch to your doorstep across PAN India
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                        FREE SHIPPING
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Street / Address Line */}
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
                            placeholder="House/Flat no., building, street address"
                            className="pl-10 h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                          />
                        </div>
                      </div>

                      {/* Locality */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Locality / Area
                        </label>
                        <Input
                          type="text"
                          value={locality}
                          onChange={(e) => setLocality(e.target.value)}
                          placeholder="Locality, colony or area"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      {/* Landmark */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Landmark (Optional)
                        </label>
                        <Input
                          type="text"
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          placeholder="Nearby landmark (e.g. Near SBI Bank)"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      {/* Pincode */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Postal Pincode <span className="text-[#8b1e1e]">*</span>
                        </label>
                        <Input
                          type="text"
                          required
                          maxLength={6}
                          value={pincode}
                          onChange={handlePincodeChange}
                          placeholder="6-digit pincode"
                          className="h-11.5 rounded-xl bg-white border-[#D8CAB3] text-[#111111] font-medium placeholder:text-neutral-400 focus:border-[#8b1e1e] focus:ring-2 focus:ring-[#8b1e1e]/15 shadow-xs"
                        />
                      </div>

                      {/* City */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          City / District <span className="text-[#8b1e1e]">*</span>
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

                      {/* State */}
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

                      {/* Address Type */}
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                          Address Type
                        </label>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setAddressType("home")}
                            className={cn(
                              "flex items-center gap-1.5 px-4 h-11 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                              addressType === "home"
                                ? "bg-[#8b1e1e] text-white border-[#8b1e1e] shadow-xs"
                                : "bg-white text-[#444444] border-[#D8CAB3] hover:bg-[#FAF5ED]"
                            )}
                          >
                            <Home className="w-3.5 h-3.5" />
                            <span>Home</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddressType("work")}
                            className={cn(
                              "flex items-center gap-1.5 px-4 h-11 rounded-xl text-xs font-bold border transition-all cursor-pointer",
                              addressType === "work"
                                ? "bg-[#8b1e1e] text-white border-[#8b1e1e] shadow-xs"
                                : "bg-white text-[#444444] border-[#D8CAB3] hover:bg-[#FAF5ED]"
                            )}
                          >
                            <Briefcase className="w-3.5 h-3.5" />
                            <span>Work / Office</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* STORE TAKEAWAY (PICKUP): Outlet Selection (Delivery address is NOT needed) */
                  <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                          <MapPin className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                            Pickup Branch Outlet
                          </h2>
                          <p className="text-xs text-[#555555] font-normal">
                            Direct counter collection • Pickup OTP is revealed after verified payment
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

                    {/* Notice if items in cart are unavailable for this outlet */}
                    {hasUnavailablePickupItems && (
                      <div className="rounded-2xl border-2 border-[#8b1e1e] bg-amber-50 p-4 space-y-2 animate-in fade-in">
                        <div className="flex items-start gap-2.5">
                          <AlertTriangle className="w-4.5 h-4.5 text-[#8b1e1e] shrink-0 mt-0.5" />
                          <div className="text-xs space-y-0.5">
                            <p className="font-sans font-bold text-[#111111]">
                              {outOfStockForPickup.map((i) => `"${i.name}"`).join(", ")} cannot be picked up at {selectedOutlet?.name || "this outlet"}.
                            </p>
                            <p className="text-[#555555]">
                              These items are stocked at our Central Warehouse and can only be fulfilled via Home Delivery.
                            </p>
                          </div>
                        </div>
                        <div className="pt-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setFulfillmentType("delivery");
                              setStockSwitchAlert(null);
                              setErrorMessage(null);
                            }}
                            className="rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-8 px-4 cursor-pointer shadow-xs flex items-center gap-1.5"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Switch to Home Delivery</span>
                          </Button>
                        </div>
                      </div>
                    )}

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
                )}

                {/* ==================================================== */}
                {/* SECTION 3: CUSTOMER CONTACT DETAILS */}
                {/* ==================================================== */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                      <User className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                        Customer Contact Details
                      </h2>
                      <p className="text-xs text-[#555555] font-normal">
                        {fulfillmentType === "pickup"
                          ? "The pickup OTP and order updates will be sent to this number."
                          : "Shipment tracking and delivery updates will be sent to this number."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-1">
                    {/* Full Name */}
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

                    {/* Mobile Phone */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#333333]">
                        Mobile Phone (Required for OTP &amp; Updates) <span className="text-[#8b1e1e]">*</span>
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

                    {/* Email */}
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

            {/* Right Column: Order Summary & Purity Guarantee */}
            <div className="lg:col-span-5 xl:col-span-4 sticky top-20 sm:top-24 space-y-4">
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="font-sans font-bold text-lg text-[#111111] pb-3 border-b border-[#E8DCC8]">
                  Order Summary
                </h3>

                {/* Items List preview */}
                <div className="space-y-3 max-h-56 overflow-y-auto pr-1 divide-y divide-[#E8DCC8]/60">
                  {items.map((item) => {
                    const isItemUnavailableAtOutlet = isItemUnavailableForPickup(item);

                    return (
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
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                              {item.name}
                            </p>
                            {fulfillmentType === "pickup" && isItemUnavailableAtOutlet ? (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded shrink-0 flex items-center gap-1">
                                <Truck className="w-2.5 h-2.5" />
                                <span>Delivery Only</span>
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded shrink-0 flex items-center gap-0.5">
                                {fulfillmentType === "delivery" ? (
                                  <>
                                    <Truck className="w-2.5 h-2.5" />
                                    <span>Delivery</span>
                                  </>
                                ) : (
                                  <>
                                    <Store className="w-2.5 h-2.5" />
                                    <span>Pickup</span>
                                  </>
                                )}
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
                    );
                  })}
                </div>

                {/* Subtotals & Delivery */}
                <div className="border-t border-[#E8DCC8] pt-3.5 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">Items Subtotal ({count})</span>
                    <span className="font-sans font-bold text-xs sm:text-sm text-black">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">
                      {fulfillmentType === "delivery" ? "Home Delivery" : "Store Takeaway Pickup"}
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
                {fulfillmentType === "pickup" && hasUnavailablePickupItems ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setFulfillmentType("delivery");
                      setStockSwitchAlert(null);
                      setErrorMessage(null);
                    }}
                    className="w-full h-12 rounded-xl font-sans font-bold text-sm text-white tracking-wider uppercase shadow-xs transition-colors flex items-center justify-center gap-2 bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] cursor-pointer"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Switch to Home Delivery to Pay ({formatPrice(totalAmount)})</span>
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    form="checkout-form"
                    disabled={isSubmitting || isVerifyingPayment}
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
                    ) : (
                      <>
                        <span>Pay {formatPrice(totalAmount)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                )}

                {/* Instant Counter Reservation / Dispatch */}
                <div className="pt-0.5 text-center space-y-0.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#111111]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>
                      {fulfillmentType === "delivery" ? "PAN India Doorstep Delivery" : "Instant Counter Reservation"}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#666666] font-normal">
                    {fulfillmentType === "delivery"
                      ? "Order dispatched directly to your address upon verified payment."
                      : "Pickup OTP is generated immediately upon verified payment."}
                  </p>
                </div>
              </div>

              {/* Purity Guarantee Badge */}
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
