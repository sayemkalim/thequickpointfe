"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useOrder, useOutlets } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { orderApi } from "@/lib/api/endpoints";
import { formatPrice, formatDateTime, getOutletGoogleMapsUrl, resolveOrderOutlet } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Outlet, DeliveryAddress } from "@/types";
import {
  MapPin,
  Clock,
  Phone,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Copy,
  Check,
  ShieldCheck,
  Receipt,
  XCircle,
  ShoppingBag,
  Truck,
  Store,
  Download,
  Loader2,
  FileText,
  Coins,
  Gift,
} from "lucide-react";

function OrderDetailsContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const { data: order, isLoading, refetch } = useOrder(orderId);
  const { data: outlets = [] } = useOutlets();
  const { selectedOutlet } = useOutletStore();

  const [copiedOtp, setCopiedOtp] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isFetchingBill, setIsFetchingBill] = useState(false);

  const isPickup = (order?.fulfillmentType || "pickup") === "pickup";
  const franchise = resolveOrderOutlet(order, outlets, selectedOutlet);
  const deliveryAddress = (order?.deliveryAddress || order?.address) as DeliveryAddress | undefined;
  const isPaid = order?.paymentStatus === "paid";
  const isPickedUp = order?.pickupStatus === "picked_up";
  const isDelivered =
    order?.status === "delivered" || (isPickup && isPickedUp);
  const canCancel =
    order?.status === "pending" && (isPickup ? order?.pickupStatus === "pending" : true);

  const triggerBillDownload = (url: string, filename: string = "invoice.pdf") => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadBill = async () => {
    if (!order) return;
    setIsFetchingBill(true);

    try {
      // Fetch / regenerate official bill directly from backend order API
      const res = await orderApi.getOrderBill(order._id);
      const billData = (res?.data || res || {}) as Record<string, any>;
      const url = billData.bill_url || billData.billUrl || billData.url;

      if (url && typeof url === "string" && url.startsWith("http")) {
        triggerBillDownload(url, billData.filename || `invoice-${order.orderNumber || order._id}.pdf`);
        if (refetch) refetch();
      } else {
        const cachedUrl = (order as any).billUrl || (order as any).bill_url;
        if (cachedUrl && typeof cachedUrl === "string" && cachedUrl.startsWith("http")) {
          triggerBillDownload(cachedUrl, `invoice-${order.orderNumber || order._id}.pdf`);
        } else {
          alert(res?.message || "Bill is currently being generated. Please try again in a few seconds.");
        }
      }
    } catch (err: any) {
      console.error("Failed to fetch order bill:", err);
      const cachedUrl = (order as any).billUrl || (order as any).bill_url;
      if (cachedUrl && typeof cachedUrl === "string" && cachedUrl.startsWith("http")) {
        triggerBillDownload(cachedUrl, `invoice-${order.orderNumber || order._id}.pdf`);
      } else {
        alert(err?.response?.data?.message || err?.message || "Failed to download bill from server.");
      }
    } finally {
      setIsFetchingBill(false);
    }
  };

  const handleCopyOtp = () => {
    if (order?.pickupOtp) {
      navigator.clipboard.writeText(order.pickupOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    try {
      const res = await orderApi.cancelOrder(orderId, "Customer requested cancellation");
      if (res.success) {
        refetch();
      } else {
        setCancelError(res.message || "Failed to cancel order");
      }
    } catch (err: unknown) {
      const error = err as Error;
      setCancelError(error.message || "Failed to cancel order");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <div className="grow max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="w-12 h-12 border-2 border-[#990000] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-sans font-bold text-black">Loading order information...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <div className="grow max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="font-sans font-bold text-2xl text-black">
            Order Not Found
          </h2>
          <p className="text-xs text-[#1A1A1A] leading-relaxed">
            Unable to find the order records you are looking for.
          </p>
          <div className="pt-2">
            <Link href="/orders">
              <Button variant="primary" size="sm" className="rounded-full px-6 bg-[#990000] hover:bg-[#800000] text-white">
                Back to My Orders
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Top Bar: Back & ID */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8DCC8]">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-xs font-semibold text-black hover:text-[#990000] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to My Orders</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <span className="text-xs text-[#1A1A1A] font-mono bg-[#FFFCF5] px-3.5 py-1.5 rounded-full border border-[#E8DCC8] font-bold">
                Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
              </span>
            </div>
          </div>

          {cancelError && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{cancelError}</span>
            </div>
          )}

          {/* ==================================================== */}
          {/* FULFILLMENT STATUS HERO BANNER */}
          {/* ==================================================== */}
          {isPickup ? (
            /* Store Counter Takeaway Banner */
            isPickedUp ? (
              <div className="rounded-3xl border border-emerald-300 bg-emerald-50/70 p-6 sm:p-7 flex items-center gap-4 text-emerald-900 shadow-xs">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="font-sans font-bold text-lg sm:text-xl">
                    Order Successfully Collected
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                    This order was verified via counter OTP and collected at{" "}
                    <strong>{franchise?.name || "the branch counter"}</strong>.
                  </p>
                </div>
              </div>
            ) : order.pickupOtp ? (
              <div className="rounded-3xl border border-[#E8DCC8] bg-linear-to-r from-[#FFF4B8]/60 via-[#FFFCF5] to-[#FFF4B8]/60 p-6 sm:p-8 shadow-xs">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#990000]">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Counter Pickup Verification</span>
                    </div>
                    <h2 className="font-sans font-bold text-2xl sm:text-3xl text-black">
                      Show Code at Store Counter
                    </h2>
                    <p className="text-xs sm:text-sm text-[#1A1A1A] max-w-lg leading-relaxed">
                      Present this 6-digit verification code at{" "}
                      <strong className="text-black font-semibold">{franchise?.name || "the store counter"}</strong> to collect your items.
                    </p>
                  </div>

                  {/* Clean OTP Display */}
                  <div className="bg-[#FFFCF5] border-2 border-[#990000]/40 rounded-2xl p-4 text-center shrink-0 min-w-[200px] shadow-sm">
                    <span className="text-[12px] uppercase font-semibold tracking-widest text-[#1A1A1A] block">
                      Pickup OTP
                    </span>
                    <p className="font-mono font-bold text-3xl sm:text-4xl text-[#990000] tracking-widest my-1.5">
                      {order.pickupOtp}
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyOtp}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-black hover:text-[#990000] cursor-pointer pt-1"
                    >
                      {copiedOtp ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">Code Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#1A1A1A]" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : null
          ) : (
            /* Home Delivery Status Hero Banner */
            <div className="rounded-3xl border border-amber-300 bg-linear-to-r from-amber-50/80 via-[#FFFCF5] to-amber-50/80 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-amber-900">
                    <Truck className="w-3.5 h-3.5 text-amber-800" />
                    <span>Doorstep Delivery</span>
                  </div>
                  <h2 className="font-sans font-bold text-2xl sm:text-3xl text-black">
                    {order.status === "delivered"
                      ? "Order Delivered"
                      : order.status === "shipped"
                      ? "Order Dispatched & In Transit"
                      : order.status === "out_for_delivery"
                      ? "Out for Delivery Today"
                      : "Order Confirmed & Preparing for Dispatch"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#555555] max-w-lg leading-relaxed">
                    Dispatched from our Central Warehouse with moisture-sealed, food-grade packaging directly to your doorstep.
                  </p>
                </div>

                {/* Delivery Status Indicator */}
                <div className="bg-[#FFFCF5] border-2 border-amber-300/80 rounded-2xl p-4 text-center shrink-0 min-w-[200px] shadow-sm flex flex-col items-center">
                  <span className="text-[11px] uppercase font-semibold tracking-widest text-[#555555] block">
                    Courier Status
                  </span>
                  <p className="font-sans font-bold text-xl sm:text-2xl text-amber-900 tracking-wide my-1 capitalize">
                    {(order.status || "Confirmed").replace("_", " ")}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#666666] mt-1">
                    <Clock className="w-3 h-3 text-[#990000]" />
                    <span>{isDelivered ? "Delivered" : "5–7 Business Days"}</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Main Grid: Order Details & Information */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Items & Breakdown */}
            <div className="lg:col-span-7 space-y-5">
              {/* Order Status & Items */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8DCC8]">
                  <div>
                    <h1 className="font-sans font-bold text-xl text-black">
                      Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                    </h1>
                    <p className="text-xs text-[#555555] mt-0.5">
                      Placed on {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Fulfillment Badge */}
                    {isPickup ? (
                      <span className="inline-flex items-center gap-1 bg-[#FFF4B8] text-[#8b1e1e] border border-[#E3CD9E] rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <Store className="w-3 h-3 text-[#8b1e1e]" />
                        <span>Store Takeaway</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-300 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-2xs">
                        <Truck className="w-3 h-3 text-amber-800" />
                        <span>Home Delivery</span>
                      </span>
                    )}

                    <Badge variant={isPaid ? "success" : "warning"} className="text-[11px] rounded-full uppercase tracking-wider">
                      {order.paymentStatus}
                    </Badge>

                    {isPickup ? (
                      <Badge variant="outline" className="text-[11px] rounded-full uppercase tracking-wider">
                        {(order.pickupStatus || "pending").replace("_", " ")}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[11px] rounded-full uppercase tracking-wider">
                        {(order.status || "confirmed").replace("_", " ")}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-[#1A1A1A]">
                    Order Items ({order.items?.length || 0})
                  </h3>

                  <div className="divide-y divide-[#E8DCC8]/60">
                    {order.items?.map((item, idx) => {
                      const itemTotal =
                        item.discounted_total_amount ?? item.total_amount ?? 0;
                      return (
                        <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] relative overflow-hidden shrink-0 flex items-center justify-center">
                              <Image
                                src={
                                  item.product?.banner_image ||
                                  item.product?.image ||
                                  item.product?.images?.[0] ||
                                  "/images/curd.webp"
                                }
                                alt={item.product?.name || "Product"}
                                fill
                                className="object-contain p-1"
                                unoptimized
                              />
                            </div>
                            <div>
                              <p className="font-medium text-sm text-black">
                                {item.product?.name}
                              </p>
                              <p className="text-xs text-[#555555]">
                                Qty: {item.quantity}{" "}
                                {item.product?.unit ? `• ${item.product.unit}` : ""}
                              </p>
                            </div>
                          </div>

                          <span className="font-sans font-bold text-sm text-black">
                            {formatPrice(itemTotal)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Payment Summary Card */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E8DCC8]">
                  <Receipt className="w-4 h-4 text-[#990000]" />
                  <h3 className="font-sans font-bold text-base text-black">
                    Payment Summary
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-[#1A1A1A]">
                    <span>Items Subtotal</span>
                    <span className="font-sans font-bold text-sm text-black">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#1A1A1A]">
                    <span>{isPickup ? "Store Counter Pickup" : "Home Delivery"}</span>
                    <span className="font-semibold text-emerald-700 uppercase tracking-wider text-xs">
                      Free
                    </span>
                  </div>

                  {Boolean(
                    Number(
                      (order as any).discountAmount ??
                      (order as any).discount_amount ??
                      (order as any).discount ??
                      (order as any).couponDiscount ??
                      0
                    ) > 0
                  ) && (
                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>
                        Coupon Discount{" "}
                        {(order as any).couponCode || (order as any).coupon_code || (order as any).coupon
                          ? `(${(order as any).couponCode || (order as any).coupon_code || (order as any).coupon})`
                          : ""}
                      </span>
                      <span className="font-sans font-bold text-xs sm:text-sm text-[#8b1e1e]">
                        -
                        {formatPrice(
                          Number(
                            (order as any).discountAmount ??
                            (order as any).discount_amount ??
                            (order as any).discount ??
                            (order as any).couponDiscount ??
                            0
                          )
                        )}
                      </span>
                    </div>
                  )}

                  {Number(order.rewardDiscountAmount || 0) > 0 && (
                    <div className="flex justify-between text-[#1A1A1A]">
                      <span className="flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-amber-600" />
                        <span>Reward Points Redeemed ({order.rewardPointsRedeemed || 0} pts)</span>
                      </span>
                      <span className="font-sans font-bold text-xs sm:text-sm text-emerald-700">
                        -{formatPrice(Number(order.rewardDiscountAmount))}
                      </span>
                    </div>
                  )}

                  {Number(order.shippingCost || 0) > 0 && (
                    <div className="flex justify-between text-[#1A1A1A]">
                      <span>Shipping Charge (PAN India)</span>
                      <span className="font-sans font-semibold text-black">
                        {formatPrice(Number(order.shippingCost))}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-[#1A1A1A]">
                    <span>Taxes &amp; Packaging</span>
                    <span className="font-medium text-black">Included</span>
                  </div>

                  {Number(order.rewardPointsEarned || 0) > 0 && (
                    <div className="flex justify-between text-xs text-emerald-800 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Gift className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>Reward Points Earned</span>
                      </span>
                      <span className="font-sans font-bold text-emerald-700">
                        +{order.rewardPointsEarned} pts ({formatPrice(order.rewardPointsEarned || 0)})
                      </span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#E8DCC8] flex justify-between items-baseline">
                    <span className="font-sans font-bold text-base text-black">Total Paid</span>
                    <span className="font-sans font-extrabold text-xl sm:text-2xl text-black">
                      {formatPrice(order.finalTotalAmount ?? order.totalAmount)}
                    </span>
                  </div>
                </div>

                {order.paymentMode && (
                  <p className="text-xs text-[#555555] pt-2 border-t border-[#E8DCC8]">
                    Payment Mode: <strong className="text-black">{order.paymentMode}</strong>
                  </p>
                )}

                {/* Single Dedicated Invoice Section */}
                <div className="pt-4 border-t border-[#E8DCC8] space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000] shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-sans font-bold text-xs uppercase tracking-wider text-black">
                        Invoice
                      </h4>
                      <p className="text-[11px] text-[#666666]">
                        {isDelivered
                          ? "Download official order invoice"
                          : "Invoice will be available once the order is delivered"}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 space-y-1.5">
                    <Button
                      type="button"
                      onClick={handleDownloadBill}
                      disabled={!isDelivered || isFetchingBill}
                      className={`w-full rounded-2xl h-11 text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all ${
                        isDelivered
                          ? "bg-[#990000] hover:bg-[#800000] text-white cursor-pointer"
                          : "bg-[#E8DCC8] text-[#777777] cursor-not-allowed border border-[#D5C7B0] opacity-80"
                      }`}
                    >
                      {isFetchingBill ? (
                        <Loader2 className="w-4 h-4 animate-spin text-white" />
                      ) : (
                        <Download className="w-4 h-4" />
                      )}
                      <span>
                        {isFetchingBill
                          ? "Generating & Opening Invoice..."
                          : isDelivered
                          ? "Download Invoice"
                          : "Download Invoice (Available After Delivery)"}
                      </span>
                    </Button>
                    {!isDelivered && (
                      <p className="text-[11px] text-center text-[#777777]">
                        Invoice can be downloaded once your order has been delivered.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Destination / Store Info & Instructions */}
            <div className="lg:col-span-5 space-y-4">
              {isPickup ? (
                /* Store Takeaway Outlet Details */
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DCC8]">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-base text-black">
                        Pickup Branch
                      </h3>
                      <p className="text-[12px] text-[#555555]">
                        Counter collection store
                      </p>
                    </div>
                  </div>

                  {franchise ? (
                    <div className="space-y-3 text-xs">
                      <div>
                        <p className="font-sans font-bold text-base text-black">
                          {franchise.name}
                        </p>
                        {franchise.code && (
                          <Badge variant="outline" className="mt-1 text-[11px] font-mono rounded-full bg-[#FFF4B8] border-[#E8DCC8]">
                            {franchise.code}
                          </Badge>
                        )}
                      </div>

                      <p className="text-[#333333] leading-relaxed">
                        {franchise.address?.street}, {franchise.address?.locality},{" "}
                        {franchise.address?.city}, {franchise.address?.state}{" "}
                        {franchise.address?.pincode}
                      </p>

                      <div className="pt-3 space-y-2 border-t border-[#E8DCC8]">
                        <div className="flex items-center gap-2 text-[#333333]">
                          <Clock className="w-3.5 h-3.5 text-[#990000]" />
                          <span>
                            {franchise.operatingHours?.openingTime || "06:00"} –{" "}
                            {franchise.operatingHours?.closingTime || "21:00"}
                          </span>
                        </div>
                        {franchise.phone && (
                          <div className="flex items-center gap-2 text-[#333333]">
                            <Phone className="w-3.5 h-3.5 text-[#1A1A1A]" />
                            <span>{franchise.phone}</span>
                          </div>
                        )}
                        <div className="pt-1">
                          <a
                            href={getOutletGoogleMapsUrl(franchise)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#990000] hover:text-[#800000] hover:underline"
                            title="Store Direction"
                          >
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>Direction</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#555555]">
                      Store details associated with this store takeaway order.
                    </p>
                  )}
                </div>
              ) : (
                /* Home Delivery Address Details */
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DCC8]">
                    <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-base text-black">
                        Delivery Address
                      </h3>
                      <p className="text-[12px] text-[#555555]">
                        Doorstep dispatch destination
                      </p>
                    </div>
                  </div>

                  {deliveryAddress ? (
                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <p className="font-sans font-bold text-sm text-black">
                          {deliveryAddress.fullName || deliveryAddress.name || order.customerName || "Customer"}
                        </p>
                        {deliveryAddress.addressType && (
                          <Badge variant="outline" className="text-[10px] uppercase font-bold rounded-full bg-[#FFF4B8] border-[#E8DCC8]">
                            {deliveryAddress.addressType}
                          </Badge>
                        )}
                      </div>

                      <p className="text-[#333333] leading-relaxed">
                        {deliveryAddress.houseNo ? `${deliveryAddress.houseNo}, ` : ""}
                        {deliveryAddress.street || deliveryAddress.address_line}
                        {deliveryAddress.locality && deliveryAddress.locality !== deliveryAddress.street ? `, ${deliveryAddress.locality}` : ""},<br />
                        {deliveryAddress.city}, {deliveryAddress.state} {deliveryAddress.pincode}
                        {deliveryAddress.landmark ? ` (Landmark: ${deliveryAddress.landmark})` : ""}
                      </p>

                      <div className="pt-2 border-t border-[#E8DCC8] flex items-center gap-2 text-[#333333]">
                        <Phone className="w-3.5 h-3.5 text-[#990000]" />
                        <span className="font-mono">{deliveryAddress.mobile || deliveryAddress.phone || order.customerPhone}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1 text-xs text-[#333333]">
                      <p className="font-semibold text-black">{order.customerName}</p>
                      <p className="font-mono">{order.customerPhone}</p>
                      <p className="text-[#555555]">Dispatched directly to your address.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Instructions / Guarantee Box */}
              {isPickup ? (
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-3 text-xs text-[#1A1A1A] shadow-xs">
                  <h4 className="font-sans font-bold text-base text-black flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#990000]" />
                    Counter Pickup Instructions
                  </h4>
                  <ul className="space-y-1.5 text-[#555555] list-disc pl-4 text-xs leading-relaxed">
                    <li>Keep your 6-digit OTP ready when visiting the counter.</li>
                    <li>Our staff will verify the OTP before handing over your items.</li>
                    <li>Refrigerate fresh dairy immediately upon reaching home.</li>
                  </ul>
                </div>
              ) : (
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-3 text-xs text-[#1A1A1A] shadow-xs">
                  <h4 className="font-sans font-bold text-base text-black flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#990000]" />
                    Packaging &amp; Dispatch Guarantee
                  </h4>
                  <ul className="space-y-1.5 text-[#555555] list-disc pl-4 text-xs leading-relaxed">
                    <li>Safely packed and dispatched from QuickPoint Central Inventory.</li>
                    <li>Moisture-sealed and tamper-evident packaging.</li>
                    <li>Delivery updates are sent via SMS / WhatsApp to your mobile number.</li>
                  </ul>
                </div>
              )}

              {/* Order Cancellation (if eligible) */}
              {canCancel && (
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs text-[#990000] hover:bg-red-50 border-red-200 rounded-full cursor-pointer"
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                  >
                    <XCircle className="w-3.5 h-3.5 mr-1" />
                    {isCancelling ? "Cancelling..." : "Cancel Order"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function OrderDetailsPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F6EBD9] flex items-center justify-center text-xs text-[#1A1A1A]">
          Loading order details...
        </div>
      }
    >
      <OrderDetailsContent params={params} />
    </React.Suspense>
  );
}
