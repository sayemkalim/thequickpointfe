"use client";

import React, { useEffect, useState, useMemo, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import { resolveProductAvailability } from "@/store/useCartStore";
import { outletApi } from "@/lib/api/endpoints";
import { useProducts } from "@/hooks/useDairyData";
import { Outlet } from "@/types";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import {
  QrCode,
  MapPin,
  Lock,
  Clock,
  Phone,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

function QrStoreContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const router = useRouter();
  const { token } = use(params);
  const { setQrLock, outletInventoryMap, selectedOutlet } = useOutletStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scannedOutlet, setScannedOutlet] = useState<Outlet | null>(null);

  const activeOutlet = scannedOutlet || selectedOutlet;

  const { data: productsData } = useProducts({
    outletId: activeOutlet?._id || undefined,
    per_page: 50,
  });

  const availableProducts = useMemo(() => {
    const list = productsData?.data || [];
    const targetOutletId = activeOutlet?._id;
    if (!targetOutletId) return list;
    return list.filter((p) => {
      const availability = resolveProductAvailability(
        p,
        null,
        targetOutletId,
        outletInventoryMap
      );
      return availability.isOrderable;
    });
  }, [productsData, activeOutlet, outletInventoryMap]);

  useEffect(() => {
    let isMounted = true;

    // If customer is not authenticated, lock token and immediately redirect to login with destination back to this store page
    const isAuthed = useAuthStore.getState().isAuthenticated;
    if (!isAuthed && token) {
      outletApi.scanQrToken(token).then((res) => {
        if (res.success && res.data?.outlet) {
          setQrLock(res.data.outlet, token);
        }
      }).catch((e) => console.warn(e));
      router.replace(
        `/login?storeToken=${encodeURIComponent(token)}&redirect=${encodeURIComponent(`/store/${token}`)}`
      );
      return;
    }

    async function loadQrOutlet() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await outletApi.scanQrToken(token);
        if (res.success && res.data?.outlet) {
          if (isMounted) {
            const outlet = res.data.outlet;
            setScannedOutlet(outlet);
            setQrLock(outlet, token);
            // Stay directly on this store landing page so customer sees branch details & in-stock items
          }
        } else {
          if (isMounted) {
            setError(res.message || "Invalid or expired store QR code.");
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          const error = err as Error;
          setError(
            error.message ||
              "Could not connect to this outlet. Please verify your connection."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    if (token) {
      loadQrOutlet();
    }

    return () => {
      isMounted = false;
    };
  }, [token, setQrLock, router]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {isLoading ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-sm mx-auto shadow-xs">
              <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                <QrCode className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="font-sans font-bold text-2xl text-black">
                Connecting to Branch...
              </h2>
              <p className="text-xs text-[#1A1A1A] leading-relaxed">
                Reading QR token and securing live chiller inventory.
              </p>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-md mx-auto shadow-xs">
              <div className="w-14 h-14 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-600">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="font-sans font-bold text-2xl text-black">
                QR Code Not Found
              </h2>
              <p className="text-xs text-[#1A1A1A] leading-relaxed">
                {error}
              </p>
              <div className="pt-2">
                <Link href="/shop">
                  <Button variant="primary" size="sm" className="rounded-full px-6">
                    Browse All Products
                  </Button>
                </Link>
              </div>
            </div>
          ) : scannedOutlet ? (
            <>
              {/* Connected Outlet Confirmation Banner */}
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-8 shadow-xs">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary" className="text-xs gap-1.5 rounded-full uppercase tracking-wider">
                        <Lock className="w-3 h-3" /> Store QR Locked
                      </Badge>
                      <Badge variant="success" className="text-xs gap-1.5 rounded-full uppercase tracking-wider">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Connected
                      </Badge>
                      <span className="text-xs font-mono text-[#1A1A1A] bg-[#FFF4B8] px-2.5 py-0.5 rounded-full border border-[#E8DCC8]">
                        {scannedOutlet.code}
                      </span>
                    </div>

                    <h1 className="font-sans font-bold text-3xl sm:text-4xl text-black tracking-tight">
                      QuickPoint — {scannedOutlet.name}
                    </h1>

                    <p className="text-xs sm:text-sm text-[#1A1A1A] leading-relaxed max-w-xl">
                      Your browsing session is connected to this local branch. Orders placed now are reserved immediately in this store&apos;s cold chillers for instant collection.
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-[#1A1A1A]">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                        <span>
                          {scannedOutlet.address?.street}, {scannedOutlet.address?.locality},{" "}
                          {scannedOutlet.address?.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#990000]" />
                        <span>
                          {scannedOutlet.operatingHours?.openingTime || "06:00"} –{" "}
                          {scannedOutlet.operatingHours?.closingTime || "21:00"}
                        </span>
                      </div>
                      {scannedOutlet.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#1A1A1A]" />
                          <span>{scannedOutlet.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Quick Action Box */}
                  <div className="lg:col-span-4 bg-[#FFF4B8]/40 border border-[#E8DCC8] rounded-2xl p-6 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-[#FFFCF5] border border-[#E8DCC8] text-[#990000] flex items-center justify-center mx-auto shadow-xs">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <h3 className="font-sans font-bold text-lg text-black">
                      Direct Pickup Ready
                    </h3>
                    <p className="text-xs text-[#1A1A1A] leading-relaxed">
                      Collect items at the counter in under 3 minutes with your OTP.
                    </p>
                    <Link href="/shop" className="block pt-2">
                      <Button variant="primary" size="sm" className="w-full gap-2 font-medium rounded-full py-2.5">
                        Shop This Branch
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Ready for Pickup at this Outlet */}
              <div className="space-y-5">
                <div>
                  <span className="text-[13px] font-semibold uppercase tracking-widest text-[#990000] block mb-1">
                    Live Stock
                  </span>
                  <h2 className="font-sans font-bold text-2xl sm:text-3xl text-black tracking-tight">
                    In Stock at {scannedOutlet.name}
                  </h2>
                  <p className="text-xs text-[#1A1A1A] mt-1">
                    Pure whole cow milk, handcrafted A2 bilona ghee, and fresh malai paneer ready for immediate pickup.
                  </p>
                </div>

                {availableProducts.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {availableProducts.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] p-8 text-center space-y-3">
                    <p className="text-sm font-bold text-black">
                      Currently preparing fresh stock for this branch
                    </p>
                    <p className="text-xs text-[#555555]">
                      Browse the full collection to explore all fresh dairy products.
                    </p>
                    <div className="pt-1">
                      <Link href="/shop">
                        <Button variant="primary" size="sm" className="rounded-full px-5 text-xs">
                          Browse Shop
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function QrStorePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F6EBD9] flex items-center justify-center text-xs text-[#1A1A1A]">
          Connecting to outlet...
        </div>
      }
    >
      <QrStoreContent params={params} />
    </React.Suspense>
  );
}
