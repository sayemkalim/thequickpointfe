"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import LottieAnimation from "@/components/common/LottieAnimation";
import { useOutlets } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { orderApi, festivalBookingApi } from "@/lib/api/endpoints";
import { formatPrice, formatDateTime, parseDecimal, getOutletGoogleMapsUrl, resolveOrderOutlet } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Order, Outlet } from "@/types";
import {
  Copy,
  Check,
  MapPin,
  Clock,
  Phone,
  Truck,
  Store,
  Printer,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

function OrderSuccessInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: outlets = [] } = useOutlets();
  const { selectedOutlet } = useOutletStore();
  const [error, setError] = useState<string | null>(null);
  const [copiedOtp, setCopiedOtp] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setError("No order ID provided.");
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchOrder = async () => {
      try {
        const res = await orderApi.getOrderById(orderId);
        if (!isMounted) return;
        if (res.success && res.data) {
          let finalOrder = res.data;
          if (finalOrder.paymentStatus === "pending" && finalOrder.paymentMode !== "COD") {
            try {
              const verified = await orderApi.verifyOrderPayment({
                orderId,
                gateway: "cashfree",
              });
              if (verified?.success && verified?.data) {
                finalOrder = verified.data;
              }
            } catch {
              // Keep fetched order if Cashfree verification is still pending
            }
          }
          if (typeof window !== "undefined") {
            window.localStorage.removeItem("pending_regular_order_id");
          }
          setOrder(finalOrder);
        } else {
          setError(res.message || "Unable to fetch order details.");
        }
      } catch (err: unknown) {
        // Fallback: check if this orderId belongs to a FestivalOrder
        try {
          const festRes = await festivalBookingApi.verifyPayment({
            orderId,
            cashfree_payment_id: "",
          });
          if (festRes?.success && festRes?.data?.paymentStatus === "paid") {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("pending_festival_order_id", String(orderId));
            }
            router.replace("/festival-booking");
            return;
          }
        } catch {
          // Not a paid festival order either
        }
        if (isMounted) {
          const e = err as Error;
          setError(e.message || "Failed to load order information.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOrder();
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  const handleCopyOtp = () => {
    if (order?.pickupOtp) {
      navigator.clipboard.writeText(order.pickupOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto px-4 py-28 text-center space-y-4">
        <div className="w-10 h-10 border-3 border-[#8b1e1e] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs sm:text-sm font-medium text-[#666666]">
          Verifying and loading your confirmed order...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#8b1e1e]">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <h2 className="font-sans font-bold text-xl sm:text-2xl text-[#111111]">
          Order Confirmation
        </h2>
        <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
          {error || "Could not retrieve order details. Please check your orders page."}
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/orders">
            <Button
              variant="outline"
              className="rounded-full border-[#E8DCC8] bg-[#FFFCF5] hover:bg-[#F6EBD9] text-xs font-semibold px-5 h-10"
            >
              View All Orders
            </Button>
          </Link>
          <Link href="/shop">
            <Button
              variant="primary"
              className="rounded-full bg-[#8b1e1e] hover:bg-[#731818] text-white text-xs font-semibold px-5 h-10"
            >
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isPickup = order.fulfillmentType === "pickup";
  const franchise = resolveOrderOutlet(order, outlets, selectedOutlet);
  const outletName = franchise?.name || "The Quick Point Store";

  // Robust calculations that parse Decimal128 ({ $numberDecimal: "..." }), numbers, strings
  const rawSubtotal =
    (order as any).totalAmount ??
    (order as any).total_amount ??
    (order as any).finalTotalAmount ??
    (order as any).final_total_amount ??
    (order as any).amount;

  const parsedRawSubtotal = parseDecimal(rawSubtotal);

  const computedSubtotal =
    parsedRawSubtotal > 0
      ? parsedRawSubtotal
      : order.items?.reduce((sum: number, it: any) => {
          const itemPrice =
            it.discounted_total_amount ??
            it.total_amount ??
            it.totalAmount ??
            it.price ??
            parseDecimal(it.product?.discounted_price || it.product?.price) * (it.quantity || 1);
          return sum + parseDecimal(itemPrice);
        }, 0) || 0;

  const orderDiscount =
    parseDecimal((order as any).discountAmount) ||
    parseDecimal((order as any).discount_amount) ||
    parseDecimal((order as any).discount) ||
    parseDecimal((order as any).couponDiscount) ||
    0;
  const orderCouponCode =
    (order as any).couponCode ||
    (order as any).coupon_code ||
    (order as any).coupon ||
    null;

  const finalPaidAmount =
    parseDecimal((order as any).finalTotalAmount) ||
    parseDecimal((order as any).final_total_amount) ||
    parseDecimal((order as any).totalAmount) ||
    parseDecimal((order as any).total_amount) ||
    (orderDiscount > 0 ? Math.max(0, computedSubtotal - orderDiscount) : computedSubtotal);

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      
      {/* Top Hero: Prominent Lottie Animation & Clean Sans Heading */}
      <div className="text-center space-y-2">
        {/* Large, celebratory Lottie Animation on phone and desktop */}
        <div className="w-40 h-40 sm:w-52 sm:h-52 md:w-60 md:h-60 mx-auto flex items-center justify-center -my-2 sm:-my-4 drop-shadow-sm">
          <LottieAnimation
            src="/lottie/success-tick.json"
            loop={false}
            autoplay={true}
            className="w-full h-full"
          />
        </div>

        {/* Clean, Modern Sans Typography (NO serif) */}
        <h1 className="font-sans font-extrabold text-2xl sm:text-3xl text-[#111111] tracking-tight">
          Payment Successful & Order Confirmed!
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#666666] max-w-sm mx-auto leading-relaxed">
          Thank you! Your transaction has been encrypted and verified via Cashfree.
        </p>

        {/* Minimal Order Badge */}
        <div className="pt-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#666666] bg-[#FFFCF5] border border-[#E8DCC8] rounded-full px-3 py-1 shadow-2xs">
            <span>Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}</span>
            <span className="text-[#999999]">•</span>
            <span>{formatDateTime(order.createdAt)}</span>
          </span>
        </div>
      </div>

      {/* Fulfillment Pass: Store Pickup vs Home Delivery */}
      {isPickup ? (
        /* MODE A: STORE COUNTER PICKUP PASS */
        <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8DCC8]/70">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8b1e1e] bg-[#FFF4B8] border border-[#E3CD9E] px-2.5 py-1 rounded-full">
              <Store className="w-3.5 h-3.5" />
              <span>Store Counter Pickup</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
              <span>Ready at Store</span>
            </span>
          </div>

          {/* OTP Section Styled like a Counter Ticket */}
          <div className="rounded-2xl border border-dashed border-[#8b1e1e]/35 bg-[#FFFBF0] p-4 sm:p-5 text-center space-y-1">
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-[#777777]">
              Your Pickup Code (OTP)
            </p>
            <div className="flex items-center justify-center gap-2.5 pt-0.5">
              <p className="font-mono text-3xl sm:text-5xl font-black text-[#8b1e1e] tracking-widest">
                {order.pickupOtp || "------"}
              </p>
              {order.pickupOtp && (
                <button
                  type="button"
                  onClick={handleCopyOtp}
                  className="p-1.5 rounded-lg bg-white border border-[#E8DCC8] text-[#8b1e1e] hover:bg-[#FFF4B8] cursor-pointer transition-colors shadow-2xs"
                  title="Copy OTP"
                  aria-label="Copy OTP"
                >
                  {copiedOtp ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[#555555] pt-0.5">
              Show this code to store staff at{" "}
              <strong className="text-[#111111]">{outletName}</strong> to collect your items.
            </p>
          </div>

          {/* Outlet Details Card */}
          {franchise && (
            <div className="rounded-xl border border-[#E8DCC8] bg-[#FBF6EC] p-3.5 sm:p-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-sans font-bold text-sm text-[#111111]">{franchise.name}</h4>
                  <p className="text-[11px] text-[#555555] flex items-start gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8b1e1e] shrink-0 mt-0.5" />
                    <span>
                      {franchise.address?.street ? `${franchise.address.street}, ` : ""}
                      {franchise.address?.city || "Sheikhpura"},{" "}
                      {franchise.address?.state || "Bihar"}{" "}
                      {franchise.address?.pincode ? `- ${franchise.address.pincode}` : ""}
                    </span>
                  </p>
                </div>
                {franchise.code && (
                  <span className="text-[10px] font-bold text-[#8b1e1e] bg-white border border-[#E8DCC8] px-2 py-0.5 rounded-md shrink-0">
                    {franchise.code}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8DCC8]/60 text-[11px] text-[#666666]">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#8b1e1e]" />
                    <span>
                      {franchise.operatingHours?.openingTime || "06:00"} –{" "}
                      {franchise.operatingHours?.closingTime || "22:00"}
                    </span>
                  </div>
                  {franchise.phone && (
                    <div className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#8b1e1e]" />
                      <span>{franchise.phone}</span>
                    </div>
                  )}
                </div>
                <a
                  href={getOutletGoogleMapsUrl(franchise)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#8b1e1e] hover:text-[#700000] hover:underline font-bold text-xs shrink-0"
                  title="Store Direction"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Direction</span>
                </a>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* MODE B: HOME DELIVERY PASS */
        <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8DCC8]/70">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
              <Truck className="w-3.5 h-3.5" />
              <span>Standard Doorstep Delivery</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              Estimated 6 – 7 Days
            </span>
          </div>

          <div className="rounded-xl border border-[#E8DCC8] bg-[#FBF6EC] p-3.5 sm:p-4 text-xs space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#777777]">
              Shipping Address
            </p>
            <p className="font-bold text-sm text-[#111111]">
              {order.address?.name || order.customerName || "Customer"}
            </p>
            <p className="text-xs text-[#555555] leading-relaxed">
              {order.address?.street || order.address?.address_line || ""}{" "}
              {order.address?.city ? `, ${order.address.city}` : ""}{" "}
              {order.address?.state ? `, ${order.address.state}` : ""}{" "}
              {order.address?.pincode ? `- ${order.address.pincode}` : ""}
            </p>
            {(order.address?.mobile || order.customerPhone) && (
              <p className="text-[11px] text-[#666666] pt-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#8b1e1e]" />
                <span>{order.address?.mobile || order.customerPhone}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Order Summary & Items Card */}
      <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E8DCC8]/70">
          <h2 className="font-sans font-bold text-base text-[#111111]">
            Order Items ({order.items?.length || 0})
          </h2>
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Paid via Cashfree</span>
          </span>
        </div>

        {/* Items List */}
        <div className="divide-y divide-[#E8DCC8]/50">
          {order.items?.map((item: any, idx: number) => {
            const itemPrice =
              item.discounted_total_amount ??
              item.total_amount ??
              item.totalAmount ??
              item.price ??
              (parseDecimal(item.product?.discounted_price || item.product?.price) * (item.quantity || 1));
            const validItemPrice = parseDecimal(itemPrice);
            const productName = item.product?.name || item.name || "Product";
            const productImage =
              item.product?.banner_image ||
              item.product?.image ||
              item.product?.images?.[0] ||
              item.image ||
              "/images/milk.webp";

            return (
              <div key={idx} className="py-2.5 flex items-center justify-between gap-3 first:pt-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-11 rounded-lg bg-[#F6EBD9] border border-[#E8DCC8] overflow-hidden shrink-0">
                    <Image
                      src={productImage}
                      alt={productName}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[#111111] truncate">
                      {productName}
                    </p>
                    <p className="text-[11px] text-[#666666]">
                      Qty: {item.quantity || 1}
                      {item.product?.unit ? ` • ${item.product.unit}` : ""}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-semibold text-xs sm:text-sm text-[#111111]">
                    {formatPrice(validItemPrice)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Financial Breakdown */}
        <div className="pt-3 border-t border-[#E8DCC8]/70 space-y-1.5 text-xs">
          <div className="flex justify-between text-[#555555]">
            <span>Items Subtotal</span>
            <span className="font-medium text-[#111111]">{formatPrice(computedSubtotal)}</span>
          </div>

          <div className="flex justify-between text-[#555555]">
            <span>{isPickup ? "Store Takeaway Pickup" : "Delivery Fee (PAN India)"}</span>
            {Number((order as any).shippingCost || 0) > 0 ? (
              <span className="font-semibold text-[#111111]">
                {formatPrice(Number((order as any).shippingCost))}
              </span>
            ) : (
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                FREE
              </span>
            )}
          </div>

          {orderDiscount > 0 && (
            <div className="flex justify-between text-[#555555]">
              <span>Coupon Discount {orderCouponCode ? `(${orderCouponCode})` : ""}</span>
              <span className="font-sans font-bold text-xs text-[#8b1e1e]">
                -{formatPrice(orderDiscount)}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-[#E8DCC8]/70 flex justify-between items-baseline">
            <span className="font-sans font-bold text-sm sm:text-base text-[#111111]">
              Total Paid
            </span>
            <span className="font-sans font-extrabold text-xl sm:text-2xl text-[#8b1e1e]">
              {formatPrice(finalPaidAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={handlePrint}
          className="w-full sm:w-auto rounded-full border-[#E8DCC8] bg-[#FFFCF5] hover:bg-[#F6EBD9] text-xs font-semibold text-[#111111] h-10 px-4 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <Printer className="w-3.5 h-3.5 text-[#8b1e1e]" />
          <span>Print / Save Receipt</span>
        </Button>

        <div className="w-full sm:w-auto flex items-center gap-2.5">
          <Link href="/orders" className="w-1/2 sm:w-auto">
            <Button
              variant="outline"
              className="w-full sm:w-auto rounded-full border-[#E8DCC8] bg-[#FFFCF5] hover:bg-[#F6EBD9] text-xs font-semibold text-[#111111] h-10 px-5 cursor-pointer shadow-2xs"
            >
              View Orders
            </Button>
          </Link>
          <Link href="/shop" className="w-1/2 sm:w-auto">
            <Button
              variant="primary"
              className="w-full sm:w-auto rounded-full bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] text-white text-xs font-bold h-10 px-5 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />
      <main className="grow">
        <Suspense
          fallback={
            <div className="max-w-md mx-auto px-4 py-28 text-center space-y-4">
              <div className="w-10 h-10 border-3 border-[#8b1e1e] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-medium text-[#666666]">Loading order confirmation...</p>
            </div>
          }
        >
          <OrderSuccessInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
