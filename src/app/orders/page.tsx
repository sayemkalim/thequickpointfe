"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useOrderHistory, useOutlets } from "@/hooks/useDairyData";
import { useQuery } from "@tanstack/react-query";
import { festivalBookingApi } from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice, formatDateTime, getOutletGoogleMapsUrl, resolveOrderOutlet } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import {
  PackageCheck,
  MapPin,
  Clock,
  ArrowRight,
  Lock,
  Truck,
  Store,
  ShoppingBag,
  CalendarClock,
  Copy,
  Check,
  Navigation,
} from "lucide-react";
import { Order } from "@/types";

export default function OrdersHistoryPage() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading } = useOrderHistory();
  const { data: outlets = [] } = useOutlets();
  const { selectedOutlet } = useOutletStore();
  const [activeFilter, setActiveFilter] = useState<"all" | "pickup" | "delivery" | "festival" | "completed">("all");
  const [copiedFestivalOtpId, setCopiedFestivalOtpId] = useState<string | null>(null);

  const formatIndianDate = (val?: string) => {
    if (!val) return "";
    const iso = String(val).slice(0, 10);
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return iso;
    return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getFestivalDirectionsUrl = (fo: any) => {
    const coords = fo?.franchise?.location?.coordinates;
    if (Array.isArray(coords) && coords.length === 2) {
      return `https://www.google.com/maps/dir/?api=1&destination=${coords[1]},${coords[0]}`;
    }
    const addr = fo?.franchise?.address
      ? [
          fo.franchise.address.street,
          fo.franchise.address.city,
          fo.franchise.address.state,
          fo.franchise.address.pincode,
        ]
          .filter(Boolean)
          .join(", ")
      : fo?.outletAddress || "";
    const query = [fo?.franchise?.name || fo?.outletName, addr].filter(Boolean).join(", ");
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  };
  const { data: festivalRes, isLoading: festivalLoading } = useQuery({
    queryKey: ["my-festival-orders"],
    queryFn: () => festivalBookingApi.getMyOrders(),
    enabled: isAuthenticated,
  });
  const festivalOrders: any[] = Array.isArray(festivalRes?.data) ? festivalRes.data : [];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F6EBD9] flex flex-col">
        <Header />
        <div className="grow flex items-center justify-center p-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center max-w-sm space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-sans font-bold text-2xl text-black">
              Sign in to View Orders
            </h2>
            <p className="text-xs text-[#1A1A1A] leading-relaxed">
              Please sign in with your mobile OTP to check your orders, pickup codes, and home delivery status.
            </p>
            <div className="pt-2">
              <Link href="/login?redirect=/orders">
                <Button variant="primary" size="sm" className="w-full rounded-full bg-[#990000] hover:bg-[#800000] text-white">
                  Login with OTP
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const rawOrders: Order[] = data?.data || [];

  const pickupOrders = rawOrders.filter((o) => (o.fulfillmentType || "pickup") === "pickup");
  const deliveryOrders = rawOrders.filter((o) => o.fulfillmentType === "delivery");
  const completedOrders = rawOrders.filter(
    (o) =>
      o.pickupStatus === "picked_up" ||
      o.status === "delivered" ||
      o.status === "cancelled"
  );

  const filteredOrders = rawOrders.filter((order: any) => {
    const isPickup = (order.fulfillmentType || "pickup") === "pickup";
    if (activeFilter === "pickup") {
      return isPickup;
    }
    if (activeFilter === "delivery") {
      return order.fulfillmentType === "delivery";
    }
    if (activeFilter === "completed") {
      return (
        order.pickupStatus === "picked_up" ||
        order.status === "delivered"
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-[#E8DCC8] gap-4">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                Account History
              </span>
              <h1 className="text-3xl sm:text-4xl font-sans font-bold text-black tracking-tight">
                My Orders
              </h1>
              <p className="text-xs text-[#1A1A1A] mt-1">
                Track your store counter pickups and doorstep deliveries.
              </p>
            </div>

            <Link href="/shop">
              <Button variant="outline" size="sm" className="text-xs rounded-full px-5 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer">
                Explore Catalog
              </Button>
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "all"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-black border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              All Orders ({rawOrders.length})
            </button>
            <button
              onClick={() => setActiveFilter("pickup")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "pickup"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-black border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Store Takeaway ({pickupOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveFilter("delivery")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "delivery"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-black border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Home Delivery ({deliveryOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveFilter("festival")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "festival"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-black border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Festival Booking ({festivalOrders.length})</span>
            </button>
            <button
              onClick={() => setActiveFilter("completed")}
              className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "completed"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-black border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              Completed ({completedOrders.length})
            </button>
          </div>

          {/* Orders Listing */}
          {activeFilter === "festival" ? (
            festivalLoading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-28 rounded-3xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-6"
                  />
                ))}
              </div>
            ) : festivalOrders.length === 0 ? (
              <div className="bg-[#FFFCF5] rounded-3xl border border-[#E8DCC8] p-12 text-center space-y-3">
                <CalendarClock className="w-10 h-10 mx-auto text-[#990000]" />
                <p className="font-semibold text-black">No festival advance bookings yet</p>
                <Link href="/festival-booking">
                  <Button className="bg-[#990000] hover:bg-[#7a0202] text-white mt-2">
                    Explore Festival Booking
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {festivalOrders.map((fo: any) => (
                  <div
                    key={fo._id}
                    className="bg-[#FFFCF5] rounded-2xl sm:rounded-3xl border border-[#E8DCC8] p-4 sm:p-6 space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-base text-black tracking-tight">
                          {fo.bookingNumber}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Badge
                            className={
                              fo.fulfillmentType === "delivery"
                                ? "bg-amber-100 text-amber-900 border border-amber-300 text-[10px]"
                                : "bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px]"
                            }
                          >
                            {fo.fulfillmentType === "delivery" ? "Home Delivery" : "Store Takeaway"}
                          </Badge>
                          {fo.pickupStatus === "picked_up" ? (
                            <Badge className="bg-emerald-600 text-white text-[10px]">
                              {fo.fulfillmentType === "delivery" ? "Delivered" : "Handed Over"}
                            </Badge>
                          ) : fo.pickupStatus === "out_for_delivery" ? (
                            <Badge className="bg-blue-600 text-white text-[10px] inline-flex items-center gap-1">
                              <Truck className="w-3 h-3" />
                              Out for Delivery
                            </Badge>
                          ) : null}
                        </div>
                      </div>
                      <p className="text-xs font-bold text-[#990000] leading-snug">
                        {fo.campaignName}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#F6EBD9]/55 border border-[#E8DCC8] p-3 text-xs space-y-1 text-[#4A3F33]">
                      <p className="font-medium">
                        <strong className="text-black">
                          {fo.fulfillmentType === "delivery" ? "Delivery" : "Pickup"}:
                        </strong>{" "}
                        {formatIndianDate(fo.pickupDate)} • {fo.pickupSlot}
                      </p>
                      <p>
                        <strong className="text-black">Outlet:</strong>{" "}
                        {fo.franchise?.name || fo.outletName}
                      </p>
                      {fo.fulfillmentType === "delivery" && fo.deliveryAddress && (
                        <p className="leading-relaxed">
                          <strong className="text-black">Address:</strong> {fo.deliveryAddress}
                        </p>
                      )}
                    </div>

                    <div className="text-xs sm:text-sm text-black space-y-1.5">
                      {(fo.items || []).map((it: any, i: number) => (
                        <div key={i} className="flex justify-between gap-3">
                          <span className="text-[#29231F]">
                            {it.name} {it.unit ? `(${it.unit})` : ""} × {it.quantity}
                          </span>
                          <span className="font-semibold shrink-0">
                            ₹{Number(it.lineTotal || 0).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {Number(fo.deliveryCharge || 0) > 0 && (
                        <div className="flex justify-between gap-3 text-xs text-[#5C5042] pt-0.5">
                          <span>Home Delivery Charge</span>
                          <span className="font-semibold shrink-0">
                            ₹{Number(fo.deliveryCharge).toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E8DCC8] text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-[#6B5D4D]">
                        {fo.pickupOtp && fo.pickupStatus !== "picked_up" && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(String(fo.pickupOtp));
                              setCopiedFestivalOtpId(fo._id);
                              setTimeout(() => setCopiedFestivalOtpId(null), 2000);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-[#990000]/10 text-[#990000] px-2.5 py-1 font-bold hover:bg-[#990000]/15 transition cursor-pointer"
                          >
                            <span>OTP: {fo.pickupOtp}</span>
                            {copiedFestivalOtpId === fo._id ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                        {fo.fulfillmentType !== "delivery" && (
                          <a
                            href={getFestivalDirectionsUrl(fo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#990000]/40 text-[#990000] bg-white hover:bg-[#FFF5F5] px-2.5 py-1 font-semibold transition"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>Directions</span>
                          </a>
                        )}
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-[#990000] shrink-0">
                        Total: ₹{Number(fo.totalAmount || 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-3xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-6"
                />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-md mx-auto shadow-xs my-8">
              <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                <PackageCheck className="w-6 h-6" />
              </div>
              <h2 className="font-sans font-bold text-2xl text-black">
                No orders found
              </h2>
              <p className="text-xs text-[#1A1A1A] leading-relaxed">
                You haven&apos;t placed any orders matching this filter.
              </p>
              <div className="pt-2">
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="rounded-full px-6 bg-[#990000] hover:bg-[#800000] text-white">
                    Browse Products
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const total = order.finalTotalAmount ?? order.totalAmount ?? 0;
                const isPaid = order.paymentStatus === "paid";
                const isPickup = (order.fulfillmentType || "pickup") === "pickup";
                const isPickedUp = order.pickupStatus === "picked_up";
                const isDelivered = order.status === "delivered";

                const matchedOutlet = resolveOrderOutlet(order, outlets, selectedOutlet);
                const outletName =
                  matchedOutlet?.name ||
                  (typeof order.franchise === "object" && order.franchise?.name) ||
                  (typeof order.franchise === "string" && order.franchise.trim() && !/^[0-9a-fA-F]{24}$/.test(order.franchise.trim())
                    ? order.franchise
                    : null) ||
                  "The Quick Point Store";
                const outletDirectionUrl = getOutletGoogleMapsUrl(matchedOutlet);

                const deliveryCity =
                  order.deliveryAddress?.city ||
                  order.address?.city ||
                  order.deliveryAddress?.locality ||
                  order.address?.locality ||
                  "Doorstep";

                return (
                  <div
                    key={order._id}
                    className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs hover:border-[#990000]/40 transition-all"
                  >
                    {/* Left: Order Info */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-sans font-bold text-base text-black">
                          #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </span>

                        {/* Fulfillment Type Badge */}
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

                        {/* Payment Status Badge */}
                        <Badge
                          variant={isPaid ? "success" : "warning"}
                          className="text-[11px] rounded-full uppercase tracking-wider"
                        >
                          {order.paymentStatus}
                        </Badge>

                        {/* Order / Pickup Status Badge */}
                        {isPickup ? (
                          <Badge
                            variant={isPickedUp ? "success" : "default"}
                            className="text-[11px] rounded-full uppercase tracking-wider"
                          >
                            {(order.pickupStatus || "pending").replace("_", " ")}
                          </Badge>
                        ) : (
                          <Badge
                            variant={isDelivered ? "success" : "default"}
                            className="text-[11px] rounded-full uppercase tracking-wider"
                          >
                            {(order.status || "confirmed").replace("_", " ")}
                          </Badge>
                        )}
                      </div>

                      {/* Date & Destination Details */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#1A1A1A]">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#990000]" />
                          <span>{formatDateTime(order.createdAt)}</span>
                        </div>
                        <span>•</span>
                        {isPickup ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1.5">
                              <Store className="w-3.5 h-3.5 text-[#1A1A1A] shrink-0" />
                              <span className="font-semibold text-black">{outletName}</span>
                            </div>
                            <span className="text-[#C8B89E]">•</span>
                            <a
                              href={outletDirectionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#990000] hover:text-[#800000] font-semibold text-xs hover:underline shrink-0"
                              title="Store Direction"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              <span>Direction</span>
                            </a>
                            {order.pickupOtp && !isPickedUp && (
                              <span className="ml-1 px-2 py-0.5 rounded-md bg-[#FFF4B8] border border-[#E3CD9E] font-mono font-bold text-[#990000] text-[11px]">
                                OTP: {order.pickupOtp}
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-amber-800" />
                            <span className="font-medium text-black">
                              Doorstep Dispatch • {deliveryCity}
                              {(order.deliveryAddress?.pincode || order.address?.pincode) ? ` (${order.deliveryAddress?.pincode || order.address?.pincode})` : ""}
                            </span>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-[#555555] line-clamp-1">
                        {order.items
                          ?.map(
                            (i) => `${i.product?.name || "Item"} (x${i.quantity})`
                          )
                          .join(", ")}
                      </p>
                    </div>

                    {/* Right: Amount & View Details CTA */}
                    <div className="flex items-center justify-between md:justify-end gap-6 pt-3 md:pt-0 border-t md:border-t-0 border-[#E8DCC8] shrink-0">
                      <div className="text-left md:text-right">
                        <span className="text-[11px] text-[#555555] uppercase tracking-wider block">
                          Total
                        </span>
                        <span className="font-sans font-bold text-xl text-black">
                          {formatPrice(total)}
                        </span>
                      </div>

                      <Link href={`/orders/${order._id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="font-semibold gap-1.5 text-xs rounded-full px-5 bg-white border-black text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
