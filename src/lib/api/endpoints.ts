import apiClient from "./axios";
import {
  ApiResponse,
  Outlet,
  Product,
  Category,
  Banner,
  Order,
  User,
} from "@/types";

// ==========================================
// Authentication APIs
// ==========================================
export interface SendOtpResponse {
  phone: string;
  expiresInMinutes: number;
}

export interface VerifyOtpResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  sendOtp: async (phoneNumber: string): Promise<ApiResponse<SendOtpResponse>> => {
    const response = await apiClient.post<ApiResponse<SendOtpResponse>>(
      "/api/auth/user/send-otp",
      { phoneNumber }
    );
    return response.data;
  },

  verifyOtp: async (
    phoneNumber: string,
    otp: string,
    name?: string
  ): Promise<ApiResponse<VerifyOtpResponse>> => {
    const response = await apiClient.post<ApiResponse<VerifyOtpResponse>>(
      "/api/auth/user/verify-otp",
      { phoneNumber, otp, name }
    );
    return response.data;
  },

  getProfile: async (userId: string): Promise<ApiResponse<User>> => {
    const response = await apiClient.get<ApiResponse<User>>(
      `/api/auth/user/${userId}`
    );
    return response.data;
  },
};

// ==========================================
// Multi-Outlet Dairy APIs
// ==========================================
export interface QrScanResponse {
  outlet: Outlet;
  isQrLocked: boolean;
  pickupAddress: Outlet["address"];
}

export const outletApi = {
  getAllOutlets: async (): Promise<ApiResponse<Outlet[]>> => {
    const response = await apiClient.get<ApiResponse<Outlet[]>>(
      "/api/dairy/outlets"
    );
    return response.data;
  },

  getNearbyOutlets: async (params: {
    longitude: number;
    latitude: number;
    radiusKm?: number;
    items?: { productId: string; quantity: number }[];
  }): Promise<ApiResponse<Outlet[]>> => {
    const query = new URLSearchParams({
      longitude: String(params.longitude),
      latitude: String(params.latitude),
    });
    if (params.radiusKm) {
      query.append("radiusKm", String(params.radiusKm));
    }
    if (params.items && params.items.length > 0) {
      query.append("items", JSON.stringify(params.items));
    }

    const response = await apiClient.get<ApiResponse<Outlet[]>>(
      `/api/dairy/outlets/nearby?${query.toString()}`
    );
    return response.data;
  },

  scanQrToken: async (token: string): Promise<ApiResponse<QrScanResponse>> => {
    const response = await apiClient.get<ApiResponse<QrScanResponse>>(
      `/api/dairy/outlets/qr/${token}`
    );
    return response.data;
  },

  getOutletById: async (id: string): Promise<ApiResponse<Outlet>> => {
    const response = await apiClient.get<ApiResponse<Outlet>>(
      `/api/dairy/outlets/${id}`
    );
    return response.data;
  },
};

// ==========================================
// Product & Category APIs
// ==========================================
export interface ProductListParams {
  page?: number;
  per_page?: number;
  category?: string;
  sub_category?: string;
  search?: string;
  sort_by?: string;
  is_best_seller?: boolean;
}

export interface ProductListResponse {
  data: Product[];
  total: number;
  totalPages?: number;
}

export const productApi = {
  getAllProducts: async (
    params?: ProductListParams
  ): Promise<ApiResponse<ProductListResponse>> => {
    const response = await apiClient.get<ApiResponse<ProductListResponse>>(
      "/api/product",
      { params }
    );
    return response.data;
  },

  getProductById: async (id: string): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get<ApiResponse<Product>>(
      `/api/product/${id}`
    );
    return response.data;
  },
};

export interface CategoryListResponse {
  data: Category[];
  total: number;
}

export const categoryApi = {
  getAllCategories: async (): Promise<ApiResponse<CategoryListResponse>> => {
    const response = await apiClient.get<ApiResponse<CategoryListResponse>>(
      "/api/category"
    );
    return response.data;
  },
};

export const bannerApi = {
  getActiveBanners: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await apiClient.get<ApiResponse<Banner[]>>(
      "/api/banner/active"
    );
    return response.data;
  },
};

// ==========================================
// Order & Payment APIs
// ==========================================
import { DeliveryAddress, CashfreeGatewayDetails } from "@/types";

export interface CheckoutRequest {
  franchiseId: string;
  items: {
    productId: string;
    quantity: number;
    variant_sku?: string | null;
  }[];
  customerName?: string;
  customerPhone: string;
  customerEmail?: string;
  paymentGateway?: "razorpay" | "cashfree";
  isQrLocked?: boolean;
}

export interface CheckoutGatewayDetails {
  provider: string;
  payment_session_id?: string;
  paymentSessionId?: string;
  cf_order_id?: string;
  order_status?: string;
  razorpayOrderId?: string;
  amount?: number;
  currency?: string;
  keyId?: string;
}

export interface CreateOrderItemPayload {
  product: string;
  quantity: number;
  variant_sku?: string | null;
}

export interface CreateOrderPayload {
  items: CreateOrderItemPayload[];
  fulfillmentType: "delivery" | "pickup";
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  franchiseId?: string;
  address?: DeliveryAddress;
  shippingCost?: number;
  paymentGateway?: "cashfree" | string;
}

export interface VerifyOrderPaymentPayload {
  orderId: string;
  cashfree_payment_id?: string;
  gateway: "cashfree" | string;
}

export interface CheckoutResponse {
  order: Order;
  gatewayDetails: CheckoutGatewayDetails;
  pickupDetails?: {
    fulfillmentType: string;
    franchiseId: string;
  };
}

export interface DeliveryCheckoutRequest {
  items: {
    product: string;
    quantity: number;
  }[];
  address: DeliveryAddress;
  paymentMode: "ONLINE" | "COD";
  paymentGateway?: "cashfree" | "razorpay";
}

export interface ConfirmPaymentRequest {
  orderId: string;
  gateway: "cashfree" | "razorpay" | string;
}

export interface VerifyPaymentRequest {
  orderId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  gateway?: string;
}

export interface RazorpayConfigResponse {
  keyId: string | null;
  enabled: boolean;
}

export const orderApi = {
  createOrder: async (
    data: CreateOrderPayload
  ): Promise<ApiResponse<{ order: Order; gatewayDetails?: CheckoutGatewayDetails; paymentSessionId?: string; orderId?: string }>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/order",
      data
    );
    return response.data;
  },

  verifyOrderPayment: async (
    data: VerifyOrderPaymentPayload
  ): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/order/verify-payment",
      data
    );
    return response.data;
  },

  checkout: async (
    data: CheckoutRequest
  ): Promise<ApiResponse<CheckoutResponse>> => {
    const response = await apiClient.post<ApiResponse<CheckoutResponse>>(
      "/api/dairy/orders/checkout",
      data
    );
    return response.data;
  },

  checkoutDelivery: async (
    data: DeliveryCheckoutRequest,
    isGuest: boolean = false
  ): Promise<ApiResponse<{ order: Order; gatewayDetails: CheckoutGatewayDetails }>> => {
    const endpoint = isGuest ? "/api/order/guest" : "/api/order";
    try {
      const response = await apiClient.post<ApiResponse<{ order: Order; gatewayDetails: CheckoutGatewayDetails }>>(
        endpoint,
        data
      );
      return response.data;
    } catch (err: unknown) {
      if (!isGuest) {
        // Fallback to guest endpoint if user endpoint fails
        const fallback = await apiClient.post<ApiResponse<{ order: Order; gatewayDetails: CheckoutGatewayDetails }>>(
          "/api/order/guest",
          data
        );
        return fallback.data;
      }
      throw err;
    }
  },

  confirmCashfreePayment: async (
    data: ConfirmPaymentRequest
  ): Promise<ApiResponse<Order>> => {
    try {
      const response = await apiClient.post<ApiResponse<Order>>(
        "/api/dairy/orders/confirm-payment",
        data
      );
      return response.data;
    } catch (err: unknown) {
      // Fallback for non-dairy / standard home delivery orders
      try {
        const fallback = await apiClient.post<ApiResponse<Order>>(
          "/api/order/confirm-payment",
          data
        );
        return fallback.data;
      } catch {
        const response = await apiClient.post<ApiResponse<Order>>(
          "/api/dairy/orders/verify-payment",
          data
        );
        return response.data;
      }
    }
  },

  verifyPayment: async (
    data: VerifyPaymentRequest
  ): Promise<ApiResponse<Order>> => {
    const response = await apiClient.post<ApiResponse<Order>>(
      "/api/dairy/orders/verify-payment",
      data
    );
    return response.data;
  },

  cancelOrder: async (
    orderId: string,
    reason?: string
  ): Promise<ApiResponse<Order>> => {
    const response = await apiClient.post<ApiResponse<Order>>(
      `/api/dairy/orders/${orderId}/cancel`,
      { reason }
    );
    return response.data;
  },

  getOrderHistory: async (): Promise<ApiResponse<{ data: Order[]; total: number }>> => {
    const response = await apiClient.get<ApiResponse<{ data: Order[]; total: number }>>(
      "/api/order/history"
    );
    return response.data;
  },

  getOrderById: async (orderId: string): Promise<ApiResponse<Order>> => {
    try {
      const response = await apiClient.get<ApiResponse<Order>>(
        `/api/dairy/orders/${orderId}`
      );
      return response.data;
    } catch {
      const response = await apiClient.get<ApiResponse<Order>>(
        `/api/order/${orderId}`
      );
      return response.data;
    }
  },

  getRazorpayConfig: async (): Promise<ApiResponse<RazorpayConfigResponse>> => {
    const response = await apiClient.get<ApiResponse<RazorpayConfigResponse>>(
      "/api/order/razorpay/config"
    );
    return response.data;
  },
};
