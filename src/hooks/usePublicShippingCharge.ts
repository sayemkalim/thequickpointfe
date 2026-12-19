"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { shippingSettingsApi } from "@/lib/api/endpoints";

const STORAGE_KEY = "tqp_pan_india_shipping_charge";

const readCachedCharge = (): number | undefined => {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return undefined;
    const num = Number(raw);
    return Number.isFinite(num) && num >= 0 ? num : undefined;
  } catch {
    return undefined;
  }
};

export function usePublicShippingCharge() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-shipping-settings"],
    queryFn: async () => {
      const res = await shippingSettingsApi.getPublicShipping();
      const charge = Number(res?.data?.panIndiaShippingCharge || 0);
      return Number.isFinite(charge) && charge >= 0 ? charge : 0;
    },
    initialData: () => readCachedCharge(),
    initialDataUpdatedAt: 0,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof data !== "number") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(data));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  return {
    panIndiaShippingCharge: typeof data === "number" ? data : 0,
    isShippingLoading: isLoading && data === undefined,
  };
}
