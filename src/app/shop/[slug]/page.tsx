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
import { Product } from "@/types";
import {
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  ArrowLeft,
  Share2,
  Check,
} from "lucide-react";

// Catalog fallback products if not in Mongo DB
const FALLBACK_PRODUCTS_MAP: Record<string, Product> = {
  prod_milk_1l: {
    _id: "prod_milk_1l",
    name: "Pure Fresh Whole Cow Milk",
    sku: "QP-MILK-1L",
    small_description: "Raw unpasteurized farm fresh cow milk with natural cream and high nutrition.",
    full_description:
      "Our whole cow milk is sourced directly from indigenous desi cows in Bihar. Free from synthetic hormones, neutralizers, and water adulteration. Rich in natural A2 beta-casein proteins and golden butterfat, bottled within 3 hours of morning milking for maximum bioavailability.",
    price: 70,
    discounted_price: 66,
    unit: "1 Litre Glass Bottle",
    inventory: 150,
    available_inventory: 150,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "milk",
    images: ["/images/milk.jpg", "/images/hero-dairy.jpg"],
    banner_image: "/images/milk.jpg",
  },
  prod_ghee_500g: {
    _id: "prod_ghee_500g",
    name: "Traditional A2 Bilona Cow Ghee",
    sku: "QP-GHEE-500G",
    small_description: "Handcrafted via wooden bilona churning from curd, highly aromatic & granular.",
    full_description:
      "Prepared following ancient Ayurvedic tradition. We first culture fresh whole cow milk into curd, churn the curd with two-way wooden bilona rods to extract pure white makkhan (butter), and then gently simmer it over slow flame until golden, aromatic, granular crystals form. Free from palm oil and preservatives.",
    price: 950,
    discounted_price: 899,
    unit: "500g Hexagonal Glass Jar",
    inventory: 80,
    available_inventory: 80,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "ghee",
    images: ["/images/ghee.jpg", "/images/hero-dairy.jpg"],
    banner_image: "/images/ghee.jpg",
  },
  prod_paneer_500g: {
    _id: "prod_paneer_500g",
    name: "Fresh Handcrafted Malai Paneer",
    sku: "QP-PAN-500G",
    small_description: "Melt-in-mouth cottage cheese pressed with muslin cloth, zero starch.",
    full_description:
      "Freshly coagulated using natural citrus whey without synthetic acids or starches. Pressed gently under stone weights in muslin cloths to achieve that distinct, pillow-soft, melt-in-mouth texture with high protein content and natural sweetness.",
    price: 240,
    discounted_price: 220,
    unit: "500g Fresh Pack",
    inventory: 60,
    available_inventory: 60,
    is_best_seller: true,
    isDairy: true,
    dairyCategory: "paneer",
    images: ["/images/paneer.jpg", "/images/hero-dairy.jpg"],
    banner_image: "/images/paneer.jpg",
  },
  prod_dahi_500g: {
    _id: "prod_dahi_500g",
    name: "Clay-Set Probiotic Dahi",
    sku: "QP-DAHI-500G",
    small_description: "Naturally fermented in terracotta matka for authentic rich consistency.",
    full_description:
      "Set slowly in natural terracotta clay pots (matkas). The porous earthenware absorbs excess whey, naturally thickening the curd into a rich, creamy, spoon-cut consistency packed with gut-healthy live probiotic cultures.",
    price: 85,
    discounted_price: 80,
    unit: "500g Terracotta Matka",
    inventory: 90,
    available_inventory: 90,
    isDairy: true,
    dairyCategory: "curd",
    images: ["/images/curd.jpg", "/images/hero-dairy.jpg"],
    banner_image: "/images/curd.jpg",
  },
  prod_sweets_box: {
    _id: "prod_sweets_box",
    name: "Artisanal Chenna Sweets Box",
    sku: "QP-SWT-MIX",
    small_description: "Spongy rasgulla & gulab jamun handcrafted with pure cow milk chenna.",
    full_description:
      "Authentic Bihar sweet delicacies prepared exclusively from fresh cow milk chenna and pure desi ghee. Spongy, delicate, and lightly sweetened with organic raw cane sugar.",
    price: 360,
    discounted_price: 320,
    unit: "500g Festive Box",
    inventory: 40,
    available_inventory: 40,
    isDairy: true,
    dairyCategory: "sweets",
    images: ["/images/sweets.jpg", "/images/hero-dairy.jpg"],
    banner_image: "/images/sweets.jpg",
  },
};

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

  // Resolve product
  const product: Product | null =
    apiProduct || FALLBACK_PRODUCTS_MAP[slug] || FALLBACK_PRODUCTS_MAP["prod_milk_1l"];

  // Helper for image resolution
  const resolveImages = () => {
    if (!product) return ["/images/milk.jpg"];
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
      if (name.includes("ghee")) list.push("/images/ghee.jpg");
      else if (name.includes("paneer")) list.push("/images/paneer.jpg");
      else if (name.includes("curd") || name.includes("dahi")) list.push("/images/curd.jpg");
      else if (name.includes("sweet")) list.push("/images/sweets.jpg");
      else list.push("/images/milk.jpg");
      list.push("/images/hero-dairy.jpg");
    }
    return list;
  };

  const images = resolveImages();

  if (isLoading && !product) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="w-12 h-12 border-2 border-[#990000] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-serif text-[#29231F]">Loading handcrafted product details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5EBD8] flex flex-col">
        <Header />
        <div className="grow max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
            <Sparkles className="w-6 h-6" />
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
                    className="object-cover object-center"
                  />
                </div>

                {product.unit && (
                  <div className="absolute top-6 left-6">
                    <span className="bg-[#FFF4B8] text-[#29231F] font-semibold text-[11px] py-1 px-3 rounded-full border border-[#E8DCC8] tracking-wider uppercase shadow-xs">
                      {product.unit}
                    </span>
                  </div>
                )}

                {hasDiscount && (
                  <div className="absolute top-6 right-6">
                    <span className="font-semibold text-[11px] py-1 px-3 bg-[#990000] text-white rounded-full uppercase tracking-wider shadow-xs">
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
                  <p className="text-sm text-[#6F665C] leading-relaxed">
                    {product.small_description}
                  </p>
                )}
              </div>

              {/* Price Banner Card */}
              <div className="p-5 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] flex items-baseline justify-between shadow-xs">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif font-normal text-3xl sm:text-4xl text-[#29231F]">
                    {formatPrice(hasDiscount ? discountedPrice : price)}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm text-[#6F665C] line-through font-mono">
                      {formatPrice(price)}
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#6F665C] tracking-wide">
                  Inclusive of all taxes
                </span>
              </div>

              {/* Selected Outlet Live Stock Box */}
              <div className="p-5 rounded-2xl border border-[#E8DCC8] bg-[#FFFCF5] space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider uppercase text-[#6F665C] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#990000]" />
                    Pickup Outlet Stock
                  </span>
                  <button
                    onClick={() => setIsOutletModalOpen(true)}
                    className="text-xs font-semibold text-[#990000] hover:underline cursor-pointer"
                  >
                    {selectedOutlet ? "Change Outlet" : "Select Outlet"}
                  </button>
                </div>

                {selectedOutlet ? (
                  <div className="text-xs space-y-1.5 pt-1 border-t border-[#E8DCC8]/60">
                    <p className="font-serif font-medium text-base text-[#29231F]">{selectedOutlet.name}</p>
                    <p className="text-[#6F665C] leading-relaxed">
                      {selectedOutlet.address?.street}, {selectedOutlet.address?.locality},{" "}
                      {selectedOutlet.address?.city}
                    </p>
                    <div className="pt-2 flex items-center gap-2">
                      {isOutOfStock ? (
                        <Badge variant="warning" className="text-xs">
                          Currently Out of Stock
                        </Badge>
                      ) : (
                        <Badge variant="success" className="text-xs gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          In Stock ({stock} units available)
                        </Badge>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#6F665C] bg-[#FFF4B8]/40 p-3 rounded-xl border border-[#E8DCC8] leading-relaxed">
                    Select your nearest branch to reserve items for immediate counter pickup.
                  </div>
                )}
              </div>

              {/* Quantity Selector & Action CTAs */}
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#29231F]">
                    Quantity:
                  </span>
                  <div className="flex items-center border border-[#E8DCC8] rounded-full bg-[#FFFCF5] p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#29231F] hover:bg-[#FFF4B8] transition-colors cursor-pointer"
                      disabled={isOutOfStock}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-semibold text-xs text-[#29231F] w-10 text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[#29231F] hover:bg-[#FFF4B8] transition-colors cursor-pointer"
                      disabled={isOutOfStock}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full font-medium gap-2 rounded-full py-3.5"
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Bag
                  </Button>

                  <Button
                    variant="secondary"
                    size="lg"
                    className="w-full font-medium rounded-full py-3.5 bg-[#FFF4B8] hover:bg-[#ffe98a] text-[#29231F] border border-[#E8DCC8]"
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                  >
                    Buy Now
                  </Button>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#E8DCC8] text-xs text-[#6F665C]">
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <ShieldCheck className="w-4 h-4 text-[#990000] shrink-0" />
                  <span className="font-medium text-[#29231F]">Lab-Tested Purity</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-[#FFFCF5] border border-[#E8DCC8]">
                  <Clock className="w-4 h-4 text-[#6F665C] shrink-0" />
                  <span className="font-medium text-[#29231F]">Same-Day Pickup</span>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Tabs: Description, Purity Specs, Storage Instructions */}
          <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-6 sm:p-10 space-y-6 shadow-xs">
            <div className="flex items-center gap-6 border-b border-[#E8DCC8] pb-3 text-sm font-serif">
              <button
                onClick={() => setActiveTab("details")}
                className={`pb-3 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "details"
                    ? "border-[#990000] text-[#990000] font-medium"
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Product Details
              </button>
              <button
                onClick={() => setActiveTab("purity")}
                className={`pb-3 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "purity"
                    ? "border-[#990000] text-[#990000] font-medium"
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Purity & Heritage Standards
              </button>
              <button
                onClick={() => setActiveTab("storage")}
                className={`pb-3 border-b-2 cursor-pointer transition-colors ${
                  activeTab === "storage"
                    ? "border-[#990000] text-[#990000] font-medium"
                    : "border-transparent text-[#6F665C] hover:text-[#29231F]"
                }`}
              >
                Storage & Shelf Life
              </button>
            </div>

            {activeTab === "details" && (
              <div className="space-y-5 text-sm text-[#29231F] leading-relaxed max-w-3xl">
                <p>{product.full_description || product.small_description}</p>
                <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-[#E8DCC8]">
                  <div>
                    <span className="text-[#6F665C] block text-xs uppercase tracking-wider">Origin</span>
                    <span className="font-serif font-medium text-base text-[#29231F]">Local Dairy Farms, Bihar</span>
                  </div>
                  <div>
                    <span className="text-[#6F665C] block text-xs uppercase tracking-wider">Unit Packaging</span>
                    <span className="font-serif font-medium text-base text-[#29231F]">{product.unit || "Standard Unit"}</span>
                  </div>
                  <div>
                    <span className="text-[#6F665C] block text-xs uppercase tracking-wider">Collection Method</span>
                    <span className="font-serif font-medium text-base text-[#29231F]">Store Counter Pickup</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "purity" && (
              <div className="space-y-4 text-sm text-[#29231F] max-w-3xl leading-relaxed">
                <p>
                  At QuickPoint, we follow strict food hygiene and safety standards without
                  using synthetic industrial additives:
                </p>
                <ul className="space-y-2 list-disc pl-5 text-[#6F665C]">
                  <li>100% genuine milk without palm oil, starch, or urea contamination.</li>
                  <li>Tested daily for natural fat percentage and specific gravity.</li>
                  <li>Ethically handled animals fed with pesticide-free green fodder.</li>
                  <li>Traditional slow-cooking and bilona churning preservation.</li>
                </ul>
              </div>
            )}

            {activeTab === "storage" && (
              <div className="space-y-4 text-sm text-[#29231F] max-w-3xl leading-relaxed">
                <p>To retain maximum freshness and natural taste:</p>
                <ul className="space-y-2 list-disc pl-5 text-[#6F665C]">
                  <li><strong className="text-[#29231F]">Milk & Paneer:</strong> Keep refrigerated below 4°C. Consume within 48 hours of pickup.</li>
                  <li><strong className="text-[#29231F]">Bilona Desi Ghee:</strong> Store in a cool, dry place. Do not use a wet spoon. Shelf life 12 months.</li>
                  <li><strong className="text-[#29231F]">Dahi (Curd):</strong> Keep refrigerated to prevent over-souring.</li>
                </ul>
              </div>
            )}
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

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-sm text-[#6F665C]">
          Loading product...
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </React.Suspense>
  );
}
