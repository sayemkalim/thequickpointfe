import { useQuery } from "@tanstack/react-query";
import {
  outletApi,
  productApi,
  categoryApi,
  bannerApi,
  marqueeApi,
  orderApi,
  ProductListParams,
} from "@/lib/api/endpoints";
import { useAuthStore } from "@/store/useAuthStore";

export function useOutlets() {
  return useQuery({
    queryKey: ["outlets"],
    queryFn: async () => {
      const res = await outletApi.getAllOutlets();
      return res.data;
    },
  });
}

export function useNearbyOutlets(
  coords: { longitude: number; latitude: number } | null,
  radiusKm?: number,
  items?: { productId: string; quantity: number }[]
) {
  return useQuery({
    queryKey: ["outlets", "nearby", coords, radiusKm, items],
    queryFn: async () => {
      if (!coords) return [];
      const res = await outletApi.getNearbyOutlets({
        longitude: coords.longitude,
        latitude: coords.latitude,
        radiusKm,
        items,
      });
      return res.data;
    },
    enabled: !!coords,
  });
}

export function useOutletInventory(franchiseId: string | null | undefined) {
  return useQuery({
    queryKey: ["outlet-inventory", franchiseId],
    queryFn: async () => {
      if (!franchiseId) return null;
      try {
        const res = await outletApi.getOutletInventory(franchiseId);
        return res?.data?.items || [];
      } catch (err) {
        console.warn("Could not fetch outlet inventory:", err);
        return [];
      }
    },
    enabled: !!franchiseId,
    staleTime: 30000,
  });
}

export function useProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => {
      const res = await productApi.getAllProducts(params);
      return res.data;
    },
  });
}

export function useProduct(id: string | null, outletId?: string | null) {
  return useQuery({
    queryKey: ["product", id, outletId],
    queryFn: async () => {
      if (!id) return null;
      const res = await productApi.getProductById(id, outletId);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await categoryApi.getAllCategories();
      return res.data;
    },
  });
}

export function useBanners() {
  return useQuery({
    queryKey: ["banners", "active"],
    queryFn: async () => {
      const res = await bannerApi.getActiveBanners();
      return res.data;
    },
  });
}

export function useSecondBanner() {
  return useQuery({
    queryKey: ["second-banner"],
    queryFn: async () => {
      const res = await bannerApi.getSecondBanner();
      return res.data;
    },
  });
}

export function useActiveMarquees() {
  return useQuery({
    queryKey: ["marquees", "active"],
    queryFn: async () => {
      const res = await marqueeApi.getActiveMarquees();
      return res?.data || [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useOrderHistory() {
  const { isAuthenticated } = useAuthStore();
  return useQuery({
    queryKey: ["orders", "history"],
    queryFn: async () => {
      const res = await orderApi.getOrderHistory();
      return res.data;
    },
    enabled: isAuthenticated,
  });
}

export function useOrder(orderId: string | null) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const res = await orderApi.getOrderById(orderId);
      return res.data;
    },
    enabled: !!orderId,
  });
}

export function useRazorpayConfig() {
  return useQuery({
    queryKey: ["razorpay", "config"],
    queryFn: async () => {
      const res = await orderApi.getRazorpayConfig();
      return res.data;
    },
  });
}
