"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { shippingSettingsApi } from "@/lib/api/endpoints";

const STORAGE_KEY = "tqp_pan_india_shipping_charge";
const CASHBACK_KEY = "tqp_first_order_cashback_enabled";

interface CachedSettings {
  panIndiaShippingCharge: number;
  firstOrderCashbackEnabled: boolean;
}

const readCachedSettings = (): CachedSettings | undefined => {
  if (typeof window === "undefined") return undefined;
  try {
    const rawCharge = window.localStorage.getItem(STORAGE_KEY);
    const rawCashback = window.localStorage.getItem(CASHBACK_KEY);
    if (rawCharge === null && rawCashback === null) return undefined;
    const num = Number(rawCharge);
    return {
      panIndiaShippingCharge:
        rawCharge !== null && Number.isFinite(num) && num >= 0 ? num : 0,
      firstOrderCashbackEnabled: rawCashback !== "false",
    };
  } catch {
    return undefined;
  }
};

export function usePublicShippingCharge() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-shipping-settings"],
    queryFn: async (): Promise<CachedSettings> => {
      const res = await shippingSettingsApi.getPublicShipping();
      const charge = Number(res?.data?.panIndiaShippingCharge || 0);
      return {
        panIndiaShippingCharge: Number.isFinite(charge) && charge >= 0 ? charge : 0,
        firstOrderCashbackEnabled: res?.data?.firstOrderCashbackEnabled !== false,
      };
    },
    initialData: () => readCachedSettings(),
    initialDataUpdatedAt: 0,
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (typeof window === "undefined" || !data) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, String(data.panIndiaShippingCharge));
      window.localStorage.setItem(CASHBACK_KEY, String(data.firstOrderCashbackEnabled));
    } catch {
      // ignore storage errors
    }
  }, [data]);

  return {
    panIndiaShippingCharge: data?.panIndiaShippingCharge ?? 0,
    firstOrderCashbackEnabled: data?.firstOrderCashbackEnabled ?? true,
    isShippingLoading: isLoading && data === undefined,
  };
}
