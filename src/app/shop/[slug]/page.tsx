"use client";

import React, { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProduct } from "@/hooks/useDairyData";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { lookupPincode, fetchLocationByPincode, PincodeLocation } from "@/lib/pincode";
import { Button } from "@/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Product, ProductVariant } from "@/types";
import {
  ShoppingBasket,
  Plus,
  Minus,
  CheckCircle2,
  MapPin,
  ArrowLeft,
  Share2,
  Check,
  Leaf,
  Clock,
  Store,
  Truck,
  ShieldCheck,
  Package,
} from "lucide-react";

// Helper to filter out keyboard-mash dummy database entries (e.g. "sjwnje", "test")
function isCleanText(str?: string | null): boolean {
  if (!str) return false;
  const trimmed = str.trim();
  if (trimmed.length < 8) return false;
  if (!trimmed.includes(" ") && trimmed.length < 15) return false;
  return true;
}

function ProductDetailsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialVariantParam = searchParams.get("variant");
  const { slug } = use(params);

  const { addItem } = useCartStore();
  const { selectedOutlet } = useOutletStore();
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [selectedVariantSku, setSelectedVariantSku] = useState<string | null>(
    initialVariantParam || null
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"details" | "purity" | "storage">("details");
  const [copiedLink, setCopiedLink] = useState(false);

  // Pincode Delivery Check state for isDairy === false products (top-level hooks)
  const [pincodeInput, setPincodeInput] = useState("");
  const [isPincodeChecked, setIsPincodeChecked] = useState(false);
  const [pincodeError, setPincodeError] = useState<string | null>(null);
  const [pincodeLocation, setPincodeLocation] = useState<PincodeLocation | null>(null);

  useEffect(() => {
    if (initialVariantParam) {
      setSelectedVariantSku(initialVariantParam);
    }
  }, [initialVariantParam]);

  // Fetch product from API
  const { data: apiProduct, isLoading } = useProduct(slug);
  const product: Product | null = apiProduct || null;

  // Resolve product images
  const resolveImages = () => {
    if (!product) return ["/images/milk.webp"];
    const list: string[] = [];
    if (product.banner_image && product.banner_image.startsWith("http")) {
      list.push(product.banner_image);
    }
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img.startsWith("http") && !list.includes(img)) list.push(img);
      });
    }
    if (list.length === 0) {
      const name = product.name.toLowerCase();
      if (name.includes("ghee")) list.push("/images/ghee.webp");
      else if (name.includes("paneer")) list.push("/images/paneer.webp");
      else if (name.includes("curd") || name.includes("dahi")) list.push("/images/curd.webp");
      else if (name.includes("sweet")) list.push("/images/sweets.webp");
      else list.push("/images/milk.webp");
      list.push("/images/hero-dairy.webp");
    }
    return list;
  };

  const images = resolveImages();

  // Loading skeleton screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <main className="grow py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-36 rounded-full" />
              <Skeleton className="h-8 w-20 rounded-full" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
              <div className="lg:col-span-6 flex flex-row items-start gap-3 sm:gap-4">
                <div className="w-14 sm:w-20 shrink-0 flex flex-col gap-2.5 sm:gap-3">
                  <Skeleton className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl" />
                  <Skeleton className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl" />
                  <Skeleton className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl" />
                </div>
                <Skeleton className="grow aspect-square sm:aspect-[4/3] lg:aspect-square max-h-[420px] sm:max-h-[480px] rounded-2xl sm:rounded-3xl" />
              </div>

              <div className="lg:col-span-6 space-y-6">
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-10 w-3/4 rounded" />
                <Skeleton className="h-5 w-48 rounded" />
                <Skeleton className="h-10 w-40 rounded" />
                <Skeleton className="h-20 w-full rounded-2xl" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Not found screen
  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
            <ShoppingBasket className="w-6 h-6" />
          </div>
          <h2 className="font-sans font-bold text-2xl text-black">Product Not Found</h2>
          <p className="text-xs text-[#1A1A1A] leading-relaxed">
            The dairy product you are looking for is currently unavailable or has been archived.
          </p>
          <div className="pt-2">
            <Link href="/shop">
              <Button variant="primary" size="sm">Return to Shop</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const rawVariants: ProductVariant[] =
    product?.variants && Array.isArray(product.variants) && product.variants.length > 0
      ? product.variants
      : [];

  const baseWeight =
    product?.weight?.trim() ||
    product?.unit?.trim() ||
    (product?.weight_in_grams ? `${product.weight_in_grams}g` : "Standard");

  const resolveVariantWeight = (v: ProductVariant) => {
    if (v.weight?.trim()) return v.weight.trim();
    if (v.weight_in_grams) return `${v.weight_in_grams}g`;
    if (v.name && v.name.toLowerCase() !== product?.name.toLowerCase()) return v.name.trim();
    return v.sku;
  };

  const baseAlreadyInVariants = rawVariants.some(
    (v) =>
      v.sku === product?.sku ||
      (baseWeight && resolveVariantWeight(v).toLowerCase() === baseWeight.toLowerCase())
  );

  interface OptionItem {
    sku: string | null;
    weight: string;
    price: number;
    discountedPrice?: number | null;
    inventory?: number;
    isOutOfStock?: boolean;
    images?: string[];
  }

  const allOptions: OptionItem[] = [];

  if (!baseAlreadyInVariants && product) {
    allOptions.push({
      sku: null,
      weight: baseWeight,
      price: product.price,
      discountedPrice: product.discounted_price,
      inventory: product.available_inventory ?? product.inventory ?? 0,
      isOutOfStock: product.is_out_of_stock,
      images: product.images,
    });
  }

  rawVariants.forEach((v) => {
    allOptions.push({
      sku: v.sku,
      weight: resolveVariantWeight(v),
      price: v.price,
      discountedPrice: v.discounted_price,
      inventory: v.available_inventory ?? v.inventory ?? 99,
      isOutOfStock: v.is_out_of_stock,
      images: v.images,
    });
  });

  const activeOption: OptionItem =
    allOptions.find((opt) => opt.sku === selectedVariantSku) ||
    allOptions[0] || {
      sku: null,
      weight: baseWeight,
      price: product?.price || 0,
      discountedPrice: product?.discounted_price,
      inventory: product?.available_inventory ?? product?.inventory ?? 0,
      isOutOfStock: product?.is_out_of_stock,
    };

  const activeVariantSku = activeOption.sku;

  const price = activeOption.price;
  const discountedPrice = activeOption.discountedPrice;
  const hasDiscount =
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice < price;

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - discountedPrice!) / price) * 100)
      : 0;

  const isDairyProduct = Boolean(
    product &&
    product.isDairy !== false &&
    (product as any).is_dairy !== false &&
    (product as any).isDairy !== "false" &&
    (product as any).is_dairy !== "false" &&
    !product.name?.toLowerCase().includes("chura") &&
    !product.name?.toLowerCase().includes("poha") &&
    !product.name?.toLowerCase().includes("makhana") &&
    !product.name?.toLowerCase().includes("sattu")
  );

  // Smart inventory resolution:
  const outletStock = !isDairyProduct
    ? 0
    : (activeOption.inventory ?? (product?.available_inventory ?? 0));
  const centralStock = product?.inventory ?? 99;
  const hasOutletStock = outletStock > 0;
  const isCentralOnly = !isDairyProduct || Boolean(selectedOutlet && outletStock <= 0 && centralStock > 0);
  const isOutOfStock =
    (activeOption.isOutOfStock ?? product?.is_out_of_stock) ||
    (outletStock <= 0 && centralStock <= 0);

  const stock = isCentralOnly ? centralStock : (outletStock > 0 ? outletStock : centralStock);

  const displayUnit = activeOption.weight || product?.unit || null;

  const handleCheckPincode = async () => {
    const cleanPin = pincodeInput.replace(/\D/g, "");
    if (!cleanPin || cleanPin.length !== 6) {
      setPincodeError("Please enter a valid 6-digit postal pincode.");
      setIsPincodeChecked(false);
      setPincodeLocation(null);
      return;
    }

    const loc = lookupPincode(cleanPin);
    if (loc) {
      setPincodeError(null);
      setPincodeLocation(loc);
      setIsPincodeChecked(true);
    } else {
      const asyncLoc = await fetchLocationByPincode(cleanPin);
      if (asyncLoc) {
        setPincodeError(null);
        setPincodeLocation(asyncLoc);
        setIsPincodeChecked(true);
      } else {
        setPincodeError("Invalid postal pincode. Please enter a valid Indian pincode.");
        setIsPincodeChecked(false);
        setPincodeLocation(null);
      }
    }
  };

  const getDeliveryDateRange = () => {
    const now = new Date();
    const minDate = new Date(now);
    minDate.setDate(now.getDate() + 6);
    const maxDate = new Date(now);
    maxDate.setDate(now.getDate() + 7);

    const options: Intl.DateTimeFormatOptions = {
      weekday: "short",
      month: "short",
      day: "numeric",
    };

    return {
      minDateStr: minDate.toLocaleDateString("en-IN", options),
      maxDateStr: maxDate.toLocaleDateString("en-IN", options),
    };
  };

  const deliveryDates = getDeliveryDateRange();

  const handleAddToCart = () => {
    // Non-dairy products do not require outlet selection (strictly Home Delivery)
    if (isDairyProduct && !selectedOutlet) {
      setIsOutletModalOpen(true);
      return;
    }
    addItem(product, quantity, activeVariantSku, selectedOutlet?._id);
  };

  const handleBuyNow = () => {
    // Non-dairy products do not require outlet selection (strictly Home Delivery)
    if (isDairyProduct && !selectedOutlet) {
      setIsOutletModalOpen(true);
      return;
    }
    addItem(product, quantity, activeVariantSku, selectedOutlet?._id);
    router.push("/cart");
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Top Breadcrumb Navigation & Minimal Share Action */}
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1A1A] hover:text-[#990000] transition-colors py-1 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>{isDairyProduct ? "Back to Dairy Catalog" : "Back to Catalog"}</span>
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A] hover:text-[#990000] bg-[#FFFCF5] px-3 py-1.5 rounded-full border border-[#E8DCC8] cursor-pointer shadow-2xs transition-colors"
              aria-label="Share this product"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#1A1A1A]" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          {/* Product Overview: Balanced Minimalist 50/50 Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left: Studio Gallery with Vertical Thumbnails on Left & Canvas on Right */}
            <div className="lg:col-span-6 flex flex-row items-start gap-3 sm:gap-4">
              {/* Vertical Thumbnails Strip (Left) */}
              {images.length > 1 && (
                <div className="w-14 sm:w-20 shrink-0 flex flex-col gap-2.5 sm:gap-3 max-h-[420px] sm:max-h-[480px] overflow-y-auto no-scrollbar py-0.5">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl border-2 transition-all cursor-pointer p-1 sm:p-2 bg-[#fefbf3] shrink-0 overflow-hidden ${
                        selectedImageIndex === idx
                          ? "border-[#990000] ring-2 ring-[#990000]/25 shadow-xs"
                          : "border-[#E8DCC8] opacity-75 hover:opacity-100 hover:border-[#990000]/40"
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <div className="relative w-full h-full rounded-lg overflow-hidden flex items-center justify-center">
                        <Image
                          src={img}
                          alt={`${product.name} ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-contain"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Main Big Canvas Container (Right) */}
              <div className="grow relative aspect-square sm:aspect-[4/3] lg:aspect-square max-h-[420px] sm:max-h-[480px] w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-[#E8DCC8] bg-[#fefbf3] p-4 sm:p-8 flex items-center justify-center shadow-xs">
                <div className="relative w-full h-full flex items-center justify-center">
                  <Image
                    src={images[selectedImageIndex] || images[0]}
                    alt={product.name}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain transition-transform duration-700 ease-out hover:scale-105"
                  />
                </div>

                {/* Minimal Unit Tag */}
                {displayUnit && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-[#FAF5ED] text-black font-bold text-[11px] py-1 px-3 rounded-full border border-[#E8DCC8] tracking-wider uppercase shadow-2xs">
                      {displayUnit}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Minimalist Buy Box */}
            <div className="lg:col-span-6 space-y-6">
              {/* Product Title */}
              <div>
                <h1 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[44px] text-black tracking-tight leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Pricing Display: Clean Sans-Serif Numbers */}
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-sans font-extrabold text-3xl sm:text-4xl text-black tracking-tight">
                  {formatPrice(discountedPrice || price)}
                </span>
                {hasDiscount && (
                  <span className="font-sans text-base sm:text-lg text-[#444444] line-through font-medium">
                    {formatPrice(price)}
                  </span>
                )}
                {hasDiscount && discountPercent > 0 && (
                  <span className="font-sans text-sm sm:text-base font-bold text-[#990000]">
                    {discountPercent}% OFF
                  </span>
                )}
                {displayUnit && (
                  <span className="text-xs font-semibold uppercase text-[#1A1A1A] bg-[#FAF5ED] px-2.5 py-1 rounded-md border border-[#E8DCC8]/70">
                    PER {displayUnit}
                  </span>
                )}
              </div>

              {/* Variant / Size Selector (if product has multiple options) */}
              {allOptions.length > 1 && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-bold tracking-wider text-[#1A1A1A]">
                      Select Variant / Size:
                    </span>
                    <span className="text-xs font-bold text-[#990000]">
                      {activeOption.weight}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {allOptions.map((opt) => {
                      const isSelected = activeVariantSku === opt.sku;
                      const optPrice = opt.discountedPrice || opt.price;
                      const optHasDiscount =
                        opt.discountedPrice !== null &&
                        opt.discountedPrice !== undefined &&
                        opt.discountedPrice < opt.price;
                      const optDiscountPercent =
                        optHasDiscount && opt.price > 0
                          ? Math.round(
                              ((opt.price - opt.discountedPrice!) / opt.price) *
                                100
                            )
                          : 0;

                      return (
                        <button
                          key={opt.sku || "base"}
                          type="button"
                          onClick={() => {
                            setSelectedVariantSku(opt.sku);
                            if (opt.images && opt.images.length > 0) {
                              const foundIdx = images.indexOf(opt.images[0]);
                              if (foundIdx > -1) setSelectedImageIndex(foundIdx);
                            } else if (!opt.sku) {
                              setSelectedImageIndex(0);
                            }
                          }}
                          className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col min-w-[110px] ${
                            isSelected
                              ? "border-[#990000] bg-[#FFF4B8]/30 ring-2 ring-[#990000]/25 shadow-xs"
                              : "border-[#E8DCC8] bg-[#fefbf3] hover:border-[#990000]/50"
                          }`}
                        >
                          {/* Weight in Box */}
                          <span
                            className={`text-xs font-bold ${
                              isSelected ? "text-[#990000]" : "text-black"
                            }`}
                          >
                            {opt.weight}
                          </span>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="font-sans font-extrabold text-sm text-black">
                              {formatPrice(optPrice)}
                            </span>
                            {optHasDiscount && (
                              <span className="font-sans text-[11px] text-[#444444] line-through">
                                {formatPrice(opt.price)}
                              </span>
                            )}
                          </div>
                          {optHasDiscount && optDiscountPercent > 0 && (
                            <span className="text-[10px] font-bold text-[#990000] mt-0.5">
                              {optDiscountPercent}% OFF
                            </span>
                          )}
                          {isSelected && (
                            <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#990000] text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Fulfillment Method: Compact Pincode Delivery Check for Non-Dairy vs Counter Pickup for Dairy */}
              {!isDairyProduct ? (
                /* NON-DAIRY: COMPACT PINCODE DELIVERY CHECKER */
                <div className="space-y-2">
                  <div className="relative flex items-center">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8b1e1e]">
                      <Truck className="w-4 h-4 stroke-[2]" />
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      value={pincodeInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                        setPincodeInput(val);
                        setIsPincodeChecked(false);
                        setPincodeError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleCheckPincode();
                        }
                      }}
                      placeholder="Enter Pincode for delivery"
                      className="w-full h-10 pl-9 pr-22 text-xs sm:text-sm font-medium rounded-xl bg-[#fefbf3] border border-[#E8DCC8] text-black placeholder:text-[#666666] focus:outline-none focus:border-[#8b1e1e] focus:ring-1 focus:ring-[#8b1e1e]/20 shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={handleCheckPincode}
                      className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-[#8b1e1e] hover:bg-[#731818] active:bg-[#5e1313] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors flex items-center justify-center shadow-2xs"
                    >
                      Check
                    </button>
                  </div>

                  {pincodeError && (
                    <p className="text-[11px] text-red-600 font-semibold pl-1">
                      {pincodeError}
                    </p>
                  )}

                  {/* Delivery in 6 to 7 days */}
                  {isPincodeChecked && pincodeInput.length === 6 && (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50/90 border border-emerald-200 rounded-lg px-3 py-1.5 animate-in fade-in">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>
                        Delivery in 6 – 7 days
                        {pincodeLocation?.city ? ` to ${pincodeLocation.city}, ${pincodeLocation.state}` : ""}
                        {" "}({deliveryDates.minDateStr} – {deliveryDates.maxDateStr})
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                /* DAIRY PRODUCTS: STORE COUNTER PICKUP OUTLET */
                <div className="p-4 rounded-xl bg-[#fefbf3] border border-[#E8DCC8] flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF4B8] text-[#8b1e1e] border border-[#E3CD9E] flex items-center justify-center shrink-0 shadow-2xs">
                      <MapPin className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#8b1e1e] uppercase tracking-wider font-bold">Counter Pickup Outlet</p>
                      <p className="font-sans font-bold text-sm sm:text-base text-black truncate">
                        {selectedOutlet ? selectedOutlet.name : "Select Bihar Outlet"}
                      </p>
                      <p className="text-xs text-[#555555] font-normal">
                        Instant 15-min counter reservation • ₹0 pickup fee
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOutletModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-full border border-black text-black hover:bg-black hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {selectedOutlet ? "Change" : "Select Outlet"}
                  </button>
                </div>
              )}

              {/* Smart Inventory Availability Alert */}
              {isCentralOnly ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5 shadow-2xs">
                  <Truck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-sans font-bold text-emerald-950">
                      Available for Home Delivery Only
                    </p>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      This item is currently out of stock at {selectedOutlet?.name} counter, but Central Warehouse has stock ready for doorstep delivery across PAN India!
                    </p>
                  </div>
                </div>
              ) : selectedOutlet && hasOutletStock ? (
                <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#DECBB3] text-xs text-[#333333] flex items-center justify-between gap-2 shadow-2xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                    <span className="font-bold text-black truncate">
                      In Stock at {selectedOutlet.name} — Pickup &amp; Delivery available
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                    Verified Stock
                  </span>
                </div>
              ) : isOutOfStock ? (
                <div className="text-xs pt-0.5">
                  <span className="font-semibold text-rose-700 bg-rose-50 px-3 py-1 rounded-md border border-rose-200/80 inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Currently Out of Stock Everywhere
                  </span>
                </div>
              ) : null}

              {/* Purchase Actions: Quantity Stepper & Buttons */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  {/* Minimal Stepper */}
                  <div className="flex items-center rounded-lg border border-[#E8DCC8] bg-[#fefbf3] p-1 shadow-2xs">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="w-10 h-10 rounded-md flex items-center justify-center text-black hover:bg-[#E8DCC8]/40 active:scale-95 disabled:opacity-30 cursor-pointer transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 stroke-[2.2]" />
                    </button>
                    <span className="w-10 text-center font-sans font-bold text-sm text-black">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={isOutOfStock || quantity >= stock}
                      className="w-10 h-10 rounded-md flex items-center justify-center text-black hover:bg-[#E8DCC8]/40 active:scale-95 disabled:opacity-30 cursor-pointer transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 stroke-[2.2]" />
                    </button>
                  </div>

                  {/* Add to Bag Button */}
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="grow h-12 rounded-lg text-xs sm:text-sm font-bold tracking-wider uppercase gap-2 bg-[#8b1e1e] hover:bg-[#731818] text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
                  >
                    <ShoppingBasket className="w-4 h-4 stroke-[2.2]" />
                    <span>Add to Bag</span>
                  </Button>
                </div>

                {/* Instant Action Button */}
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="w-full h-12 rounded-lg text-xs sm:text-sm font-bold tracking-wider uppercase border-2 border-[#8b1e1e] text-[#8b1e1e] hover:bg-[#8b1e1e] hover:text-white transition-all shadow-2xs cursor-pointer"
                >
                  {isCentralOnly
                    ? "Buy Now (Home Delivery)"
                    : isDairyProduct
                    ? "Buy Now & Reserve Counter Pickup"
                    : "Buy Now (Home Delivery)"}
                </Button>
              </div>

              {/* Artisanal Trust Pillars */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E8DCC8]/70 text-center">
                {isDairyProduct ? (
                  <>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <Leaf className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">100% Raw &amp; Pure</p>
                      <p className="text-[10px] text-[#555555]">Zero preservatives</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <Clock className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">Daily Fresh Batch</p>
                      <p className="text-[10px] text-[#555555]">Morning milking</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <Store className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">Counter Ready</p>
                      <p className="text-[10px] text-[#555555]">15-min pickup</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <Package className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">Bihar Specialty</p>
                      <p className="text-[10px] text-[#555555]">Authentic heritage</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <Truck className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">PAN India Shipping</p>
                      <p className="text-[10px] text-[#555555]">6–7 days delivery</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                      <ShieldCheck className="w-4 h-4 text-[#8b1e1e] mx-auto" />
                      <p className="text-[11px] font-bold text-black">Quality Packed</p>
                      <p className="text-[10px] text-[#555555]">Moisture sealed</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Product Tabs (Story / Purity / Storage) */}
          <div className="border-t border-[#E8DCC8] pt-8 sm:pt-10">
            <div className="flex items-center gap-6 border-b border-[#E8DCC8] pb-3 text-xs sm:text-sm font-bold uppercase tracking-wider">
              <button
                onClick={() => setActiveTab("details")}
                className={`pb-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "details"
                    ? "border-[#990000] text-[#990000]"
                    : "border-transparent text-[#1A1A1A] hover:text-black"
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab("purity")}
                className={`pb-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "purity"
                    ? "border-[#990000] text-[#990000]"
                    : "border-transparent text-[#1A1A1A] hover:text-black"
                }`}
              >
                Purity Promise
              </button>
              <button
                onClick={() => setActiveTab("storage")}
                className={`pb-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "storage"
                    ? "border-[#990000] text-[#990000]"
                    : "border-transparent text-[#1A1A1A] hover:text-black"
                }`}
              >
                Storage & Care
              </button>
            </div>

            <div className="py-6 text-sm text-black leading-relaxed max-w-3xl">
              {activeTab === "details" && (
                <div className="space-y-4">
                  {product.full_description || product.small_description ? (
                    <p className="text-black leading-relaxed whitespace-pre-line">
                      {product.full_description || product.small_description}
                    </p>
                  ) : (
                    <p className="text-[#1A1A1A] italic">No description provided for this product.</p>
                  )}
                </div>
              )}

              {activeTab === "purity" && (
                <div className="space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Sourced exclusively from indigenous desi cow breeds grazing on natural Bihar farm pastures.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Zero oxytocin, zero synthetic hormone injections, and zero antibiotic residues.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Daily batch quality tested for natural fat content, SNF, and pure dairy standards.</p>
                  </div>
                </div>
              )}

              {activeTab === "storage" && (
                <div className="space-y-3">
                  <p>Keep refrigerated at 4°C or below immediately upon counter collection.</p>
                  <p>Consume fresh curd & dairy within 3-4 days of collection for peak flavor and probiotic activity.</p>
                  <p>Store in an earthen clay pot or clean glass container to maintain traditional taste and aroma.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <OutletSelectorModal
        isOpen={isOutletModalOpen}
        onClose={() => setIsOutletModalOpen(false)}
      />
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-sm text-[#1A1A1A]">
          Loading Product...
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </React.Suspense>
  );
}

