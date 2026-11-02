"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { useOrderHistory } from "@/hooks/useDairyData";
import { useAuthStore } from "@/store/useAuthStore";
import { formatPrice, formatDateTime } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import {
  PackageCheck,
  MapPin,
  Clock,
  ArrowRight,
  Lock,
  Sparkles,
} from "lucide-react";
import { Order } from "@/types";

export default function OrdersHistoryPage() {
  const { isAuthenticated } = useAuthStore();
  const { data, isLoading } = useOrderHistory();
  const [activeFilter, setActiveFilter] = useState<"all" | "pickup" | "picked_up">("all");

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow flex items-center justify-center p-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center max-w-sm space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-medium text-2xl text-[#29231F]">
              Sign in to View Orders
            </h2>
            <p className="text-xs text-[#6F665C] leading-relaxed">
              Please sign in with your mobile OTP to check pickup codes and active reservations.
            </p>
            <div className="pt-2">
              <Link href="/login?redirect=/orders">
                <Button variant="primary" size="sm" className="w-full rounded-full">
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

  const filteredOrders = rawOrders.filter((order) => {
    if (activeFilter === "pickup") {
      return order.pickupStatus === "pending" || order.pickupStatus === "ready_for_pickup";
    }
    if (activeFilter === "picked_up") {
      return order.pickupStatus === "picked_up";
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-4 border-b border-[#E8DCC8] gap-4">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                Account History
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-medium text-[#29231F] tracking-tight">
                My Orders
              </h1>
              <p className="text-xs text-[#6F665C] mt-1">
                Pickup OTP codes and store counter order collection status.
              </p>
            </div>

            <Link href="/shop">
              <Button variant="outline" size="sm" className="text-xs rounded-full px-5">
                Explore Dairy
              </Button>
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 text-xs font-medium">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "all"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-[#29231F] border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              All Orders ({rawOrders.length})
            </button>
            <button
              onClick={() => setActiveFilter("pickup")}
              className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "pickup"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-[#29231F] border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              Awaiting Counter Pickup
            </button>
            <button
              onClick={() => setActiveFilter("picked_up")}
              className={`px-4 py-2 rounded-full border transition-all cursor-pointer ${
                activeFilter === "picked_up"
                  ? "bg-[#990000] text-white border-[#990000] shadow-xs"
                  : "bg-[#FFFCF5] text-[#29231F] border-[#E8DCC8] hover:border-[#990000]/50"
              }`}
            >
              Completed
            </button>
          </div>

          {/* Orders Listing */}
          {isLoading ? (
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
              <h2 className="font-serif font-medium text-2xl text-[#29231F]">
                No orders found
              </h2>
              <p className="text-xs text-[#6F665C] leading-relaxed">
                You haven&apos;t placed any dairy pickup orders matching this filter.
              </p>
              <div className="pt-2">
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="rounded-full px-6">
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
                const isPickedUp = order.pickupStatus === "picked_up";

                const outletName =
                  typeof order.franchise === "object" && order.franchise?.name
                    ? order.franchise.name
                    : "QuickPoint Outlet";

                return (
                  <div
                    key={order._id}
                    className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xs hover:border-[#990000]/40 transition-all"
                  >
                    {/* Left: Order Info */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-serif font-medium text-base text-[#29231F]">
                          #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                        </span>
                        <Badge
                          variant={isPaid ? "success" : "warning"}
                          className="text-[10px] rounded-full uppercase tracking-wider"
                        >
                          {order.paymentStatus}
                        </Badge>
                        <Badge
                          variant={isPickedUp ? "success" : "default"}
                          className="text-[10px] rounded-full uppercase tracking-wider"
                        >
                          {order.pickupStatus.replace("_", " ")}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#6F665C]">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#990000]" />
                          <span>{formatDateTime(order.createdAt)}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#6F665C]" />
                          <span className="font-medium text-[#29231F]">{outletName}</span>
                        </div>
                      </div>

                      <p className="text-xs text-[#6F665C] line-clamp-1">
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
                        <span className="text-[10px] text-[#6F665C] uppercase tracking-wider block">
                          Total
                        </span>
                        <span className="font-serif font-normal text-xl text-[#29231F]">
                          {formatPrice(total)}
                        </span>
                      </div>

                      <Link href={`/orders/${order._id}`}>
                        <Button
                          variant="outline"
                          size="sm"
                          className="font-medium gap-1.5 text-xs rounded-full px-5"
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
