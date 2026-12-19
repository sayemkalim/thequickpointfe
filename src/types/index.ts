export interface Address {
  street?: string;
  locality?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface OperatingHours {
  openingTime?: string;
  closingTime?: string;
  open?: string;
  close?: string;
  daysOpen?: string[];
}

export interface Outlet {
  _id: string;
  name: string;
  code: string;
  slug?: string;
  phone: string;
  email?: string | null;
  address: Address;
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  radiusKm: number;
  qrToken?: string;
  qrCodeUrl?: string;
  status: "active" | "inactive" | "temporary_closed";
  operatingHours?: OperatingHours;
  distanceKm?: number;
  stockVerified?: boolean;
}

export interface PriceTier {
  quantity: number;
  price: number;
}

export interface ProductVariant {
  _id?: string;
  sku: string;
  name?: string;
  weight?: string | null;
  weight_in_grams?: number | null;
  price: number;
  discounted_price?: number | null;
  inventory?: number;
  available_inventory?: number;
  is_out_of_stock?: boolean;
  images?: string[];
  price_tiers?: PriceTier[];
}

export interface Product {
  _id: string;
  name: string;
  sku: string;
  weight?: string | null;
  weight_in_grams?: number | null;
  small_description?: string;
  full_description?: string;
  price: number;
  discounted_price?: number | null;
  tags?: string[];
  inventory: number;
  base_available_inventory?: number;
  available_inventory?: number;
  is_out_of_stock?: boolean;
  status?: string;
  banner_image?: string;
  images?: string[];
  is_best_seller?: boolean;
  isDairy?: boolean;
  isBiharHeritage?: boolean;
  dairyCategory?: "milk" | "curd" | "ghee" | "paneer" | "butter" | "sweets" | "beverages" | "other" | null;
  unit?: string | null;
  pan_delivery?: boolean;
  is_pan_delivery?: boolean;
  is_delivery_available?: boolean;
  is_takeaway_available?: boolean;
  category?: string | { _id: string; name: string };
  variants?: ProductVariant[];
  price_tiers?: PriceTier[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
  discount_label_text?: string;
  images?: string[];
  newly_launched?: boolean;
  is_active?: boolean;
}

export interface Banner {
  _id: string;
  title?: string;
  sub_title?: string;
  banner_image?: string;
  banner_url?: string;
  link?: string;
  is_active?: boolean;
  order?: number;
  product?: string | null;
  products?: string[];
}

export interface MarqueeItem {
  _id?: string;
  text?: string;
  title?: string;
  message?: string;
  content?: string;
  link?: string;
  url?: string;
  order?: number;
  is_active?: boolean;
}

export interface User {
  id: string;
  _id?: string;
  name?: string;
  phone: string;
  email?: string;
  rewardPoints?: number;
}

export interface RewardTransaction {
  _id: string;
  type: "earned" | "redeemed" | "refunded" | "adjusted";
  points: number;
  amount: number;
  orderId?: string;
  orderNumber?: string;
  description: string;
  balanceAfter: number;
  createdAt: string;
}

export interface RewardSummary {
  balance: number;
  valueInRupees: number;
  minRedeemThreshold: number;
  canRedeem: boolean;
  pointsPerHundred: number;
  minOrderToEarn: number;
  recentTransactions: RewardTransaction[];
}

export interface SavedAddress {
  _id: string;
  user: string;
  name: string;
  mobile: string;
  pincode: string;
  address: string;
  street?: string;
  city: string;
  state: string;
  landmark?: string;
  addressType?: "home" | "work" | "other" | string;
  isPrimary?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAddressDto {
  name: string;
  mobile: string;
  pincode: string;
  address: string;
  street?: string;
  city: string;
  state: string;
  landmark?: string;
  addressType?: "home" | "work" | "other" | string;
  isPrimary?: boolean;
}

export interface CartItem {
  productId: string;
  variantSku?: string | null;
  name: string;
  unit?: string | null;
  price: number;
  discountedPrice?: number | null;
  image?: string | null;
  quantity: number;
  availableStock?: number;
  outletStock?: number;
  pan_delivery?: boolean;
  is_takeaway_available?: boolean;
  isDairy?: boolean;
}

export interface OrderItem {
  type: string;
  product: {
    _id: string;
    name: string;
    price: number;
    discounted_price?: number;
    banner_image?: string;
    image?: string;
    images?: string[];
    isDairy?: boolean;
    unit?: string;
  };
  variant_sku?: string | null;
  quantity: number;
  total_amount: number;
  discounted_total_amount: number;
}

export interface DeliveryAddress {
  fullName?: string;
  name?: string;
  mobile: string;
  phone?: string;
  houseNo?: string;
  street: string;
  address_line?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  locality?: string;
  addressType?: "home" | "work" | "other" | string;
}

export interface CashfreeGatewayDetails {
  provider: string;
  payment_session_id: string;
  cf_order_id?: string;
  order_status?: string;
}

export interface Order {
  _id: string;
  orderNumber?: number;
  user?: string | User | null;
  items: OrderItem[];
  fulfillmentType: "pickup" | "delivery";
  franchise?: Outlet | string | null;
  pickupOtp?: string | null;
  pickupOtpExpires?: string | null;
  pickupStatus?: "pending" | "ready_for_pickup" | "picked_up" | "cancelled";
  pickedUpAt?: string | null;
  address?: DeliveryAddress;
  deliveryAddress?: DeliveryAddress;
  shippingCost?: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  totalAmount: number;
  discountedTotalAmount?: number;
  finalTotalAmount?: number;
  couponDiscountAmount?: number;
  rewardPointsEarned?: number;
  rewardPointsRedeemed?: number;
  rewardDiscountAmount?: number;
  status: "pending" | "confirmed" | "processing" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
  paymentMode?: "ONLINE" | "COD" | "UPI";
  razorpayOrderId?: string | null;
  billUrl?: string | null;
  billGeneratedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}
