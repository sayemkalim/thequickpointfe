export interface Coupon {
  _id?: string;
  id?: string;
  code: string;
  title: string;
  description: string;
  discountType: "flat" | "percentage";
  discountValue: number;
  minOrderValue?: number;
  maxDiscount?: number;
  terms?: string;
  badge?: string;
  isPopular?: boolean;
}

export function normalizeApiCoupon(apiItem: any): Coupon {
  const code = String(apiItem.code || "").trim().toUpperCase();
  const id = apiItem._id || apiItem.id ? String(apiItem._id || apiItem.id) : undefined;

  const rawType = String(
    apiItem.discount_type ||
    apiItem.discountType ||
    apiItem.type ||
    ""
  ).toLowerCase();

  const discType: "percentage" | "flat" = rawType.includes("percent")
    ? "percentage"
    : "flat";

  const discVal = Number(
    apiItem.discount_value ??
    apiItem.discountValue ??
    apiItem.discount_amount ??
    apiItem.discountAmount ??
    apiItem.discountPercentage ??
    apiItem.discount ??
    0
  );

  const minOrder = Number(
    apiItem.min_order_value ??
    apiItem.minOrderValue ??
    apiItem.minCartValue ??
    0
  );

  const rawMaxDisc =
    apiItem.max_discount_amount ??
    apiItem.maxDiscount ??
    apiItem.max_discount ??
    undefined;

  const maxDisc =
    rawMaxDisc !== undefined && rawMaxDisc !== null && Number(rawMaxDisc) > 0
      ? Number(rawMaxDisc)
      : undefined;

  const title =
    apiItem.title ||
    (discType === "percentage" ? `Flat ${discVal}% off*` : `Flat ₹${discVal} off*`);

  const description =
    apiItem.description ||
    (discType === "percentage"
      ? `Save ${discVal}% on orders above ₹${minOrder}${maxDisc ? ` (up to ₹${maxDisc})` : ""}.`
      : `Save flat ₹${discVal} on orders above ₹${minOrder}.`);

  let validDateText = "";
  if (apiItem.valid_until) {
    try {
      const d = new Date(apiItem.valid_until);
      if (!isNaN(d.getTime())) {
        validDateText = ` Valid until ${d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}.`;
      }
    } catch {}
  }

  const terms =
    apiItem.terms ||
    apiItem.termsAndConditions ||
    apiItem.terms_and_conditions ||
    `*Min order ₹${minOrder}.${maxDisc ? ` Max discount ₹${maxDisc}.` : ""}${validDateText}`;

  return {
    _id: id,
    id: id,
    code,
    title,
    description,
    discountType: discType,
    discountValue: discVal,
    minOrderValue: minOrder > 0 ? minOrder : undefined,
    maxDiscount: maxDisc,
    terms,
    badge: discType === "percentage" ? `${discVal}% OFF` : `₹${discVal} OFF`,
    isPopular: Boolean(apiItem.isPopular ?? apiItem.is_popular),
  };
}

export function calculateCouponDiscount(
  coupon: Coupon | null | undefined,
  subtotal: number
): number {
  if (!coupon || subtotal <= 0) return 0;
  if (coupon.minOrderValue && subtotal < coupon.minOrderValue) return 0;

  let discount = 0;
  if (coupon.discountType === "flat") {
    discount = coupon.discountValue;
  } else if (coupon.discountType === "percentage") {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discount = Math.min(discount, coupon.maxDiscount);
    }
  }

  return Math.min(discount, subtotal);
}
