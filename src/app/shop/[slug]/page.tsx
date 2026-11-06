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
import { Badge } from "@/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Product } from "@/types";
import {
  ShoppingBasket,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowLeft,
  Share2,
  Check,
} from "lucide-react";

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

  // Helper for image resolution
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
              <Skeleton className="h-9 w-40 rounded-full bg-[#E8DCC8]/40" />
              <Skeleton className="h-9 w-24 rounded-full bg-[#E8DCC8]/40" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-4">
                <Skeleton className="w-full aspect-square sm:aspect-4/3 rounded-3xl bg-[#E8DCC8]/40" />
                <div className="flex gap-3">
                  <Skeleton className="w-20 h-20 rounded-2xl bg-[#E8DCC8]/30" />
                  <Skeleton className="w-20 h-20 rounded-2xl bg-[#E8DCC8]/30" />
                  <Skeleton className="w-20 h-20 rounded-2xl bg-[#E8DCC8]/30" />
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <Skeleton className="h-4 w-32 rounded bg-[#E8DCC8]/40" />
                <Skeleton className="h-10 w-3/4 rounded bg-[#E8DCC8]/40" />
                <Skeleton className="h-5 w-48 rounded bg-[#E8DCC8]/30" />
                <Skeleton className="h-12 w-40 rounded bg-[#E8DCC8]/40" />
                <Skeleton className="h-20 w-full rounded-2xl bg-[#E8DCC8]/30" />
                <Skeleton className="h-14 w-full rounded-2xl bg-[#E8DCC8]/40" />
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

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Top Navigation & Share Pill */}
          <div className="flex items-center justify-between">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#6F665C] hover:text-[#29231F] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dairy Catalog</span>
            </Link>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#29231F] hover:text-[#990000] border border-[#E8DCC8] bg-[#FFFCF5] px-4 py-2 rounded-full cursor-pointer shadow-xs transition-colors"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? "Link Copied" : "Share"}</span>
            </button>
          </div>

          {/* Product Overview Section */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Gallery Frame */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-square sm:aspect-4/3 rounded-3xl overflow-hidden border border-[#E8DCC8] bg-[#FFFCF5] p-3 shadow-xs">
                <div className="relative w-full h-full rounded-2xl overflow-hidden">
                  <Image
                    src={images[selectedImageIndex] || images[0]}
                    alt={product.name}
                    fill
                    priority
                    unoptimized
                    className="object-cover object-center"
                  />
                </div>

                {product.unit && (
                  <div className="absolute top-6 left-6">
                    <span className="bg-[#FFF4B8] text-[#29231F] font-semibold text-[13px] py-1 px-3 rounded-full border border-[#E8DCC8] tracking-wider uppercase shadow-xs">
                      {product.unit}
                    </span>
                  </div>
                )}

                {hasDiscount && (
                  <div className="absolute top-6 right-6">
                    <span className="font-semibold text-[13px] py-1 px-3 bg-[#990000] text-white rounded-full uppercase tracking-wider shadow-xs">
                      Save {formatPrice(price - discountedPrice!)}
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer p-1 bg-[#FFFCF5] ${
                        selectedImageIndex === idx
                          ? "border-[#990000] ring-2 ring-[#990000]/20"
                          : "border-[#E8DCC8] opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="relative w-full h-full rounded-xl overflow-hidden">
                        <Image
                          src={img}
                          alt={`${product.name} ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Buy Box & Product Attributes */}
            <div className="lg:col-span-5 space-y-6">
              {/* Title & Category */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-[#990000]">
                    {product.dairyCategory || "Dairy"}
                  </span>
                  <span className="text-[#E8DCC8]">•</span>
                  <span className="text-xs text-[#6F665C] font-mono">
                    SKU: {product.sku}
                  </span>
                </div>

                <h1 className="font-serif font-medium text-3xl sm:text-4xl text-[#29231F] tracking-tight leading-tight">
                  {product.name}
                </h1>

                {product.small_description && (
                  <p className="text-xs sm:text-sm text-[#6F665C] leading-relaxed">
                    {product.small_description}
                  </p>
                )}
              </div>

              {/* Price & Unit Badge */}
              <div className="p-4 sm:p-5 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-3">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-serif font-semibold text-[#29231F]">
                    {formatPrice(discountedPrice || price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-base sm:text-lg text-[#6F665C] line-through">
                      {formatPrice(price)}
                    </span>
                  )}
                  {product.unit && (
                    <span className="text-xs text-[#6F665C]">
                      / {product.unit}
                    </span>
                  )}
                </div>

                {/* Outlet Stock Status */}
                <div className="pt-2 border-t border-[#E8DCC8]/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                    <span className="text-[#6F665C]">Outlet:</span>
                    <span className="font-medium text-[#29231F]">
                      {selectedOutlet ? selectedOutlet.name : "No outlet selected"}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsOutletModalOpen(true)}
                    className="text-[#990000] font-semibold hover:underline cursor-pointer"
                  >
                    {selectedOutlet ? "Change" : "Select Outlet"}
                  </button>
                </div>

                {isOutOfStock ? (
                  <p className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md inline-block">
                    Currently Out of Stock at Selected Counter
                  </p>
                ) : (
                  <p className="text-xs font-medium text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md inline-block">
                    In Stock • Available for Immediate Counter Pickup
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {/* Quantity Counter */}
                  <div className="flex items-center rounded-xl border border-[#E8DCC8] bg-[#FFFCF5] p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || isOutOfStock}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-[#29231F] hover:bg-[#F5EBD8] disabled:opacity-30 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-serif font-medium text-sm text-[#29231F]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={isOutOfStock || quantity >= stock}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-[#29231F] hover:bg-[#F5EBD8] disabled:opacity-30 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Add to Bag Button */}
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className="grow h-12 rounded-xl text-sm font-semibold tracking-wider uppercase gap-2"
                  >
                    <ShoppingBasket className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </Button>
                </div>

                {/* Instant Reserve / Buy Now */}
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className="w-full h-12 rounded-xl text-sm font-semibold tracking-wider uppercase border-[#990000] text-[#990000] hover:bg-[#990000] hover:text-white"
                >
                  Buy Now & Reserve Counter Pickup
                </Button>
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <ShieldCheck className="w-4 h-4 text-[#990000] shrink-0" />
                  <span className="text-[#29231F] font-medium">100% Raw & Lab Certified</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <Clock className="w-4 h-4 text-[#990000] shrink-0" />
                  <span className="text-[#29231F] font-medium">Bottled Within 3 Hours</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Tabs (Details / Purity / Storage) */}
          <div className="border-t border-[#E8DCC8] pt-8">
            <div className="flex items-center gap-4 border-b border-[#E8DCC8] pb-3 text-xs font-semibold uppercase tracking-wider">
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
                Storage & Handling
              </button>
            </div>

            <div className="py-6 text-xs sm:text-sm text-[#29231F] leading-relaxed max-w-3xl">
              {activeTab === "details" && (
                <div className="space-y-4">
                  <p>{product.full_description || product.small_description || "Pure artisanal dairy crafted in Bihar with zero preservatives or adulterants."}</p>
                </div>
              )}

              {activeTab === "purity" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Sourced exclusively from indigenous desi cow breeds grazing on natural Bihar farm pastures.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Zero oxytocin, zero synthetic hormone injections, and zero antibiotic residues.</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <p>Daily batch quality tested for natural fat content, SNF, and purity standards.</p>
                  </div>
                </div>
              )}

              {activeTab === "storage" && (
                <div className="space-y-3">
                  <p>Keep refrigerated at 4°C or below immediately upon counter collection.</p>
                  <p>Consume fresh raw milk within 48 hours. For longer shelf life, boil gently on low flame.</p>
                  <p>Desi Bilona Ghee should be stored in a cool, dry place away from direct sunlight in an airtight glass jar; do not refrigerate.</p>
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
