"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import LoginModal from "@/components/auth/LoginModal";
import { useCartStore, isItemUnavailableForTakeaway, isDairyItem } from "@/store/useCartStore";
import { CartItem } from "@/types";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  orderApi,
  outletApi,
  addressApi,
  rewardApi,
  CreateOrderPayload,
} from "@/lib/api/endpoints";
import { usePublicShippingCharge } from "@/hooks/usePublicShippingCharge";
import { SavedAddress, RewardSummary } from "@/types";
import SavedAddressesSection from "@/components/address/SavedAddressesSection";
import { formatPrice, cn, getOutletGoogleMapsUrl } from "@/lib/utils";
import { lookupPincode, fetchLocationByPincode } from "@/lib/pincode";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import CheckoutSteps from "@/components/cart/CheckoutSteps";
import CouponSection from "@/components/checkout/CouponSection";
import RewardHistoryModal from "@/components/reward/RewardHistoryModal";
import CashbackTermsModal from "@/components/reward/CashbackTermsModal";
import { calculateCouponDiscount } from "@/types/coupon";
import {
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Check,
  Phone,
  User,
  Loader2,
  ShoppingBag,
  Truck,
  Store,
  AlertTriangle,
  ArrowRight,
  Home,
  Briefcase,
  CreditCard,
  Trash2,
  TicketPercent,
  Tag,
  X,
  Lock,
  Coins,
  Gift,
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
    fulfillmentType,
    setFulfillmentType,
    removeDairyItems,
    removeTakeawayUnavailableItems,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    markItemOutOfStock,
  } = useCartStore();
  const { selectedOutlet, setOutlet, outletInventoryMap, isInventoryLoaded } = useOutletStore();
  const { isAuthenticated, user, updateUser } = useAuthStore();

  // Smart Inventory Scanning:
  // Detect if any items in cart cannot be fulfilled via store takeaway at selected outlet
  const dairyItems = items.filter(isDairyItem);
  const nonDairyItems = items.filter((i) => !isDairyItem(i));
  const hasDairy = dairyItems.length > 0;
  const hasNonDairy = nonDairyItems.length > 0;
  const isMixedCart = hasDairy && hasNonDairy;

  const checkUnavailableForTakeaway = (i: CartItem) => {
    return isItemUnavailableForTakeaway(
      i,
      outletInventoryMap,
      isInventoryLoaded,
      Boolean(selectedOutlet)
    );
  };

  const homeDeliveryOnlyItems = items.filter(
    (i) => !isDairyItem(i) && checkUnavailableForTakeaway(i)
  );
  const outOfStockForPickup = items.filter(checkUnavailableForTakeaway);
  const hasUnavailablePickupItems = outOfStockForPickup.length > 0;
  const isFulfillmentConflict = hasDairy && homeDeliveryOnlyItems.length > 0;

  // Contact Details: Automatically pre-filled with logged-in user credentials
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");

  // Home Delivery Address fields (as requested with full address fields)
  const [houseNo, setHouseNo] = useState("");
  const [street, setStreet] = useState("");
  const [locality, setLocality] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [addressType, setAddressType] = useState<"home" | "work" | "other">("home");

  // Saved Addresses State
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [savedAddressesList, setSavedAddressesList] = useState<SavedAddress[]>([]);
  const [isEnteringNewAddress, setIsEnteringNewAddress] = useState(false);
  const [shouldSaveNewAddress, setShouldSaveNewAddress] = useState(false);

  const handleSelectSavedAddress = useCallback((addr: SavedAddress) => {
    setSelectedSavedAddressId(addr._id);
    setIsEnteringNewAddress(false);
    if (addr.name) setCustomerName(addr.name);
    if (addr.mobile) {
      const cleanDigits = addr.mobile.replace(/\D/g, "");
      setCustomerPhone(cleanDigits.length > 10 ? cleanDigits.slice(-10) : cleanDigits);
    }
    const fullAddr = addr.address || addr.street || "";
    if (fullAddr.includes(",")) {
      const parts = fullAddr.split(",");
      setHouseNo(parts[0].trim());
      setStreet(parts.slice(1).join(", ").trim());
    } else {
      setHouseNo(fullAddr);
      setStreet(addr.street || fullAddr);
    }
    setCity(addr.city || "");
    setState(addr.state || "");
    setPincode(addr.pincode || "");
    if (addr.landmark) setLandmark(addr.landmark);
    if (addr.addressType) setAddressType((addr.addressType as any) || "home");
  }, []);

  // Payment Method: "online" (Cashfree) or "cod"
  const [paymentMethod, setPaymentMethod] = useState<"online" | "cod">("online");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stockSwitchAlert, setStockSwitchAlert] = useState<string | null>(null);
  const [backendStockModal, setBackendStockModal] = useState<{
    isOpen: boolean;
    type: "switch_to_delivery" | "switch_to_pickup";
    message: string;
  } | null>(null);
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Auto-verify & show confirmation if user closed/reloaded browser after Cashfree payment
  useEffect(() => {
    if (typeof window === "undefined") return;
    const pendingId = window.localStorage.getItem("pending_regular_order_id");
    if (!pendingId) return;

    let active = true;
    orderApi
      .verifyOrderPayment({ orderId: pendingId, gateway: "cashfree" })
      .then((res) => {
        if (!active) return;
        if (res?.success && res?.data) {
          window.localStorage.removeItem("pending_regular_order_id");
          clearCart();
          router.replace(`/order-success?orderId=${pendingId}`);
        }
      })
      .catch((err: any) => {
        if (err?.response?.status === 404) {
          window.localStorage.removeItem("pending_regular_order_id");
        }
      });

    return () => {
      active = false;
    };
  }, [clearCart, router]);

  // Reward Points State
  const [rewardSummary, setRewardSummary] = useState<RewardSummary | null>(null);
  const [useRewardPoints, setUseRewardPoints] = useState(false);
  const [isRewardHistoryOpen, setIsRewardHistoryOpen] = useState(false);
  const [isCashbackTermsOpen, setIsCashbackTermsOpen] = useState(false);
  const [isFirstOrder, setIsFirstOrder] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      rewardApi
        .getSummary()
        .then((res) => {
          if (res.success && res.data) {
            setRewardSummary(res.data);
            updateUser({ rewardPoints: res.data.balance });
          }
        })
        .catch((e) => console.warn("Failed to load rewards:", e));

      // Check order history to determine first-time order on this phone number
      orderApi
        .getOrderHistory()
        .then((res) => {
          const orders = res?.data?.data || [];
          const total = res?.data?.total ?? orders.length;
          setIsFirstOrder(total === 0);
        })
        .catch(() => {
          setIsFirstOrder((user?.rewardPoints ?? 0) === 0 && (rewardSummary?.recentTransactions?.length || 0) === 0);
        });

      // Listen for instant real-time reward changes
      const handleRewardsUpdated = (e: any) => {
        const fresh = e?.detail?.balance;
        if (typeof fresh === "number") {
          setRewardSummary((prev) => (prev ? { ...prev, balance: fresh } : null));
        }
      };
      window.addEventListener("qp_rewards_updated", handleRewardsUpdated);
      return () => window.removeEventListener("qp_rewards_updated", handleRewardsUpdated);
    } else {
      setRewardSummary(null);
      setUseRewardPoints(false);
      setIsFirstOrder(true);
    }
  }, [isAuthenticated, updateUser, user?.rewardPoints, rewardSummary]);

  // If a mixed cart with conflict reaches checkout, redirect to cart for clean 1-click split
  useEffect(() => {
    if (mounted && isFulfillmentConflict) {
      router.push("/cart");
    }
  }, [mounted, isFulfillmentConflict, router]);

  // Dairy items can NEVER be Home Delivery, even if out of stock
  useEffect(() => {
    if (hasDairy && fulfillmentType !== "pickup") {
      setFulfillmentType("pickup");
    } else if (hasUnavailablePickupItems && !hasDairy && fulfillmentType === "pickup") {
      setFulfillmentType("delivery");
    }
  }, [hasUnavailablePickupItems, hasDairy, fulfillmentType, setFulfillmentType]);

  // Guest order prompt: enforce user login on checkout
  useEffect(() => {
    if (mounted && !isAuthenticated) {
      setIsLoginModalOpen(true);
    }
  }, [mounted, isAuthenticated]);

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
  const {
    panIndiaShippingCharge,
    firstOrderCashbackEnabled,
    isShippingLoading,
  } = usePublicShippingCharge();

  const deliveryFee = fulfillmentType === "delivery" ? panIndiaShippingCharge : 0;
  const couponDiscount = mounted ? calculateCouponDiscount(appliedCoupon, cartSubtotal) : 0;
  const subtotalAfterCoupon = Math.max(0, cartSubtotal - couponDiscount);

  // Auto-remove applied coupon if cart subtotal falls below minimum required order amount
  useEffect(() => {
    if (
      appliedCoupon?.minOrderValue &&
      cartSubtotal > 0 &&
      cartSubtotal < appliedCoupon.minOrderValue
    ) {
      removeCoupon();
    }
  }, [appliedCoupon, cartSubtotal, removeCoupon]);

  // Reward points logic:
  // 1. First order on this number gets 100% cashback as points if order amount >= ₹200
  // 2. Redemption unlocks when user has >= 100 points (₹100)
  // 3. Once unlocked, every order can redeem up to 10% of total amount using reward points
  const userRewardBalance = rewardSummary?.balance ?? user?.rewardPoints ?? 0;
  const canRedeemRewards = userRewardBalance >= 100;
  const maxRedeemablePoints = canRedeemRewards
    ? Math.min(userRewardBalance, Math.floor(subtotalAfterCoupon * 0.10))
    : 0;
  const rewardDiscount =
    useRewardPoints && canRedeemRewards ? maxRedeemablePoints : 0;
  const payableSubtotal = Math.max(0, subtotalAfterCoupon - rewardDiscount);
  const totalAmount = Math.max(0, payableSubtotal + deliveryFee);

  const isEligibleForFirstOrderCashback =
    firstOrderCashbackEnabled && isFirstOrder && payableSubtotal >= 200;
  const potentialPointsEarned = isEligibleForFirstOrderCashback
    ? Math.floor(payableSubtotal) // 100% cashback in points
    : payableSubtotal >= 100
    ? Math.floor(payableSubtotal / 100) * 2
    : 0;

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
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
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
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

    // Guest checkout is strictly prohibited ("guest order nhi hoga kabhi bhi nhi")
    if (!isAuthenticated) {
      setErrorMessage("Please log in to place an order. Guest orders are not permitted.");
      setIsLoginModalOpen(true);
      return;
    }

    // Fresh dairy products are strictly Store Takeaway only (never Home Delivery, even if out of stock)
    if (fulfillmentType === "delivery" && hasDairy) {
      const dairyMsg = `Fresh dairy products (${dairyItems.map((i) => `"${i.name}"`).join(", ")}) are strictly Store Takeaway only. Home Delivery is not permitted.`;
      setErrorMessage(dairyMsg);
      setFulfillmentType("pickup");
      return;
    }

    // Non-dairy items out of stock for takeaway must switch to Home Delivery
    if (fulfillmentType === "pickup" && hasUnavailablePickupItems) {
      if (hasDairy) {
        const bannerMsg = `Some items in your cart are out of stock at this store. Fresh dairy cannot be delivered. Please select another store or remove unavailable items.`;
        setErrorMessage(bannerMsg);
        return;
      }
      const bannerMsg =
        outOfStockForPickup.length === 1
          ? `"${outOfStockForPickup[0].name}" is out of stock at this store for takeaway. Please choose Home Delivery or select another store.`
          : `"${outOfStockForPickup.map((i) => i.name).join('", "')}" are out of stock at this store for takeaway. Please choose Home Delivery or select another store.`;
      setStockSwitchAlert(bannerMsg);
      setBackendStockModal({
        isOpen: true,
        type: "switch_to_delivery",
        message: bannerMsg,
      });
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number for order verification & OTP.");
      return;
    }

    // Validation by fulfillment type
    if (fulfillmentType === "delivery") {
      if (!houseNo.trim()) {
        setErrorMessage("Please enter your House / Flat / Building No.");
        return;
      }
      if (!street.trim()) {
        setErrorMessage("Please enter your Street / Road / Area Name.");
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
        setErrorMessage("Please select a QuickPoint store for pickup before proceeding.");
        setIsOutletModalOpen(true);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // Step 1 (Initiate Order): Call POST /api/order (or /api/v1/dairy/orders/checkout)
      // Backend reserves stock and returns gatewayDetails.paymentSessionId
      let payload: CreateOrderPayload;

      const orderItems = items.map((i) => ({
        productId: i.productId,
        product: i.productId,
        quantity: i.quantity,
        variantSku: i.variantSku && i.variantSku !== "base" ? i.variantSku : null,
        variant_sku: i.variantSku && i.variantSku !== "base" ? i.variantSku : null,
      }));

      const clean10Phone = cleanPhone.slice(-10);
      const resolvedCustomerName = user?.name?.trim() || customerName?.trim() || "Customer";
      const resolvedCustomerEmail = user?.email?.trim() || customerEmail?.trim() || undefined;

      const guestInfoData = !isAuthenticated
        ? {
            name: resolvedCustomerName,
            mobile: clean10Phone,
            email: resolvedCustomerEmail,
          }
        : undefined;

      if (fulfillmentType === "delivery") {
        // If user opted to save this newly entered address to their account
        if (shouldSaveNewAddress && isAuthenticated && user) {
          addressApi
            .createAddress({
              name: resolvedCustomerName,
              mobile: clean10Phone,
              pincode: pincode.trim(),
              address: `${houseNo.trim()}, ${street.trim()}`,
              street: street.trim(),
              city: city.trim(),
              state: state.trim(),
              landmark: landmark.trim() || undefined,
              isPrimary: savedAddressesList.length === 0,
            })
            .catch((e) => console.warn("Failed to auto-save address:", e));
        }

        const couponDiscountVal = Number(couponDiscount || 0);
        const couponFields: Partial<CreateOrderPayload> = appliedCoupon
          ? {
              couponCode: appliedCoupon.code,
              coupon_code: appliedCoupon.code,
              coupon: appliedCoupon.code,
              couponId: (appliedCoupon as any)._id || (appliedCoupon as any).id,
              coupon_id: (appliedCoupon as any)._id || (appliedCoupon as any).id,
              code: appliedCoupon.code,
              voucherCode: appliedCoupon.code,
              promoCode: appliedCoupon.code,
              couponDiscountAmount: couponDiscountVal,
              coupon_discount_amount: couponDiscountVal,
              discountAmount: couponDiscountVal,
              discount_amount: couponDiscountVal,
              discount: couponDiscountVal,
              couponDiscount: couponDiscountVal,
              totalAmount: cartSubtotal,
              total_amount: cartSubtotal,
              subtotal: cartSubtotal,
              sub_total: cartSubtotal,
              finalTotalAmount: totalAmount,
              final_total_amount: totalAmount,
              discountedTotalAmount: totalAmount,
              discounted_total_amount: totalAmount,
            }
          : {
              totalAmount: cartSubtotal,
              total_amount: cartSubtotal,
              subtotal: cartSubtotal,
              sub_total: cartSubtotal,
              finalTotalAmount: totalAmount,
              final_total_amount: totalAmount,
              discountedTotalAmount: totalAmount,
              discounted_total_amount: totalAmount,
            };

        payload = {
          items: orderItems,
          fulfillmentType: "delivery",
          outletId: selectedOutlet?._id,
          franchiseId: selectedOutlet?._id,
          paymentMethod: paymentMethod,
          paymentGateway: "cashfree",
          customerName: resolvedCustomerName,
          customerPhone: clean10Phone,
          customerEmail: resolvedCustomerEmail,
          guestInfo: guestInfoData,
          address: {
            fullName: resolvedCustomerName,
            name: resolvedCustomerName,
            mobile: clean10Phone,
            phone: clean10Phone,
            houseNo: houseNo.trim(),
            street: street.trim(),
            address_line: `${houseNo.trim()}, ${street.trim()}`,
            city: city.trim(),
            state: state.trim(),
            pincode: pincode.trim(),
            landmark: landmark.trim() || undefined,
            locality: locality.trim() || street.trim(),
            addressType: addressType || "home",
          },
          shippingCost: deliveryFee,
          ...couponFields,
          redeemRewardPoints: useRewardPoints && canRedeemRewards,
          rewardPointsToRedeem: useRewardPoints && canRedeemRewards ? maxRedeemablePoints : 0,
        };
      } else {
        const couponDiscountVal = Number(couponDiscount || 0);
        const couponFields: Partial<CreateOrderPayload> = appliedCoupon
          ? {
              couponCode: appliedCoupon.code,
              coupon_code: appliedCoupon.code,
              coupon: appliedCoupon.code,
              couponId: (appliedCoupon as any)._id || (appliedCoupon as any).id,
              coupon_id: (appliedCoupon as any)._id || (appliedCoupon as any).id,
              code: appliedCoupon.code,
              voucherCode: appliedCoupon.code,
              promoCode: appliedCoupon.code,
              couponDiscountAmount: couponDiscountVal,
              coupon_discount_amount: couponDiscountVal,
              discountAmount: couponDiscountVal,
              discount_amount: couponDiscountVal,
              discount: couponDiscountVal,
              couponDiscount: couponDiscountVal,
              totalAmount: cartSubtotal,
              total_amount: cartSubtotal,
              subtotal: cartSubtotal,
              sub_total: cartSubtotal,
              finalTotalAmount: totalAmount,
              final_total_amount: totalAmount,
              discountedTotalAmount: totalAmount,
              discounted_total_amount: totalAmount,
            }
          : {
              totalAmount: cartSubtotal,
              total_amount: cartSubtotal,
              subtotal: cartSubtotal,
              sub_total: cartSubtotal,
              finalTotalAmount: totalAmount,
              final_total_amount: totalAmount,
              discountedTotalAmount: totalAmount,
              discounted_total_amount: totalAmount,
            };

        payload = {
          items: orderItems,
          fulfillmentType: "pickup",
          outletId: selectedOutlet!._id,
          franchiseId: selectedOutlet!._id,
          paymentMethod: paymentMethod,
          paymentGateway: "cashfree",
          customerName: resolvedCustomerName,
          customerPhone: clean10Phone,
          customerEmail: resolvedCustomerEmail,
          guestInfo: guestInfoData,
          ...couponFields,
          redeemRewardPoints: useRewardPoints && canRedeemRewards,
          rewardPointsToRedeem: useRewardPoints && canRedeemRewards ? maxRedeemablePoints : 0,
        };
      }

      const res = await orderApi.createOrder(payload, false);

      if (!res || !res.success || !res.data) {
        const errMsg = res?.message || "Failed to initiate order. Please try again.";
        const isDairyError =
          errMsg.toLowerCase().includes("dairy") ||
          errMsg.toLowerCase().includes("store takeaway (pickup) only") ||
          errMsg.toLowerCase().includes("takeaway only") ||
          errMsg.toLowerCase().includes("pickup only");

        const isStockIssue =
          errMsg.toLowerCase().includes("stock") ||
          errMsg.toLowerCase().includes("not available") ||
          errMsg.toLowerCase().includes("out of stock") ||
          errMsg.toLowerCase().includes("outlet") ||
          errMsg.toLowerCase().includes("inventory") ||
          errMsg.toLowerCase().includes("quantity");

        if (isDairyError || (hasDairy && isStockIssue) || isStockIssue) {
          // Identify affected items and mark them out of stock in cart
          let matched = false;
          items.forEach((item) => {
            if (
              errMsg.toLowerCase().includes(item.name.toLowerCase()) ||
              (hasDairy && isDairyItem(item) && (isDairyError || isStockIssue))
            ) {
              markItemOutOfStock(item.productId, item.variantSku);
              matched = true;
            }
          });

          if (!matched) {
            items.forEach((item) => {
              markItemOutOfStock(item.productId, item.variantSku);
            });
          }

          setIsSubmitting(false);
          setIsVerifyingPayment(false);
          // Redirect immediately to cart: cart turns dark, displays OUT OF STOCK, and checkout button is disabled
          router.push("/cart");
          return;
        }

        throw new Error(errMsg);
      }

      const orderId =
        res.data.order?._id ||
        (res.data as any)?._id ||
        (res.data as any)?.orderId ||
        (res as any)?.order?._id;

      // For Cash on Delivery (COD), order is confirmed without online payment gateway modal
      if (paymentMethod === "cod") {
        if (useRewardPoints && canRedeemRewards && maxRedeemablePoints > 0) {
          updateUser({ rewardPoints: Math.max(0, userRewardBalance - maxRedeemablePoints) });
        }
        useAuthStore.getState().refreshRewards();
        clearCart();
        router.push(`/order-success?orderId=${orderId}`);
        return;
      }

      const gatewayDetails = res.data.gatewayDetails || (res.data as any)?.gatewayDetails;
      const paymentSessionId =
        gatewayDetails?.payment_session_id ||
        gatewayDetails?.paymentSessionId ||
        (res.data as any)?.paymentSessionId ||
        (res.data as any)?.payment_session_id;

      if (!paymentSessionId || String(paymentSessionId).includes("mock")) {
        throw new Error(
          "Payment gateway session could not be established. Cashfree credentials may not be configured in backend. Please contact support or try again."
        );
      }

      // Step 2 (Checkout Modal): Open Cashfree Web SDK popup using paymentSessionId with dynamic mode
      try {
        const rawMode = String(
          gatewayDetails?.mode ||
          process.env.NEXT_PUBLIC_CASHFREE_MODE ||
          "production"
        ).toLowerCase().trim();
        const cfMode = rawMode === "sandbox" || rawMode === "test" ? "sandbox" : "production";
        const cleanSessionId = String(paymentSessionId).trim();

        if (typeof window !== "undefined") {
          window.localStorage.setItem("pending_regular_order_id", String(orderId));
        }

        const CashfreeFactory = await loadCashfreeSdk();
        const cashfree = CashfreeFactory({
          mode: cfMode,
        });

        cashfree
          .checkout({
            paymentSessionId: cleanSessionId,
            redirectTarget: "_modal",
          })
          .then(async (result: any) => {
            if (result?.error) {
              console.error("Cashfree checkout error:", result.error);
              setErrorMessage(
                result.error?.message ||
                  "Payment cancelled or could not be completed. Please try again."
              );
              setIsSubmitting(false);
              setIsVerifyingPayment(false);
              return;
            }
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
                if (verifyRes?.success && typeof window !== "undefined") {
                  window.localStorage.removeItem("pending_regular_order_id");
                }

                // Step 5 (Order Confirmed): Only upon receiving success: true from verify-payment, clear cart & redirect
                if (verifyRes && (verifyRes.success || verifyRes.statusCode === 200)) {
                  if (useRewardPoints && canRedeemRewards && maxRedeemablePoints > 0) {
                    updateUser({ rewardPoints: Math.max(0, userRewardBalance - maxRedeemablePoints) });
                  }
                  useAuthStore.getState().refreshRewards();
                  clearCart();
                  router.push(`/order-success?orderId=${orderId}`);
                } else {
                  const vErrMsg = (verifyRes?.message || "").toLowerCase();
                  if (vErrMsg.includes("stock") || vErrMsg.includes("inventory")) {
                    items.forEach((item) => markItemOutOfStock(item.productId, item.variantSku));
                    setIsSubmitting(false);
                    setIsVerifyingPayment(false);
                    router.push("/cart");
                    return;
                  }
                  setErrorMessage(
                    verifyRes?.message ||
                      "Payment verification pending or unsuccessful. Order not confirmed. If money was deducted, please contact support."
                  );
                  setIsSubmitting(false);
                  setIsVerifyingPayment(false);
                }
              } catch (verifyErr: any) {
                console.error("Payment verification failed:", verifyErr);
                const vErrMsg = (verifyErr?.response?.data?.message || verifyErr?.message || "").toLowerCase();
                if (vErrMsg.includes("stock") || vErrMsg.includes("inventory")) {
                  items.forEach((item) => markItemOutOfStock(item.productId, item.variantSku));
                  setIsSubmitting(false);
                  setIsVerifyingPayment(false);
                  router.push("/cart");
                  return;
                }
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
              const errTxt = (result.error.message || "").toLowerCase();
              if (errTxt.includes("stock") || errTxt.includes("inventory")) {
                items.forEach((item) => markItemOutOfStock(item.productId, item.variantSku));
                setIsSubmitting(false);
                setIsVerifyingPayment(false);
                router.push("/cart");
                return;
              }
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
            setErrorMessage(err.message || "Payment gateway could not be loaded. Please try again.");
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
        "Checkout failed. Selected item may be out of stock in this store.";

      const lower = errMsg.toLowerCase();
      // True dairy delivery violation error (when customer tried delivery for dairy)
      const isDairyDeliveryError =
        (lower.includes("dairy") &&
          (lower.includes("store takeaway") ||
            lower.includes("cannot be delivered") ||
            lower.includes("pickup only") ||
            lower.includes("cold-chain") ||
            lower.includes("only available for store takeaway"))) ||
        lower.includes("fresh dairy product and is only available") ||
        lower.includes("fresh dairy products are strictly");

      const isStockIssue =
        (lower.includes("stock") ||
          lower.includes("not available for store pickup") ||
          lower.includes("out of stock") ||
          lower.includes("insufficient stock") ||
          lower.includes("no longer available")) &&
        !lower.includes("gateway") &&
        !lower.includes("payment");

      if (fulfillmentType === "delivery" && isDairyDeliveryError) {
        setBackendStockModal({
          isOpen: true,
          type: "switch_to_pickup",
          message: errMsg,
        });
        setErrorMessage(errMsg);
      } else if (fulfillmentType === "pickup" && isStockIssue) {
        setBackendStockModal({
          isOpen: true,
          type: "switch_to_delivery",
          message: errMsg,
        });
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
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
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
          {/* SMART INVENTORY ALERT: OUT OF STOCK AT OUTLET FOR TAKEAWAY (Image 2 style) */}
          {/* ==================================================== */}
          {fulfillmentType === "pickup" && hasUnavailablePickupItems && (
            <div className="rounded-2xl border border-[#8b1e1e] bg-[#FFF9F2] p-4 sm:p-5 space-y-3 animate-in fade-in shadow-xs">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#8b1e1e] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-sans font-bold text-sm sm:text-base text-[#111111]">
                    {outOfStockForPickup.length === 1
                      ? `"${outOfStockForPickup[0].name}" is out of stock at this store for takeaway. Please choose Home Delivery or select another store.`
                      : `"${outOfStockForPickup.map((i) => i.name).join('", "')}" are out of stock at this store for takeaway. Please choose Home Delivery or select another store.`}
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#555555] leading-relaxed">
                    Want this delivered to your doorstep instead? Switch to Home Delivery to get your order delivered to your address.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("delivery");
                    setStockSwitchAlert(null);
                    setErrorMessage(null);
                  }}
                  className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white text-xs font-bold uppercase tracking-wider px-4 sm:px-5 py-2.5 inline-flex items-center gap-2 cursor-pointer shadow-xs transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>SWITCH TO HOME DELIVERY &amp; CONTINUE</span>
                </Button>
                {isMixedCart && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      removeTakeawayUnavailableItems();
                      setErrorMessage(null);
                    }}
                    className="rounded-full border-[#8b1e1e] text-[#8b1e1e] hover:bg-[#8b1e1e]/10 text-xs font-bold px-4 py-2.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Unavailable Items</span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* DAIRY WARNING ALERT: FRESH DAIRY PRODUCTS ON HOME DELIVERY */}
          {/* ==================================================== */}
          {fulfillmentType === "delivery" && hasDairy && (
            <div className="rounded-2xl border border-[#8b1e1e] bg-[#FFF9F2] p-4 sm:p-5 space-y-3 animate-in fade-in shadow-xs">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#8b1e1e] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-sans font-bold text-sm sm:text-base text-[#111111]">
                    Fresh dairy products ({dairyItems.map((i) => `"${i.name}"`).join(", ")}) are only available for Store Takeaway. Please remove them or switch to Store Takeaway.
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#555555] leading-relaxed">
                    Fresh farm milk, bilona curd, and malai paneer are cold-chain perishable items served strictly at physical store counters and cannot be delivered via central home delivery.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("pickup");
                    setErrorMessage(null);
                  }}
                  className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white text-xs font-bold uppercase tracking-wider px-4 sm:px-5 py-2.5 inline-flex items-center gap-2 cursor-pointer shadow-xs transition-all"
                >
                  <Store className="w-4 h-4" />
                  <span>SWITCH TO STORE TAKEAWAY &amp; CONTINUE</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    removeDairyItems();
                    setErrorMessage(null);
                  }}
                  className="rounded-full border-[#8b1e1e] text-[#8b1e1e] hover:bg-[#8b1e1e]/10 text-xs font-bold px-4 py-2.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Dairy Items</span>
                </Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left Column: Form Details (8 Cols) */}
            <div className="lg:col-span-7 xl:col-span-8 space-y-6">
              <form id="checkout-form" onSubmit={handleCheckoutAndPay} className="space-y-6">

                {/* ==================================================== */}
                {/* SECTION 1: ADDRESS (IF DELIVERY) OR OUTLET (IF PICKUP) */}
                {/* Selected in Bag - address form appears only for Home Delivery */}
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
                          <span className="text-[10px] sm:text-[11px] uppercase font-bold tracking-wider text-[#8b1e1e] block font-sans">
                            Home Delivery Dispatch
                          </span>
                          <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                            Delivery Address
                          </h2>
                          <p className="text-xs text-[#555555] font-normal">
                            Direct dispatch to your doorstep
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          href="/cart"
                          className="text-xs font-semibold text-[#8b1e1e] hover:underline shrink-0"
                        >
                          Change in Bag
                        </Link>
                      </div>
                    </div>

                    {/* Delivery Address Section (Clean address display & Add/Edit Dialog Modal) */}
                    <SavedAddressesSection
                      variant="checkout"
                      selectedAddressId={selectedSavedAddressId}
                      onAddressesLoaded={setSavedAddressesList}
                      onSelectAddress={handleSelectSavedAddress}
                    />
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
                            Pickup Store
                          </h2>
                        </div>
                      </div>
                    </div>

                    {/* Notice if items in cart are unavailable for this outlet (Image 2 style) */}
                    {hasUnavailablePickupItems && (
                      <div className="rounded-2xl border border-[#8b1e1e] bg-[#FFF9F2] p-4 sm:p-5 space-y-3 animate-in fade-in shadow-xs">
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-[#8b1e1e] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <p className="font-sans font-bold text-sm text-[#111111]">
                              {outOfStockForPickup.length === 1
                                ? `"${outOfStockForPickup[0].name}" is out of stock at this store for takeaway. Please choose Home Delivery or select another store.`
                                : `"${outOfStockForPickup.map((i) => i.name).join('", "')}" are out of stock at this store for takeaway. Please choose Home Delivery or select another store.`}
                            </p>
                            <p className="text-xs text-[#555555] leading-relaxed">
                              Want this delivered to your doorstep instead? Switch to Home Delivery to get your order delivered to your address.
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              setFulfillmentType("delivery");
                              setStockSwitchAlert(null);
                              setErrorMessage(null);
                            }}
                            className="rounded-full bg-[#8b1e1e] hover:bg-[#721818] text-white font-bold text-xs h-9 px-4 cursor-pointer shadow-xs flex items-center gap-2 uppercase tracking-wider"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>SWITCH TO HOME DELIVERY &amp; CONTINUE</span>
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* Branch Details Card */}
                    {selectedOutlet ? (
                      <div className="rounded-2xl border border-[#E8DCC8] bg-[#F7F2E7] p-4 sm:p-5 space-y-3">
                        <div className="space-y-0.5">
                          <span className="font-sans font-bold text-base text-[#111111] block">
                            {selectedOutlet.name}
                          </span>
                          <p className="text-xs text-[#444444] font-normal leading-relaxed">
                            {selectedOutlet.address?.street ? `${selectedOutlet.address.street}, ` : ""}
                            {selectedOutlet.address?.city || "Sheikhpura"}, {selectedOutlet.address?.state || "Bihar"} {selectedOutlet.address?.pincode || "811105"}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#E8DCC8] flex flex-wrap items-center justify-between gap-3 text-xs text-[#333333] font-medium">
                          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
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
                          </div>
                          <div className="flex items-center gap-3 ml-auto">
                            <a
                              href={getOutletGoogleMapsUrl(selectedOutlet)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#990000] hover:text-[#800000] font-bold text-xs hover:underline"
                              title="Store Direction"
                            >
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              <span>Direction</span>
                            </a>
                            <div className="hidden sm:flex items-center gap-1.5 text-emerald-800 text-[11px] font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Verified Counter</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#E8DCC8] bg-[#F7F2E7] p-5 text-center space-y-2">
                        <p className="text-xs font-medium text-[#555555]">Loading pickup branch details...</p>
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

                  {!isAuthenticated && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-950 shadow-2xs">
                      <div className="flex items-center gap-2.5">
                        <Lock className="w-5 h-5 text-[#8b1e1e] shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-black">Login Required</p>
                          <p className="text-[11px] text-[#666666]">Please login to place your order. Guest checkout is not permitted.</p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="bg-[#8b1e1e] hover:bg-[#731818] text-white text-xs font-bold rounded-xl px-4 py-2 shrink-0 cursor-pointer uppercase tracking-wider"
                      >
                        Login Now
                      </Button>
                    </div>
                  )}

                  <div className="space-y-4 pt-1">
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
                  </div>
                </div>

                {/* ==================================================== */}
                {/* SECTION 4: PAYMENT METHOD (ONLINE ONLY) */}
                {/* ==================================================== */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#fefbf3] p-5 sm:p-7 shadow-xs space-y-4">
                  <div className="flex items-center gap-3.5 border-b border-[#E8DCC8] pb-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] flex items-center justify-center text-[#8b1e1e] shrink-0 shadow-2xs">
                      <CreditCard className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h2 className="font-sans font-bold text-base sm:text-lg text-[#111111]">
                        Payment Method
                      </h2>
                      <p className="text-xs text-[#555555] font-normal">
                        Secure instant online payment via Cashfree Gateway
                      </p>
                    </div>
                  </div>

                  <div className="pt-1">
                    <div className="p-4 rounded-2xl border-2 border-[#8b1e1e] bg-[#FFFBF0] shadow-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-sans font-bold text-xs sm:text-sm text-[#111111]">
                          Online Payment
                        </span>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          100% Secure
                        </span>
                      </div>
                      <p className="text-[11px] text-[#666666]">
                        UPI (GPay, PhonePe, Paytm), Credit/Debit Cards &amp; NetBanking via Cashfree
                      </p>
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
                    const isItemUnavailableAtOutlet = checkUnavailableForTakeaway(item);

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
                                {!isDairyItem(item) ? (
                                  <>
                                    <Truck className="w-2.5 h-2.5" />
                                    <span>Delivery Only</span>
                                  </>
                                ) : (
                                  <span>Out of Stock</span>
                                )}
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

                {/* Active Applied Coupon from Cart */}
                {appliedCoupon && (
                  <div className="pt-2 border-t border-[#E8DCC8]">
                    <div className="p-2.5 rounded-xl bg-[#fffbbe] border border-[#E5D8A0] flex items-center justify-between gap-2.5 text-xs text-black">
                      <div className="flex items-center gap-2 min-w-0">
                        <Tag className="w-3.5 h-3.5 text-black shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-black text-xs text-black uppercase tracking-wide">
                              {appliedCoupon.code}
                            </span>
                          </div>
                          <p className="text-[11px] text-black/80 font-medium truncate">
                            Saving {formatPrice(couponDiscount)} on this order
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-[11px] font-bold text-black hover:underline shrink-0 cursor-pointer flex items-center gap-1"
                      >
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Reward Points Wallet Redemption */}
                <div className="pt-2.5 border-t border-[#E8DCC8] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-black flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-amber-600" />
                      <span>Reward Wallet</span>
                    </span>
                    {isAuthenticated && (
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#990000]">
                          {userRewardBalance} Points ({formatPrice(userRewardBalance)})
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsRewardHistoryOpen(true)}
                          className="text-[10px] text-[#990000] underline font-semibold hover:text-[#800000] cursor-pointer"
                        >
                          History
                        </button>
                      </div>
                    )}
                  </div>

                  {!isAuthenticated ? (
                    <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900 flex items-center justify-between gap-2">
                      <span>Log in to earn &amp; redeem reward points.</span>
                      <button
                        type="button"
                        onClick={() => setIsLoginModalOpen(true)}
                        className="font-bold underline text-[#990000] shrink-0 cursor-pointer"
                      >
                        Login
                      </button>
                    </div>
                  ) : userRewardBalance < 100 ? (
                    <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] space-y-1 text-[11px] text-[#555555]">
                      <p className="font-semibold text-black">
                        Current Balance: {userRewardBalance} Points ({formatPrice(userRewardBalance)})
                      </p>
                      <p className="text-[10px] text-[#666666] leading-relaxed">
                        Redemption unlocks when your wallet reaches 100 points (₹100). First order of ₹200+ earns 100% cashback as points! Once unlocked, you can redeem up to 10% of your total amount on every order.
                      </p>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-[#FFFDF9] border border-[#E8DCC8] space-y-2.5 shadow-2xs">
                      <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E8DCC8]">
                        <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>Redemption Unlocked</span>
                        </span>
                        <span className="font-bold text-black text-xs">
                          {userRewardBalance} Pts Available
                        </span>
                      </div>

                      <div
                        onClick={() => setUseRewardPoints(!useRewardPoints)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-3 select-none ${
                          useRewardPoints
                            ? "bg-[#FFF4B8]/70 border-[#990000] shadow-xs"
                            : "bg-[#FAF5ED] border-[#E8DCC8] hover:border-[#990000]/60"
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors border ${
                            useRewardPoints
                              ? "bg-[#990000] border-[#990000] text-white"
                              : "bg-white border-[#C5A88B]"
                          }`}
                        >
                          {useRewardPoints && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div className="grow text-xs space-y-0.5">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-black text-xs sm:text-sm">
                              Redeem {maxRedeemablePoints} Points
                            </span>
                            <span className="font-black text-[#990000] font-sans text-xs sm:text-sm">
                              -{formatPrice(maxRedeemablePoints)}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#555555] leading-relaxed">
                            10% of order total applied (1 Point = ₹1). Click to {useRewardPoints ? "uncheck and save points" : "apply discount"}.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Points Earning Notice */}
                  {isEligibleForFirstOrderCashback ? (
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-50 to-[#FFFDF9] border border-emerald-300 text-emerald-950 text-xs space-y-1.5 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                          <Gift className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>First Order 100% Cashback Offer</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCashbackTermsOpen(true)}
                          className="text-[10px] font-bold text-emerald-800 hover:underline cursor-pointer bg-emerald-100/70 px-2 py-0.5 rounded-full border border-emerald-300 shrink-0"
                        >
                          *T&amp;C Apply
                        </button>
                      </div>
                      <p className="text-[11px] text-[#333333] leading-relaxed">
                        You will receive <strong>+{potentialPointsEarned} Points (100% Cashback worth {formatPrice(potentialPointsEarned)})</strong> credited to your wallet upon order delivery!
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsCashbackTermsOpen(true)}
                        className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 hover:underline inline-flex items-center gap-1 cursor-pointer pt-0.5"
                      >
                        <span>View Terms &amp; Conditions</span>
                        <span aria-hidden="true">&rarr;</span>
                      </button>
                    </div>
                  ) : firstOrderCashbackEnabled && isFirstOrder && payableSubtotal > 0 && payableSubtotal < 200 ? (
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-[#FFFDF9] border border-amber-300 text-amber-950 text-xs space-y-1 shadow-2xs">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900">
                          <Gift className="w-4 h-4 text-amber-800 shrink-0" />
                          <span>First Order 100% Cashback Offer</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCashbackTermsOpen(true)}
                          className="text-[10px] font-bold text-[#990000] hover:underline cursor-pointer shrink-0"
                        >
                          *T&amp;C
                        </button>
                      </div>
                      <p className="text-[11px] text-[#555555] leading-relaxed">
                        Add <strong>{formatPrice(200 - payableSubtotal)}</strong> more to your order to unlock <strong>100% Cashback in Points</strong>! (Min order ₹200)
                      </p>
                    </div>
                  ) : potentialPointsEarned > 0 ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] flex items-center gap-2 font-medium">
                      <Gift className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>
                        You will earn <strong>+{potentialPointsEarned} Points ({formatPrice(potentialPointsEarned)})</strong> on this order. Points keep growing with every purchase!
                      </span>
                    </div>
                  ) : (
                    <p className="text-[10px] text-[#777777] px-0.5">
                      {firstOrderCashbackEnabled
                        ? "First order of ₹200+ earns 100% cashback in reward points! Redemption unlocks at 100 points."
                        : "Earn 2 reward points per ₹100 spent. Redemption unlocks at 100 points."}
                    </p>
                  )}
                </div>

                {/* Subtotals & Delivery */}
                <div className="border-t border-[#E8DCC8] pt-3.5 space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">Items Subtotal ({count})</span>
                    <span className="font-sans font-bold text-xs sm:text-sm text-black">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>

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

                  {rewardDiscount > 0 && (
                    <div className="flex justify-between items-center text-[#1A1A1A]">
                      <span className="flex items-center gap-1.5 font-normal text-[#333333]">
                        <Coins className="w-3.5 h-3.5 text-amber-600" />
                        <span>Reward Points ({maxRedeemablePoints} pts)</span>
                      </span>
                      <span className="font-sans font-bold text-xs sm:text-sm text-emerald-700">
                        -{formatPrice(rewardDiscount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="font-normal text-[#333333]">
                      {fulfillmentType === "delivery" ? "Home Delivery (PAN India)" : "Store Takeaway Pickup"}
                    </span>
                    {fulfillmentType === "delivery" && isShippingLoading ? (
                      <span className="h-3.5 w-10 rounded bg-[#E8DCC8] animate-pulse" />
                    ) : deliveryFee > 0 ? (
                      <span className="font-sans font-bold text-xs sm:text-sm text-black">
                        {formatPrice(deliveryFee)}
                      </span>
                    ) : (
                      <span className="font-sans font-bold text-xs text-emerald-700 uppercase tracking-wider">
                        FREE
                      </span>
                    )}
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
                {!isAuthenticated ? (
                  <Button
                    type="button"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="w-full h-12 rounded-xl font-sans font-bold text-sm text-white tracking-wider uppercase shadow-xs transition-colors flex items-center justify-center gap-2 bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Login to Place Order ({formatPrice(totalAmount)})</span>
                  </Button>
                ) : fulfillmentType === "delivery" && hasDairy ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setFulfillmentType("pickup");
                      setErrorMessage(null);
                    }}
                    className="w-full h-12 rounded-xl font-sans font-bold text-sm text-white tracking-wider uppercase shadow-xs transition-colors flex items-center justify-center gap-2 bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] cursor-pointer"
                  >
                    <Store className="w-4 h-4" />
                    <span>Switch to Store Takeaway to Pay ({formatPrice(totalAmount)})</span>
                  </Button>
                ) : fulfillmentType === "pickup" && hasUnavailablePickupItems && !hasDairy ? (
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
                ) : fulfillmentType === "pickup" && hasUnavailablePickupItems && hasDairy ? (
                  <Button
                    type="button"
                    onClick={() => {
                      dairyItems.forEach((item) => markItemOutOfStock(item.productId, item.variantSku));
                      router.push("/cart");
                    }}
                    className="w-full h-12 rounded-xl font-sans font-bold text-xs sm:text-sm text-white tracking-wider uppercase shadow-xs transition-colors flex items-center justify-center gap-2 bg-red-700 hover:bg-red-800 active:bg-red-900 cursor-pointer"
                  >
                    <span>View Out of Stock Items in Cart</span>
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
                        <span>{paymentMethod === "online" ? "Proceeding to Payment..." : "Placing Order..."}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {paymentMethod === "cod"
                            ? `Place Order (COD) • ${formatPrice(totalAmount)}`
                            : `Pay ${formatPrice(totalAmount)}`}
                        </span>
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
                      {fulfillmentType === "delivery" ? "Doorstep Delivery" : "Instant Counter Reservation"}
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

      {/* Backend Stock Issue Modal: Switch to Home Delivery or Switch to Store Takeaway */}
      <Dialog
        open={Boolean(backendStockModal?.isOpen)}
        onOpenChange={(open) => {
          if (!open) setBackendStockModal(null);
        }}
      >
        <DialogContent className="max-w-md w-full rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-7 shadow-xl space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF4B8] border border-[#E3CD9E] text-[#8b1e1e] flex items-center justify-center mx-auto shadow-2xs">
            {backendStockModal?.type === "switch_to_pickup" ? (
              <Store className="w-6 h-6 stroke-[2]" />
            ) : (
              <Truck className="w-6 h-6 stroke-[2]" />
            )}
          </div>

          <DialogHeader className="text-center space-y-1.5">
            <DialogTitle className="font-sans font-bold text-xl text-black">
              {backendStockModal?.type === "switch_to_pickup"
                ? "Switch to Store Takeaway"
                : "Switch to Home Delivery"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#444444] leading-relaxed">
              {backendStockModal?.message ||
                (backendStockModal?.type === "switch_to_pickup"
                  ? "Fresh dairy products are only available for Store Takeaway. Please switch to Store Takeaway or remove dairy items."
                  : "Some items in your cart are not available for store pickup at this store. Switch to Home Delivery to get all items delivered to your doorstep!")}
            </DialogDescription>
          </DialogHeader>

          {backendStockModal?.type === "switch_to_pickup" ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 font-medium text-center">
              Farm-fresh dairy items require cold-chain counter collection at your local store and cannot be shipped via central home delivery.
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-950 font-medium text-center">
              Want this delivered to your doorstep instead? Switch to Home Delivery to get your order delivered to your address.
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            {backendStockModal?.type === "switch_to_pickup" ? (
              <>
                <Button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("pickup");
                    setBackendStockModal(null);
                    setStockSwitchAlert(null);
                    setErrorMessage(null);
                  }}
                  className="w-full rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-10.5 shadow-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                >
                  <Store className="w-4 h-4" />
                  <span>SWITCH TO STORE TAKEAWAY</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    removeDairyItems();
                    setBackendStockModal(null);
                    setErrorMessage(null);
                  }}
                  className="w-full sm:w-auto rounded-full text-xs font-semibold border-[#8b1e1e] text-[#8b1e1e] hover:bg-[#8b1e1e]/10 transition-colors h-10.5 px-4 cursor-pointer"
                >
                  Remove Dairy
                </Button>
              </>
            ) : (
              <>
                {!hasDairy ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setFulfillmentType("delivery");
                      setBackendStockModal(null);
                      setStockSwitchAlert(null);
                      setErrorMessage(null);
                    }}
                    className="w-full rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white font-bold text-xs h-10.5 shadow-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                  >
                    <Truck className="w-4 h-4" />
                    <span>SWITCH TO HOME DELIVERY</span>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => {
                      dairyItems.forEach((item) => markItemOutOfStock(item.productId, item.variantSku));
                      setBackendStockModal(null);
                      router.push("/cart");
                    }}
                    className="w-full rounded-full bg-red-700 hover:bg-red-800 text-white font-bold text-xs h-10.5 shadow-xs flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider"
                  >
                    <span>VIEW OUT OF STOCK ITEMS IN CART</span>
                  </Button>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Outlet Selector Modal */}
      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />

      {/* Login Modal for Guest Checkout Protection */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />

      {/* Reward Points History Modal */}
      <RewardHistoryModal
        isOpen={isRewardHistoryOpen}
        onClose={() => setIsRewardHistoryOpen(false)}
      />

      {/* 100% Cashback Terms Modal */}
      <CashbackTermsModal
        isOpen={isCashbackTermsOpen}
        onClose={() => setIsCashbackTermsOpen(false)}
      />
    </div>
  );
}
