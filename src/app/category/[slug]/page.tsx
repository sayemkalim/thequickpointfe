"use client";

import React, { use } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import OutletSelectorModal from "@/components/outlet/OutletSelectorModal";
import { useProducts } from "@/hooks/useDairyData";
import { useOutletStore } from "@/store/useOutletStore";
import { Button } from "@/ui/button";
import { ArrowLeft, MapPin, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { Product } from "@/types";

const CATEGORY_META: Record<
  string,
  { title: string; subtitle: string; description: string; tag: string }
> = {
  milk: {
    title: "Pure Fresh Milk",
    subtitle: "Farm Fresh Daily",
    description: "Raw, unadulterated whole cow milk with natural golden cream and rich bioavailable nutrients.",
    tag: "Daily Fresh",
  },
  ghee: {
    title: "A2 Bilona Desi Ghee",
    subtitle: "Traditional Wooden Churn",
    description: "Aromatic golden granular ghee handcrafted from pure whole curd using ancient bilona method.",
    tag: "100% Pure",
  },
  curd: {
    title: "Clay-Set Probiotic Dahi",
    subtitle: "Terracotta Fermented",
    description: "Thick curd naturally fermented in earthen terracotta pots with live gut-friendly cultures.",
    tag: "Natural Culture",
  },
  paneer: {
    title: "Fresh Malai Paneer",
    subtitle: "Handcrafted Cottage Cheese",
    description: "Pillow-soft, melt-in-mouth cottage cheese crafted from pure milk with zero synthetic starch.",
    tag: "High Protein",
  },
  sweets: {
    title: "Artisanal Dairy Sweets",
    subtitle: "Authentic Delicacies",
    description: "Handcrafted chenna sweets, spongy rasgulla, and gulab jamun simmered in pure desi ghee.",
    tag: "Pure Chenna",
  },
};

function CategoryContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { selectedOutlet } = useOutletStore();
  const [isOutletModalOpen, setIsOutletModalOpen] = React.useState(false);

  const meta = CATEGORY_META[slug] || {
    title: `${slug.charAt(0).toUpperCase() + slug.slice(1)} Products`,
    subtitle: "Artisanal Selection",
    description: "Authentic farm-fresh dairy foods prepared using traditional heritage recipes.",
    tag: "Farm Direct",
  };

  const { data: apiData, isLoading } = useProducts({
    category: slug,
  });

  const products: Product[] =
    apiData?.data && Array.isArray(apiData.data) && apiData.data.length > 0
      ? apiData.data
      : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EBD8]">
      <Header />

      <main className="grow py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6F665C] hover:text-[#29231F] bg-[#FFFCF5] px-4 py-2 rounded-full border border-[#E8DCC8] shadow-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Products</span>
          </Link>

          {/* Category Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 border-b border-[#E8DCC8] gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-[#990000] uppercase tracking-widest">
                  {meta.tag}
                </span>
                <span className="text-[#E8DCC8]">•</span>
                <span className="text-xs text-[#6F665C]">{meta.subtitle}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-medium text-[#29231F] tracking-tight">
                {meta.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#6F665C] max-w-xl leading-relaxed">
                {meta.description}
              </p>
            </div>

            {/* Outlet Info */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#E8DCC8] bg-[#FFFCF5] text-xs shrink-0 shadow-xs">
              <MapPin className="w-3.5 h-3.5 text-[#990000]" />
              <span className="text-[#6F665C]">Branch:</span>
              <span className="font-serif font-medium text-[#29231F] truncate max-w-[150px]">
                {selectedOutlet ? selectedOutlet.name : "Select Branch"}
              </span>
              <button
                onClick={() => setIsOutletModalOpen(true)}
                className="text-[#990000] font-semibold hover:underline ml-1 cursor-pointer"
              >
                {selectedOutlet ? "Change" : "Select"}
              </button>
            </div>
          </div>

          {/* Product Grid */}
          <div>
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-80 rounded-3xl bg-[#FFFCF5] border border-[#E8DCC8] animate-pulse p-4 flex flex-col justify-between"
                  >
                    <div className="w-full aspect-square bg-[#F5EBD8]/60 rounded-2xl" />
                    <div className="space-y-2 pt-4">
                      <div className="h-4 bg-[#E8DCC8] rounded w-3/4" />
                      <div className="h-3 bg-[#E8DCC8]/60 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-3xl border border-[#E8DCC8] bg-[#FFFCF5] p-12 text-center space-y-4 max-w-md mx-auto shadow-xs my-8">
                <div className="w-14 h-14 rounded-full bg-[#FFF4B8] border border-[#E8DCC8] flex items-center justify-center mx-auto text-[#990000]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-medium text-2xl text-[#29231F]">
                  No products in this category
                </h3>
                <p className="text-xs text-[#6F665C] leading-relaxed">
                  We are freshly churning and bottling batches at our local Bihar dairies.
                </p>
                <div className="pt-2">
                  <Link href="/shop">
                    <Button variant="primary" size="sm" className="rounded-full px-6">
                      Browse All Products
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onOpenOutletModal={() => setIsOutletModalOpen(true)}
                  />
                ))}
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

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#F5EBD8] flex items-center justify-center text-xs text-[#6F665C]">
          Loading category...
        </div>
      }
    >
      <CategoryContent params={params} />
    </React.Suspense>
  );
}
