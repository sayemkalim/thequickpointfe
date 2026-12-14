"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { festivalBookingApi, orderApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import {
  CalendarClock,
  Store,
  Clock,
  Plus,
  Minus,
  Sparkles,
  Loader2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

const loadCashfreeSdk = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Browser environment required"));
      return;
    }
    if ((window as any).Cashfree) {
      resolve((window as any).Cashfree);
      return;
    }
    const existing = document.getElementById("cashfree-js-sdk") as HTMLScriptElement;
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).Cashfree));
      existing.addEventListener("error", () => reject(new Error("Failed to load Cashfree SDK")));
      return;
    }
    const script = document.createElement("script");
    script.id = "cashfree-js-sdk";
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => resolve((window as any).Cashfree);
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.head.appendChild(script);
  });
};

export default function FestivalBookingPage() {
  const router = useRouter();
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["festival-booking-active"],
    queryFn: () => festivalBookingApi.getActive(),
  });

  const payload = data?.data;
  const available = Boolean(payload?.available);
  const campaign = payload?.campaign;
  const products = payload?.products || [];
  const outlets = payload?.outlets || [];

  const minPickupDate = campaign?.pickupFrom
    ? String(campaign.pickupFrom).slice(0, 10)
    : "";
  const maxPickupDate = campaign?.pickupTo
    ? String(campaign.pickupTo).slice(0, 10)
    : "";

  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedOutletId, setSelectedOutletId] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupSlot, setPickupSlot] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user) {
      if (!customerName && user.name) setCustomerName(user.name);
      if (!customerPhone && user.phone) setCustomerPhone(user.phone);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (outlets.length > 0 && !selectedOutletId) {
      setSelectedOutletId(outlets[0]._id);
    }
  }, [outlets, selectedOutletId]);

  useEffect(() => {
    if (minPickupDate && !pickupDate) {
      setPickupDate(minPickupDate);
    }
    if (campaign?.timeSlots?.length > 0 && !pickupSlot) {
      setPickupSlot(campaign.timeSlots[0]);
    }
  }, [minPickupDate, campaign, pickupDate, pickupSlot]);

  const updateQty = (productId: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[productId] || 0) + delta);
      return { ...prev, [productId]: next };
    });
  };

  const selectedItems = useMemo(() => {
    return products
      .filter((p: any) => (quantities[p._id] || 0) > 0)
      .map((p: any) => {
        const qty = quantities[p._id];
        const orig = Number(p.price || 0);
        const disc = p.discounted_price ? Number(p.discounted_price) : null;
        const unitPrice = disc !== null && disc > 0 && disc < orig ? disc : orig;
        return {
          product: p,
          quantity: qty,
          unitPrice,
          lineTotal: Number((unitPrice * qty).toFixed(2)),
        };
      });
  }, [products, quantities]);

  const totalAmount = useMemo(
    () => selectedItems.reduce((sum: number, it: any) => sum + it.lineTotal, 0),
    [selectedItems]
  );

  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (selectedItems.length === 0) {
      setErrorMsg("Please add at least one product to your booking.");
      return;
    }
    if (!selectedOutletId) {
      setErrorMsg("Please select an outlet for takeaway.");
      return;
    }
    if (!pickupDate || pickupDate < minPickupDate || pickupDate > maxPickupDate) {
      setErrorMsg(`Please select a pickup date between ${minPickupDate} and ${maxPickupDate}.`);
      return;
    }
    if (!pickupSlot) {
      setErrorMsg("Please select a pickup time slot.");
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg("Please enter your name.");
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMsg("Please enter a valid 10-digit phone number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await festivalBookingApi.checkout({
        campaignId: campaign?._id,
        franchiseId: selectedOutletId,
        pickupDate,
        pickupSlot,
        items: selectedItems.map((it: any) => ({
          productId: it.product._id,
          quantity: it.quantity,
        })),
        customerName: customerName.trim(),
        customerPhone: cleanPhone.slice(-10),
        customerEmail: customerEmail.trim() || undefined,
      });

      if (!res?.success || !res?.data?.order) {
        throw new Error(res?.message || "Failed to initiate advance booking.");
      }

      const orderId = res.data.order._id;
      const gatewayDetails = res.data.gatewayDetails;
      const paymentSessionId =
        gatewayDetails?.payment_session_id || gatewayDetails?.paymentSessionId;

      if (!paymentSessionId) {
        throw new Error("Payment session unavailable. Please try again.");
      }

      const rawMode = String(
        gatewayDetails?.mode || process.env.NEXT_PUBLIC_CASHFREE_MODE || "production"
      )
        .toLowerCase()
        .trim();
      const cfMode =
        rawMode === "sandbox" || rawMode === "test" ? "sandbox" : "production";

      const CashfreeFactory = await loadCashfreeSdk();
      const cashfree = CashfreeFactory({ mode: cfMode });

      const result = await cashfree.checkout({
        paymentSessionId: String(paymentSessionId).trim(),
        redirectTarget: "_modal",
      });

      if (result?.error) {
        throw new Error(result.error?.message || "Payment cancelled or failed.");
      }

      if (result?.paymentDetails) {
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

        if (verifyRes && (verifyRes.success || verifyRes.statusCode === 200)) {
          router.push(`/order-success?orderId=${orderId}`);
          return;
        }
        throw new Error(verifyRes?.message || "Payment verification failed.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Booking failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#960303]" />
          </div>
        ) : !available || !campaign ? (
          <div className="rounded-2xl bg-white p-10 text-center border border-[#E8DCC8] shadow-sm space-y-4 max-w-lg mx-auto">
            <CalendarClock className="w-12 h-12 text-[#960303] mx-auto" />
            <h1 className="text-xl font-bold text-[#29231F]">
              No Active Festival Booking Right Now
            </h1>
            <p className="text-sm text-[#5C5248]">
              Advance festival booking opens during active festival windows. Explore our regular store products in the meantime.
            </p>
            <Link
              href="/shop"
              className="inline-block rounded-xl bg-[#960303] text-white px-6 py-2.5 text-sm font-semibold hover:bg-[#7a0202]"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Festival Hero */}
            <div className="rounded-2xl bg-gradient-to-r from-[#960303] to-[#29231F] text-white p-6 sm:p-8 shadow-md">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4B8] text-[#960303] px-3 py-1 text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Festival Advance Booking • Store Takeaway Only</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">{campaign.name}</h1>
              {campaign.description && (
                <p className="text-sm text-[#F6EBD9]/90 mt-1.5 max-w-2xl">
                  {campaign.description}
                </p>
              )}
              <div className="flex flex-wrap gap-4 mt-4 text-xs text-[#FFF4B8]">
                <span>Booking Open Till: {String(campaign.bookingTo).slice(0, 10)}</span>
                <span>•</span>
                <span>
                  Pickup Window: {minPickupDate} to {maxPickupDate}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleBookNow}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left Column: Products + Outlet + Date & Time */}
              <div className="lg:col-span-7 space-y-6">
                {/* Products */}
                <div className="rounded-2xl bg-white border border-[#E8DCC8] p-5 space-y-4">
                  <h2 className="text-base font-bold text-[#29231F]">
                    1. Select Festival Products
                  </h2>
                  <div className="space-y-3">
                    {products.map((prod: any) => {
                      const img =
                        prod.banner_image ||
                        (Array.isArray(prod.images) ? prod.images[0] : null);
                      const orig = Number(prod.price || 0);
                      const disc = prod.discounted_price
                        ? Number(prod.discounted_price)
                        : null;
                      const unitPrice =
                        disc !== null && disc > 0 && disc < orig ? disc : orig;
                      const qty = quantities[prod._id] || 0;

                      return (
                        <div
                          key={prod._id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EFE4D2] bg-[#FFFCF5]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-14 h-14 rounded-lg bg-[#F6EBD9] overflow-hidden shrink-0 border border-[#E8DCC8]">
                              {img ? (
                                <img
                                  src={img}
                                  alt={prod.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-[#29231F] truncate">
                                {prod.name}
                              </p>
                              <div className="flex items-center gap-2 text-xs mt-0.5">
                                <span className="font-bold text-[#960303]">
                                  ₹{unitPrice.toFixed(2)}
                                </span>
                                {disc !== null && disc > 0 && disc < orig && (
                                  <span className="line-through text-[#8C7F70]">
                                    ₹{orig.toFixed(2)}
                                  </span>
                                )}
                                {prod.unit && (
                                  <span className="text-[#8C7F70]">• {prod.unit}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateQty(prod._id, -1)}
                              className="w-8 h-8 rounded-lg border border-[#D8CBB8] flex items-center justify-center hover:bg-[#F6EBD9]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center font-bold text-sm">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(prod._id, 1)}
                              className="w-8 h-8 rounded-lg bg-[#960303] text-white flex items-center justify-center hover:bg-[#7a0202]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Outlet + Date + Time Slot */}
                <div className="rounded-2xl bg-white border border-[#E8DCC8] p-5 space-y-4">
                  <h2 className="text-base font-bold text-[#29231F] flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#960303]" />
                    <span>2. Choose Pickup Outlet, Date &amp; Time</span>
                  </h2>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5248] block">
                      Pickup Outlet *
                    </label>
                    <select
                      value={selectedOutletId}
                      onChange={(e) => setSelectedOutletId(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#D8CBB8] bg-[#FFFCF5] px-3 text-sm"
                      required
                    >
                      {outlets.map((o: any) => (
                        <option key={o._id} value={o._id}>
                          {o.name} — {o.address?.city || "Patna"}{" "}
                          {o.address?.pincode ? `(${o.address.pincode})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5248] block">
                      Pickup Date ({minPickupDate} to {maxPickupDate}) *
                    </label>
                    <input
                      type="date"
                      value={pickupDate}
                      min={minPickupDate}
                      max={maxPickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full h-10 rounded-xl border border-[#D8CBB8] bg-[#FFFCF5] px-3 text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#5C5248] flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#960303]" />
                      <span>Pickup Time Slot *</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(campaign.timeSlots || []).map((slot: string) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setPickupSlot(slot)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all ${
                            pickupSlot === slot
                              ? "bg-[#960303] text-white border-[#960303]"
                              : "bg-[#FFFCF5] text-[#29231F] border-[#D8CBB8] hover:border-[#960303]"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Customer Details & Pay Online */}
              <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E8DCC8] p-5 space-y-4 sticky top-24">
                <h2 className="text-base font-bold text-[#29231F]">
                  3. Customer Details &amp; Prepaid Payment
                </h2>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-[#5C5248] block mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full h-10 rounded-xl border border-[#D8CBB8] bg-[#FFFCF5] px-3 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#5C5248] block mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="10-digit mobile number"
                      className="w-full h-10 rounded-xl border border-[#D8CBB8] bg-[#FFFCF5] px-3 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#5C5248] block mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full h-10 rounded-xl border border-[#D8CBB8] bg-[#FFFCF5] px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="border-t border-[#EFE4D2] pt-3 space-y-2 text-xs">
                  {selectedItems.length === 0 ? (
                    <p className="text-[#8C7F70]">No products selected yet.</p>
                  ) : (
                    selectedItems.map((it: any) => (
                      <div
                        key={it.product._id}
                        className="flex items-center justify-between"
                      >
                        <span>
                          {it.product.name} × {it.quantity}
                        </span>
                        <span className="font-semibold">
                          ₹{it.lineTotal.toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                  <div className="border-t border-[#EFE4D2] pt-2 flex items-center justify-between text-base font-bold text-[#29231F]">
                    <span>Total (Online Prepaid)</span>
                    <span className="text-[#960303]">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || selectedItems.length === 0}
                  className="w-full rounded-xl bg-[#960303] hover:bg-[#7a0202] disabled:opacity-50 text-white py-3.5 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Pay ₹{totalAmount.toFixed(2)} &amp; Book Pickup</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
