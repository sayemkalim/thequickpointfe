"use client";

import React, { useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProduct } from "@/hooks/useDairyData";
import { useCartStore } from "@/store/useCartStore";
import { useOutletStore } from "@/store/useOutletStore";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Product } from "@/types";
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
  const { slug } = use(params);

  const { addItem } = useCartStore();
  const { selectedOutlet } = useOutletStore();
  const [isOutletModalOpen, setIsOutletModalOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"details" | "purity" | "storage">("details");
  const [copiedLink, setCopiedLink] = useState(false);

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
              <div className="lg:col-span-6 space-y-4">
                <Skeleton className="w-full aspect-[4/3] max-h-[400px] rounded-xl" />
                <div className="flex gap-3">
                  <Skeleton className="w-16 h-16 rounded-2xl" />
                  <Skeleton className="w-16 h-16 rounded-2xl" />
                </div>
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
          <h2 className="font-serif font-normal text-2xl text-[#29231F]">Product Not Found</h2>
          <p className="text-xs text-[#6F665C] leading-relaxed">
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

  const price = product.price;
  const discountedPrice = product.discounted_price;
  const hasDiscount =
    discountedPrice !== null &&
    discountedPrice !== undefined &&
    discountedPrice < price;

  const discountPercent =
    hasDiscount && price > 0
      ? Math.round(((price - discountedPrice!) / price) * 100)
      : 0;

  const stock = product.available_inventory ?? product.inventory ?? 0;
  const isOutOfStock = stock <= 0 || product.is_out_of_stock;

  const handleAddToCart = () => {
    if (!selectedOutlet) {
      setIsOutletModalOpen(true);
      return;
    }
    addItem(product, quantity, null, selectedOutlet._id);
  };

  const handleBuyNow = () => {
    if (!selectedOutlet) {
      setIsOutletModalOpen(true);
      return;
    }
    addItem(product, quantity, null, selectedOutlet._id);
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
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#6F665C] hover:text-[#990000] transition-colors py-1 group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Back to Dairy Catalog</span>
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6F665C] hover:text-[#990000] bg-[#FFFCF5] px-3 py-1.5 rounded-full border border-[#E8DCC8] cursor-pointer shadow-2xs transition-colors"
              aria-label="Share this product"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#6F665C]" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          {/* Product Overview: Balanced Minimalist 50/50 Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left: Studio Gallery Canvas */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-[4/3] max-h-[400px] w-full rounded-xl overflow-hidden border border-[#E8DCC8] bg-[#fefbf3] p-4 sm:p-7 flex items-center justify-center shadow-xs">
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
                {product.unit && (
                  <div className="absolute top-4 left-4 z-10">
                    <span className="bg-[#FAF5ED] text-[#29231F] font-bold text-[11px] py-1 px-3 rounded-full border border-[#E8DCC8] tracking-wider uppercase shadow-2xs">
                      {product.unit}
                    </span>
                  </div>
                )}
              </div>

              {/* Minimalist Thumbnails Strip */}
              {images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto py-2.5 px-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-2 transition-all cursor-pointer p-1.5 bg-[#fefbf3] shrink-0 ${
                        selectedImageIndex === idx
                          ? "border-[#990000] ring-2 ring-[#990000]/25 shadow-xs"
                          : "border-[#E8DCC8] opacity-75 hover:opacity-100 hover:border-[#990000]/40"
                      }`}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <div className="relative w-full h-full rounded-md overflow-hidden">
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
            </div>

            {/* Right: Minimalist Buy Box */}
            <div className="lg:col-span-6 space-y-6">
              {/* Product Title */}
              <div>
                <h1 className="font-serif font-normal text-3xl sm:text-4xl lg:text-[44px] text-[#29231F] tracking-tight leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Pricing Display: Clean Sans-Serif Numbers */}
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-sans font-extrabold text-3xl sm:text-4xl text-[#29231F] tracking-tight">
                  {formatPrice(discountedPrice || price)}
                </span>
                {hasDiscount && (
                  <span className="font-sans text-base sm:text-lg text-[#8C827A] line-through font-medium">
                    {formatPrice(price)}
                  </span>
                )}
                {hasDiscount && discountPercent > 0 && (
                  <span className="font-sans text-sm sm:text-base font-bold text-[#990000]">
                    {discountPercent}% OFF
                  </span>
                )}
                {product.unit && (
                  <span className="text-xs font-semibold uppercase text-[#6F665C] bg-[#FAF5ED] px-2.5 py-1 rounded-md border border-[#E8DCC8]/70">
                    PER {product.unit}
                  </span>
                )}
              </div>

              {/* Minimal Counter Pickup Outlet Card */}
              <div className="p-4 rounded-xl bg-[#fefbf3] border border-[#E8DCC8] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#FFF4B8] text-[#990000] border border-[#E8DCC8] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-[#6F665C] uppercase tracking-wider font-bold">Counter Pickup Outlet</p>
                    <p className="font-serif font-bold text-sm text-[#29231F] truncate">
                      {selectedOutlet ? selectedOutlet.name : "Select Bihar Outlet"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOutletModalOpen(true)}
                  className="px-3.5 py-1 rounded-full border border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  {selectedOutlet ? "Change" : "Select Outlet"}
                </button>
              </div>

              {isOutOfStock && (
                <div className="text-xs pt-0.5">
                  <span className="font-semibold text-rose-700 bg-rose-50 px-3 py-1 rounded-md border border-rose-200/80 inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Currently Out of Stock at Selected Counter
                  </span>
                </div>
              )}

              {/* Purchase Actions: Quantity Stepper & Buttons */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  {/* Minimal Stepper */}
                  <div className="flex items-center rounded-lg border border-[#E8DCC8] bg-[#fefbf3] p-1 shadow-2xs">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="w-10 h-10 rounded-md flex items-center justify-center text-[#29231F] hover:bg-[#E8DCC8]/40 active:scale-95 disabled:opacity-30 cursor-pointer transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 stroke-[2.2]" />
                    </button>
                    <span className="w-10 text-center font-sans font-bold text-sm text-[#29231F]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={isOutOfStock || quantity >= stock}
                      className="w-10 h-10 rounded-md flex items-center justify-center text-[#29231F] hover:bg-[#E8DCC8]/40 active:scale-95 disabled:opacity-30 cursor-pointer transition-colors"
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
                    className="grow h-12 rounded-lg text-xs sm:text-sm font-bold tracking-wider uppercase gap-2 bg-[#990000] hover:bg-[#7a0000] text-white shadow-sm hover:shadow-md transition-all cursor-pointer"
                  >
                    <ShoppingBasket className="w-4 h-4 stroke-[2.2]" />
                    <span>Add to Bag</span>
                  </Button>
                </div>

                {/* Instant Counter Pickup Button */}
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="w-full h-12 rounded-lg text-xs sm:text-sm font-bold tracking-wider uppercase border-2 border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white transition-all shadow-2xs cursor-pointer"
                >
                  Buy Now & Reserve Counter Pickup
                </Button>
              </div>

              {/* Artisanal Trust Pillars */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E8DCC8]/70 text-center">
                <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                  <Leaf className="w-4 h-4 text-[#990000] mx-auto" />
                  <p className="text-[11px] font-bold text-[#29231F]">100% Raw & Pure</p>
                  <p className="text-[10px] text-[#6F665C]">Zero preservatives</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                  <Clock className="w-4 h-4 text-[#990000] mx-auto" />
                  <p className="text-[11px] font-bold text-[#29231F]">Daily Fresh Batch</p>
                  <p className="text-[10px] text-[#6F665C]">Chilled at 4°C</p>
                </div>
                <div className="p-2.5 rounded-lg bg-[#fefbf3] border border-[#E8DCC8]/60 space-y-1">
                  <Store className="w-4 h-4 text-[#990000] mx-auto" />
                  <p className="text-[11px] font-bold text-[#29231F]">Counter Ready</p>
                  <p className="text-[10px] text-[#6F665C]">15-min pickup</p>
                </div>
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
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Description
              </button>
              <button
                onClick={() => setActiveTab("purity")}
                className={`pb-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "purity"
                    ? "border-[#990000] text-[#990000]"
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Purity Promise
              </button>
              <button
                onClick={() => setActiveTab("storage")}
                className={`pb-2 border-b-2 transition-all cursor-pointer ${
                  activeTab === "storage"
                    ? "border-[#990000] text-[#990000]"
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Storage & Care
              </button>
            </div>

            <div className="py-6 text-sm text-[#29231F] leading-relaxed max-w-3xl">
              {activeTab === "details" && (
                <div className="space-y-4">
                  {product.full_description || product.small_description ? (
                    <p className="text-[#29231F] leading-relaxed whitespace-pre-line">
                      {product.full_description || product.small_description}
                    </p>
                  ) : (
                    <p className="text-[#6F665C] italic">No description provided for this product.</p>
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
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-sm text-[#6F665C]">
          Loading Product...
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </React.Suspense>
  );
}

