import { useQuery } from "@tanstack/react-query";
import {
  outletApi,
  productApi,
  categoryApi,
  bannerApi,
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

export function useProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => {
      const res = await productApi.getAllProducts(params);
      return res.data;
    },
  });
}

export function useProduct(id: string | null) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async () => {
      if (!id) return null;
      const res = await productApi.getProductById(id);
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
