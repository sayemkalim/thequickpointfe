"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useOutletStore } from "@/store/useOutletStore";
import { useAuthStore } from "@/store/useAuthStore";
import { outletApi } from "@/lib/api/endpoints";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";
import Link from "next/link";

function QrStoreContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const router = useRouter();
  const { token } = use(params);
  const { setQrLock } = useOutletStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadAndRedirect() {
      try {
        const res = await outletApi.scanQrToken(token);
        if (res.success && res.data?.outlet) {
          if (isMounted) {
            // Automatically connect store to customer session
            setQrLock(res.data.outlet, token);

            // Check if user is logged in
            const isAuthed = useAuthStore.getState().isAuthenticated;
            if (!isAuthed) {
              // Direct login open ho with store connected
              router.replace(
                `/login?storeToken=${encodeURIComponent(token)}&redirect=/shop`
              );
            } else {
              // Already logged in - directly open shop
              router.replace("/shop");
            }
            return;
          }
        } else {
          if (isMounted) {
            setError(res.message || "Invalid or expired store QR code.");
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errObj = err as Error;
          setError(
            errObj.message ||
              "Could not connect to this outlet. Please verify your connection."
          );
        }
      }
    }

    if (token) {
      loadAndRedirect();
    }

    return () => {
      isMounted = false;
    };
  }, [token, setQrLock, router]);

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F6EBD9]">
        <Header />
        <main className="grow py-12 flex items-center justify-center px-4">
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-10 text-center space-y-4 max-w-md w-full shadow-xs">
            <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="font-sans font-bold text-xl text-black">
              Store Not Found
            </h2>
            <p className="text-xs text-[#666666] leading-relaxed">{error}</p>
            <div className="pt-2">
              <Link href="/shop">
                <Button variant="primary" size="sm" className="rounded-full px-6">
                  Browse Shop
                </Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6EBD9] flex flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 text-[#990000] animate-spin" />
        <p className="text-xs font-semibold text-[#800000]">
          Connecting Store...
        </p>
      </div>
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
        <div className="min-h-screen bg-[#F6EBD9] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#990000] animate-spin" />
        </div>
      }
    >
      <QrStoreContent params={params} />
    </React.Suspense>
  );
}
