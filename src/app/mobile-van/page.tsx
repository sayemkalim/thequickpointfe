"use client";

import React, { useState, useEffect, useCallback } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  mobileVanApi,
  MobileVanRoute,
} from "@/lib/api/endpoints";
import { formatPrice } from "@/lib/utils";
import {
  Truck,
  MapPin,
  Navigation,
  Clock,
  CheckCircle2,
  Radio,
  Plus,
  Minus,
  Send,
  Phone,
  User,
  ExternalLink,
  RefreshCw,
  ShoppingBag,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface OrderCartItem {
  productId: string;
  productName: string;
  variantLabel: string;
  price: number;
  quantity: number;
}

const toNum = (val: any): number => {
  if (val === null || val === undefined) return 0;
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  if (typeof val === "object" && val.$numberDecimal !== undefined) {
    return parseFloat(val.$numberDecimal) || 0;
  }
  return parseFloat(String(val)) || 0;
};

export default function MobileVanPage() {
  const [route, setRoute] = useState<MobileVanRoute | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  // Customer Order Form State
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [stopName, setStopName] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedItems, setSelectedItems] = useState<OrderCartItem[]>([]);
  const [customProductName, setCustomProductName] = useState("");
  const [customProductQty, setCustomProductQty] = useState(1);

  // Customer WhatsApp-Style Live Location State
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [customerLocation, setCustomerLocation] = useState<{
    latitude: number | null;
    longitude: number | null;
    address: string;
    isLiveLocation: boolean;
  }>({
    latitude: null,
    longitude: null,
    address: "",
    isLiveLocation: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);

  const fetchActiveRoute = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const res = await mobileVanApi.getActiveRoute();
      if (res?.success && res?.data) {
        setRoute(res.data.route);
        if (res.data.products && res.data.products.length > 0) {
          setProducts(res.data.products);
        }
        setLastSyncedAt(new Date());
      }
    } catch {
      // Ignore polling error
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveRoute(false);
    const interval = setInterval(() => {
      fetchActiveRoute(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchActiveRoute]);

  const handleProductQtyChange = (product: any, delta: number) => {
    const pId = String(product._id || product.slug || product.name);
    const price = toNum(
      product.discounted_price || product.price || product.variants?.[0]?.price || 0
    );
    const variantLabel = product.unit || product.weight || product.variants?.[0]?.weight || "";

    setSelectedItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.productId === pId);
      if (existingIdx === -1) {
        if (delta <= 0) return prev;
        return [
          ...prev,
          {
            productId: pId,
            productName: product.name,
            variantLabel,
            price,
            quantity: delta,
          },
        ];
      }

      const nextQty = prev[existingIdx].quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.productId !== pId);
      }

      return prev.map((item, i) =>
        i === existingIdx ? { ...item, quantity: nextQty } : item
      );
    });
  };

  const handleAddCustomProduct = () => {
    if (!customProductName.trim()) return;
    const qty = Math.max(1, Number(customProductQty) || 1);
    setSelectedItems((prev) => [
      ...prev,
      {
        productId: `custom-${Date.now()}`,
        productName: customProductName.trim(),
        variantLabel: "",
        price: 0,
        quantity: qty,
      },
    ]);
    setCustomProductName("");
    setCustomProductQty(1);
  };

  const handleShareCustomerLiveLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationError("GPS location is not supported on your device.");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomerLocation((prev) => ({
          ...prev,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          isLiveLocation: true,
        }));
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        setLocationError(
          err.code === 1
            ? "Location permission denied. Please enter your landmark/address below or enable GPS."
            : "Could not get GPS location. Please enter your address below."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const totalOrderAmount = selectedItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!route?._id) {
      setSubmitError("No active Mobile Store Van trip is running right now.");
      return;
    }
    if (!customerName.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10);
    if (cleanPhone.length !== 10) {
      setSubmitError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (selectedItems.length === 0) {
      setSubmitError("Please select at least one product and quantity.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await mobileVanApi.createOrder({
        vanRouteId: route._id,
        customerName: customerName.trim(),
        customerPhone: cleanPhone,
        stopName: stopName || undefined,
        items: selectedItems,
        location: customerLocation,
        notes: notes.trim() || undefined,
      });

      if (res?.success) {
        setOrderSuccess(res.data);
        setSelectedItems([]);
        setNotes("");
      } else {
        setSubmitError(res?.message || "Failed to place van order.");
      }
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to submit your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Page Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF4B8] border border-[#E3CD9E] text-[#990000] text-xs font-bold uppercase tracking-wider">
                <Truck className="w-3.5 h-3.5" />
                <span>Mobile Store Van</span>
              </div>
              <h1 className="font-sans font-bold text-2xl sm:text-4xl text-black tracking-tight">
                Live Mobile Store Van &amp; Route
              </h1>
              <p className="text-xs sm:text-sm text-[#443322]">
                Track our dairy van live from the main outlet, see stop timings, and pre-order with your live location.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchActiveRoute(false)}
              className="rounded-full bg-[#FFFCF5] border-[#E8DCC8] text-black hover:border-[#990000] gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Live Status</span>
            </Button>
          </div>

          {isLoading ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#990000] mx-auto" />
              <p className="text-sm text-[#555555]">
                Loading live Mobile Store Van route...
              </p>
            </div>
          ) : !route ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-10 sm:p-14 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                <Truck className="w-7 h-7" />
              </div>
              <h2 className="font-sans font-bold text-xl text-black">
                No Active Van Route Right Now
              </h2>
              <p className="text-xs sm:text-sm text-[#555555] max-w-md mx-auto">
                Our Mobile Store Van route will appear here as soon as the next trip starts from the main outlet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT: Live Location & Route Stops */}
              <div className="lg:col-span-6 space-y-6">
                {/* Route Summary & Live GPS Card (WhatsApp-style) */}
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 space-y-4 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[#E8DCC8]">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                          {route.status === "active" ? "Van Live Now" : route.status}
                        </span>
                        {route.vanNumber && (
                          <span className="text-xs font-mono font-bold text-[#555555]">
                            {route.vanNumber}
                          </span>
                        )}
                      </div>
                      <h2 className="font-sans font-bold text-lg sm:text-xl text-black mt-1.5">
                        {route.title}
                      </h2>
                      <p className="text-xs text-[#555555] mt-0.5">
                        <strong>{route.startOutletName}</strong> &rarr;{" "}
                        <strong>{route.destinationName}</strong>
                      </p>
                    </div>

                    {route.driverPhone && (
                      <a
                        href={`tel:${route.driverPhone}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF4B8] border border-[#E3CD9E] text-[#990000] text-xs font-bold hover:bg-[#ffe980]"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Van</span>
                      </a>
                    )}
                  </div>

                  {/* WhatsApp-style Live Location Card */}
                  {route.liveLocation?.latitude && route.liveLocation?.longitude ? (
                    <div className="rounded-2xl border border-emerald-300 bg-emerald-50/70 overflow-hidden">
                      <div className="p-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Radio className="w-4 h-4 animate-pulse" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                              <span>
                                {route.liveLocation.isSharing
                                  ? "Live Van Location"
                                  : "Last Known Van Location"}
                              </span>
                            </p>
                            <p className="text-[11px] text-emerald-800 truncate">
                              {route.liveLocation.label || "On route"}
                              {route.liveLocation.updatedAt
                                ? ` • Updated ${new Date(
                                    route.liveLocation.updatedAt
                                  ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}`
                                : ""}
                            </p>
                          </div>
                        </div>

                        <a
                          href={`https://www.google.com/maps?q=${route.liveLocation.latitude},${route.liveLocation.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                        >
                          <span>Live Map</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="h-48 w-full border-t border-emerald-200 bg-white">
                        <iframe
                          title="Mobile Store Van Live Location"
                          width="100%"
                          height="100%"
                          style={{ border: 0 }}
                          loading="lazy"
                          src={`https://maps.google.com/maps?q=${route.liveLocation.latitude},${route.liveLocation.longitude}&z=15&output=embed`}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs text-[#555555] flex items-center gap-2.5">
                      <Navigation className="w-4 h-4 text-[#990000] shrink-0" />
                      <span>
                        {route.liveLocation?.label
                          ? `Current Update: ${route.liveLocation.label}`
                          : `Departure: ${route.departureTime || "Scheduled"} (${route.tripDate || "Today"})`}
                      </span>
                    </div>
                  )}

                  {/* Route Stops Timeline */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#990000]">
                        Route Stops &amp; Live Timings
                      </h3>
                      {lastSyncedAt && (
                        <span className="text-[10px] text-[#777777]">
                          Auto-updates every 15s
                        </span>
                      )}
                    </div>

                    <div className="relative pl-5 space-y-3 border-l-2 border-[#E8DCC8] ml-2">
                      {/* Start Outlet */}
                      <div className="relative">
                        <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-[#990000] border-2 border-[#FFFCF5]" />
                        <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8]">
                          <p className="text-xs font-bold text-black">
                            Start: {route.startOutletName}
                          </p>
                          <p className="text-[11px] text-[#666666] flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>Departure: {route.departureTime || "—"}</span>
                          </p>
                        </div>
                      </div>

                      {/* Intermediate Stops */}
                      {route.stops?.map((stop, idx) => {
                        const isArrived = stop.status === "arrived";
                        const isDeparted = stop.status === "departed";
                        return (
                          <div key={stop._id || idx} className="relative">
                            <span
                              className={`absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#FFFCF5] ${
                                isArrived
                                  ? "bg-emerald-600 ring-4 ring-emerald-200"
                                  : isDeparted
                                  ? "bg-blue-600"
                                  : "bg-[#C5A88B]"
                              }`}
                            />
                            <div
                              className={`p-3 rounded-xl border ${
                                isArrived
                                  ? "bg-emerald-50 border-emerald-300"
                                  : "bg-white border-[#E8DCC8]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs sm:text-sm font-bold text-black">
                                  {stop.name}
                                </span>
                                <span
                                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                    isArrived
                                      ? "bg-emerald-600 text-white"
                                      : isDeparted
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-[#FAF5ED] text-[#666666]"
                                  }`}
                                >
                                  {isArrived
                                    ? "Van Reached Here"
                                    : isDeparted
                                    ? "Crossed"
                                    : "Upcoming"}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#555555] mt-1">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-[#990000]" />
                                  Expected: {stop.estimatedTime || "—"}
                                </span>
                                {stop.actualArrivalTime && (
                                  <span className="text-emerald-800 font-semibold">
                                    Reached at{" "}
                                    {new Date(
                                      stop.actualArrivalTime
                                    ).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {/* Destination */}
                      <div className="relative">
                        <span className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-black border-2 border-[#FFFCF5]" />
                        <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8]">
                          <p className="text-xs font-bold text-black">
                            Destination: {route.destinationName}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Customer Order Form with Name, Phone, Product Qty & Live Location */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 space-y-5 shadow-xs">
                  <div className="pb-3 border-b border-[#E8DCC8]">
                    <h2 className="font-sans font-bold text-lg sm:text-xl text-black flex items-center gap-2">
                      <ShoppingBag className="w-5 h-5 text-[#990000]" />
                      <span>Book Order from Mobile Store Van</span>
                    </h2>
                    <p className="text-xs text-[#555555] mt-0.5">
                      Enter your name, mobile number, product quantities, and share your live location.
                    </p>
                  </div>

                  {orderSuccess ? (
                    <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h3 className="font-bold text-lg text-emerald-950">
                        Order Sent to Mobile Store Van!
                      </h3>
                      <p className="text-xs text-emerald-800">
                        Thank you, <strong>{orderSuccess.customerName}</strong>! Our van team has received your order and location and will reach you on the route.
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={() => setOrderSuccess(null)}
                        className="rounded-full px-6"
                      >
                        Place Another Order
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitOrder} className="space-y-4">
                      {submitError && (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{submitError}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-black flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-[#990000]" />
                            <span>Your Name *</span>
                          </label>
                          <Input
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Enter full name"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-bold text-black flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-[#990000]" />
                            <span>Mobile Number *</span>
                          </label>
                          <Input
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="10-digit mobile number"
                            maxLength={10}
                            required
                          />
                        </div>
                      </div>

                      {/* Optional Stop Selection */}
                      {route.stops && route.stops.length > 0 && (
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-black">
                            Nearest Route Stop *
                          </label>
                          <select
                              required
                            value={stopName}
                            onChange={(e) => setStopName(e.target.value)}
                            className="w-full h-10 rounded-xl border border-[#E8DCC8] bg-white px-3 text-xs text-black focus:outline-none focus:border-[#990000]"
                          >
                            <option value="">Select nearest stop on route...</option>
                            {route.stops.map((s, idx) => (
                              <option key={s._id || idx} value={s.name}>
                                {s.name} ({s.estimatedTime || "Scheduled"})
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Product & Quantity Selector */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-black block">
                          Select Products &amp; Quantity *
                        </label>

                        {products.length > 0 && (
                          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                            {products.map((product) => {
                              const pId = String(
                                product._id || product.slug || product.name
                              );
                              const existing = selectedItems.find(
                                (i) => i.productId === pId
                              );
                              const qty = existing?.quantity || 0;
                              const price = toNum(
                                product.discounted_price ||
                                  product.price ||
                                  product.variants?.[0]?.price ||
                                  0
                              );
                              const mrp = toNum(product.mrp || product.price || 0);

                              return (
                                <div
                                  key={pId}
                                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                                    qty > 0
                                      ? "bg-[#FFF4B8]/40 border-[#990000]/50"
                                      : "bg-white border-[#E8DCC8]"
                                  }`}
                                >
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-black truncate">
                                      {product.name}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                      {price > 0 ? (
                                        <span className="font-bold text-[#990000]">
                                          {formatPrice(price)}
                                        </span>
                                      ) : null}
                                      {mrp > price && price > 0 ? (
                                        <span className="line-through text-[#888888] text-[10px]">
                                          {formatPrice(mrp)}
                                        </span>
                                      ) : null}
                                      {product.unit || product.weight ? (
                                        <span className="text-[#666666]">
                                          • {product.unit || product.weight}
                                        </span>
                                      ) : null}
                                      {qty > 0 && price > 0 ? (
                                        <span className="font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded">
                                          = {formatPrice(price * qty)}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleProductQtyChange(product, -1)
                                      }
                                      className="w-7 h-7 rounded-full border border-[#E8DCC8] bg-white flex items-center justify-center text-black hover:border-[#990000] cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="w-6 text-center text-xs font-bold">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleProductQtyChange(product, 1)
                                      }
                                      className="w-7 h-7 rounded-full bg-[#990000] text-white flex items-center justify-center hover:bg-[#800000] cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Custom item quick-add */}
                        <div className="flex gap-2 pt-1">
                          <Input
                            value={customProductName}
                            onChange={(e) => setCustomProductName(e.target.value)}
                            placeholder="Or type product name (e.g. Matka Dahi)"
                            className="text-xs h-9"
                          />
                          <Input
                            type="number"
                            min={1}
                            value={customProductQty}
                            onChange={(e) =>
                              setCustomProductQty(Number(e.target.value) || 1)
                            }
                            className="w-16 text-xs h-9 text-center"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAddCustomProduct}
                            className="h-9 shrink-0"
                          >
                            Add
                          </Button>
                        </div>

                        {selectedItems.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DCC8] text-xs space-y-1">
                            <p className="font-bold text-[#990000]">
                              Selected Items ({selectedItems.length}):
                            </p>
                            {selectedItems.map((item) => (
                              <div
                                key={item.productId}
                                className="flex justify-between text-[11px]"
                              >
                                <span>
                                  {item.productName} ×{" "}
                                  <strong>{item.quantity}</strong>
                                </span>
                                {item.price > 0 && (
                                  <span className="font-semibold">
                                    {formatPrice(item.price * item.quantity)}
                                  </span>
                                )}
                              </div>
                            ))}
                            {totalOrderAmount > 0 && (
                              <div className="border-t border-[#E8DCC8] pt-1.5 mt-1.5 flex justify-between font-bold text-black text-xs">
                                <span>
                                  Total ({selectedItems.reduce((s, i) => s + i.quantity, 0)} pcs)
                                </span>
                                <span className="text-[#990000] text-sm">
                                  {formatPrice(totalOrderAmount)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* WhatsApp-style Customer Live Location Sharing */}
                      <div className="p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/50 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                            <MapPin className="w-4 h-4 text-emerald-700" />
                            <span>Share Live Location (Like WhatsApp)</span>
                          </div>
                          {customerLocation.latitude && (
                            <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                              GPS Attached
                            </span>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleShareCustomerLiveLocation}
                          disabled={isLocating}
                          className="w-full h-9 rounded-xl border-emerald-600 text-emerald-800 hover:bg-emerald-600 hover:text-white text-xs font-bold gap-1.5"
                        >
                          {isLocating ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Detecting GPS Location...</span>
                            </>
                          ) : (
                            <>
                              <Navigation className="w-3.5 h-3.5" />
                              <span>
                                {customerLocation.latitude
                                  ? "Update My Live GPS Location"
                                  : "Share My Live GPS Location"}
                              </span>
                            </>
                          )}
                        </Button>

                        {locationError && (
                          <p className="text-[11px] text-red-700">
                            {locationError}
                          </p>
                        )}

                        {customerLocation.latitude &&
                          customerLocation.longitude && (
                            <div className="rounded-xl overflow-hidden border border-emerald-200 bg-white">
                              <div className="px-2.5 py-1.5 bg-emerald-100/70 flex items-center justify-between text-[11px] text-emerald-950">
                                <span>
                                  Pin: {customerLocation.latitude.toFixed(5)},{" "}
                                  {customerLocation.longitude.toFixed(5)}
                                </span>
                                <a
                                  href={`https://www.google.com/maps?q=${customerLocation.latitude},${customerLocation.longitude}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-bold underline inline-flex items-center gap-0.5"
                                >
                                  Open Map <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          )}

                        <Input
                          value={customerLocation.address}
                          onChange={(e) =>
                            setCustomerLocation((prev) => ({
                              ...prev,
                              address: e.target.value,
                            }))
                          }
                          placeholder="Landmark / House / Village Name (Optional)"
                          className="bg-white text-xs h-9"
                        />
                      </div>

                      <Input
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Any special instruction for the van driver (optional)"
                        className="text-xs h-9"
                      />

                      <Button
                        type="submit"
                        variant="primary"
                        disabled={isSubmitting}
                        className="w-full h-11 rounded-full font-bold text-sm gap-2 shadow-xs"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Submitting Order...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>
                              Submit Order to Mobile Van
                              {totalOrderAmount > 0 ? ` • ${formatPrice(totalOrderAmount)}` : ""}
                            </span>
                          </>
                        )}
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
