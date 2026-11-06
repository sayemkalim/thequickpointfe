"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useOrder } from "@/hooks/useDairyData";
import { orderApi } from "@/lib/api/endpoints";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Outlet } from "@/types";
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
} from "lucide-react";

function OrderDetailsContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const { data: order, isLoading, refetch } = useOrder(orderId);

  const [copiedOtp, setCopiedOtp] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const franchise = order?.franchise as Outlet | undefined;
  const isPaid = order?.paymentStatus === "paid";
  const isPickedUp = order?.pickupStatus === "picked_up";
  const canCancel =
    order?.status === "pending" && order?.pickupStatus === "pending";

  const handleCopyOtp = () => {
    if (order?.pickupOtp) {
      navigator.clipboard.writeText(order.pickupOtp);
      setCopiedOtp(true);
      setTimeout(() => setCopiedOtp(false), 2000);
    }
  };

  const handleCancelOrder = async () => {
    if (!confirm("Are you sure you want to cancel this dairy order? Reserved stock will be released.")) {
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
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="w-12 h-12 border-2 border-[#990000] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-serif text-[#29231F]">Loading order information...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <h2 className="font-serif font-medium text-2xl text-[#29231F]">
            Order Not Found
          </h2>
          <p className="text-xs text-[#6F665C] leading-relaxed">
            Unable to find the order records you are looking for.
          </p>
          <div className="pt-2">
            <Link href="/orders">
              <Button variant="primary" size="sm" className="rounded-full px-6">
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
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Top Bar: Back & ID */}
          <div className="flex items-center justify-between pb-4 border-b border-[#E8DCC8]">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#6F665C] hover:text-[#29231F] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Orders</span>
            </Link>

            <span className="text-xs text-[#6F665C] font-mono bg-[#FFFCF5] px-3 py-1.5 rounded-full border border-[#E8DCC8]">
              Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
            </span>
          </div>

          {cancelError && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{cancelError}</span>
            </div>
          )}

          {/* Luxury Pickup OTP Card */}
          {order.pickupOtp && !isPickedUp && (
            <div className="rounded-3xl border border-[#E8DCC8] bg-linear-to-r from-[#FFF4B8]/60 via-[#FFFCF5] to-[#FFF4B8]/60 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#990000]">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Counter Pickup Verification</span>
                  </div>
                  <h2 className="font-serif font-medium text-2xl sm:text-3xl text-[#29231F]">
                    Show Code at Outlet Counter
                  </h2>
                  <p className="text-xs sm:text-sm text-[#6F665C] max-w-lg leading-relaxed">
                    Present this 6-digit verification code at{" "}
                    <strong className="text-[#29231F] font-semibold">{franchise?.name || "the branch"}</strong> to collect your chilled dairy items.
                  </p>
                </div>

                {/* Clean OTP Display */}
                <div className="bg-[#FFFCF5] border-2 border-[#990000]/40 rounded-2xl p-4 text-center shrink-0 min-w-[200px] shadow-sm">
                  <span className="text-[12px] uppercase font-semibold tracking-widest text-[#6F665C] block">
                    Pickup OTP
                  </span>
                  <p className="font-mono font-bold text-3xl sm:text-4xl text-[#990000] tracking-widest my-1.5">
                    {order.pickupOtp}
                  </p>
                  <button
                    onClick={handleCopyOtp}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#29231F] hover:text-[#990000] cursor-pointer pt-1"
                  >
                    {copiedOtp ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-semibold">Code Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#6F665C]" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {isPickedUp && (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 flex items-center gap-4 text-emerald-900 shadow-xs">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <h3 className="font-serif font-medium text-base sm:text-lg">Order Successfully Collected</h3>
                <p className="text-xs sm:text-sm text-emerald-800 mt-0.5">
                  This order was verified with OTP and collected at {franchise?.name || "the branch counter"}.
                </p>
              </div>
            </div>
          )}

          {/* Main Grid: Order Details & Outlet Information */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Items & Breakdown */}
            <div className="lg:col-span-7 space-y-5">
              {/* Order Status & Items */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8DCC8]">
                  <div>
                    <h1 className="font-serif font-medium text-xl text-[#29231F]">
                      Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                    </h1>
                    <p className="text-xs text-[#6F665C] mt-0.5">
                      Placed on {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={isPaid ? "success" : "warning"} className="text-[12px] rounded-full uppercase tracking-wider">
                      {order.paymentStatus}
                    </Badge>
                    <Badge variant="outline" className="text-[12px] rounded-full uppercase tracking-wider">
                      {order.pickupStatus.replace("_", " ")}
                    </Badge>
                  </div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-xs uppercase tracking-wider text-[#6F665C]">
                    Reserved Items ({order.items?.length || 0})
                  </h3>

                  <div className="divide-y divide-[#E8DCC8]/60">
                    {order.items?.map((item, idx) => {
                      const itemTotal =
                        item.discounted_total_amount ?? item.total_amount ?? 0;
                      return (
                        <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-xl bg-[#F5EBD8] border border-[#E8DCC8] relative overflow-hidden shrink-0">
                              <Image
                                src={
                                  item.product?.banner_image ||
                                  item.product?.images?.[0] ||
                                  "/images/milk.jpg"
                                }
                                alt={item.product?.name || "Dairy product"}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div>
                              <p className="font-medium text-sm text-[#29231F]">
                                {item.product?.name}
                              </p>
                              <p className="text-xs text-[#6F665C]">
                                Qty: {item.quantity}{" "}
                                {item.product?.unit ? `• ${item.product.unit}` : ""}
                              </p>
                            </div>
                          </div>

                          <span className="font-serif font-medium text-sm text-[#29231F]">
                            {formatPrice(itemTotal)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Payment Receipt Card */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E8DCC8]">
                  <Receipt className="w-4 h-4 text-[#990000]" />
                  <h3 className="font-serif font-medium text-base text-[#29231F]">
                    Payment Summary
                  </h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between text-[#6F665C]">
                    <span>Items Subtotal</span>
                    <span className="font-serif font-medium text-sm text-[#29231F]">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#6F665C]">
                    <span>Store Counter Pickup</span>
                    <span className="font-semibold text-[#990000] uppercase tracking-wider text-[13px]">
                      Free
                    </span>
                  </div>

                  <div className="pt-3 border-t border-[#E8DCC8] flex justify-between items-baseline">
                    <span className="font-serif font-medium text-base text-[#29231F]">Total Paid</span>
                    <span className="font-serif font-normal text-xl text-[#29231F]">
                      {formatPrice(order.finalTotalAmount ?? order.totalAmount)}
                    </span>
                  </div>
                </div>

                {order.razorpayOrderId && (
                  <p className="text-[13px] text-[#6F665C] pt-2 border-t border-[#E8DCC8] font-mono">
                    Razorpay Order ID: {order.razorpayOrderId}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Outlet Information & Instructions */}
            <div className="lg:col-span-5 space-y-4">
              {/* Pickup Outlet Details */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8DCC8]">
                  <div className="w-8 h-8 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center text-[#990000]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-medium text-base text-[#29231F]">
                      Pickup Branch
                    </h3>
                    <p className="text-[13px] text-[#6F665C]">
                      Counter collection address
                    </p>
                  </div>
                </div>

                {franchise ? (
                  <div className="space-y-3 text-xs">
                    <div>
                      <p className="font-serif font-medium text-base text-[#29231F]">
                        {franchise.name}
                      </p>
                      <Badge variant="outline" className="mt-1 text-[12px] font-mono rounded-full bg-[#FFF4B8] border-[#E8DCC8]">
                        {franchise.code}
                      </Badge>
                    </div>

                    <p className="text-[#6F665C] leading-relaxed">
                      {franchise.address?.street}, {franchise.address?.locality},{" "}
                      {franchise.address?.city}, {franchise.address?.state}{" "}
                      {franchise.address?.pincode}
                    </p>

                    <div className="pt-3 space-y-2 border-t border-[#E8DCC8]">
                      <div className="flex items-center gap-2 text-[#6F665C]">
                        <Clock className="w-3.5 h-3.5 text-[#990000]" />
                        <span>
                          {franchise.operatingHours?.openingTime || "06:00"} –{" "}
                          {franchise.operatingHours?.closingTime || "21:00"}
                        </span>
                      </div>
                      {franchise.phone && (
                        <div className="flex items-center gap-2 text-[#6F665C]">
                          <Phone className="w-3.5 h-3.5 text-[#6F665C]" />
                          <span>{franchise.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#6F665C]">
                    Outlet details associated with this dairy pickup order.
                  </p>
                )}
              </div>

              {/* Instructions Box */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 space-y-3 text-xs text-[#6F665C] shadow-xs">
                <h4 className="font-serif font-medium text-base text-[#29231F] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#990000]" />
                  Pickup Instructions
                </h4>
                <ul className="space-y-1.5 text-[#6F665C] list-disc pl-4 text-xs leading-relaxed">
                  <li>Keep your 6-digit OTP ready when visiting the counter.</li>
                  <li>Our staff will verify the OTP before handing over your fresh items.</li>
                  <li>Refrigerate fresh dairy immediately after reaching home.</li>
                </ul>
              </div>

              {/* Order Cancellation (if eligible) */}
              {canCancel && (
                <div className="pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs text-[#990000] hover:bg-red-50 border-red-200 rounded-full"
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
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-xs text-[#6F665C]">
          Loading order details...
        </div>
      }
    >
      <OrderDetailsContent params={params} />
    </React.Suspense>
  );
}
