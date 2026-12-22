import apiClient from "./axios";
import {
  ApiResponse,
  Outlet,
  Product,
  Category,
  Banner,
  MarqueeItem,
  Order,
  User,
  SavedAddress,
  CreateAddressDto,
  RewardSummary,
  RewardTransaction,
} from "@/types";

// ==========================================
// Authentication APIs
// ==========================================
export interface SendOtpResponse {
  phone: string;
  expiresInMinutes: number;
  userExists?: boolean;
  isExistingUser?: boolean;
  isNewUser?: boolean;
  isRegistered?: boolean;
  registered?: boolean;
  user?: User | null;
  name?: string | null;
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

  updateProfile: async (
    userId: string,
    data: { name?: string; email?: string; phone?: string }
  ): Promise<ApiResponse<User>> => {
    const response = await apiClient.patch<ApiResponse<User>>(
      `/api/auth/user/${userId}`,
      data
    );
    return response.data;
  },
};

// ==========================================
// Saved Customer Address APIs
// ==========================================
export const addressApi = {
  getUserAddresses: async (userId: string): Promise<ApiResponse<SavedAddress[]>> => {
    try {
      const response = await apiClient.get<ApiResponse<SavedAddress[]>>(
        `/api/address/user/${userId}`
      );
      return response.data;
    } catch (err: any) {
      if (err?.response?.status === 404 || err?.response?.data?.statusCode === 404) {
        return {
          statusCode: 200,
          data: [],
          message: "No addresses found",
          success: true,
        };
      }
      throw err;
    }
  },

  getAllAddresses: async (): Promise<ApiResponse<SavedAddress[]>> => {
    const response = await apiClient.get<ApiResponse<SavedAddress[]>>(
      "/api/address"
    );
    return response.data;
  },

  getAddressById: async (id: string): Promise<ApiResponse<SavedAddress>> => {
    const response = await apiClient.get<ApiResponse<SavedAddress>>(
      `/api/address/${id}`
    );
    return response.data;
  },

  createAddress: async (
    payload: CreateAddressDto
  ): Promise<ApiResponse<SavedAddress>> => {
    const response = await apiClient.post<ApiResponse<SavedAddress>>(
      "/api/address",
      payload
    );
    return response.data;
  },

  updateAddress: async (
    id: string,
    payload: Partial<CreateAddressDto>
  ): Promise<ApiResponse<SavedAddress>> => {
    const response = await apiClient.put<ApiResponse<SavedAddress>>(
      `/api/address/${id}`,
      payload
    );
    return response.data;
  },

  deleteAddress: async (id: string): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete<ApiResponse<null>>(
      `/api/address/${id}`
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

  getOutletInventory: async (
    franchiseId: string
  ): Promise<
    ApiResponse<{
      items: Array<{
        _id: string;
        franchise: string | Outlet;
        product: string | Product;
        variant_sku?: string | null;
        quantity_on_hand: number;
        reserved_quantity: number;
        available_quantity: number;
        is_low_stock?: boolean;
      }>;
      total: number;
    }>
  > => {
    const response = await apiClient.get(
      `/api/dairy/inventory/${franchiseId}`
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
  outletId?: string | null;
  franchiseId?: string | null;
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

  getProductById: async (
    id: string,
    outletId?: string | null
  ): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get<ApiResponse<Product>>(
      `/api/product/${id}`,
      { params: outletId ? { outletId } : undefined }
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

  getSecondBanner: async (): Promise<ApiResponse<Banner>> => {
    const response = await apiClient.get<ApiResponse<Banner>>(
      "/api/second-banner/active"
    );
    return response.data;
  },
};

export const marqueeApi = {
  getActiveMarquees: async (): Promise<ApiResponse<MarqueeItem[]>> => {
    try {
      const response = await apiClient.get<ApiResponse<MarqueeItem[]>>(
        "/api/marquee/active"
      );
      return response.data;
    } catch {
      return {
        data: [],
        message: "Failed to fetch active marquees",
        success: false,
        statusCode: 500,
      };
    }
  },
};

// ==========================================
// Coupon & Voucher APIs
// ==========================================
export const couponApi = {
  getAllCoupons: async (): Promise<ApiResponse<any[]>> => {
    try {
      const response = await apiClient.get<ApiResponse<any[]>>("/api/coupon/active");
      return response.data;
    } catch {
      try {
        const altResponse = await apiClient.get<ApiResponse<any[]>>("/api/coupon/active");
        return altResponse.data;
      } catch {
        return {
          statusCode: 200,
          data: [],
          message: "No coupons found",
          success: true,
        };
      }
    }
  },

  validateCoupon: async (
    code: string,
    subtotal?: number
  ): Promise<ApiResponse<any>> => {
    try {
      const response = await apiClient.post<ApiResponse<any>>(
        "/api/coupon/validate",
        { code, subtotal }
      );
      return response.data;
    } catch {
      const response = await apiClient.get<ApiResponse<any>>(
        `/api/coupon/${encodeURIComponent(code)}`
      );
      return response.data;
    }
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

export interface GuestInfo {
  name: string;
  mobile: string;
  email?: string;
}

export interface CreateOrderItemPayload {
  productId?: string;
  product?: string;
  quantity: number;
  variantSku?: string | null;
  variant_sku?: string | null;
}

export interface CreateOrderPayload {
  fulfillmentType: "delivery" | "pickup";
  outletId?: string;
  franchiseId?: string;
  paymentMethod?: "online" | "cod" | string;
  paymentGateway?: "cashfree" | "razorpay" | string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  guestInfo?: GuestInfo;
  items: CreateOrderItemPayload[];
  address?: DeliveryAddress;
  shippingCost?: number;
  subtotal?: number;
  sub_total?: number;
  couponCode?: string;
  coupon_code?: string;
  coupon?: string;
  couponId?: string;
  coupon_id?: string;
  code?: string;
  voucherCode?: string;
  promoCode?: string;
  couponDiscountAmount?: number;
  coupon_discount_amount?: number;
  discountAmount?: number;
  discount_amount?: number;
  discount?: number;
  couponDiscount?: number;
  totalAmount?: number;
  total_amount?: number;
  finalTotalAmount?: number;
  final_total_amount?: number;
  discountedTotalAmount?: number;
  discounted_total_amount?: number;
  redeemRewardPoints?: boolean;
  rewardPointsToRedeem?: number;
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
    data: CreateOrderPayload,
    isGuest: boolean = false
  ): Promise<ApiResponse<{ order: Order; gatewayDetails?: CheckoutGatewayDetails; paymentSessionId?: string; orderId?: string }>> => {
    const primaryEndpoint = isGuest ? "/api/order/guest" : "/api/order";
    try {
      const response = await apiClient.post<ApiResponse<any>>(
        primaryEndpoint,
        data
      );
      return response.data;
    } catch (err: any) {
      if (err?.response?.status === 404) {
        const altEndpoint = isGuest
          ? "/api/v1/dairy/orders/guest-checkout"
          : "/api/v1/dairy/orders/checkout";
        try {
          const altResponse = await apiClient.post<ApiResponse<any>>(
            altEndpoint,
            data
          );
          return altResponse.data;
        } catch {
          const fallbackRes = await apiClient.post<ApiResponse<any>>(
            "/api/order",
            data
          );
          return fallbackRes.data;
        }
      }
      throw err;
    }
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

  getOrderBill: async (
    orderId: string,
    regenerate?: boolean
  ): Promise<ApiResponse<{ order_id?: string; bill_url?: string; filename?: string; generated_at?: string }>> => {
    const query = regenerate ? "?regenerate=true" : "";
    try {
      const response = await apiClient.get<ApiResponse<any>>(
        `/api/order/payment/${orderId}/bill${query}`
      );
      return response.data;
    } catch {
      const fallback = await apiClient.get<ApiResponse<any>>(
        `/api/order/${orderId}/bill${query}`
      );
      return fallback.data;
    }
  },

  getRazorpayConfig: async (): Promise<ApiResponse<RazorpayConfigResponse>> => {
    const response = await apiClient.get<ApiResponse<RazorpayConfigResponse>>(
      "/api/order/razorpay/config"
    );
    return response.data;
  },
};

export const rewardApi = {
  getSummary: async (): Promise<ApiResponse<RewardSummary>> => {
    const response = await apiClient.get<ApiResponse<RewardSummary>>(
      "/api/reward/summary"
    );
    return response.data;
  },

  getTransactions: async (
    page = 1,
    limit = 20
  ): Promise<ApiResponse<RewardTransaction[]>> => {
    const response = await apiClient.get<ApiResponse<RewardTransaction[]>>(
      `/api/reward/transactions?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  getPreview: async (
    subtotal: number
  ): Promise<
    ApiResponse<{
      subtotal: number;
      pointsToEarn: number;
      pointsValueInRupees: number;
      minOrderToEarn: number;
      minPointsToRedeem: number;
    }>
  > => {
    const response = await apiClient.get<ApiResponse<any>>(
      `/api/reward/preview?subtotal=${subtotal}`
    );
    return response.data;
  },
};

// ==========================================
// Mobile Store Van & Live Route APIs
// ==========================================
export interface MobileVanStop {
  _id?: string;
  name: string;
  haltPoint?: string;
  estimatedTime?: string;
  actualArrivalTime?: string | null;
  actualDepartureTime?: string | null;
  status: "upcoming" | "arrived" | "departed";
  notes?: string;
}

export interface MobileVanRoute {
  _id: string;
  title: string;
  vanNumber?: string;
  driverName?: string;
  driverPhone?: string;
  startOutletName: string;
  destinationName: string;
  tripDate?: string;
  departureTime?: string;
  status: "scheduled" | "active" | "completed" | "cancelled";
  stops: MobileVanStop[];
  liveLocation?: {
    latitude?: number | null;
    longitude?: number | null;
    label?: string;
    isSharing?: boolean;
    updatedAt?: string | null;
  };
}

export const mobileVanApi = {
  getActiveRoute: async (): Promise<
    ApiResponse<{ route: MobileVanRoute | null; products: any[] }>
  > => {
    const response = await apiClient.get<
      ApiResponse<{ route: MobileVanRoute | null; products: any[] }>
    >("/api/mobile-van/active");
    return response.data;
  },

  createOrder: async (payload: {
    vanRouteId: string;
    customerName: string;
    customerPhone: string;
    stopName?: string;
    items: Array<{
      productId?: string;
      productName: string;
      variantLabel?: string;
      price?: number;
      quantity: number;
    }>;
    location?: {
      latitude?: number | null;
      longitude?: number | null;
      address?: string;
      isLiveLocation?: boolean;
    };
    notes?: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/mobile-van/orders",
      payload
    );
    return response.data;
  },
};


export const festivalBookingApi = {
  getActive: async (): Promise<
    ApiResponse<{
      available: boolean;
      campaign: {
        _id: string;
        name: string;
        description?: string;
        bannerImage?: string | null;
        bookingFrom: string;
        bookingTo: string;
        pickupFrom: string;
        pickupTo: string;
        timeSlots: string[];
      } | null;
      products: Array<{
        _id: string;
        name: string;
        description?: string;
        unit?: string;
        price: number;
        mrp?: number | null;
        image?: string | null;
      }>;
      outlets: any[];
    }>
  > => {
    const response = await apiClient.get<ApiResponse<any>>(
      "/api/festival-booking/active"
    );
    return response.data;
  },

  checkout: async (payload: {
    campaignId: string;
    franchiseId: string;
    pickupDate: string;
    pickupSlot: string;
    fulfillmentType?: "pickup" | "delivery";
    deliveryAddress?: string;
    deliveryDetails?: {
      flatBuilding: string;
      locationName: string;
      city: string;
      pincode: string;
    };
    items: Array<{ festivalProductId: string; quantity: number }>;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
  }): Promise<ApiResponse<{ order: any; gatewayDetails: any }>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/festival-booking/checkout",
      payload
    );
    return response.data;
  },

  verifyPayment: async (payload: {
    orderId: string;
    cashfree_payment_id: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/festival-booking/verify-payment",
      payload
    );
    return response.data;
  },

  getMyOrders: async (): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(
      "/api/festival-booking/my-orders"
    );
    return response.data;
  },
};

export const contactApi = {
  submit: async (payload: {
    name: string;
    email: string;
    subject: string;
  }): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>(
      "/api/contact-us",
      payload
    );
    return response.data;
  },
};


export const shippingSettingsApi = {
  getPublicShipping: async (): Promise<
    ApiResponse<{ panIndiaShippingCharge: number; firstOrderCashbackEnabled?: boolean }>
  > => {
    const response = await apiClient.get<
      ApiResponse<{ panIndiaShippingCharge: number; firstOrderCashbackEnabled?: boolean }>
    >("/api/dairy/settings/public/shipping");
    return response.data;
  },
};
